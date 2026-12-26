// SPDX-License-Identifier: MPL-2.0
import { ambience } from './ambience'
import type { Journal } from './book'
import wood from './sounds/wood.wav?inline'
import bell from './sounds/bell.wav?inline'

// Keep the two short samples in the offline bundle. The room, story cues and
// controls share one AudioContext, but closing a scene must not cut off a click.
type Sound = 'hover' | 'down' | 'up' | 'tick' | 'transport' | 'rewind' | 'deliver' | 'snip' | 'punch'
const voices: Record<Sound, [sample: number, rate: number, gain: number, delay: number][]> = {
  hover: [[1, 1.5, 0.048, 0]],
  down: [[0, 1, 0.18, 0], [1, 0.75, 0.047, 0.005]],
  up: [[0, 1.5, 0.065, 0], [1, 1, 0.135, 0.009]],
  tick: [[0, 2, 0.06, 0]],
  deliver: [[0, .81, .091, 0], [1, .62, .07, .024]],
  transport: [[0, .88, .16, 0], [0, 1.33, .082, .028], [1, .67, .039, .035]],
  snip: [[0, 2.45, .075, 0], [1, 2.2, .047, .012], [0, 1.8, .05, .041]],
  punch: [[0, 1.35, .2, 0], [0, .84, .1, .028], [1, .93, .066, .04]],
  rewind: [[0, 1.75, .1, 0], [0, 1.21, .14, .03], [0, .81, .085, .065]],
}
const selector = 'button, a[href], summary, select, input:is([type=checkbox],[type=radio],[type=range]), [data-touch-control]'
function control(target: EventTarget | null) {
  const el = target instanceof Element && target.closest<HTMLElement>(selector)
  if (!el || el.matches(':disabled') || el.closest('[inert], [aria-disabled=true], .waveview, .hand-action')) return
  return el
}

export function feedback(prefs: () => Journal['prefs'], signal: AbortSignal) {
  let samples: Promise<AudioBuffer[]> | undefined
  function load(ctx: BaseAudioContext) {
    return samples ??= Promise.all([wood, bell].map(async (url) => {
      const response = await fetch(url)
      return ctx.decodeAudioData(await response.arrayBuffer())
    })).catch((error) => {
      samples = undefined
      throw error
    })
  }
  // Decode the two inline 24 kHz taps while the title paints. The offline
  // decoder has no output device and needs no autoplay permission. On older
  // browsers the first actual gesture can still decode on the shared bus.
  if (typeof OfflineAudioContext !== 'undefined') {
    try {
      void load(new OfflineAudioContext(1, 1, 24000)).catch(() => {})
    } catch { /* Decoder unavailable. Retry on interaction. */ }
  }
  let bus: GainNode | undefined
  let lastSoft = -Infinity
  let lastDown = -Infinity
  const level = () => {
    const p = prefs()
    return !p.sounds || p.muted || document.hidden ? 0 : (p.volume * p.cues * p.uiVolume) / 1e6
  }
  function mix() {
    if (bus) bus.gain.setTargetAtTime(level(), bus.context.currentTime, 0.008)
  }
  function play(kind: Sound) {
    if (!level()) return
    const now = performance.now()
    if (kind === 'hover' || kind === 'tick' || kind === 'deliver') {
      // Hover must neither start the soundtrack nor queue notes before a gesture.
      if (!navigator.userActivation?.hasBeenActive || now - lastSoft < 94 || now - lastDown < 70) return
      if (kind === 'hover' && !prefs().hoverSounds) return
      lastSoft = now
    }
    if (kind === 'down') lastDown = now
    const ctx = ambience.uiContext()
    if (!ctx) return
    if (!bus) {
      bus = ctx.createGain()
      bus.gain.value = level()
      bus.connect(ctx.destination)
    }
    const gap = ['up', 'rewind', 'transport'].includes(kind) ? Math.max(0, 36 - (now - lastDown)) / 1000 : 0
    void load(ctx).then((buffers) => {
      if (!level() || signal.aborted || performance.now() - now > 120) return
      const when = ctx.currentTime + gap
      for (const [index, rate, amount, delay] of voices[kind]) {
        const note = ctx.createBufferSource()
        const gain = ctx.createGain()
        note.buffer = buffers[index]
        note.playbackRate.value = rate
        gain.gain.value = amount
        note.connect(gain).connect(bus!)
        note.start(when + delay)
      }
    }).catch(() => {})
  }
  const options = { capture: true, signal }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return
    const el = control(e.target)
    if (el && !el.contains(e.relatedTarget as Node | null)) play('hover')
  }, options)
  document.addEventListener('focusin', (e) => {
    if (control(e.target)?.matches(':focus-visible')) play('hover')
  }, options)
  document.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && e.button === 0 && control(e.target)) play('down')
  }, options)
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing &&
        /^[0-2]$/.test(e.key) && control(e.target)?.dataset.contact === 'punch') play('punch')
    if (!e.repeat && (e.key === ' ' || e.key === 'Enter') && control(e.target)?.matches('button, a, summary'))
      play('down')
  }, options)
  // Native click confirms activation after release, so a cancelled drag, a
  // scroll gesture or a disabled control never gives a false confirmation.
  document.addEventListener('click', (e) => {
    const el = control(e.target)
    if (!el || !e.isTrusted || e.button !== 0) return
    const contact = el.dataset.contact
    if (contact) play(contact === 'rewind' || contact === 'snip' || contact === 'punch' ? contact : 'transport')
    else if (!el.hasAttribute('data-own-sound')) play('up')
    if (!prefs().fx || el.matches('input,select,[data-contact]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.animate?.([{ scale: '0.978' }, { scale: '1.008', offset: 0.58 }, { scale: '1' }],
      { duration: 175, easing: 'ease-out' })
  }, options)
  document.addEventListener('input', (e) => {
    const el = control(e.target)
    if (!(el instanceof HTMLInputElement) || el.type !== 'range') return
    // Before the slider updates the view, this is the highest unnotified
    // score. Crossing several windows at once still sounds just one stamp.
    play(el.valueAsNumber <= Number(el.dataset.nextTicket) ? 'deliver' : 'tick')
  }, options)
  document.addEventListener('visibilitychange', mix, { signal })
  signal.addEventListener('abort', () => bus?.disconnect(), { once: true })
  return { mix, confirm: () => play('up') }
}
