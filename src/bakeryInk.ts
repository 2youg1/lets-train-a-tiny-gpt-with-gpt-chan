// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { sayings, example, longest, padding } from './content/packets'

const plum = '#913943',
  sage = '#125449',
  ink = '#482d36',
  cocoa = '#72452d'
const berry = '#f6c9b0',
  green = '#cae2ba'
const positions = [11, 145, 277, 410, 544, 678]

function sweet(p: Page, x: number, y: number, warm: boolean) {
  const { rect, path, oval } = p
  const line = warm ? plum : sage
  rect(x - 50, y - 50, 100, 100, line, warm ? berry : green, 8, 2)
  const u = x - 50
  path('M' + u + ' ' + (y - 14) + 'l50 17 50 -17M' + x + ' ' + (y + 3) + 'v46', line, 2)
  path('M' + (x - 42) + ' ' + (y - 39) + 'l40 36 44 -36', line, 2)
  if (warm) {
    for (let j = 0; j < 5; j++) {
      const a = (j * Math.PI * 2) / 5
      oval(x + 12 * Math.cos(a), y + 12 * Math.sin(a), 9, 9, 'none', line)
    }
    oval(x, y, 6, 6, 'none', '#ffda74')
  } else {
    path('M' + (x - 17) + ' ' + (y + 12) + 'q-5 -28 36 -25q-4 26 -36 25', line, 2, line)
    path('M' + (x - 21) + ' ' + (y + 17) + 'l31 -24', '#8cbd88', 3)
  }
}

function counter(i: number) {
  const p = page(800, 470, '第一盒，两块和四块。第二盒，三块和三块。')
  const { rect, label, path } = p
  const a = i >= 66
  for (const [j, row] of example.entries()) {
    const top = j * 228
    if (i < 65) continue
    rect(3, top + 32, 790, 178, cocoa, '#edcf98', 8, 5)
    rect(16, top + 47, 764, 144, '#956640', '#fff9e6', 3, 4)
    for (const [k, cell] of row.cells.entries()) {
      const x = 83 + k * 126
      if (a) sweet(p, x, top + 118, cell.source === 0)
      else label(x, top + 139, '·', 58, cocoa)
      if (k === row.bounds[1]) {
        path('M' + (x - 63) + ' ' + (top + 49) + 'v138', cocoa, 6)
      }
    }
    if (a) {
      const n = row.bounds[1]
      for (const [x, t] of [
        [23 + n * 63, n],
        [23 + (6 + n) * 63, 6 - n],
      ]) {
        rect(x - 56, top + 163, 112, 62, cocoa, '#fff7dd', 7, 2)
        label(x, top + 209, t + '块', 43, x < 380 ? plum : sage)
      }
    }
  }
  return p.svg
}

function four(p: Page, i: number) {
  const { label, rect, path } = p
  const names = [0, 2, 1, 3]
  for (const [j, id] of names.entries()) {
    const chars = [...sayings[id]],
      y = 44 + j * 110
    for (let k = 0; k < longest; k++) {
      const x = 161 + k * 124,
        c = chars[k],
        empty = !c
      if (empty && i < 80) continue
      rect(x - 53, y - 33, 106, 91, empty ? '#947e77' : ink, empty ? '#dfd9de' : j % 2 ? green : berry, 7, 3)
      if (c) label(x, y + 34, c, 60, j % 2 ? sage : plum)
      else if (i >= 82) label(x, y + 27, '空', 44, '#73575d')
    }
  }
  if (i >= 84) {
    path('M600 23h28v364h-28', plum, 4)
    label(701, 241, padding + ' 格', 48, plum)
  }
}

function packed(p: Page, i: number) {
  const { label, path, rect } = p
  const motion = i < 101
  // The teacher suggests inserting a stop symbol. This is a separate example.
  const marker = i >= 96 && i <= 99
  if (marker) {
    label(400, 75, '加一个「完」呢？', 49, ink)
    const text = '早安完再睡一会完'
    for (let j = 0; j < text.length; j++) {
      const x = 68 + j * 95
      rect(x - 39, 176, 79, 88, ink, text[j] === '完' ? '#ffcf73' : j < 2 ? berry : green, 5)
      label(x, 241, text[j], 52, ink)
    }
    if (i >= 98) {
      path('M352 281q-130 111 -283 0m6 23l-6 -23 28 -4', plum, 5)
      label(400, 417, '「再」看得见「早」和「安」吗？', 42, plum)
    }
    return
  }
  for (const [n, row] of example.entries()) {
    if (i >= 93 && n === 1) break
    const y = n * 213 + 92
    const sep = row.bounds[1]
    if (i >= 116 && i < 118 && !n) label(400, 57, '每一段从哪格开始？', 44, ink)
    if (i >= 118 && !n) {
      for (const j of row.bounds) {
        const x = j === 6 ? 772 : positions[j] + 13
        label(x, 53, String(j), 50, sage)
        path('M' + x + ' 63v24', sage, 6)
      }
    }
    for (const [k, cell] of row.cells.entries()) {
      const x = positions[k] + 52
      rect(x - 53, y, 106, 100, cell.source ? sage : plum, cell.source ? green : berry, 5, 3)
      label(x, y + 73, cell.token, 64, ink)
      if (i >= 108 && i < 116) label(x, 66, String(cell.position), 52, ink)
    }
    const boundary = positions[sep] - 14
    if (!motion) path('M' + boundary + ' 77v136', plum, 6)
  }
  if (i < 93) return
  if (i < 102) {
    label(400, 386, i < 101 ? '轮到「再」了' : '只看本句，到自己为止', 46, ink)
    for (const k of [0, 1, 2]) {
      const x = positions[k] + 51
      rect(x - 40, 231, 79, 73, ink, i >= 101 && k < 2 ? berry : green, 6)
      label(x, 288, i >= 101 && k < 2 ? '×' : '●', 49, i >= 101 && k < 2 ? plum : sage)
    }
    return
  }
  if (i < 116) {
    for (let j = 0; j < 5; j++) {
      const x = positions[j] + 119
      path('M' + (x - 52) + ' 218q50 84 104 0m-24 3l24 -3 -1 26', j === 1 ? plum : sage, 5)
      if (i >= 104 && j === 1) path('M' + (x - 22) + ' 236l46 45m-46 0l46 -45', plum, 8)
    }
    label(400, 382, i < 104 ? '安 → 再 ？' : '只计同一段里的下一字', 53, i < 104 ? plum : sage)
    return
  }
  label(400, 295, '第一段　2 格　　 第二段　4 格', 44, ink)
  if (i >= 118) label(400, 402, '[ 0,  2,  6 ]', 65, sage)
}

export function counterInk(id: string, i: number) {
  if (id === 'bythesix') return counter(i)
  const p = page(
    800,
    470,
    i < 88 ? '四行补齐到四格' : i < 116 ? '同一盒，两句独立的训练样本' : '累积长度记录边界',
  )
  if (i < 88) four(p, i)
  else packed(p, i)
  return p.svg
}
