// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { cue } from '../src/book'
import { weatherAt } from '../src/weather'

const here = (r: number, i: number) =>
  weatherAt(cue({ c: Math.min(15, r), i, lap: r === 16 ? 2 : 1 }).art, r, i)
test('The rain and the last drop into the cup are separate beats', () => {
  for (const i of [49, 50, 51, 52, 53, 60, 61, 62, 63, 64, 65, 66, 67]) {
    const [rain, light] = here(16, i)
    expect(rain).toBeGreaterThan(0)
    expect(light).toBe(0)
  }
  for (const i of [54, 55, 56, 57, 58, 59, 68, 69, 70, 71, 72, 73, 74, 75, 82, 92]) {
    expect(here(16, i)).toEqual([0, 0, 0, 0])
  }
})
test('No floating highlights over the train, the blackout or paper exercises', () => {
  for (const [r, i] of [
    [0, 19],
    [4, 97],
    [4, 108],
    [4, 112],
    [4, 120],
    [15, 22],
    [15, 24],
  ]) {
    const [rain, light] = here(r, i)
    expect(rain).toBeGreaterThan(0)
    expect(light).toBe(0)
  }
  for (const [r, i] of [
    [4, 123],
    [4, 130],
    [4, 150],
    [4, 220],
    [4, 262],
    [4, 280],
    [14, 192],
    [15, 0],
    [16, 0],
  ]) {
    expect(here(r, i)).toEqual([0, 0, 0, 0])
  }
  expect(here(4, 268)[1]).toBeGreaterThan(0)
  expect(here(4, 112)[3]).toBeGreaterThan(here(4, 121)[3])
})
