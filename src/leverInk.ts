// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { toggles, oneLayer, circuit } from './content/switchboard'

const ink = '#452e32',
  blue = '#254662',
  teal = '#145d60',
  rose = '#99372e',
  line = '#9b6448'
// A brass-framed paper label. Even the furthest-away lettering is real text.
export function curtainLabel() {
  const p = page(720, 164, '小红回家。演到一半，随时可以停。')
  p.label(360, 71, '小 红 回 家', 66, rose).setAttribute('font-family', 'var(--serif)')
  p.label(360, 133, '演到一半，随时可以停。', 39, ink)
  for (const s of [-1, 1]) {
    const x = 360 + 210 * s
    p.path('M' + x + ' 50h' + s * 84, line, 1.6)
    p.path('M' + (x - 14) + ' 50 l14 -8 14 8 -14 8Z', rose, 2, '#dda45c')
  }
  return p.svg
}
function bulb(p: Page, x: number, y: number, on: boolean) {
  const g = p.mark('g', { transform: 'translate(' + x + ' ' + y + ')' })
  g.append(
    p.path('M-9 6 C-31 -22 6 -34 15 -15 Q20 -5 9 6 L8 10 H-8Z', ink, 2.9, on ? '#ffcf46' : 'none'),
    p.path('M-6 15h12 M-4 20h8', ink, 3.3),
  )
  if (on) {
    g.append(p.path('M0 -31v-5 M-22 -22l-5 -4 M22 -22l5 -4 M-23 -3h-6 M23 -3h6', rose, 3.4))
  }
}
const guide = (p: Page, ys: number[], xs: number[]) => {
  for (const y of ys) p.path('M21 ' + y + 'H718', line, 1.75)
  for (const x of xs) p.path('M' + x + ' 100V417', line, 1.75)
}
export function plotted(i: number) {
  const plan = i >= 81,
    gate = i >= 97
  const title = gate ? '只拨右边' : plan ? '只乘，再相加' : i >= 72 ? '异或　XOR' : '上 1　下 0'
  const p = page(740, 438, title)
  const { label, path } = p
  if (gate) {
    const { l, r } = toggles[2]
    const row = circuit()[2]
    label(370, 60, '左 ' + l + '　　　右 ' + r, 52, blue)
    path('M40 92H700', line, 2.2)
    const values = [row.a, row.b].map((n) => String(n).replace('-', '−'))
    for (let j = 0; j < 2; j++) {
      const y = 178 + 154 * j
      const first = j === 0,
        written = first || i >= 98
      label(111, y, first ? '左 − 右' : written ? '右 − 左' : '？', 47, ink)
      if (!written) continue
      label(222, y, '=', 44, ink)
      label(286, y, values[j], 50, blue)
      if (!first && i < 99) continue
      path('M338 ' + (y - 15) + ' h39 l-9 -8 m9 8l-9 8', rose, 3)
      p.rect(389, y - 60, 150, 84, teal, '#f5d796', 14, 2)
      label(464, y - 3, 'ReLU', 41, teal)
      if (!first && i < 100) continue
      path('M550 ' + (y - 15) + ' h34 l-9 -8 m9 8l-9 8', rose, 3)
      label(625, y, String(first ? row.x : row.y), 54, teal)
    }
    if (i >= 100) {
      path('M560 353h126', teal, 3)
      label(572, 252, '+', 49, ink)
      label(625, 410, String(row.value), 51, rose)
      label(402, 410, '两路相加', 37, ink)
      bulb(p, 690, 393, true)
    }
    return p.svg
  }
  if (plan)
    label(
      370,
      60,
      '左 × ' + (i >= 82 ? '1' : '？') + ' ＋ 右 × ' + (i >= 84 ? '1' : '？') + ' ＋ 0',
      45,
      blue,
    )
  else label(370, 60, title, 50, blue)
  const columns = plan ? ['左', '右', '灯', '算出'] : ['左', '右', '灯']
  const step = plan ? 174 : 232
  columns.forEach((v, n) => label(22 + step * (n + 0.5), 144, v, 39, ink))
  guide(
    p,
    [94, 158, 224, 290, 356, 420],
    columns.slice(1).map((_, n) => 22 + step * (n + 1)),
  )
  const scores = oneLayer(1, 1, 0)
  toggles.forEach((row, j) => {
    const y = 206 + j * 65.5
    label(22 + step * 0.5, y, String(row.l), 44, blue)
    label(22 + step * 1.5, y, String(row.r), 44, blue)
    if (i >= 70 || (i === 69 && j < 3)) {
      const x = 22 + step * 2.5
      bulb(p, x - 29, y - 11, !!row.goal)
      label(x + 29, y, i >= 73 ? String(row.goal) : row.goal ? '亮' : '灭', 42, row.goal ? rose : ink)
    }
    if (plan) {
      const fixed = [80, 82, 84, 86][j] <= i
      const x = 22 + step * 3.5
      if (j === 3 && fixed) p.oval(x, y - 15, 42, 29, rose, 'none', 3)
      label(x, y, fixed ? String(scores[j]) : '？', 43, j === 3 && fixed ? rose : teal)
    }
  })
  return p.svg
}
