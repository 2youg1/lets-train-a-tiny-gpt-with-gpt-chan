// SPDX-License-Identifier: MPL-2.0
import { threshold } from './recordBook'
// Synthetic times. The three examples extend to a five-pair pilot, not to
// the ten-pair confirmation, which uses a fresh set of seeds.
export const seedNames = ['雨滴', '月牙', '白鹭', '海风', '钟摆']
export const before = [132, 129, 140, 131, 124]
export const after = [130, 126, 141, 129, 123]
export const pilot = before.map((a, i) => a - after[i])
export const match = [1, 2, 0]
export const orderB = [2, 0, 1]
export const finalDeltas = [3, 2, 1, -1, 2, 1, 2, 3, 1, 2]
export const examples = [
  [1, 3],
  [22, -18],
]
export const critical5 = 2.776
export const critical10 = 2.262
export function scatter(xs: readonly number[]) {
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length
  const residuals = xs.map((x) => x - mean)
  const squares = residuals.map((x) => x * x)
  const ss = squares.reduce((s, x) => s + x, 0)
  const df = xs.length - 1
  const sd = Math.sqrt(ss / df)
  return { mean, residuals, squares, ss, df, sd, se: sd / Math.sqrt(xs.length) }
}
export function interval(xs: readonly number[], critical: number) {
  const moments = scatter(xs)
  const margin = critical * moments.se
  return { ...moments, margin, lower: moments.mean - margin, upper: moments.mean + margin }
}
export const trial = interval(pilot, critical5)
export const repeat = interval(finalDeltas, critical10)
export type Interval = typeof repeat

// A repeatable illustration. Draw 100 independent sets of five simulated
// paired differences each. Count misses, never prescribe the count.
export const truth = 2
export function cover(seed: number) {
  let state = seed >>> 0
  const uniform = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return (state + 0.5) / 4294967296
  }
  const draw = () => truth + 1.5 * Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
  const cases = Array.from({ length: 100 }, () => {
    const ci = interval(Array.from({ length: 5 }, draw), critical5)
    return { ...ci, hit: ci.lower <= truth && ci.upper >= truth }
  })
  return { cases, count: cases.filter((c) => c.hit).length }
}
export const batches = [74, 1024, 319, 71]
export function signal(level: number) {
  // A separate example, with *losses* for five runs, not paired seconds.
  // One-sided Student t, df=4: with u=t/sqrt(t²+4), the density in u
  // is 3/4 (1-u²). This closed form applies only to this example's n=5.
  const unit = [0.002, 0.0005, 0.00025][level]
  const losses = [-1, 2, 0, 1, -2].map((x) => threshold - 0.001 + x * unit)
  const { mean, se } = scatter(losses)
  const t = (mean - threshold) / se
  const u = t / Math.hypot(t, 2)
  return { losses, mean, se, t, p: 0.5 + 0.25 * u * (3 - u * u) }
}
