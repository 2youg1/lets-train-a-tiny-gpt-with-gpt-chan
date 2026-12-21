// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { bids, desks, placements, floor, type Desk } from './content/uplink'
const red = '#982a34',
  blue = '#164f69',
  black = '#3f2b3c',
  green = '#05594f'
const paper = '#ffefc8',
  lilac = '#efe8dd'
export function onDesk(i: number) {
  const p = page(900, 520, '星图上的分工草稿。')
  const { svg, label, rect, path, oval } = p
  const rule = (x: number, y: number, w: number) => path('M' + x + ' ' + y + 'h' + w, black, 2.5)
  const arrow = (x: number, y: number, up: boolean, color: string) => {
    const s = up ? -1 : 1
    path(
      'M' + x + ' ' + y + 'v' + s * 110 + 'l-14 ' + -s * 19 + ' m14 ' + s * 19 + 'l14 ' + -s * 19,
      color,
      6,
    )
  }
  const readers = (x: number, y: number, j: Desk, compact = false, marked = false) => {
    const stroke = marked ? green : black
    const w = compact ? 155 : 236
    const h = compact ? 86 : 113
    rect(x - w / 2, y - h / 2, w, h, stroke, marked ? '#cbe7d0' : j < 2 ? lilac : paper, 7, marked ? 6 : 3)
    for (const k of [-1, 1]) path('M' + (x + k * (w / 2 - 17)) + ' ' + (y + h / 2) + 'v18', stroke, 8)
    label(x - (compact ? 0 : 28), y + 19, desks[j], compact ? 56 : 58, stroke)
    if (!compact) {
      const left = x + 24
      for (let n = 0; n < 3; n++) path('M' + left + ' ' + (y + 16 - n * 15) + 'h' + (51 - n * 6), stroke, 4)
      rect(left - 8, y - 29, 66, 58, stroke, 'none', 2, 2)
    }
  }
  const reply = (x: number, j: Desk, y: number) => {
    const first = j === 0
    rect(x - 155, y - 53, 310, 95, first ? blue : red, paper, 13, 3.5)
    label(x, y + 14, (first ? '甲' : '丁') + '　' + (first ? '6' : '2'), 57, first ? blue : red)
  }
  if (i < 43) {
    label(450, 58, i < 36 ? '楼梯两头' : '同一网络层的四个专家', 47, black)
    if (i > 32) {
      for (let j = 0; j < 2; j++) {
        const y = 161 + j * 211
        label(104, y + 19, j ? '楼下' : '楼上', 48, j ? red : blue)
        for (let k = 0; k < 2; k++) readers(349 + k * 318, y, (j * 2 + k) as Desk)
      }
      path('M29 275 H869', black, 2.4).setAttribute('stroke-dasharray', '10 12')
    }
  } else if (i < 56) {
    label(449, 62, '「回」的路由分数 · 已取指数', 44, black)
    for (let k = 0; k < 4; k++) {
      const x = 125 + 217 * k
      const selected = bids.ids.some((j) => j === k) && i >= 46
      const v = placements[2].masses[k]
      label(x, 136, floor(k as Desk), 39, black)
      readers(x, 208, k as Desk, true, selected)
      if (selected) oval(x, 324, 59, 46, red, 'none', 5)
      label(x, 345, String(v), 63, selected ? red : black)
    }
    rule(30, 391, 840)
    if (i >= 47) {
      label(450, 468, i < 50 ? '送什么？' : '送去一串数', 51, green)
      for (const [x, d] of [
        [254, -89],
        [646, 89],
      ])
        path('M' + x + ' 453 l' + d + ' -58', green, 6)
    } else label(450, 464, i < 45 ? '一个位置，四个分数' : '从中选两位', 48, green)
  } else if (i < 72) {
    label(450, 65, '「回」的两份答案 · 第一格', 47, black)
    reply(235, 0, 170)
    reply(665, 3, 170)
    if (i === 57) label(450, 388, '( 6 ＋ 2 ) ÷ 2 ？', 53, red)
    if (i >= 58) {
      const total = bids.total
      label(235, 301, i < 60 ? '12 份' : '12 / ' + total, 56, blue)
      label(665, 301, i < 60 ? '4 份' : '4 / ' + total, 56, red)
      rule(54, 351, 792)
      label(450, 435, i >= 61 ? '6 × 0.75 ＋ 2 × 0.25 ＝ 5' : '两份各占多少？', i >= 61 ? 54 : 48, green)
    }
  } else {
    const both = i >= 75
    label(450, 60, i === 132 ? '两边都收到了' : '往返的纸条', 49, black)
    label(92, 169, '楼上', 43, blue)
    label(92, 408, '楼下', 43, red)
    path('M18 275 H884', black, 2.4).setAttribute('stroke-dasharray', '10 12')
    for (const [j, x, y] of [
      [0, 260, 150],
      [1, 518, 150],
      [2, 518, 389],
      [3, 753, 389],
    ])
      readers(x, y, j as Desk, true, j !== 1 && (both || j !== 2))
    arrow(756, 192, false, red)
    if (both) arrow(257, 362, true, blue)
    label(749, 159, '回', 50, red)
    if (both) label(260, 425, '家', 50, blue)
    if (i === 132) {
      arrow(662, 330, true, green)
      arrow(355, 226, false, green)
      rect(422, 234, 167, 79, 'none', '#f7dbb6', 7, 0)
      label(502, 294, '回信', 49, green)
    }
  }
  svg.setAttribute('aria-label', [...svg.querySelectorAll('text')].map((t) => t.textContent).join('　'))
  return svg
}
