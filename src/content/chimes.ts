// SPDX-License-Identifier: MPL-2.0
// Row convention throughout the game. The musical model uses no scaling
// (alpha/r=1). All compositions are discrete examples of W + A B.
import type { Cue } from '../ambience'
export const chimes: Cue[] = ['goldSwallow', 'blueWave', 'roseSwallow', 'greenWave']
export const bells = ['金', '蓝', '粉', '绿']
export const score = [
  [2, 0, 0, 0],
  [0, 0, 2, 0],
  [0, 1, 0, 0],
  [2, 0, 0, 0],
]
export const birds = [1, 0, 1, 0],
  tide = [0, 1, 0, 1]
export const footsteps = [0, 1, 0, 2],
  ripples = [1, 0, 2, 0]
export const backup = (a: number[], b: number[]) => a.map((v) => b.map((t) => v * t))
export function arrange(a: number[], b: number[], original = score) {
  const d = backup(a, b)
  return original.map((row, i) => row.map((v, j) => v + d[i][j]))
}
export const cost = (rows: number, columns: number, width: number) => (rows + columns) * width
export const phrase = (a: number[]) => '[' + a.join(', ') + ']'
