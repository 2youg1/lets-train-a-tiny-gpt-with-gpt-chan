// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'

// The room can outlive a camera cut. Foley belongs to a particular line, not
// an illustration. Restoring the line reproduces its sound on demand.
import type { Bed } from './content/frames'
export type Cue =
  | 'dropHome'
  | 'lensCap'
  | 'recordOn'
  | 'recordOff'
  | 'paperSun'
  | 'goingAround'
  | 'parcelKnot'
  | 'oneFloor'
  | 'twoFlights'
  | 'lowerIt'
  | 'goingUp'
  | 'meetHalfway'
  | 'windItUp'
  | 'looseStep'
  | 'rind'
  | 'lampCord'
  | 'lampStop'
  | 'frontSeat'
  | 'smallGuest'
  | 'oldAnswer'
  | 'tightThread'
  | 'fillTin'
  | 'crispyPaper'
  | 'breadTongs'
  | 'morningCall'
  | 'littleShears'
  | 'balancePan'
  | 'dropSmall'
  | 'dropRed'
  | 'dropHomeward'
  | 'goldSwallow'
  | 'blueWave'
  | 'roseSwallow'
  | 'greenWave'
  | 'firstSong'
  | 'finalSong'
  | 'teacupQuestion'
  | 'teacupAnswer'
  | 'twoClicks'
  | 'myClick'
  | 'herClick'
  | 'threeKnuckles'
  | 'sleevesTwice'
  | 'teacupSea'
  | 'windpaper'
  | 'leadpencil'
  | 'clasps'
  | 'slideLow'
  | 'slideHigh'
  | 'peck'
  | 'mittenInside'
  | 'mittenOutside'
  | 'tea'
  | 'page'
  | 'station'
  | 'done'
  | 'knock'
  | 'below'
  | 'latch'
  | 'rewind'
  | 'crossing'
  | 'sms'
  | 'ring'
  | 'kettle'
  | 'shutter'
  | 'keyboard'
  | 'chime'
  | 'clock'
  | 'backup'
  | 'cups'
  | 'clap'
  | 'rumble'
  | 'truck'
  | 'keyring'
  | 'bump'
  | 'drop'
  | 'rim'
  | 'cupEcho'
  | 'belowTwo'
  | 'circuit'
  | 'wire'
  | 'halfRing'
  | 'phone'
  | 'buzz'
  | 'smsMany'
  | 'roller'
  | 'snap'
  | 'plums'
  | 'gatefall'
  | 'nib'
  | 'mailflap'
  | 'jointap'
  | 'finechain'
  | 'penfall'
  | 'creases'
  | 'loosepages'
  | 'wingstretch'
  | 'teabase'
  | 'pendulum'
  | 'springopen'
  | 'coatfall'
  | 'chessman'
  | 'tinleaf'
  | 'hotwater'
  | 'stationpress'
  | 'shortbread'
  | 'scoot'
  | 'heavycase'
  | 'receiver'
  | 'bookroll'
  | 'splitshell'
  | 'slippers'
  | 'threechoices'
  | 'heelback'
  | 'soydrops'
  | 'sleevefilm'
  | 'smearstars'
  | 'twostamps'
  | 'openTape'
  | 'inkPad'
  | 'thirdPlum'
  | 'oldbox'
  | 'firstword'
  | 'cleartext'
  | 'platformdoors'
  | 'lastcoach'
  | 'camphor'
  | 'stepthree'
  | 'stepfour'
  | 'cranechips'
  | 'inkbirds'
  | 'warmonce'
  | 'warmtwice'
  | 'housebell'
  | 'kitchen'
  | 'boilingover'
  | 'threebowls'
  | 'steamyglass'
  | 'fallenumbrella'
  | 'raildrawer'
  | 'keycaps'
  | 'sixthfish'
  | 'seventhfish'
  | 'oldwatch'
  | 'stepfive'
  | 'ovendone'
  | 'underhill'
  | 'faucet'
  | 'splash'
  | 'chalk'
  | 'tear'
  | 'collapse'
  | 'paperKnock'
  | 'tailTap'
  | 'shoe'
  | 'breath'
  | 'socket'
  | 'spacebar'
  | 'vending'
  | 'coupling'
  | 'traction'
  | 'closing'
  | 'flange'
  | 'awning'
  | 'goodnight'
  | 'rustle'
  | 'wings'

type Voice = { source: AudioBufferSourceNode; gain: GainNode }
let context: AudioContext | undefined
let room: GainNode, effects: GainNode
let target: Bed | undefined
let bed: Voice | undefined
let strength = 0
let bedToken = 0
let cueToken = 0
let lastClap = -1
const voices: Voice[] = []
const buffers = new Map<string, Promise<AudioBuffer>>()

function bounded(n: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(n, 1)) : 0
}

function output(active: boolean) {
  if (!active && !context) return
  try {
    if (!context) {
      if (!window.AudioContext) return
      context = new AudioContext()
      room = context.createGain()
      effects = context.createGain()
      room.gain.value = 0
      effects.gain.value = 0
      room.connect(context.destination)
      effects.connect(context.destination)
    }
    if (active && context.state === 'suspended') void context.resume().catch(() => {})
    return context
  } catch {
    return undefined
  }
}

