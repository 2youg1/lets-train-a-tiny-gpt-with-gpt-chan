// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import {
  actual,
  action,
  cellNames,
  cellCodes,
  hundred,
  silent,
  risk,
  late,
  cutoffs,
  score,
} from './content/alerts'
import './mist.css'

export function myQuestion(i: number) {
  const p = page(850, 356, '手机上的第二张考卷。谁需要这条提醒？')
  const paper = '#fff6d5',
    dim = '#9cadc9',
    sea = '#95ebdc'
  const end = i === 148,
    time = i >= 109 && !end
  p.label(25, 51, '试卷 B', 43, sea, 'start')
  p.path('M27 81H820', '#6483ad', 2.2)
  if (i === 104) p.path('M34 119v56', paper, 4).classList.add('unsent-caret')
  if (i === 104) return p.svg
  if (time) {
    p.label(27, 162, '提前 30 分钟', 56, sea, 'start')
    p.label(817, 160, '到站晚 ≥ 10 分钟', 49, paper, 'end')
    if (i >= 110) {
      p.label(25, 247, '一百趟车　·　全不提醒', 51, dim, 'start')
      p.label(26, 327, '晚点 10', 52, paper, 'start')
      p.label(815, 327, i === 110 ? '答对 ？' : '答对 90　　漏报 10', 52, sea, 'end')
    } else p.label(25, 247, '停开另记', 52, dim, 'start')
    return p.svg
  }
  p.label(24, 164, '想搭末班车的人', 62, paper, 'start')
  if (end) {
    p.label(552, 171, '？', 109, '#ffbf81').setAttribute('font-family', 'var(--serif)')
    p.path('M20 191Q222 184 476 190', '#ffbf81', 4.2)
  }
  p.label(23, 255, '提前半小时，发晚点提醒。', 55, dim, 'start')
  if (i === 108) p.label(23, 338, '接站的人要等多久？', 52, sea, 'start')
  return p.svg
}

const ink = '#1e3155',
  faint = '#37527c',
  amber = '#843729',
  jade = '#005456'
