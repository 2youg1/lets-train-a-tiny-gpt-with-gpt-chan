// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { score, ripples, tide, arrange, cost, backup, bells } from './content/chimes'

const ink = '#432938',
  rust = '#96352b',
  pencil = '#825239',
  sea = '#125e60',
  blue = '#283d6d'
const stains = ['#f6bd5d', '#96c9ef', '#ffb1c1', '#97d4c5']
const step = ['一拍', '二拍', '三拍', '四拍']
function sketch(p: Page, column: number, x: number, y: number) {
  const { mark, path, oval, label } = p
  const group = mark('g', { transform: 'translate(' + x + ' ' + y + ')' })
  group.append(
    oval(-32, 0, 26, 25, pencil, stains[column]),
    column % 2 === 0
      ? path(
          'M-53 -12 Q-35 -11 -30 -3 L-28 -18 Q-22 -14 -22 -6 L-14 -4 L-7 -1 L-21 0 Q-30 1 -31 18 L-35 9 L-37 1 L-51 6 L-43 -2 Z',
          ink,
          1.3,
          ink,
        )
      : path(
          'M-53 9 Q-41 11 -36 -1 Q-22 -22 -14 -5 Q-21 -10 -22 1 Q-22 8 -13 10 Q-33 4 -44 11 Z',
          blue,
          1.6,
          sea,
        ),
    label(29, 13, bells[column], 39, ink),
  )
}

function grid(
  p: Page,
  x: number,
  y: number,
  w: number,
  h: number,
  nx: number,
  ny: number,
  color: string,
  fill: string,
) {
  const { rect, path } = p
  rect(x, y, w, h, color, fill, 3, 2.75)
  for (let i = 1; i < nx; i++) path('M' + (x + (i * w) / nx) + ' ' + y + 'v' + h, color, 1.22)
  for (let i = 1; i < ny; i++) path('M' + x + ' ' + (y + (i * h) / ny) + 'h' + w, color, 1.22)
}
function shapes(p: Page, i: number) {
  const { label, path } = p
  const r = i < 116 ? 1 : 2
  label(380, 56, i >= 120 ? '低秩适配　LoRA' : '给查询矩阵加一笔', 46, blue)
  path('M65 82H699', pencil, 2)
  grid(p, 35, 123, 198, 198, 12, 12, blue, '#ede0c3')
  grid(p, 340 - 9 * r, 123, r * 18, 198, r, 12, rust, '#f8c49d')
  grid(p, 514, 222 - 9 * r, 198, r * 18, 12, r, sea, '#b1d5b5')
  label(267, 242, '+', 56, ink)
  label(447, 238, '×', 54, ink)
  label(134, 384, '12 × 12', 41, blue)
  label(340, 384, '12 × ' + r, 41, rust)
  label(610, 384, r + ' × 12', 41, sea)
  label(134, 450, '保留', 36, ink)
  label(488, 450, i < 114 ? '要学几个数？' : '只学 ' + cost(12, 12, r) + ' 个数', 37, rust)
  return p.svg
}
export function tuneAt(i: number) {
  const draft = i < 81,
    merge = i >= 94 && i < 98
  const title = i >= 113 ? '两张小表' : draft ? '小红出门' : merge ? '合奏' : '两道浪'
  const p = page(760, 480, title)
  if (i >= 113) return shapes(p, i)
  const { label, path, rect } = p
  const dx = (j: number) => 264 + 137 * j,
    dy = (k: number) => 214 + 72 * k
  const extra = backup(ripples, tide),
    played = arrange(ripples, tide)
  if (!draft) {
    rect(196, 9, 548, 61, sea, '#c9ddbd', 4, 2)
    rect(111, 178, 70, 288, rust, '#ffccaa', 4, 2)
    label(142, 53, '横条', 35, sea)
    label(145, 150, '竖', 35, rust)
  } else {
    label(380, 59, title, 49, blue)
    path('M95 79H665', pencil, 2)
  }
  grid(p, 196, 178, 548, 288, 4, 4, pencil, 'none')
  for (let j = 0; j < 4; j++) {
    const x = dx(j)
    sketch(p, j, x, 120)
    if (!draft && i >= 85) label(x, 56, String(tide[j]), 45, sea)
  }
  if ([64, 65, 92, 93, 94].includes(i)) rect(198, dy(2) - 34, 544, 68, rust, '#ffdc9360', 3, 3.6)
  for (let k = 0; k < 4; k++) {
    const y = dy(k)
    label(draft ? 110 : 50, y + 12, step[k], 35, ink)
    if (!draft && i >= 89) label(145, y + 15, String(ripples[k]), 45, rust)
    for (let j = 0; j < 4; j++) {
      const x = dx(j),
        a = score[k][j],
        b = extra[k][j]
      if (draft) {
        if (i >= 63 || (i >= 62 && a)) label(x, y + 15, String(a), 47, a ? blue : pencil)
      } else if (i >= 96 || (i >= 92 && k === 2)) {
        if (merge) {
          label(x, y + 13, a + '+' + b + '=' + played[k][j], 38, b ? rust : blue)
        } else label(x, y + 15, String(b), 47, sea)
      }
    }
  }
  label(draft ? 108 : 51, 149, draft ? '原谱' : merge ? '合奏' : '添', draft ? 37 : 32, rust)
  return p.svg
}
export function wroteIt(i: number, morning = false) {
  const { label, path, svg, rect, oval } = page(
    760,
    480,
    morning ? '小红回家　演职员　风铃由五点钟的太阳提供' : '小红回家　演职员',
  )
  label(380, 66, '小 红 回 家', 62, rust).setAttribute('font-family', 'var(--serif)')
  path('M97 91H663', pencil, 2)
  const list = [
    ['原　作', '小满　小惠'],
    ['主　演', '小红'],
    ['布　景', i >= 143 ? '风车' : ''],
    ['灯　光', i >= 143 ? '风车' : ''],
    ['音　乐', i >= 153 ? '风车、白龙' : i >= 148 ? '风车' : ''],
    ['改　灯', '站长'],
  ]
  for (let k = 0; k < list.length; k++) {
    if (i < 141 || (k === 5 && i < 145)) continue
    const y = 142 + k * 59
    label(196, y, list[k][0], 39, blue)
    label(351, y, list[k][1], 44, ink, 'start').setAttribute('font-family', 'var(--serif)')
  }
  if (morning) {
    const cx = 645,
      cy = 241
    label(cx, 150, '风 铃', 37, blue)
    oval(cx, cy, 34, 33, rust, '#ffc766', 4).setAttribute('transform', 'rotate(-12 645 241)')
    for (let j = 0; j < 5; j++) {
      const a = 1.06 + (j * 2 * Math.PI) / 5
      const r = [59, 73, 64, 66, 55][j]
      path(
        'M' +
          (cx + 44 * Math.cos(a)) +
          ' ' +
          (cy + 44 * Math.sin(a)) +
          'L' +
          (cx + r * Math.cos(a)) +
          ' ' +
          (cy + r * Math.sin(a)),
        rust,
        6,
      )
    }
    path('M629 235l5 -1m15 -3l5 -1m-18 20q9 6 15 -4', ink, 3)
  }
  if (i >= 153) {
    rect(598, 365, 90, 78, rust, 'none', 9, 4).setAttribute('transform', 'rotate(-9 643 404)')
    label(643, 417, '初稿', 35, rust).setAttribute('transform', 'rotate(-9 643 404)')
  }
  return svg
}
