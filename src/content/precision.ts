// SPDX-License-Identifier: MPL-2.0
// IEEE-style binary formats. Work directly from a JS number, so e.g. a
// tie is never rounded twice through an intermediate single-precision value.
// No flush to zero, stochastic rounding, or tensor-core accumulation here.
export const formats = [
  { name: 'FP32', exponent: 8, fraction: 23 },
  { name: 'FP16', exponent: 5, fraction: 10 },
  { name: 'BF16', exponent: 8, fraction: 7 },
] as const
export type Format = (typeof formats)[number]
export const wordSize = (format: Format) => 1 + format.exponent + format.fraction
function nearest(n: number) {
  const lo = Math.floor(n)
  return n - lo > 0.5 || (n - lo === 0.5 && lo % 2 === 1) ? lo + 1 : lo
}
export function rounded(x: number, format: Format) {
  if (!Number.isFinite(x) || x === 0) return x
  const sign = Math.sign(x)
  const v = Math.abs(x)
  const bias = 2 ** (format.exponent - 1) - 1
  const min = 1 - bias
  if (v >= 2 ** (bias + 1)) return sign * Infinity
  if (v <= 2 ** (min - format.fraction - 1)) return sign * 0
  // Correct the possible upward rounding of log2 just before a power of two.
  const bin = Math.floor(Math.log2(v))
  const power = Math.max(min, v < 2 ** bin ? bin - 1 : bin)
  const spacing = 2 ** (power - format.fraction)
  const value = nearest(v / spacing) * spacing
  return sign * (value >= 2 ** (bias + 1) ? Infinity : value)
}
export function repeated(f: Format, times: number, increment = 0.0001) {
  let value = 1
  for (let n = 0; n < times; n++) value = rounded(value + increment, f)
  return value
}
export const counted = 1000000
export const tiny = 1e-9,
  near = 1.0001
export const digits = (value: number) => {
  if (!Number.isFinite(value)) return '溢出'
  if (value === 0) return '0'
  if (Math.abs(value) < 1e-4) return value.toExponential(3).replace('e-', 'e−')
  return String(Number(value.toPrecision(9)))
}

// Split the already rounded value into the fields that the paper shows.
export function fields(x: number, f: Format) {
  const value = rounded(x, f)
  const sign = value < 0 || Object.is(value, -0) ? '1' : '0'
  const a = Math.abs(value),
    bias = 2 ** (f.exponent - 1) - 1
  let stored = 0,
    tail = 0
  if (!Number.isFinite(a)) {
    stored = 2 ** f.exponent - 1
    if (Number.isNaN(a)) tail = 2 ** (f.fraction - 1)
  } else if (a < 2 ** (1 - bias)) {
    tail = a / 2 ** (1 - bias - f.fraction)
  } else {
    const power = Math.floor(Math.log2(a))
    stored = bias + power
    tail = (a / 2 ** power - 1) * 2 ** f.fraction
  }
  return [sign, stored.toString(2).padStart(f.exponent, '0'), tail.toString(2).padStart(f.fraction, '0')]
}
