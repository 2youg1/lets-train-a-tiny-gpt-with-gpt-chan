// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { decoding, commonPrefix, revised, blocks, arrangement, allocation } from '../src/content/cache'

test('A prefill already yields a token. The last sampled position has not yet been read.', () => {
  expect(decoding(4, 3)).toEqual({
    steps: [
      { context: 4, reused: 0, fresh: 4 },
      { context: 5, reused: 4, fresh: 1 },
      { context: 6, reused: 5, fresh: 1 },
    ],
    total: 15,
    cached: 6,
  })
  expect(decoding(4, 1).cached).toBe(4)
  const possible = []
  for (let p = 1; p <= 8; p++)
    for (let n = 1; n <= 6; n++) {
      const row = decoding(p, n)
      if (row.total === 26 && row.cached === 8) possible.push([p, n])
      expect(row.cached).toBe(p + n - 1)
      expect(row.total).toBe((n * (2 * p + n - 1)) / 2)
    }
  expect(possible).toEqual([[5, 4]])
  expect(() => decoding(0, 1)).toThrow()
})

test('All-layer reuse stops at the first change even when a later character matches', () => {
  expect(commonPrefix([...'下周六去看灯'], [...'下周六去买灯。'])).toBe(4)
  expect(revised(0).keep).toBe(5)
  expect(revised(1)).toEqual({ old: [...'今晚七点见'], revised: [...'今晚八点见'], keep: 2 })
  expect(commonPrefix([...'晚'], [...'今'])).toBe(0)
  expect(commonPrefix([...'今晚七点'], [...'今晚七点见'])).toBe(4)
  expect(commonPrefix([], [...'今晚'])).toBe(0)
})
test('Page reuse preserves logical order and never reads the released block', () => {
  expect(blocks(0).kept).toBe(0)
  expect(blocks(1).a).toBe('今晚')
  expect(blocks(2).b).toBe('风从')
  expect(blocks(3).ids.甲).toEqual([0, 2])
  expect(blocks(3).ids.乙).toEqual([1])
  expect(blocks(4).b).toBe('')
  expect(blocks(4).pages[1]).toEqual({ owner: '', chars: '' })
  expect(blocks(5).ids.甲).toEqual([0, 2, 1])
  expect(blocks(5).a).toBe('今晚七点见')
  expect(
    blocks(5)
      .pages.map((s) => s.chars)
      .join(''),
  ).toBe('今晚见七点')
})
test('KV head count controls the size of each token. Query heads remain independent.', () => {
  expect(allocation()).toEqual({ unit: 256, perToken: 4096, perHead: 16777216, bytes: 16777216, mib: 16 })
  expect(allocation(4096, 8).mib).toBe(128)
  expect(allocation(4096, 4).mib).toBe(64)
  expect(allocation(8192, 4, 2).mib).toBe(256)
  expect(arrangement(4, 2)).toEqual({
    style: 'GQA',
    each: 2,
    bundles: [
      [1, 2],
      [3, 4],
    ],
  })
  expect(arrangement(4, 4).style).toBe('MHA')
  expect(arrangement(4, 1).style).toBe('MQA')
  for (const heads of [1, 2, 4, 8])
    expect(arrangement(8, heads).bundles.flat()).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(() => arrangement(8, 3)).toThrow()
})
