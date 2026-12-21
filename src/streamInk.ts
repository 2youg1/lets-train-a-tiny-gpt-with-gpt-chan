// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { causalGrid, drops, firstSum, nextSum } from './content/stream'
const red = '#963720',
  teal = '#205456',
  blue = '#2c4264',
  gray = '#684339'
const clean = (value: number) => String(Number(value.toFixed(3)))
// Page scenes and inset views use the same row colors. Each row is a query,
// columns are keys. Only the final row is being moved through the small desk.
function board(p: Page, n: number, window = n) {
  const cell = 240 / n
  const rows = causalGrid(n, window)
  for (const [r, row] of rows.entries()) {
    for (const [c, seen] of row.entries()) {
      const x = 16 + c * cell,
        y = 12 + r * cell
      const color = !seen ? '#f4dfbc' : r === n - 1 ? '#a54328' : '#386466'
      p.rect(x, y, cell - 4, cell - 4, seen ? '#572e2c' : '#b79b83', color, 2, 1)
      if (n === 4 && seen) p.label(x + cell / 2 - 2, y + cell / 2 + 9, String(c + 1), 30, '#fff6e0')
      if (r >= c && !seen) p.path('M' + (x + 4) + ' ' + (y + 6) + 'l15 15', '#9b724d', 2)
    }
  }
  return rows.flat().filter(Boolean).length
}
export function countSheet(n: number, window?: number) {
  const scope = window != null
  const p = page(672, 258, '每行给前面和自己打分。朱色是最后一行。')
  const k = board(p, n, window)
  const size = scope ? window : n
  p.label(
    459,
    43,
    scope ? (window === n ? '从开头看到自己' : '只看最近 ' + window + ' 个位置') : n + ' 个位置　·　方表',
    34,
  )
  p.path('M292 63H629', gray, 2)
  p.label(459, 111, scope ? '末行能看 ' + size + ' 项' : n + ' × ' + n + ' = ' + n * n + ' 格', 37, red)
  p.label(459, 176, '能打分的有 ' + k + ' 格', 33, teal)
  p.label(459, 237, scope && window < n ? '斜线标出被挡住的旧位置' : '留白处还没读到', 26, blue)
  return p.svg
}
export function tileSheet(at: number) {
  const p = page(672, 258, '取第八行，将八个位置两两分组。每次只放两项，算完保留小计。')
  const start = at * 2 + 1
  p.label(16, 32, '显存', 30, blue, 'start')
  p.label(656, 32, '第八行　·　要读八项', 28, gray, 'end')
  for (let col = 0; col < 8; col++) {
    const active = col === start || col === start - 1
    const done = col < start - 1
    p.rect(
      17 + col * 81,
      50,
      70,
      51,
      done ? teal : active ? red : gray,
      done ? '#356765' : active ? '#9b3923' : '#ffe8bd',
      5,
      2,
    )
    p.label(52 + col * 81, 88, String(col + 1), 34, done || active ? '#fff5de' : gray)
  }
  const x = start * 81 + 11
  p.path('M' + x + ' 107v13H325v22m-7 -8l7 8 7 -8', red, 3)
  p.label(16, 184, '片上小桌', 30, blue, 'start')
  p.rect(217, 154, 218, 50, red, '#fde3bb', 5)
  p.label(326, 190, '第 ' + start + '、' + (start + 1) + ' 项', 31, red)
  p.label(495, 187, '→　小计', 31, teal, 'start')
  p.label(330, 246, at === 3 ? '读完了。这时才做最后的除法。' : '留下小计，给下一块腾地方。', 30, teal)
  return p.svg
}
function senbei(p: Page, x: number, k: number, top: number) {
  const filling = '#ebbf7a'
  p.oval(x, 68, 61, 59, '#723d2d', filling, 3)
  p.oval(x, 67, 56, 54, '#b57843', '#f6ce85', 2)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    p.oval(x + Math.cos(a) * 50, 67 + Math.sin(a) * 48, 2.7, 2.2, 'none', '#b8794d')
  }
  for (let j = 0; j < k; j++) {
    const offset = k === 1 ? 0 : j % 2 === 0 ? -18 : 18
    const y = 67 + (k <= 2 ? 0 : j < 2 ? -18 : 18)
    p.oval(x + offset, y, 12, 12, '#4f2727', '#84321d')
    p.oval(x + offset - 4, y - 4, 4, 3, 'none', '#f2b46f')
  }
  p.label(x, 170, '值 ' + top, 30, gray)
}
export function riceSheet(i: number, k: number, shift: boolean) {
  const p = page(672, 268, '米饼上的酱油表示分量。第一片的内容为三，第二片为六。')
  const d = drops(k, shift),
    l = clean(d.left),
    r = clean(d.right)
  senbei(p, 78, 1, 3)
  senbei(p, 236, k, 6)
  p.label(474, 43, '分数差　ln(' + k + ')', 31, blue)
  p.label(474, 92, 'exp(ln(' + k + ')) = ' + k, 31, red)
  p.label(474, 156, (shift ? '换算后　' : '分量　') + l + ' ∶ ' + r, 31, teal)
  p.path('M19 187H653', gray)
  if (i < 116)
    p.label(
      336,
      241,
      k === 1 ? '同分时，各占一半。' : '右边高出 ln(' + k + ') 分，分量是 ' + k + ' 倍。',
      33,
      gray,
    )
  else if (i === 116) p.label(336, 241, '3 × ' + l + ' ＋ 6 × ' + r + ' ＝ ' + clean(d.numerator), 36, red)
  else p.label(336, 243, clean(d.numerator) + ' ÷ (' + l + ' ＋ ' + r + ') ＝ ' + clean(d.output), 36, red)
  return p.svg
}
export function repairSheet(i: number, at: number) {
  const p = page(672, 256, '将前一份的分子和分母一起改到新尺度。')
  const a = at ? 0.5 : 1,
    b = at === 2 ? 1 : 0
  const n = 3 * a + 6 * b,
    z = a + b
  p.label(336, 42, ['第一片　·　只有自己', '第二片的分数高了 ln(2)', '现在接上第二片'][at], 34)
  p.path('M22 61H650', gray)
  p.label(23, 115, '分子', 33, blue, 'start')
  p.label(135, 115, '3' + (at ? ' × 0.5' : ' × 1') + (b ? ' ＋ 6' : '') + ' = ' + n, 35, teal, 'start')
  p.label(23, 171, '分母', 33, blue, 'start')
  p.label(135, 171, '1' + (at ? ' × 0.5' : ' × 1') + (b ? ' ＋ 1' : '') + ' = ' + z, 35, teal, 'start')
  p.label(
    336,
    241,
    at === 2
      ? '一起算　' + n + ' ÷ ' + z + ' = ' + n / z
      : at
        ? 'exp(−ln(2)) = 1 ÷ 2 = 0.5'
        : '旧账　3 ÷ 1 = 3',
    34,
    red,
  )
  return p.svg
}
function nextRow() {
  const p = page(655, 241, '手背上的六和二是第一块的分子和分母。')
  for (const [k, s] of [firstSum, nextSum].entries()) {
    const x = 167 + 319 * k,
      color = k ? teal : blue
    p.label(x, 42, k ? '后来　5、7' : '先读　2、4', 36, color)
    p.path('M' + (x - 136) + ' 65h272', color)
    p.label(x, 126, '分子　' + s.numerator, 37, color)
    p.label(x, 183, '分母　' + s.denominator, 37, color)
  }
  p.label(327, 235, '后来的分数高 ln(2)', 33, red)
  return p.svg
}
export function streamInk(i: number, k?: number) {
  if (i <= 108) return countSheet(k ?? (i === 108 ? 8 : 4))
  if (i <= 113) return tileSheet(k ?? Math.max(0, i - 110))
  if (i <= 118) return riceSheet(i, k ?? 2, false)
  if (i === 119) return riceSheet(i, 2, k !== 0)
  if (i <= 121) return repairSheet(i, k ?? (i === 121 ? 1 : 0))
  if (i === 124) return nextRow()
  return countSheet(8, k ?? (i === 128 ? 4 : 8))
}
