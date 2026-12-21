// SPDX-License-Identifier: MPL-2.0
// Two components fit in the margin of the recipe. These values are measured
// before the optional learned scale/bias. RMSNorm never subtracts the mean.
export type Pair = readonly [number, number]
export const normPairs: Pair[] = [
  [3, 4],
  [30, 40],
  [1, 3],
  [0, 0],
  [2, 2],
]
export function measureCup(pair: Pair, center: boolean) {
  const [a, b] = pair
  const mean = (a + b) / 2
  const offset = center ? mean : 0
  const adjusted: Pair = [a - offset, b - offset]
  const squares = adjusted.map((x) => x * x)
  const meanSquare = (squares[0] + squares[1]) / 2
  const divisor = Math.sqrt(meanSquare + 1e-5)
  const result: Pair = [adjusted[0] / divisor, adjusted[1] / divisor]
  return { mean, adjusted, squares, meanSquare, divisor, result }
}

export function reluPath(x: number) {
  const expanded = 2 * x
  const active = Math.max(0, expanded)
  return { expanded, active, out: active * 3, direct: x * 6 }
}

export function kettleText(x: number) {
  const digits = x === 0 ? '0' : Math.abs(x) < 0.01 ? x.toFixed(5) : String(Number(x.toFixed(3)))
  return digits.replace('-', '−')
}
export const pairOf = (pair: Pair) => '[' + pair.map(kettleText).join(', ') + ']'
