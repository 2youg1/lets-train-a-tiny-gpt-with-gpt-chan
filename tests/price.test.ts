// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { letters, account, perByte, cut, call, wait, together, bytes } from '../src/content/letterscore'
import { largePrint } from '../src/content/largePrint'
import { cue, following, plates, route, say, type Mark } from '../src/book'
import { lettering } from '../src/lettering'
import { gesture } from '../src/direction'

test('changing the unit reverses the ranking and equal strings round-trip to equal bytes', () => {
  for (const sample of [cut, call]) {
    const [a, b] = together(sample)
    expect(a.average).toBeLessThan(b.average)
    expect(a.bpb).toBeGreaterThan(b.bpb)
    for (const row of sample) {
      const native = account(row)
      const nats = row.reduce((s, [, p]) => s - Math.log(p), 0) / row.length
      expect(perByte(row.length, nats, native.bytes)).toBeCloseTo(native.bpb, 10)
      expect(bytes(letters(row))).toEqual([...Buffer.from(letters(row))])
    }
  }
  expect(bytes('焙')).toEqual([231, 132, 153])
  expect(bytes('小红！')).toHaveLength(9)
  expect(bytes(letters(call[1]))).toHaveLength(7)
  expect(together(cut).map((r) => r.total)).toEqual([8, 6])
  expect(together(cut).map((r) => r.bpb)).toEqual([2 / 3, 1 / 2])
  const bundle = together(call, wait)
  expect(bundle.map((r) => r.bpb)).toEqual([7 / 16, 8 / 16])
  expect(bundle[0].bpb).not.toBe((account(call[0]).bpb + account(wait[0]).bpb) / 2)
  expect(() => together([call[0], wait[1]])).toThrow()
  expect(() => together([[['x', 1]], [['x', 0]]])).toThrow()
  expect(() => together([[], []])).toThrow()
})

test('the last card and the Thursday visit are withheld until their cues', () => {
  const m = (t: number): Mark => ({ c: 7, i: route.entry(7)!.first + t, lap: 1 })
  expect(lettering('frontsign', m(15))).toBe('')
  for (let k = 0; k < 3; k++) {
    expect(cue(m(111 + k)).art).toBe('frontsign')
    expect(lettering('frontsign', m(111 + k))).toBe(String(111 + k))
    expect(gesture(m(111 + k))?.[0]).toBe((['dropSmall', 'dropRed', 'dropHomeward'] as const)[k])
  }
  expect(lettering('askthedragon', m(130))).toBe('')
  expect(lettering('askthedragon', m(131))).toBe('131')
  expect(say(m(131)).text).toContain('周五')
  expect(say(m(135)).text).toContain('礼拜四')
})

test('the opening title follows the scissors but the fourth character still waits', () => {
  const m = (i: number): Mark => ({ c: 7, i, lap: 1 })
  expect(cue(m(252)).art).toBe('frontsign')
  for (const [choice, count] of [4, 2, 1].entries()) {
    const trail = following({ ...m(169), choice })!.trail
    const here = (i: number) => ({ ...m(i), trail })
    expect(lettering('frontsign', here(252))).toBe('opening' + count)
    expect(lettering('frontsign', here(253))).toBe('111')
    expect(lettering('frontsign', here(265))).toBe('123')
    if (choice === 1) expect(say(here(172)).text).toContain('换一下')
    if (choice === 2) expect(say(here(252)).text).toContain('全亮了')
  }
  expect(lettering('frontsign', m(252))).toBe('opening2')
  expect(plates.bytedrawer).toBe('焙字的三个字节')
  expect(largePrint('bytedrawer', 221)).toBeUndefined()
  expect(largePrint('bytedrawer', 222)?.paths?.map((x) => x.body)).toEqual([
    '11100111',
    '10000100',
    '10011001',
  ])
  expect(largePrint('bytedrawer', 223)?.aside).toBeUndefined()
  expect(largePrint('bytedrawer', 224)?.aside).toContain('八个格子')
})
