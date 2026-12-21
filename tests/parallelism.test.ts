// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import {
  buckets,
  deal,
  placeBuses,
  pairOfBuses,
  unequal,
  slips,
  round,
  pipeline,
} from '../src/content/parallelism'

test('Eight pages can be balanced, repeated or concentrated', () => {
  for (const n of [4, 8] as const) {
    const d = deal('even', n)
    expect(d.unique).toBe(8)
    expect(d.longest).toBe(8 / n)
    expect(deal('repeat', n).unique).toBe(8 / n)
    expect(deal('pile', n).unique).toBe(8)
    expect(deal('pile', n).longest).toBeGreaterThan(d.longest)
  }
  expect(deal('pile', 8).cards).toEqual([[1, 7, 8], [2], [3], [4], [5], [6], [], []])
  expect(deal('repeat', 8).repeats).toBe(7)
})
test('Four slips gather the reduced slices without adding them again', () => {
  expect(round('local').received).toEqual(slips)
  expect(round('scatter').received).toEqual([
    [20, null, null, null],
    [null, 6, null, null],
    [null, null, 8, null],
    [null, null, null, 4],
  ])
  expect(round('gather').received).toEqual(round('reduce').received)
  for (const row of round('reduce').received) expect(row).toEqual([20, 6, 8, 4])
  expect(unequal(1, 3)).toEqual({ count: 4, sum: 20, fair: 5, naive: 4 })
  expect(unequal(2, 2).fair).toBe(4)
  expect(unequal(3, 1).fair).toBe(3)
})
test('Launch delay offsets gains from smaller buckets', () => {
  expect(([1, 2, 4] as const).map((size) => placeBuses(size).free)).toEqual([14, 12, 14])
  for (const size of [1, 2, 4] as const) {
    const { rides } = placeBuses(size)
    let through = 0
    for (const r of rides) {
      expect(r.start).toBeGreaterThanOrEqual(r.ready)
      expect(r.start).toBeGreaterThanOrEqual(through)
      expect(r.end - r.start).toBe(size + 2)
      through = r.end
    }
  }
  const passes: number[] = []
  for (let i = 0; i <= 10; i++) {
    const d = pairOfBuses(i)
    if (d.possible && d.done === 12) passes.push(i)
    expect(d.startSecond).toBe(Math.max(buckets[1].ready, i + buckets[0].time))
  }
  expect(passes).toEqual([4, 5])
  expect(pairOfBuses(4).saved).toBe(5)
  expect(pairOfBuses(10).saved).toBe(0)
})
test('The two stages of a forward pipeline fill and drain in order', () => {
  expect(pipeline()).toEqual([
    [1, 2, 3, null],
    [null, 1, 2, 3],
  ])
  for (let count = 1; count <= 5; count++) {
    const [first, last] = pipeline(2, count)
    expect(first).toHaveLength(count + 1)
    expect(first.slice(0, count)).toEqual(last.slice(1))
    expect(first[count]).toBeNull()
    expect(last[0]).toBeNull()
  }
})
