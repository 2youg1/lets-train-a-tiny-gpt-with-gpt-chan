// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { timeline, traceFor, pace, samples, serialProfile } from '../src/content/timings'

test('a profiler measures both overlapping lanes to the last fence', () => {
  for (let read = 1; read <= 10; read++) {
    const overlap = timeline(read, false),
      wait = timeline(read, true)
    for (const t of [overlap, wait]) {
      expect(t.doneA).toBe(7)
      expect(t.sentA - t.readA).toBe(1)
      expect(t.sentB - t.readyB).toBe(1)
      expect(t.startB).toBeGreaterThanOrEqual(t.doneA)
      expect(t.startB).toBeGreaterThanOrEqual(t.sentB)
      expect(t.doneB - t.startB).toBe(4)
      expect(t.doneB).toBeLessThanOrEqual(22)
    }
    expect(wait.doneB).toBe(7 + read + 1 + 4)
    expect(overlap.gap).toBe(Math.max(read - 3, 0))
    expect(overlap.doneB).toBe(11 + overlap.gap)
  }
  expect([39, 44, 46, 49, 50, 51].map((i) => traceFor(i).doneB)).toEqual([14, 18, 14, 14, 11, 11])
  expect(serialProfile.reduce((sum, [, n]) => sum + n, 0)).toBe(40)
})
test('normalize both machines to the same 30 examples to compare throughput', () => {
  const [a, b] = samples
  expect(pace(a, 1).elapsed).toBeLessThan(pace(b, 1).elapsed)
  expect(pace(a, 3)).toEqual({ amount: 30, elapsed: 30, perSecond: 1000 })
  expect(pace(b, 1)).toEqual({ amount: 30, elapsed: 15, perSecond: 2000 })
})
