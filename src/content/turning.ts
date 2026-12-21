// SPDX-License-Identifier: MPL-2.0
// 2 × 2 teaching example in JS numbers. Five-step quintic from the original
// description at https://kellerjordan.github.io/posts/muon/ (Dec. 2024).
// The model's weights never enter this calculation. We transform the update.
type Block = readonly [number, number, number, number]
const dot = (u: Block, v: Block): Block => [
  u[0] * v[0] + u[1] * v[2],
  u[0] * v[1] + u[1] * v[3],
  u[2] * v[0] + u[3] * v[2],
  u[2] * v[1] + u[3] * v[3],
]
function combine(a: Block, b: Block, alpha: number, beta: number): Block {
  const at = (k: number) => a[k] * alpha + b[k] * beta
  return [at(0), at(1), at(2), at(3)]
}
// One story frame for each gesture. Once the player moves a pencil the
// pair remains in their hands, even when the narrator turns the page.
export const pencilPose = (i: number): [number, number] => [i >= 30 ? 4 : i >= 27 ? 2 : 1, i >= 28 ? 3 : 2]
export const routeMode = (i: number) => (i === 119 ? 1 : i === 120 || i === 121 ? 2 : 0)
export const angle = (degrees: number) => (degrees * Math.PI) / 180
const turn = (degrees: number): Block => {
  const c = Math.cos(angle(degrees)),
    s = Math.sin(angle(degrees))
  return [c, -s, s, c]
}
export function muonFrame(iterations: number, degrees = 24, stretch = 0.08) {
  let x = dot(turn(degrees), [1, 0, 0, stretch])
  x = combine(x, x, 1 / (Math.hypot(...x) + 1e-7), 0)
  for (let i = 0; i < iterations; i++) {
    const g = dot(x, [x[0], x[2], x[1], x[3]])
    const poly = combine(g, dot(g, g), -4.775, 2.0315)
    x = combine(x, dot(poly, x), 3.4445, 1)
  }
  const major = Math.hypot(x[0], x[2]),
    minor = Math.hypot(x[1], x[3])
  return { x, horizontal: major, vertical: minor, ratio: Math.max(major, minor) / Math.min(major, minor) }
}
export function learningRate(i: number, warm: number, cool: number, end = 0.1, cosine = false) {
  if (i < warm) return (i + 1) / warm
  if (i < 20 - cool) return 1
  const a = (i - 19 + cool) / cool
  return end + (1 - end) * (cosine ? 0.5 * (1 + Math.cos(a * Math.PI)) : 1 - a)
}

// An early recipe. Read a tensor's job before assigning the optimizer.
export const jobs = [
  ['词嵌入', '词表 × 64', 'AdamW'],
  ['注意力 Q 投影', '64 × 64', 'Muon'],
  ['归一化增益', '64', 'AdamW'],
  ['前馈上投影', '256 × 64', 'Muon'],
  ['前馈偏置', '256', 'AdamW'],
  ['输出头', '词表 × 64', 'AdamW'],
] as const