function buffer(ctx: AudioContext, sound: Bed | Cue) {
  let item = buffers.get(sound)
  if (!item) {
    item = fetch(asset('/sound/' + sound + '.mp3'))
      .then(async (res) => {
        if (!res.ok) throw new Error(res.statusText)
        return ctx.decodeAudioData(await res.arrayBuffer())
      })
      .catch((err) => {
        buffers.delete(sound)
        throw err
      })
    buffers.set(sound, item)
  }
  return item
}
function start(
  ctx: AudioContext,
  sound: AudioBuffer,
  loop: boolean,
  loudness = 1,
  rate = 1,
  when = 0,
): Voice {
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  const voice = { source, gain }
  source.buffer = sound
  source.loop = loop
  source.playbackRate.value = rate
  source.connect(gain).connect(loop ? room : effects)
  gain.gain.value = loop ? 0 : loudness
  if (loop) gain.gain.setTargetAtTime(loudness, ctx.currentTime, 0.32)
  source.onended = () => {
    source.disconnect()
    gain.disconnect()
    const i = voices.indexOf(voice)
    if (i >= 0) voices.splice(i, 1)
  }
  source.start(when)
  return voice
}
function stop(v: Voice | undefined, seconds: number) {
  if (!v || !context) return
  const t = context.currentTime
  v.gain.gain.setTargetAtTime(0, t, seconds / 5)
  v.source.stop(t + seconds)
}
let endPhrase: (() => void) | undefined
function clear() {
  endPhrase?.()
  ++cueToken
  lastClap = -1
  for (const v of voices.splice(0)) stop(v, 0.07)
}

let cueLevel = 0
function set(sound: Bed, volume: number, details = volume, intensity = 1) {
  const level = bounded(volume)
  const fx = bounded(details)
  cueLevel = fx
  const ctx = output(!!level || !!fx)
  if (!ctx) return
  room.gain.setTargetAtTime(level, ctx.currentTime, 0.025)
  effects.gain.setTargetAtTime(fx, ctx.currentTime, 0.014)
  if (!fx) clear()
  const next = level ? sound : undefined
  strength = bounded(intensity)
  if (next === target) {
    bed?.gain.gain.setTargetAtTime(strength, ctx.currentTime, 0.23)
    return
  }
  const token = ++bedToken
  target = next
  stop(bed, !level ? 0.07 : next === 'motors' ? 0.19 : 1.36)
  bed = undefined
  if (next) {
    void buffer(ctx, next)
      .then((sound) => {
        if (token === bedToken) bed = start(ctx, sound, true, strength)
      })
      .catch(() => {
        if (token === bedToken) target = undefined
      })
  }
}

export type Effect = Readonly<{ gain?: number; rate?: number; delay?: number }>

// The bus is the listener's slider. A quieter footstep gets its own
// gain node, never a different duration or a level change for other voices.
function strike(name: Cue, volume: number, { gain = 1, rate = 1, delay = 0 }: Effect = {}) {
  const level = bounded(volume)
  if (!level) return
  const ctx = output(true)
  if (!ctx) return
  effects.gain.setTargetAtTime(level, ctx.currentTime, 0.006)
  const token = cueToken,
    when = performance.now(),
    earliest = ctx.currentTime + delay
  void buffer(ctx, name)
    .then((sound) => {
      if (token !== cueToken || performance.now() - when > 900) return
      if (voices.length >= 3) stop(voices.shift(), 0.1)
      let at = Math.max(ctx.currentTime, earliest)
      if (name === 'clap') lastClap = at = Math.max(at, lastClap + 0.29)
      const v = start(ctx, sound, false, bounded(gain), rate, at)
      voices.push(v)
    })
    .catch(() => {})
}
function prepare(name: Cue) {
  if (context && !buffers.has(name)) void buffer(context, name).catch(() => {})
}

// Audition every row on the audio clock. Each run has its own small group
// so editing a paper strip cancels its future notes without cutting the room
// bed, the music, or the teacher's response. The score also runs with sound off.
function audition(clips: readonly Cue[], rows: number[][], cursor: (i: number, audible: boolean) => void) {
  const span = 0.634
  const active: Voice[] = []
  const ticks: number[] = []
  const token = cueToken
  let cancelled = false
  const close = (reset = true) => {
    if (cancelled) return
    cancelled = true
    for (const id of ticks) window.clearTimeout(id)
    for (const v of active) stop(v, 0.055)
    if (reset) cursor(-1, true)
    if (endPhrase === close) endPhrase = undefined
  }
  endPhrase?.()
  endPhrase = close
  const ctx = cueLevel ? output(true) : undefined
  function play(samples?: AudioBuffer[]) {
    if (cancelled || token !== cueToken) return
    const audible = !!(ctx && samples && cueLevel && ctx.state === 'running')
    const origin = (ctx?.currentTime ?? 0) + 0.027
    rows.forEach((row, i) => {
      if (ctx && samples && audible) {
        for (const [j, value] of row.entries())
          if (value > 0 && samples[j]) {
            const v = start(
              ctx,
              samples[j],
              false,
              0.237 * Math.min(value, 4),
              1,
              origin + span * i + j * 0.008,
            )
            active.push(v)
          }
      }
      ticks.push(window.setTimeout(() => cursor(i, audible), 50 + 1000 * i * span))
    })
    ticks.push(window.setTimeout(() => cursor(-1, audible), 50 + 1000 * rows.length * span))
  }
  if (ctx) {
    let launched = false
    function ready(samples?: AudioBuffer[]) {
      if (launched) return
      launched = true
      play(samples)
    }
    ticks.push(window.setTimeout(() => ready(), 1900))
    void Promise.all(clips.map((c) => buffer(ctx!, c))).then(ready, () => ready())
  } else play()
  return () => close(false)
}

export const ambience = {
  uiContext: () => output(true),
  audition,
  set,
  strike,
  clear,
  prepare,
  touch: (name: Cue, gain = 0.64) => strike(name, cueLevel, { gain }),
  done: (v: number) => strike('done', v),
}
