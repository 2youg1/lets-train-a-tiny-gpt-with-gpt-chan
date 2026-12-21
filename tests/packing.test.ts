// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { example, pack, segment, sayings, capacity, occupied, padding } from '../src/content/packets'

test('the four independent notes cost 16 places with padding or 12 when paired in either order', () => {
  expect(padding).toBe(4)
  expect(occupied).toBe(12)
  expect(pack([])).toEqual([])
  expect(() => pack([1, 1])).toThrow()
  expect(() => pack([4])).toThrow()
  expect(() => pack([-1])).toThrow()
  let pairs = 0
  function permute(ids: number[]) {
    if (ids.length < sayings.length) {
      sayings.forEach((_, i) => {
        if (!ids.includes(i)) permute([...ids, i])
      })
      return
    }
    const trays = pack(ids)
    expect(trays.flatMap((t) => t.cells.map((c) => c.token)).join('')).toBe(
      ids.map((i) => sayings[i]).join(''),
    )
    if (trays.length === 2) pairs++
    for (const { cells, mask, bounds, ids: row } of trays) {
      expect(cells.length).toBeLessThanOrEqual(capacity)
      expect(bounds[0]).toBe(0)
      expect(bounds.at(-1)).toEqual(cells.length)
      row.forEach((id, k) => {
        const personal = [...sayings[id]]
        const start = bounds[k]
        personal.forEach((token, i) => {
          expect(cells[start + i]).toEqual({ token, source: k, position: i, target: personal[i + 1] ?? null })
          expect(cells.filter((_, j) => mask[start + i][j]).map((c) => c.token)).toEqual(
            personal.slice(0, i + 1),
          )
        })
      })
    }
  }
  permute([])
  expect(pairs).toBe(8)
  expect(example[0].bounds).toEqual([0, 2, 6])
  expect(example[1].bounds).toEqual([0, 3, 6])
})
test('zeroing cross-example targets is separate from blocking attention', () => {
  expect(() => segment([''])).toThrow()
  const { cells, mask, bounds } = segment(['🐋', '小红', '回家'])
  expect(bounds).toEqual([0, 1, 3, 5])
  expect(cells.map((c) => c.target)).toEqual([null, '红', null, '家', null])
  expect(mask[3]).toEqual([false, false, false, true, false])
  expect(mask[4]).toEqual([false, false, false, true, true])
})
