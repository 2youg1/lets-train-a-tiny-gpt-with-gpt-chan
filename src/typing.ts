// SPDX-License-Identifier: MPL-2.0

// Absolute deadlines avoid accumulating timer jitter. A pair of ellipses or a
// closing quote gets one pause. Auto mode supplies the hold after the last word.
export function revealTimes(text: string, speed: number, pauses: boolean, opening = false) {
  const times: number[] = []
  const weight = pauses ? Math.min(1, 33 / speed) : 0
  let at = opening ? 220 * weight : 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    at += 1000 / speed
    times.push(at)
    if (!weight || /[」』”！？…—]/.test(text[i + 1])) continue
    const stop = /[」』”]/.test(c) ? text[i - 1] : c
    if (stop === '…' || stop === '—') at += 190 * weight
    else if (/[。！？\n]/.test(stop)) at += 128 * weight
    else if (/[，；：]/.test(stop)) at += 62 * weight
  }
  return times
}

// Use one scheduled wake-up per visible change. Pausing freezes even the
// fraction of a punctuation hold that the reader has already waited through.
export function typewriter(update: (chars: number) => void) {
  let times: number[] = []
  let index = 0
  let origin = 0
  let elapsed = 0
  let paused = false
  let timer = 0

  function cancel() {
    clearTimeout(timer)
    times = []
  }
  function paint() {
    if (paused || !times.length) return
    const now = performance.now() - origin
    const first = index
    while (index < times.length && times[index] <= now) index++
    if (first !== index) update(index)
    if (index >= times.length) times = []
    else timer = window.setTimeout(paint, Math.max(8, Math.ceil(times[index] - now)))
  }
  function pause(next: boolean) {
    if (next === paused) return
    paused = next
    if (!times.length) return
    if (paused) {
      clearTimeout(timer)
      elapsed = performance.now() - origin
    } else {
      origin = performance.now() - elapsed
      paint()
    }
  }
  function start(text: string, speed: number, pauses: boolean, opening: boolean, offset = 0) {
    cancel()
    if (speed >= 100 || offset >= text.length) return update(text.length)
    times = revealTimes(text, speed, pauses, opening)
    index = offset
    elapsed = times[offset - 1] ?? 0
    origin = performance.now() - elapsed
    update(index)
    paint()
  }
  return { start, pause, cancel }
}
