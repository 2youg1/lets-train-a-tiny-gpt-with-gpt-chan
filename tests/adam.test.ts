// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { footfalls, turningPath } from '../src/labs/adam'
import { RainModel } from '../src/labs/firstModel'

test('The two accounts reproduce real parameter changes in the miniature decoder', () => {
  const net = new RainModel()
  const params = net['params']
  const names = params
    .map((p) =>
      [0, Math.floor(p.data.length / 2), p.data.length - 1].map((k) => ({
        p,
        k,
        initial: p.data[k],
        gradients: [] as number[],
      })),
    )
    .flat()
  for (let step = 0; step < 5; step++) {
    const old = names.map(({ p, k }) => p.m[k])
    net.train(1)
    for (let n = 0; n < names.length; n++) {
      const { p, k, initial, gradients } = names[n]
      gradients.push((p.m[k] - 0.9 * old[n]) / 0.1)
      const mark = footfalls(gradients).at(-1)!
      expect(mark.second).toBeCloseTo(p.v[k], 13)
      expect(mark.first).toBeCloseTo(p.m[k], 13)
      expect(initial + mark.distance).toBeCloseTo(p.data[k], 10)
    }
  }
})
test('The direction can disagree with the current slope, and the scale has no sign', () => {
  const steps = footfalls(turningPath)
  expect(steps[0].direction).toBeCloseTo(2)
  expect(steps[0].scale).toBeCloseTo(2)
  expect(steps.at(-1)!.move).toBeLessThan(0)
  expect(footfalls(turningPath, { beta1: 0 }).at(-1)!.move).toBeGreaterThan(0)
  expect(footfalls([0, 0, 0, 0]).every((n) => n.move === 0)).toBe(true)
  const swung = footfalls([2, -2, 2, -2])
  expect(swung.at(-1)!.scale).toBeCloseTo(2)
  expect(Math.abs(swung.at(-1)!.direction)).toBeLessThan(0.11)
  for (const k of [1, 10]) {
    const upper = footfalls(turningPath.map((g) => g * k)).at(-1)!
    expect(upper.move).toBeCloseTo(steps.at(-1)!.move, 8)
    expect(upper.direction).toBeCloseTo(steps.at(-1)!.direction * k)
  }
})
