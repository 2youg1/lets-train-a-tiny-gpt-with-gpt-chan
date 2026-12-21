// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import {
  pair,
  addReplies,
  loadSheet,
  answer,
  bids,
  picked,
  manifest,
  placements,
  type Weights,
} from '../src/content/uplink'

test('router on the two landings computes a restricted softmax before adding outputs', () => {
  expect(bids.ids).toEqual([0, 3])
  expect(bids.parts).toEqual([0.75, 0.25])
  expect(addReplies([6], [2], bids.parts)).toEqual([5])
  expect(picked.ids).toEqual([1, 2])
  expect(picked.parts).toEqual([0.6, 0.4])
  expect(answer[0]).toBeCloseTo(4)
  expect(answer[1]).toBeCloseTo(6)
  // INT ties use ascending desk index; no episode examples tie at the cutoff.
  const values = [1, 2, 6, 9, 11]
  for (const a of values)
    for (const b of values)
      for (const c of values)
        for (const d of values) {
          const masses: Weights = [a, b, c, d],
            top = pair(masses)
          const kept = masses.map((v, i) => (top.ids.some((x) => x === i) ? Math.exp(Math.log(v)) : 0))
          const sum = kept.reduce((x, y) => x + y)
          expect(top.parts[0] + top.parts[1]).toBeCloseTo(1)
          expect(top.parts[0]).toBeCloseTo(kept[top.ids[0]] / sum)
          expect(top.parts[1]).toBeCloseTo(kept[top.ids[1]] / sum)
          expect(Array.from(top.ids, (k) => masses[k])).toEqual([...masses].sort((x, y) => y - x).slice(0, 2))
        }
  expect(() => pair([0, 1, 1, 1])).toThrow()
  expect(() => addReplies([1], [1, 2], [0.2, 0.8])).toThrow()
})
test('each position gets two answers; local work counts as load but never as a delivery', () => {
  expect(loadSheet.letters.length).toBe(8)
  expect(loadSheet.loads).toEqual([2, 1, 3, 2])
  expect(loadSheet.busiest).toEqual([2])
  expect(loadSheet.letters.filter((x) => x.across).map((x) => [x.glyph, x.desk, x.from])).toEqual([
    ['小', 2, '楼上'],
    ['回', 3, '楼上'],
    ['家', 0, '楼下'],
  ])
  expect(loadSheet.deliveries).toEqual([1, 5, 7])
  expect(manifest(placements.slice(2)).deliveries.length).toBe(2)
  for (const [i] of placements.entries()) {
    const byGlyph = loadSheet.letters.filter((l) => l.i === i)
    expect(byGlyph).toHaveLength(2)
    expect(byGlyph[0].weight + byGlyph[1].weight).toBeCloseTo(1)
  }
})
