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
