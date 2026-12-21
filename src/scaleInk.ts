// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import {
  type Format,
  formats,
  fields,
  digits,
  rounded,
  wordSize,
  counted,
  near,
  tiny,
  repeated,
} from './content/precision'

const red = '#943027',
  ink = '#2d304a',
  blue = '#174663',
  forest = '#225c52'
const colors = [red, blue, forest]
export function layoutWord(f: Format, i: number, x = 1.5) {
  const count = wordSize(f),
    bits = fields(x, f)
  const byRole = i >= 54
  const p = page(656, 273, f.name + ' 存 ' + x + '，共 ' + count + ' 位，' + count / 8 + ' 字节。')
  p.label(328, 32, f.name + '　·　把 ' + x + ' 写成 ' + count + ' 位', 33)
  let k = 0
  for (const [j, chunk] of bits.entries()) {
    for (const digit of chunk) {
      const cx = 34 + (k % 16) * 39.2 + Math.floor((k % 16) / 8) * 9
      const y = 58 + Math.floor(k / 16) * 64
      const color = byRole ? colors[j] : ink
      p.rect(cx - 17, y, 34, 52, color, byRole ? color + '22' : 'none', 4, 1.6)
      p.label(cx, y + 38, digit, 32, color)
      k++
    }
  }
  if (byRole) {
    const y = count > 16 ? 224 : 171
    p.label(84, y, '符号 1 位', 30, red)
    p.label(311, y, '指数 ' + f.exponent + ' 位', 30, blue)
    p.label(547, y, '小数 ' + f.fraction + ' 位', 30, forest)
    if (count === 16) p.label(328, 234, '同样两字节，把位留给谁？', 31, ink)
  } else {
    p.label(328, count === 32 ? 213 : 173, count + ' 位 ÷ 8 ＝ ' + count / 8 + ' 字节', 32, ink)
    p.label(
      328,
      count === 32 ? 261 : 228,
      '一百万个数　·　' + ((count / 8) * counted).toLocaleString('en-US') + ' 字节',
      31,
      red,
    )
  }
  return p.svg
}

export function movingPoint(power: number) {
  const number = power === 0 ? '1' : '0.' + '0'.repeat(power - 1) + '1'
  const p = page(655, 263, '把 1 的小数点向左移 ' + power + ' 位，得到 ' + number)
  p.label(331, 44, '向左移动 ' + power + ' 位', 35)
  for (let n = 0; n < 10; n++) {
    const x = 69 + 57 * n
    const k = number.replace('.', '')[n]
    p.label(x, 135, k || '·', 46, k === '1' ? red : ink)
    if (n === 0 && power > 0) p.oval(x + 26, 131, 4, 4, red, red)
    p.path('M' + (x - 16) + ' 151h35', blue, 2)
  }
  p.label(328, 227, '1 × 10' + (power === 0 ? '⁰' : '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[power]), 52, red)
  return p.svg
}

export function nearOne(i: number, count = 1, x?: number) {
  const value = x ?? (i < 63 ? tiny : near)
  const p = page(656, 276, '比较同一个数在三种格式下的舍入结果。')
  const byStep = i >= 66 && i <= 78
  const title = byStep
    ? '从 1 开始　·　每次加 0.0001 再存回'
    : value === tiny
      ? '存入 0.000 000 001'
      : '存入 ' + value
  p.label(328, 37, title, 32)
  p.path('M24 55H632', ink)
  for (const [k, f] of formats.entries()) {
    const y = 108 + k * 71
    const a = byStep ? repeated(f, count) : rounded(value, f)
    const lost = byStep ? a === 1 : a === 0 || a === 1
    const color = lost ? red : forest
    p.label(35, y, f.name, 34, ink, 'start')
    p.label(245, y, byStep ? count + ' 次' : wordSize(f) / 8 + ' 字节', 30, blue)
    p.label(475, y, digits(a), 37, color)
  }
  return p.svg
}

export function lossScale(i: number, factor = 1024, pre = false) {
  const fp16 = formats[1]
  const small = 2 ** -26
  const kept = rounded(small, fp16)
  const result = rounded((pre ? kept : small) * factor, fp16)
  const p = page(670, 315, '微小梯度。先在高精度中放大，或先存到 FP16。')
  p.label(335, 36, '示例梯度　·　2⁻²⁶', 35)
  p.label(335, 91, pre ? '先写入 FP16　→　0' : '还没丢失　→　约 1.49e−8', 32, pre ? red : blue)
  p.label(335, 149, '乘 ' + factor + '　→　写入 FP16', 32)
  p.label(335, 204, digits(result), 39, result ? forest : red)
  if (i >= 81)
    p.label(
      335,
      279,
      '转回 FP32 再除以 ' + factor + '　→　' + digits(result / factor),
      29,
      result ? forest : red,
    )
  return p.svg
}
export function scaleInk(i: number) {
  if (i < 51) return layoutWord(i < 47 ? formats[0] : formats[1], i)
  if (i < 55) return movingPoint(9)
  if (i < 59) return layoutWord(formats[i === 55 ? 1 : 2], i)
  if (i < 80) return nearOne(i, i >= 67 ? 1000 : 1)
  return lossScale(i, 1024, i >= 82)
}
export function thermometer() {
  const p = page(810, 136, '温度计在 20 到 21 摄氏度之间。相邻刻度差一度。')
  const x = (n: number) => 127 + (n - 10) * 29
  for (let n = 10; n <= 30; n++) {
    p.path('M' + x(n) + ' 81v-' + (n % 5 === 0 ? '34' : '18'), ink, n % 5 === 0 ? 3 : 2)
    if (n % 5 === 0) p.label(x(n), 37, '' + n, 31, ink)
  }
  p.label(766, 61, '℃', 33, ink)
  p.rect(63, 88, 691, 21, '#6f4d49', '#e3cfa5', 10, 2)
  p.oval(61, 98, 27, 27, '#523235', '#e9ceb0', 2)
  p.rect(57, 93, x(20.45) - 57, 11, '#a12920', '#b53d29', 4, 0)
  p.oval(61, 98, 21, 21, '#7b261b', '#a0291e')
  p.oval(55, 91, 7, 4, 'none', '#ffdda3')
  p.path('M85 95H' + (x(20.45) - 3), '#ffc978', 1.7)
  return p.svg
}
