// SPDX-License-Identifier: MPL-2.0
// One row, one component of V. A block is represented by three numbers.
// The lab permits an intentionally wrong rescaling so readers can see its effect.
export type Pair = readonly [score: number, value: number]
export type Sum = { max: number; numerator: number; denominator: number }

export function summarize(block: readonly Pair[]): Sum {
  if (!block.length) throw new RangeError('Empty attention block')
  const max = Math.max(...block.map(([score]) => score))
  let numerator = 0,
    denominator = 0
  for (const [score, value] of block) {
    const weight = Math.exp(score - max)
    numerator += value * weight
    denominator += weight
  }
  return { max, numerator, denominator }
}
export function merge(left: Sum, right: Sum, overrideLeft?: number) {
  const max = Math.max(left.max, right.max)
  const a = overrideLeft ?? Math.exp(left.max - max)
  const b = Math.exp(right.max - max)
  const denominator = a * left.denominator + b * right.denominator
  const numerator = a * left.numerator + b * right.numerator
  return { max, numerator, denominator, oldScale: a, newScale: b, output: numerator / denominator }
}
export const firstTile: Pair[] = [
  [1, 2],
  [1, 4],
]
export const nextTile: Pair[] = [
  [1 + Math.LN2, 5],
  [1 + Math.LN2, 7],
]
export const firstSum = summarize(firstTile),
  nextSum = summarize(nextTile)
export const fullRow = summarize([...firstTile, ...nextTile])
export const answer = fullRow.numerator / fullRow.denominator

// Two senbei represent two scalar values. Vary the second score in log space.
export function drops(k: number, shift: boolean) {
  const m = Math.log(k)
  const left = Math.exp(shift ? -m : 0)
  const right = Math.exp(shift ? 0 : m)
  const numerator = 3 * left + 6 * right,
    denominator = left + right
  return { m, left, right, numerator, denominator, output: numerator / denominator }
}
export function causalGrid(size: number, window = size) {
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => col <= row && row - col < window),
  )
}
