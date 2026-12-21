// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { attend, keys, placement, words, sentence } from '../src/content/attention'

test('the tea in four dishes follows the exact two-component attention exercise', () => {
  for (let a = -4; a <= 4; a += 0.5)
    for (let b = -4; b <= 4; b += 0.5)
      for (let t = 0; t < sentence.length; t++) {
        const { weights, allowed, dot, exponential, total, parts, result } = attend([a, b], t)
        expect(weights.reduce((x, y) => x + y, 0)).toBeCloseTo(1, 12)
        const d = keys.map((k) => k[0] * a + k[1] * b)
        expect(dot).toEqual(d)
        expect(result[0]).toBeCloseTo(weights[0] + weights[2], 10)
        expect(result[1]).toBeCloseTo(weights[1] + 2 * weights[2] - weights[3], 10)
        expect(parts[2][1]).toBeCloseTo(2 * weights[2], 10)
        d.forEach((x, i) => {
          if (i > t) {
            expect(allowed[i]).toBe(-Infinity)
            expect(weights[i]).toBe(0)
          } else {
            expect(exponential[i]).toBeCloseTo(Math.exp(x / Math.sqrt(2)), 9)
            expect(weights[i]).toBeCloseTo(exponential[i] / total, 9)
          }
        })
      }
  expect(attend([2.5, 0]).weights[2]).toBeCloseTo(0.729623, 5)
  expect(attend([0, 0]).weights).toEqual([0.25, 0.25, 0.25, 0.25])
  expect(attend([3, 0]).weights[2]).toBeGreaterThan(0.7)
})

test('two wishes share positions, the same word can switch places', () => {
  expect(words.map(placement)).toEqual(['[1, 1]', '[2, 2]', '[3, 3]'])
  expect([...words].reverse().map(placement)).toEqual(['[3, 1]', '[2, 2]', '[1, 3]'])
  expect(placement('等', -1)).toBe('[2, ?]')
})
