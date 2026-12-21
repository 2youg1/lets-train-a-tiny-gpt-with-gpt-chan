// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import {
  firstSum,
  nextSum,
  fullRow,
  answer,
  summarize,
  merge,
  drops,
  causalGrid,
  type Pair,
} from '../src/content/stream'

test('the two rice crackers can be rescaled without changing their average', () => {
  for (const k of [1, 2, 4]) {
    const full = drops(k, false),
      small = drops(k, true)
    expect(full.output).toBeCloseTo(small.output, 13)
    expect(small.left).toBeCloseTo(1 / k, 13)
    expect(small.right).toBe(1)
  }
  expect(drops(2, false)).toMatchObject({ left: 1, right: 2, denominator: 3, numerator: 15, output: 5 })
})
test('the figures on the back of her hand are the first block totals', () => {
  expect(firstSum).toEqual({ max: 1, numerator: 6, denominator: 2 })
  expect(nextSum.numerator).toBe(12)
  const correct = merge(firstSum, nextSum)
  expect(correct.oldScale).toBeCloseTo(0.5)
  expect(correct.numerator).toBeCloseTo(fullRow.numerator)
  expect(correct.denominator).toBeCloseTo(fullRow.denominator)
  expect(correct.output).toBe(answer)
  expect(answer).toBe(5)
  for (let tick = 0; tick <= 10; tick++) {
    const out = merge(firstSum, nextSum, tick / 10).output
    expect(Math.sign(out - answer)).toBe(Math.sign(5 - tick))
  }
})
test('division is postponed until all blocks, including lower-scored late arrivals, are merged', () => {
  const row: Pair[] = [
    [10000, 30],
    [-1, 2],
    [10002, 4],
    [10000, 8],
    [10001, -30],
    [9999, 5],
  ]
  const reference = summarize(row)
  for (let i = 1; i < row.length; i++) {
    const a = summarize(row.slice(0, i)),
      b = summarize(row.slice(i))
    for (const r of [merge(a, b), merge(b, a)]) {
      expect(r.max).toBe(10002)
      expect(r.denominator).toBeCloseTo(reference.denominator, 12)
      expect(r.numerator).toBeCloseTo(reference.numerator, 12)
    }
  }
})
test('a causal window changes which pairs participate, a tile does not', () => {
  const n = (size: number, width?: number) => causalGrid(size, width).flat().filter(Boolean).length
  expect(n(4)).toBe(10)
  expect(n(8)).toBe(36)
  expect(n(8, 2)).toBe(15)
  expect(n(8, 4)).toBe(26)
})
