// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import {
  lengthOf,
  shorten,
  lostDirection,
  dial,
  ceiling,
  mistaken,
  restoredFirst,
  familiar,
  clippedSteps,
} from '../src/content/shorten'
import { cue, route } from '../src/book'
import { largePrint } from '../src/content/largePrint'

test('the radius constrains a whole vector while preserving its direction and respecting smaller gradients', () => {
  expect(lengthOf([5, 5])).toBeGreaterThan(ceiling)
  expect(familiar.step).toEqual([3, 4])
  expect(dial.step).toEqual([4, 3])
  expect(clippedSteps).toEqual([
    { length: 7, factor: 0.5, step: [1, -1.5, 3] },
    { length: 1, factor: 1, step: [0.6, -0.8, 0] },
  ])
  expect(shorten([0, 0, 0], 3.5).step).toEqual([0, 0, 0])
  expect(shorten([3, -4], 5).factor).toBe(1)
  expect(() => shorten([Infinity, 0], 5)).toThrow()
  for (let i = -10; i <= 10; i++)
    for (let j = -10; j <= 10; j++) {
      const { length, step } = shorten([i, j], 5)
      expect(lengthOf(step)).toBeCloseTo(Math.min(length, 5), 10)
      expect(i * step[1] - j * step[0]).toBeCloseTo(0, 9)
    }
})
test('clipping an unscaled gradient preserves four times the signal of the reversed order in this example', () => {
  expect(restoredFirst).toEqual({ scaled: [24, 32], first: [6, 8], last: [3, 4], weights: [8.5, 8] })
  expect(mistaken).toEqual({ scaled: [24, 32], first: [3, 4], last: [0.75, 1], weights: [9.625, 9.5] })
})

test('the thread shows a question until it has been measured, and the answer waits for the diagram', () => {
  for (const i of [203, 204, 205, 206, 207, 208, 209]) {
    const m = { c: 10, i, lap: 1 as const }
    const offset = route.extra(m)!.offset
    const id = cue(m).art
    const p = largePrint(id, i)
    expect(id).toBe(i === 204 ? 'stringtight' : 'pointcard')
    expect(lostDirection(offset)!.join('')).toContain(
      ['直线长几格', '七格多一点', '7.07', '方角', '朝哪边', '一样多', '方向变了'][i - 203],
    )
    if (i === 204) {
      expect(p).toBeUndefined()
      continue
    }
    expect(JSON.stringify(p).includes('7.07')).toBe(i > 204)
    expect(JSON.stringify(p).includes('正方形')).toBe(i >= 206)
    expect(!!p?.aside).toBe(i >= 208)
  }
  expect(cue({ c: 10, i: 250, lap: 1 }).art).toEqual('brushedtwice')
})
