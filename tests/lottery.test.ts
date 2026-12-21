// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import {
  add,
  afterNap,
  eveningDraw,
  opening,
  drawing,
  firstSerial,
  nextSerial,
  newSerial,
  reconcile,
} from '../src/content/lottery'
test('independent redraw on rejection has the exact target law including new words or no overlap', () => {
  const rows: number[][] = []
  for (let a = 0; a <= 7; a++) for (let b = 0; b <= 7 - a; b++) rows.push([a, b, 7 - a - b])
  for (const q of rows)
    for (const p of rows) {
      const t = reconcile(q, p)
      const scaled = p.map(() => 0)
      const repeats = t.missing || 1
      for (let i = 0; i < q.length; i++)
        for (let n = 1; n <= q[i]; n++) {
          if (t.accept(i, n)) scaled[i] += repeats
          else for (let k = 1; k <= repeats; k++) scaled[t.replace(k)]++
        }
      expect(scaled).toEqual(p.map((n) => n * repeats))
      expect(t.missing + add(t.keep)).toBe(7)
    }
})
test('first wrong prefix cancels the rest even if that word is very likely', () => {
  expect(opening.keep).toEqual([3, 3, 1])
  expect(opening.spare).toEqual([0, 1, 2])
  expect(drawing.keep).toEqual([2, 2, 2, 0])
  expect(drawing.spare).toEqual([1, 0, 1, 2])
  expect(drawing.accept(1, firstSerial)).toBe(true)
  expect(afterNap.accept(1, nextSerial)).toBe(false)
  expect(afterNap.spare).toEqual([1, 0, 2])
  expect(afterNap.replace(newSerial)).toBe(2)
  expect(eveningDraw).toBe('睡到')
})
test('no division by zero, phantom vocabulary items or malformed slips', () => {
  for (const bad of [[1, 2], [1], [-1, 5], [0.5, 3.5], [4, Infinity], [NaN, 4], []])
    expect(() => reconcile([3, 1], bad)).toThrow()
  expect(() => reconcile([0], [0])).toThrow()
  expect(() => drawing.accept(3, 1)).toThrow()
  expect(() => drawing.accept(1, 7)).toThrow()
  expect(() => drawing.accept(1, 0)).toThrow()
  expect(() => reconcile([1], [1]).replace(1)).toThrow()
  expect(() => afterNap.replace(4)).toThrow()
})
