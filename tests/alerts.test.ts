// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { cell, cellCodes, score, risk, late, hundred, silent, cutoffs } from '../src/content/alerts'

test('rows ask about the alert, columns ask about the train', () => {
  expect(cellCodes[cell(true, true)]).toBe('TP')
  expect(cellCodes[cell(true, false)]).toBe('FP')
  expect(cellCodes[cell(false, true)]).toBe('FN')
  expect(cellCodes[cell(false, false)]).toBe('TN')
  for (const { tp, tn, fp, fn } of [hundred, silent]) {
    expect(tp + fn).toBe(10)
    expect(tp + tn).toBe(90)
    expect(tp + tn + fp + fn).toBe(100)
  }
  expect(hundred.tp + hundred.fp).toBe(12)
  expect(hundred.tp).toBe(6)
  expect(silent.tp + silent.fp).toBe(0)
})

test('the score cutoff includes ties and recalls never fall with a lower cutoff', () => {
  let prev = score(101)
  expect(prev.precision).toBeNaN()
  expect(prev.recall).toBe(0)
  const possible: number[] = []
  for (let cutoff = 100; cutoff >= 0; cutoff--) {
    const now = score(cutoff)
    const ids = risk.flatMap((s, i) => (s >= cutoff ? [i] : []))
    expect(now.sent).toBe(ids.length)
    expect(now.tp).toBe(ids.filter((i) => late[i]).length)
    expect(now.tp + now.fn).toBe(4)
    expect(now.fp + now.tn).toBe(8)
    expect(now.recall).toBeGreaterThanOrEqual(prev.recall)
    expect(now.fp).toBeGreaterThanOrEqual(prev.fp)
    if (now.cost <= 2) possible.push(cutoff)
    prev = now
  }
  expect(possible).toEqual(Array.from({ length: 14 }, (_, i) => 46 - i))
  expect(cutoffs.map((c) => score(c).precision)).toEqual([1, 2 / 3, 3 / 4, 4 / 6])
  expect(score(65).recall).toBe(0.75)
  expect(score(45).cost).toBe(2)
})
