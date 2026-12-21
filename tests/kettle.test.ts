// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { measureCup, reluPath, pairOf, normPairs } from '../src/content/kettle'
test('the two numerators, average of squares and order of normalization match the notes in chapter five', () => {
  const a = measureCup([1, 3], false)
  expect(a.squares).toEqual([1, 9])
  expect(a.meanSquare).toBe(5)
  expect(a.result[0]).toBeCloseTo(1 / Math.sqrt(5), 5)
  expect(pairOf(a.result)).toBe('[0.447, 1.342]')
  const b = measureCup([1, 3], true)
  expect(b.mean).toBe(2)
  expect(b.adjusted).toEqual([-1, 1])
  expect(b.meanSquare).toBe(1)
  expect(b.result[1]).toBeCloseTo(1, 4)
  expect(pairOf(b.result)).toBe('[−1, 1]')
  for (const pair of normPairs) {
    for (const centered of [false, true]) {
      const { result, divisor } = measureCup(pair, centered)
      expect(divisor).toBeGreaterThan(0)
      expect(result.every(Number.isFinite)).toBe(true)
      if (centered) expect(result[0] + result[1]).toBeCloseTo(0, 7)
    }
  }
  expect(pairOf(measureCup([3, 4], false).result)).toBe(pairOf(measureCup([30, 40], false).result))
  expect(measureCup([2, 2], true).result).toEqual([0, 0])
  expect(measureCup([0, 0], false).result).toEqual([0, 0])
})
test('the optional gate makes a difference only where multiplying by six would give a negative result', () => {
  for (let x = -5; x <= 5; x++) {
    const p = reluPath(x)
    expect(p.direct).toBe(6 * x)
    expect(p.out).toBe(x < 0 ? 0 : p.direct)
    expect(p.active).toBe(Math.max(0, 2 * x))
  }
})
