// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { angle, muonFrame, learningRate } from '../src/content/turning'

test('two directions remember their rotation while their lengths change independently', () => {
  const transform = (x: number) => 3.4445 * x - 4.775 * x ** 3 + 2.0315 * x ** 5
  for (const degrees of [0, 24, 81, 170])
    for (const scale of [0.03, 0.08, 0.24, 0.82]) {
      const norm = Math.hypot(1, scale) + 1e-7
      let first = 1 / norm,
        second = scale / norm
      for (let n = 0; n <= 5; n++) {
        const frame = muonFrame(n, degrees, scale)
        const [a, b, c, d] = frame.x
        expect(frame.horizontal).toBeCloseTo(first, 10)
        expect(frame.vertical).toBeCloseTo(second, 10)
        expect(a * b + c * d).toBeCloseTo(0, 10)
        expect(Math.atan2(c, a)).toBeCloseTo(angle(degrees), 10)
        first = transform(first)
        second = transform(second)
      }
    }
  expect(muonFrame(0).ratio).toBeCloseTo(12.5)
  expect(muonFrame(5).ratio).toBeCloseTo(1.37191, 4)
  expect(muonFrame(5).ratio).toBeGreaterThan(muonFrame(3).ratio)
})
test('all combinations offered in the practice sheet end at a tenth of the peak', () => {
  for (let warm = 0; warm <= 8; warm++)
    for (let cool = 1; cool <= 12; cool++) {
      const rates = Array.from({ length: 20 }, (_, i) => learningRate(i, warm, cool))
      expect(rates[19]).toBeCloseTo(0.1)
      expect(Math.max(...rates)).toBe(1)
      expect(Math.min(...rates)).toBeGreaterThan(0)
      for (let i = 0; i < 20; i++) {
        const t = i + 1
        const r = t <= warm ? t / warm : t <= 20 - cool ? 1 : 1 - (0.9 * (t - 20 + cool)) / cool
        expect(rates[i]).toBeCloseTo(r, 13)
      }
    }
  expect(learningRate(19, 3, 9, 0, true)).toBe(0)
  expect(learningRate(19, 3, 9, 0.1, true)).toBeCloseTo(0.1)
})
import { decayStep } from '../src/labs/adam'
test('adding a loss penalty changes the moments, decaying weights independently leaves them alone', () => {
  const a = decayStep(0.1),
    b = decayStep(0.2)
  expect(a.plain.squared).toBe(0)
  expect(a.penalty.squared).toBeCloseTo(0.01)
  expect(a.adamw).toBeCloseTo(0.99)
  expect(b.adamw).toBeCloseTo(0.98)
  expect(b.l2).toBeCloseTo(0.9)
  expect(a.l2).toBeCloseTo(0.9)
  const plain = decayStep(0, -1)
  expect(plain.l2).toBe(plain.adamw)
  expect(plain.l2).toBeCloseTo(1.1)
})