export function mist(i: number) {
  const n = i >= 130 ? silent : hundred,
    counted = i >= 127
  const caption =
    i === 114
      ? '四格表，晚点为正类。'
      : i >= 130
        ? '一百趟车，始终不提醒，漏掉全部十趟晚点。'
        : counted
          ? '提醒十二次，命中六次，漏报四次，误报六次，正确静默八十四次。'
          : '车窗上的混淆矩阵。行是是否发提醒，列是实际是否晚点。'
  const p = page(820, 388, caption)
  const row = i === 122 || i === 123 || i === 131 || i === 132
  const col = i >= 124 && i <= 126
  const diagonal = i === 129 || i === 130
  const cells = [n.tp, n.fp, n.fn, n.tn]
  const fog = (d: string) => {
    p.path(d, '#edfaff95', 12.5)
    p.path(d, '#436184', 8)
  }
  fog('M509 12Q504 156 512 286')
  fog('M11 170Q267 163 801 171')
  if (i === 114) {
    p.label(345, 53, '晚点　＋', 47, ink)
    p.label(407, 370, '正类　·　想找的事', 48, ink)
    return p.svg
  }
  p.path('M190 10Q186 139 194 289M16 66Q432 68 801 64', faint, 3.4)
  p.label(346, 50, actual[0], 46, ink)
  p.label(660, 50, actual[1], 46, ink)
  p.label(98, 135, action[0], 47, row ? amber : ink)
  p.label(98, 244, action[1], 47, ink)
  for (const [j, code] of cellCodes.entries()) {
    const x = j % 2 ? 657 : 348,
      y = j < 2 ? 117 : 227
    const lit =
      (diagonal && (j === 0 || j === 3)) || (row && j < 2) || (col && j % 2 === 0) || (i === 121 && j === 2)
    const item = p.mark('g', { 'data-cell': code, 'data-lit': String(lit) })
    if (lit)
      item.append(p.rect(x - 135, y - 39, 270, 81, row || i === 121 ? amber : jade, '#fffce267', 31, 4))
    if (i === 115 || (i === 116 && j >= 2)) continue
    const color = lit ? (row || i === 121 ? amber : jade) : ink
    const visible = i >= 119
    if (counted) {
      item.append(
        p.label(x - 68, y + 18, code, 48, faint),
        p.label(x + 49, y + 20, String(cells[j]), 62, color),
      )
    } else {
      const name = cellNames[j] + (visible ? ' ' + code : '')
      item.append(p.label(x, y + 17, name, j === 3 && visible ? 38 : 46, color))
    }
  }
  const caption2: Record<number, string> = {
    115: '一趟车，只占一格',
    116: '刚刚发出去的提醒',
    117: '下排这两趟，手机没响',
    118: '混淆矩阵',
    119: '哪一格漏了？',
    120: 'T 对　F 错　　P 报晚　N 报准',
    121: '报了准时，猜错了',
    122: '分母　·　发出的提醒',
    123: '查准率　 TP ÷ (TP + FP)',
    124: '分母　·　晚点的车',
    125: '命中 ÷ (命中 + 漏报)',
    126: '召回率　 TP ÷ (TP + FN)',
    127: '100 趟　 晚点 10　 提醒 12',
    128: '查准 6 / 12　 召回 6 / 10',
    129: '猜对的趟数 ÷ 100',
    130: '不提醒　 0 + 90 = 90',
    131: '查准率　 0 ÷ 0 ？',
    132: '查准率　 —　 没有提醒',
  }
  if (caption2[i]) p.label(410, 365, caption2[i], 47, row ? amber : col ? jade : ink)
  // Large handwritten Chinese, regular Latin and numbers in the table.
  // The brush face joins T/P and F/P at phone sizes.
  for (const t of p.svg.querySelectorAll('text')) {
    if (/[A-Z0-9]/.test(t.textContent || '')) {
      t.setAttribute('font-family', 'var(--serif)')
      t.setAttribute('font-weight', '620')
    }
  }
  if (i === 126) {
    const drop = p.mark('g', { class: 'mist-run' })
    drop.append(
      p.path(
        'M513 257C513 266 499 272 505 278Q512 288 519 279C524 270 513 265 513 257Z',
        faint,
        1,
        '#91b6e0',
      ),
      p.oval(516, 276, 1.9, 3.5, 'none', '#faffff'),
    )
  }
  return p.svg
}

export function validationWindow(k: number) {
  const limit = cutoffs[k],
    result = score(limit)
  const p = page(800, 365, '十二趟验证记录。分数达到门槛就发出提醒。')
  p.label(24, 50, '验证　·　12 趟', 45, ink, 'start')
  p.label(782, 50, '分数 ≥ ' + limit + ' 就发', 43, jade, 'end')
  for (const [i, points] of risk.entries()) {
    const x = 42 + i * 65,
      y = 120
    const yes = points >= limit
    const slot = p.mark('g', { 'data-alarm': String(yes) })
    slot.append(
      p.rect(x - 29, y - 43, 58, 112, yes ? ink : '#5a6989', yes ? '#1a3e5c' : '#f3f8ff69', 10, 2.3),
      p.label(x, y + 2, String(points), 40, yes ? '#ffffff' : ink),
      p.label(x, y + 53, late[i] ? '晚' : '准', 39, yes ? (late[i] ? '#a0f1df' : '#ffce99') : ink),
    )
  }
  p.label(402, 261, '提醒 ' + result.sent + '　　 命中 ' + result.tp + '　　 误报 ' + result.fp, 46, ink)
  p.label(
    400,
    346,
    '查准率　' +
      result.tp +
      ' / ' +
      result.sent +
      ((result.tp * 100) % result.sent ? ' ≈ ' : ' = ') +
      Math.round(result.precision * 100) +
      '%',
    57,
    jade,
  )
  return p.svg
}
