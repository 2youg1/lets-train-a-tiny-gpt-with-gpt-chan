// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { combined, twoMeans, tray, trayLimit, readingRace, portions } from '../src/content/trays'
test('the seventh plate is the first to overflow. Releasing activations works within a step', () => {
  expect(trayLimit).toBe(6)
  expect(tray(6, 1, 1).fits).toBe(true)
  expect(tray(7, 1, 1).free).toBe(-2)
  expect(tray(4, 2, 1)).toEqual({ memory: 16, fits: true, global: 8, free: 4 })
  const plans = portions
    .flatMap((m) => portions.map((r) => ({ r, m, ...tray(m, r, 8) })))
    .filter((p) => p.fits && p.global === 128)
  expect(plans.map((p) => p.r)).toEqual([16, 8, 4])
  expect(plans[2].m).toBe(4)
})
test('weighted gradients give each scored token one vote and skip empty groups', () => {
  expect(combined(twoMeans)).toBe(1.5)
  expect(
    combined([
      { count: 3, average: 1 },
      { count: 3, average: 3 },
    ]),
  ).toBe(2)
  expect(
    combined([
      { count: 0, average: 2 },
      { count: 1, average: 3 },
    ]),
  ).toBe(3)
  expect(combined([])).toBe(null)
})
test('a slower rate can reach the same score sooner in the worked example', () => {
  expect(readingRace.map((r) => r.count / r.rate)).toEqual([180, 150])
})
