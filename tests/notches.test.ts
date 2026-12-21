// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { block, snapped, tailor, halves, beforeCut, smallest, bits } from '../src/content/notches'

test('signed INT4 clips outside the endpoints, and resolves halfway values to even on both sides of zero', () => {
  const p = block(tailor, 2)
  expect(p.row.map((x) => x.q)).toEqual([-2, -2, 5, 7])
  expect(p.recovered).toEqual([-4, -4, 10, 14])
  expect(p.clipped).toBe(1)
  expect(p.loss).toBeCloseTo(5.6, 9)
  for (const s of [0.25, 1, 2, 8, 16]) {
    for (let i = -8; i <= 7; i++) {
      expect(snapped(i * s, s)).toEqual({ raw: i, cut: false, q: i, back: i * s, err: 0 })
      if (i < 7) {
        const n = snapped((i + 0.5) * s, s)
        expect(n.q % 2 === 0).toBe(true)
        expect(n.err).toBe(s / 2)
      }
    }
  }
  expect(snapped(-0.125, 1).back).toBe(0)
  expect(snapped(-17, 2)).toMatchObject({ cut: true, q: -8, back: -16 })
  for (const invalid of [0, -1, NaN, Infinity]) expect(() => snapped(7, invalid)).toThrow()
})
test('a finer scale for the first block saves three small values, at the cost of one extra FP16 scale', () => {
  expect(smallest(beforeCut)).toBe(8)
  expect(block(beforeCut, 8).recovered).toEqual([0, 0, 0, 8, -56, 8, 32, 56])
  expect(block(beforeCut, 8).loss).toBe(9)
  expect(halves.map(smallest)).toEqual([1, 8])
  expect(halves.flatMap((row) => block(row, smallest(row)!).recovered)).toEqual(beforeCut)
  expect([bits(8, 1), bits(8, 2)]).toEqual([48, 64])
})
