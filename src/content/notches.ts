// SPDX-License-Identifier: MPL-2.0
// One symmetric, zero-point-free scale per block of signed INT4 weights.
// We use four values per block to make the consequences visible on a phone.
export const tailor = [-5, -3, 9.4, 17]
export const beforeCut = [-3, 1, 4, 7, -56, 8, 32, 56]
export const scales = [1, 2, 4, 8]
export const edges = (s: number) => [-8 * s, 7 * s] as const
export function snapped(value: number, scale: number) {
  if (!Number.isFinite(value) || !Number.isFinite(scale) || scale <= 0)
    throw new RangeError('Use a finite weight and a positive finite scale')
  const raw = value / scale
  const cut = raw < -8 || raw > 7
  const bounded = Math.min(7, Math.max(-8, raw))
  const low = Math.floor(bounded)
  const q = bounded - low === 0.5 ? (low % 2 === 0 ? low : low + 1) : Math.round(bounded) || 0
  const back = q * scale
  return { raw, cut, q, back, err: Math.abs(back - value) }
}
export function block(values: number[], scale: number) {
  const row = values.map((v) => snapped(v, scale))
  return {
    row,
    scale,
    clipped: row.filter((v) => v.cut).length,
    recovered: row.map((v) => v.back),
    loss: row.reduce((a, n) => a + n.err, 0),
  }
}
export const bits = (size: number, groups: number) => size * 4 + groups * 16
export const smallest = (values: number[]) => scales.find((s) => block(values, s).clipped === 0)
export const halves = [beforeCut.slice(0, 4), beforeCut.slice(4)]
