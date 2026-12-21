// SPDX-License-Identifier: MPL-2.0
// Only the last query in the two-position example is shown.
// Per-head values follow different columns of W_V. W_O acts on rows.
export const values = [
  [4, 0],
  [0, 4],
]
export const tickets = [3, 2] // windmill weights in fourths
export const turn = [1, 1]
export const lift = [1, -1]
export const signs = [turn, [-1, 1], [-1, -1], lift]
export function dot(x: number[], y: number[]) {
  return x.reduce((s, v, i) => s + v * y[i], 0)
}
export function collect(weights: number[]) {
  return weights.map((t, i) => dot([t / 4, 1 - t / 4], values[i]))
}
export function project(heads: number[], first = turn, second = lift) {
  return { spin: dot(heads, first), wave: dot(heads, second), mean: (heads[0] + heads[1]) / 2 }
}
