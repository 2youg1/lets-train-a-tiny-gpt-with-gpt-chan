// SPDX-License-Identifier: MPL-2.0
// Use the same four positions on the paper, in the lab and in the resulting
// Python. Components are small so each intermediate value can be displayed.
export const prefix = [...'明天见。']
export const sentence = [...'我带伞了']
export const keys = [
  [-1, 1],
  [0, 1],
  [1, 0],
  [0, -1],
]
export const exampleValues = [
  [1, 0],
  [0, 1],
  [1, 2],
  [0, -1],
]
export function attend(query: number[], last = keys.length - 1) {
  const dot = keys.map(([a, b]) => a * query[0] + b * query[1])
  const scaled = dot.map((x) => x / Math.SQRT2)
  const allowed = scaled.map((x, i) => (i <= last ? x : Number.NEGATIVE_INFINITY))
  const exponential = allowed.map((x) => Math.exp(x))
  const total = exponential.reduce((s, x) => s + x)
  const weights = exponential.map((x) => x / total)
  const parts = exampleValues.map((v, i) => v.map((c) => c * weights[i]))
  const result = [0, 1].map((d) => parts.reduce((sum, v) => sum + v[d], 0))
  return { dot, scaled, allowed, exponential, total, weights, parts, result }
}
export const words = [...'我等你']
export function placement(c: string, n: number) {
  const id = words.indexOf(c) + 1
  return '[' + id + ', ' + (n < 0 ? '?' : n + 1) + ']'
}
