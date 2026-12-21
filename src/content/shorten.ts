// SPDX-License-Identifier: MPL-2.0
// Classroom model: finite numbers, positive limit and the entire vector
// available. In actual training cover every participating parameter.
export const lessonSlope = [6, 8]
export const challenge = [8, 6]
export const ceiling = 5
export const pairOfSteps = [
  [2, -3, 6],
  [0.6, -0.8, 0],
]
export const secondLimit = 3.5
export const initialWeights = [10, 10]
export const lossScale = 4
export const stepSize = 0.5
export const shrink = (xs: number[], factor: number) => xs.map((x) => x * factor || 0)
export const lengthOf = (xs: number[]) => Math.sqrt(xs.reduce((d, x) => d + x * x, 0))
export function shorten(xs: number[], limit: number) {
  const length = lengthOf(xs)
  if (!Number.isFinite(length) || !(limit > 0) || !Number.isFinite(limit))
    throw new RangeError('Expected a finite length and a positive limit')
  const factor = length > limit ? limit / length : 1
  return { length, factor, step: shrink(xs, factor) }
}
export const clippedSteps = pairOfSteps.map((g) => shorten(g, secondLimit))
export const familiar = shorten(lessonSlope, ceiling)
export const dial = shorten(challenge, ceiling)
export function trainOrder(restoreFirst: boolean) {
  const scaled = shrink(lessonSlope, lossScale)
  const first = restoreFirst ? shrink(scaled, 1 / lossScale) : shorten(scaled, ceiling).step
  const last = restoreFirst ? shorten(first, ceiling).step : shrink(first, 1 / lossScale)
  // Plain SGD without weight decay, momentum or a per-coordinate adaptation.
  const weights = initialWeights.map((w, i) => w - stepSize * last[i])
  return { scaled, first, last, weights }
}
export const restoredFirst = trainOrder(true)
export const mistaken = trainOrder(false)

// Scene offsets from the first day of stage rehearsal. The player measures
// with real thread at 58. Never give the length away on the preceding plate.
export function lostDirection(i: number) {
  if (i === 57) return ['右 5　上 5', '直线长几格？']
  if (i === 58) return ['黄线拉直', '七格多一点']
  if (i === 59 || i === 60)
    return [
      '√(5² + 5²)',
      '≈ ' + lengthOf([ceiling, ceiling]).toFixed(2),
      i === 59 ? '各走五格' : '方角在圈外',
    ]
  if (i >= 61 && i <= 63)
    return ['原来 6、8', '现在 5、5', i === 61 ? '朝哪边走？' : i === 62 ? '一样多了' : '方向变了']
}
