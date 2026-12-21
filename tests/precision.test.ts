// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { formats, rounded, repeated, tiny, near, wordSize } from '../src/content/precision'
const [f32, f16, b16] = formats
test('the two half-size designs retain different fractions and exponent ranges', () => {
  expect(formats.map(wordSize)).toEqual([32, 16, 16])
  expect(rounded(tiny, f16)).toBe(0)
  expect(rounded(tiny, b16)).toBe(9.968061931431293e-10)
  expect(rounded(near, b16)).toBe(1)
  expect(rounded(near, f16)).toBe(1)
  expect(rounded(near, f32)).toBe(Math.fround(near))
  expect(repeated(f32, 1000)).toBeCloseTo(1.1000165939, 7)
  expect(repeated(b16, 1000)).toBe(1)
  expect(repeated(f16, 1000)).toBe(1)
  expect(rounded(1.001, f16)).not.toBe(1)
  expect(rounded(1.001, b16)).toBe(1)
})
test('ties go to even, preserve signed zero and round into and out of subnormal numbers', () => {
  expect(rounded(1 + 2 ** -11, f16)).toBe(1)
  expect(rounded(1 + 3 * 2 ** -11, f16)).toBe(1 + 2 ** -9)
  expect(rounded(2 ** -14 - 2 ** -25, f16)).toBe(2 ** -14)
  expect(rounded(-(2 ** -25), f16)).toBe(-0)
  expect(rounded(2 ** -24, f16)).toBe(2 ** -24)
  expect(rounded(65519, f16)).toBe(65504)
  expect(rounded(-65520, f16)).toBe(-Infinity)
  expect(rounded(NaN, f16)).toBeNaN()
  expect(rounded(-0, b16)).toBe(-0)
})
test('rounding to single precision matches Math.fround on both sides of each binary scale', () => {
  for (let e = -158; e <= 129; e++) {
    for (const multiple of [1 - 2 ** -53, 0.125, 0.9999, 1, 1 + 2 ** -24, 1.02321, 1.5, 1.9999999, -1.0001]) {
      const x = 2 ** e * multiple
      expect(rounded(x, f32)).toBe(Math.fround(x))
    }
  }
})
import { fields } from '../src/content/precision'
test('drawn fields have the external byte pattern of the number being read', () => {
  const a = new DataView(new ArrayBuffer(4))
  for (const x of [0, -0, 1, 1.0001, 1e-9, 1.125, -342, 2 ** -127, 2 ** -146, 1e50]) {
    a.setFloat32(0, x)
    expect(parseInt(fields(x, f32).join(''), 2)).toBe(a.getUint32(0))
  }
  expect(fields(1, f16)).toEqual(['0', '01111', '0000000000'])
  expect(fields(1.5, b16)).toEqual(['0', '01111111', '1000000'])
  expect(fields(2 ** -24, f16)).toEqual(['0', '00000', '0000000001'])
})
