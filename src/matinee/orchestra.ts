// SPDX-License-Identifier: MPL-2.0
import { asset } from '../media'
import { theme, foley, type Print } from './score'

export type Levels = { music: number; noise: number; mute: boolean }
export class Orchestra {
  private context?: AudioContext
  private mix?: GainNode
  private sources: AudioBufferSourceNode[] = []
  private cache = new Map<string, Promise<AudioBuffer | undefined>>()
  private loaded = new Map<string, AudioBuffer>()
  private origin = 0
  private disposed = false
  private metronome = false
  constructor(private levels: Levels) {}
  private part(path: string) {
    if (!this.cache.has(path)) {
      const ctx = this.context!
      this.cache.set(
        path,
        fetch(asset(path))
          .then((r) => r.arrayBuffer())
          .then((bytes) => ctx.decodeAudioData(bytes))
          .then((wave) => {
            if (!this.disposed) this.loaded.set(path, wave)
            return wave
          })
          .catch(() => undefined),
      )
    }
    return this.cache.get(path)!
  }
  // Unlock this one player from a real gesture, before the first await.
  // The theatre never shares its gain or transport with the story.
  async prepare() {
    if (this.disposed) return false
    try {
      if (!this.context) {
        this.context = new AudioContext()
        this.mix = this.context.createGain()
        this.mix.connect(this.context.destination)
        this.volume(this.levels.mute)
      }
      const ctx = this.context
      const ready = ctx.resume()
      await Promise.all([ready, this.part(theme), ...foley(0).map((item) => this.part(item.file))])
      return !this.disposed && ctx.state === 'running' && this.loaded.has(theme)
    } catch {
      return false
    }
  }
  resume() {
    if (!this.disposed && this.context?.state === 'suspended') void this.context.resume().catch(() => {})
  }
  volume(muted: boolean) {
    this.levels.mute = muted
    const ctx = this.context
    if (ctx && this.mix && !this.disposed)
      this.mix.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.012)
  }
  private add(track: string, gain: number, start: number, offset: number) {
    const ctx = this.context!
    const buffer = this.loaded.get(track)
    if (!buffer || gain <= 0 || offset >= buffer.duration) return
    const source = ctx.createBufferSource()
    const level = ctx.createGain()
    source.buffer = buffer
    level.gain.value = gain
    source.connect(level).connect(this.mix!)
    source.onended = () => {
      source.disconnect()
      level.disconnect()
    }
    source.start(start, offset)
    this.sources.push(source)
  }
  play(from: number, ending: Print['ending'], silent: boolean) {
    this.stop()
    const ctx = this.context
    this.metronome = silent || !ctx
    if (this.metronome) {
      this.origin = performance.now() / 1000 - from
      return
    }
    const start = ctx!.currentTime + 0.035
    this.origin = start - from
    this.add(theme, this.levels.music, start, from)
    // If a seek lands inside a chime, include only the tail. Do not
    // replay its attack or leave noises queued from the previous take.
    for (const { file, at, gain } of foley(ending)) {
      this.add(file, gain * this.levels.noise, Math.max(start, this.origin + at), Math.max(0, from - at))
    }
  }
  time() {
    if (this.metronome) return performance.now() / 1000 - this.origin
    const ctx = this.context!
    const now = ctx.getOutputTimestamp?.().contextTime || ctx.currentTime
    return now - this.origin
  }
  stop() {
    for (const part of this.sources.splice(0)) part.stop()
  }
  close() {
    this.disposed = true
    this.stop()
    this.loaded.clear()
    this.cache.clear()
    if (this.context && this.context.state !== 'closed') void this.context.close().catch(() => {})
  }
}
