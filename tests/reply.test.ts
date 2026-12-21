// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import {
  replies,
  seats,
  nearestRank,
  waitingRoom,
  verifyDraft,
  pocket,
  answerOnPaper,
} from '../src/content/reply'

test('One output has no interval. Fixed batch exercise has just one solution.', () => {
  const one = replies(1, 1, 1)
  expect(one.itl).toBeNull()
  expect(one.total).toEqual(one.ttft)
  const fits = []
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const d = replies(i, j)
      expect(d.intervals).toBe(9)
      expect(d.ms[0]).toBe(d.ttft)
      expect((d.ms.at(-1)! - d.ttft) / 9).toEqual(d.itl!)
      if (d.ttft <= 150 && d.itl! <= 25 && d.rate >= 115) fits.push([d.count, d.wait, d.total])
    }
  expect(fits).toEqual([[4, 0, 332]])
  expect(() => replies(0, 0, 0)).toThrow()
})

test('A free seat can start another sequence without duplicating output', () => {
  for (const refill of [true, false]) {
    const d = seats(refill)
    expect(d.frames.length).toBe(refill ? 6 : 7)
    expect(d.idle).toBe(refill ? 2 : 4)
    for (const [j, who] of d.jobs.entries()) {
      expect(d.frames.flat().filter((s) => s === who).length).toEqual(d.sizes[j])
      expect(d.frames[d.ends[j] - 1]).toContain(who)
    }
    expect(d.frames[1][1]).toBe(refill ? '丙' : '')
  }
})
test('Three equal averages conceal a changing tail and even a better P95', () => {
  const a = [0, 1, 2].map(waitingRoom)
  expect(a.map((r) => r.mean)).toEqual([180, 180, 180])
  expect(a.map((r) => r.p95)).toEqual([180, 1100, 100])
  expect(a.map((r) => r.p99)).toEqual([180, 1100, 2100])
  const sample = [60, 30, 20, 10, 40]
  expect(nearestRank(sample, 95)).toEqual({ rank: 5, value: 60 })
  expect(sample[0]).toBe(60)
  expect(() => nearestRank([], 95)).toThrow()
})
test('A speculative block accepts the common prefix and one verified token', () => {
  for (const k of [0, 1, 2]) {
    const r = verifyDraft(k)
    expect(r.accepted).toBe([2, 0, 6][k])
    expect(r.emitted).toBe(['好。一', '好', '好。一起走。终'][k])
    expect(r.emitted).toBe((answerOnPaper + '终').slice(0, r.accepted + 1))
    expect(r.complete).toBe(k === 2)
  }
  expect(verifyDraft(0).discard).toEqual('天见。')
})
test('Four-bit integer bins, extra scales and absolute rounding errors', () => {
  for (const n of [4, 8] as const)
    for (const g of [4, 8] as const) {
      const d = pocket(n, g)
      expect(d.high - d.low + 1).toBe(2 ** n)
      expect(d.bytes).toBe(n)
      expect(d.scales).toBe(8 / g)
      for (const r of d.rows) {
        expect(Number.isInteger(r.code)).toBe(true)
        expect(r.error).toBeLessThanOrEqual(r.scale / 2 + 1e-8)
        expect(r.approx).toEqual(r.code * r.scale)
      }
    }
  expect(pocket(4, 4).rows[4].scale).toBeCloseTo(0.04)
  expect(pocket(4, 8).rows[4].scale).toBeCloseTo(0.2)
  expect(pocket(4, 4).rows[4].error).toBeLessThan(pocket(4, 8).rows[4].error)
})
