// SPDX-License-Identifier: MPL-2.0
import { combined } from './trays'

export type Plan = 'even' | 'repeat' | 'pile'
export const cardNames = 'ABCDEFGH'
export function deal(mode: Plan, count: 4 | 8) {
  const cards = Array.from({ length: count }, () => [] as number[])
  // Eight equally expensive pages. A reader reset by mistake starts at the
  // first page, no matter how many peers have already opened it.
  for (let j = 0; j < 8; j++) {
    const reader = mode === 'pile' && j >= count - 2 ? 0 : j % count
    cards[reader].push(mode === 'repeat' ? 1 + Math.floor(j / count) : j + 1)
  }
  const seen = new Set(cards.flat())
  return {
    cards,
    unique: seen.size,
    repeats: 8 - seen.size,
    longest: Math.max(...cards.map((c) => c.length)),
  }
}
export const slips = [
  [2, 1, 0, 2],
  [4, 0, 3, 1],
  [6, 2, 4, 0],
  [8, 3, 1, 1],
] as const
export type Round = 'local' | 'scatter' | 'gather' | 'reduce'
export function round(op: Round) {
  const sums = slips[0].map((_, j) => slips.reduce((sum, row) => sum + row[j], 0))
  const pieces = sums.map((v, j) => slips[0].map((_, k) => (k === j ? v : null)))
  // In this illustration All-Gather sends the four *sums*, with no other
  // operation performed on each piece in between the two collectives.
  const full = pieces.map((p, i) => p[i]!)
  const received =
    op === 'local' ? slips : op === 'scatter' ? pieces : slips.map(() => (op === 'gather' ? full : sums))
  return { received, sums }
}

export function unequal(a: number, b: number) {
  const count = a + b
  return {
    count,
    sum: 2 * a + 6 * b,
    fair: combined([
      { count: a, average: 2 },
      { count: b, average: 6 },
    ])!,
    naive: 4,
  }
}

export const buckets = [
  { ready: 4, time: 5 },
  { ready: 10, time: 2 },
] as const
export function pairOfBuses(departure: number) {
  const [first, second] = buckets
  const possible = departure >= first.ready
  const startSecond = Math.max(second.ready, departure + first.time)
  const done = startSecond + second.time
  const serial = second.ready + first.time + second.time
  return { possible, startSecond, done, serial, saved: serial - done }
}

export const grainPlans = ['整张', '两桶', '四桶'] as const
// A different timing example for the preceding illustration. Four slices in
// reverse-pass ready order. Each launch takes 2 ms plus 1 ms per slice.
export function placeBuses(size: 1 | 2 | 4) {
  let free = 0
  const rides = []
  for (let i = 0; i < 4; i += size) {
    const ready = 2 * (i + size)
    const start = Math.max(free, ready)
    free = start + 2 + size
    rides.push({ ready, start, end: free, size })
  }
  return { rides, free }
}

export function pipeline(depth = 2, count = 3) {
  // Equal duration, one direction only. Forward pass by fully separate
  // microbatches, each stage can process only one microbatch at a time.
  return Array.from({ length: depth }, (_, j) =>
    Array.from({ length: depth + count - 1 }, (_, t) => (t < j || t >= j + count ? null : t - j + 1)),
  )
}
