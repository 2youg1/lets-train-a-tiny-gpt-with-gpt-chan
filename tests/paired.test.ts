// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import {
  after,
  batches,
  before,
  cover,
  examples,
  match,
  orderB,
  pilot,
  repeat,
  scatter,
  signal,
  trial,
  truth,
} from '../src/content/paired'
import { chapters } from '../src/book'
import { threshold } from '../src/content/recordBook'

test('the same first three pairings extend to the pilot. Independent confirmation excludes zero', () => {
  expect(match.map((j) => orderB[j])).toEqual([0, 1, 2])
  expect(before.map((a, i) => a - after[i])).toEqual([2, 3, -1, 2, 1])
  expect(pilot).toHaveLength(5)
  expect(trial.mean).toBeCloseTo(1.4)
  expect(trial.lower).toBeCloseTo(-0.48)
  expect(trial.upper).toBeCloseTo(3.28)
  expect(trial.se).toBeCloseTo(0.678, 3)
  expect(repeat.mean).toBeCloseTo(1.6)
  expect(repeat.lower).toBeCloseTo(0.76)
  expect(repeat.upper).toBeCloseTo(2.44)
  expect(repeat.df).toBe(9)
})
test('equal means can hide a twentyfold difference in dispersion', () => {
  const [a, b] = examples.map(scatter)
  expect(a.mean).toBe(2)
  expect(a.mean).toBe(b.mean)
  expect(b.residuals).toEqual([20, -20])
  expect(b.squares).toEqual([400, 400])
  expect(a.sd).toBeCloseTo(Math.SQRT2)
  expect(b.sd).toBeCloseTo(20 * a.sd)
  expect(b.se).toBe(20)
})
test('simulated coverage derives from all 100 intervals. Changing seeds changes the misses', () => {
  const counts = batches.map((seed) => {
    const { cases, count } = cover(seed)
    expect(cases).toHaveLength(100)
    expect(count).toBe(cases.filter((c) => c.lower <= truth && c.upper >= truth).length)
    return count
  })
  expect(counts).toEqual([96, 95, 94, 95])
  const readout = chapters[13].lines[196].text
  const misses = counts.map((n) => '漏了' + '零一二三四五六七八九十'[100 - n] + '次')
  expect(readout).toContain('头一批' + misses[0] + '，第二批' + misses[1])
  expect(cover(batches[0]).count).toBe(counts[0])
})
test('same five-run mean, different left-tail p values. Fixtures from scipy.stats.t.cdf(t, 4)', () => {
  for (const [i, p] of [0.2592592592592767, 0.02371032779216585, 0.002406339165024437].entries()) {
    const s = signal(i)
    expect(s.losses).toHaveLength(5)
    expect(s.mean).toBeCloseTo(threshold - 0.001, 12)
    expect(s.p).toBeCloseTo(p, 10)
    expect(s.p < 0.01).toBe(i === 2)
  }
})
