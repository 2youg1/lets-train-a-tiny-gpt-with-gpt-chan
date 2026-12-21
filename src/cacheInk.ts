// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import {
  evening,
  seaPrefix,
  continuation,
  decoding,
  revised,
  allocation,
  advertised,
  paging,
  blocks,
} from './content/cache'
import './cache.css'

const ink = '#28304c',
  old = '#145a52',
  fresh = '#972f29',
  wait = '#6c5a54',
  gold = '#87440c'
const mint = '#10897824',
  rose = '#d9685922'
const title = (p: Page, s: string) => {
  p.label(352, 37, s, 35, ink)
  p.path('M15 54H689', ink, 1.5)
}
export const eyeAt = (i: number) => (i <= 69 ? -1 : i <= 72 ? 0 : i < 77 ? 1 : 4)
// The handwriting is a diagram. Each cell represents a whole projected
// vector. It carries neither a learned weight nor a made-up model output.
export function twoRows(i: number, q = eyeAt(i), layer = i === 77 ? 2 : 1) {
  const word = [...evening],
    empty = q < 0,
    current = word[q] ?? ''
  const p = page(
    704,
    300,
    '第' +
      layer +
      '层。' +
      (empty
        ? '先画出五个位置上的键和值。'
        : '「' + current + '」只看「' + word.slice(0, q + 1).join('') + '」。'),
  )
  const head = empty
    ? i === 67
      ? ''
      : '一字一格　·　先看第一层'
    : '第 ' + layer + ' 层　·　「' + current + '」的 Q 能看哪儿？'
  if (head) title(p, head)
  if (i >= 68) {
    p.label(58, 181, 'K', 45, ink)
    p.label(58, 258, 'V', 45, ink)
  }
  word.forEach((c, k) => {
    const x = 153 + k * 119
    const now = k === q,
      future = k > q,
      color = future ? wait : now ? fresh : old
    const letter = p.label(x, 111, c, 49, empty ? ink : color)
    letter.setAttribute('class', 'cache-char')
    if (empty && c === '七') {
      letter.setAttribute('stroke', ink)
      letter.setAttribute('stroke-width', '2')
    }
    for (const j of [0, 1]) {
      const y = 130 + j * 76
      const box = p.rect(
        x - 50,
        y,
        100,
        62,
        empty ? ink : color,
        empty ? 'none' : future ? '#63556010' : now ? rose : mint,
        6,
        2.5,
      )
      if (empty) continue
      if (future) {
        box.setAttribute('stroke-dasharray', '6 6')
        p.path('M' + (x - 15) + ' ' + (y + 16) + 'l30 30m0 -30l-30 30', wait, 4)
      } else {
        p.label(x, y + 44, (j ? 'V' : 'K') + (k + 1), 38, color)
      }
    }
    if (now) p.path('M' + (x - 36) + ' 120h72', fresh, 5)
  })
  return p.svg
}

const request = seaPrefix + continuation,
  lengths = decoding([...seaPrefix].length, [...continuation].length)
export const passAt = (i: number) => (i <= 80 ? 0 : i === 81 ? 1 : 2)
export function seaPass(i: number, at = passAt(i), cached = true, preview = false) {
  const p = page(
    704,
    309,
    '风从海上。' + (cached ? '绿色复用，红色新算。' : '每一遍重算。') + '第 ' + (at + 1) + ' 遍。',
  )
  const prepared = i === 78 || i === 79
  title(
    p,
    i === 78
      ? '风从海上　·　续写三个字'
      : cached
        ? '绿格沿用　·　红格新算　·　圈出新字'
        : '从头再算　·　圈出新字',
  )
  for (const [k, s] of lengths.steps.entries()) {
    if (k > at) break
    const y = 98 + 82 * k
    const seen = k < at
    p.label(21, y + 11, ['预填', '再送', '再送'][k], 31, seen ? wait : ink, 'start')
    for (let j = 0; j < s.context; j++) {
      const x = 135 + j * 69,
        keep = cached && j < s.reused
      const edge = keep ? old : fresh
      p.rect(x - 30, y - 31, 60, 62, edge, keep ? mint : rose, 6, 2).setAttribute(
        'data-projection',
        keep ? 'reuse' : 'new',
      )
      p.label(x, y + 13, request[j], 37, edge)
      if (keep) p.path('M' + (x + 7) + ' ' + (y - 24) + 'l6 6 10 -10', edge, 3)
    }
    p.path('M' + (103 + s.context * 69) + ' ' + y + 'H570l-13 -10m13 10l-13 10', ink, 3)
    p.oval(628, y, 35, 35, gold, '#f4b23532', 3)
    p.label(628, y + 14, prepared && !preview ? '？' : continuation[k], 40, gold).setAttribute(
      'data-result',
      '',
    )
  }
  return p.svg
}
export function nextTime(k: number, ask = false) {
  const { old: before, revised: after, keep } = revised(k)
  const p = page(704, 300, '逐位对照。' + before.join('') + '。' + after.join('') + '。')
  title(p, ask ? '每一层都能沿用到哪儿？' : '前文不变的 ' + keep + ' 格，仍可直接沿用')
  for (const [r, line] of [before, after].entries()) {
    const y = 109 + 107 * r
    p.label(52, y + 14, r ? '改' : '原', 41, ink)
    line.forEach((c, j) => {
      const x = 156 + j * 117,
        color = ask || !r ? ink : j < keep ? old : fresh
      p.rect(x - 47, y - 39, 94, 78, color, ask || !r ? 'none' : j < keep ? mint : rose, 6, 3)
      p.label(x, y + 15, c, 47, color).setAttribute('class', 'cache-char')
      if (before[j] !== c) p.path('M' + (x - 36) + ' ' + (y + 28) + 'h72', fresh, 3)
    })
  }
  if (keep < before.length && !ask) {
    p.path('M' + (100 + 117 * keep) + ' 70v205', fresh, 3).setAttribute('stroke-dasharray', '6 6')
  }
  return p.svg
}

export function readLine(k: number) {
  const n = [4, 8, 16, 32][k],
    p = page(704, 304, '最后一个查询要读 ' + n + ' 对键和值，只新算一对。')
  title(p, '最后一个查询　·　一层一个头')
  const count = Math.min(8, n),
    h = n < 16 ? 90 : n < 32 ? 72 : 39
  for (let i = 0; i < n; i++) {
    const x = 352 - 40 * count + (i % 8) * 80,
      y = 64 + Math.floor(i / 8) * (h + 6)
    const edge = i === n - 1 ? fresh : old
    p.rect(x, y, 68, h, edge, i === n - 1 ? rose : mint, 4, 2)
    p.label(x + 34, y + h * 0.5 + 12, 'KV', 33, edge)
  }
  p.label(352, 286, '读 ' + n + ' 对　·　新写 1 对', 36, ink)
  return p.svg
}

export const memoryAt = (i: number) => (i < 108 ? 0 : i <= 110 ? 1 : i === 111 ? 2 : i === 112 ? 3 : 4)
const sep = (n: number) => n.toLocaleString('en-US')
export function perHead(k: number, stage: number, peek = false) {
  const { depth, bytes, width } = advertised
  const heads = k >= 3 ? 8 : 1,
    people = k >= 4 ? 12 : 1,
    places = 4096
  const bill = allocation(places, heads, people)
  const p = page(704, 302, '一份请求从一个键值头的一个位置算起。第 ' + (k + 1) + ' 步。')
  const word = ['每层每位置', '合起十六层', '整段缓存', '八个头', '十二份请求'][k]
  const labels = [
    [
      'K 和 V 各 ' + width + ' 个数，每个 ' + bytes + ' 字节',
      '2 × ' + width + ' × ' + bytes,
      sep(bill.unit) + ' 字节',
    ],
    ['每个位置　·　一个键值头', sep(bill.unit) + ' 字节 × ' + depth + ' 层', sep(bill.perToken) + ' 字节'],
    [
      '单头　·　' + places + ' 个位置',
      places + ' × ' + places + ' = ' + sep(bill.perHead) + ' 字节',
      bill.mib + ' MiB',
    ],
    ['每个头都存完整的一段', allocation().mib + ' MiB × 8 个头', bill.mib + ' MiB'],
    [
      '每份八个头，前文各不相同',
      allocation(places, 8).mib + ' MiB × ' + people + ' 份',
      sep(bill.mib) + ' MiB',
    ],
  ][k]
  title(p, word + '　·　只计 K 和 V')
  p.label(352, 112, labels[0], 35, ink)
  p.label(352, 182, labels[1], 38, old)
  p.rect(114, 211, 476, 80, old, mint, 8)
  const reveal = peek || stage >= 110 || stage === 107 || stage === 109
  p.label(352, 267, reveal ? labels[2] : '？', 48, fresh)
  return p.svg
}

export function pageMap(k: number) {
  const d = blocks(k),
    order = d.ids.甲.map((x) => x + 1).join(' → ') || '空'
  const p = page(704, 300, '显存里有四个块，每块两个位置。甲的页表 ' + order)
  title(p, paging[k] + '　·　一块放两个位置')
  for (const [n, s] of d.pages.entries()) {
    const x = 15 + n * 170
    const color = s.owner === '甲' ? old : s.owner === '乙' ? fresh : wait
    const fill = s.owner === '甲' ? mint : s.owner === '乙' ? rose : 'none'
    p.label(x + 80, 102, '块 ' + (n + 1), 32, color)
    const block = p.rect(x, 115, 156, 77, color, fill, 5, 2)
    if (!s.owner) block.setAttribute('stroke-dasharray', '6 5')
    p.path('M' + (x + 78) + ' 115v77', color, 1.5)
    for (let j = 0; j < 2; j++) p.label(x + 39 + j * 78, 168, s.chars[j] || '·', 41, color)
  }
  p.label(24, 244, '甲　' + order, 34, old, 'start')
  p.label(680, 244, '乙　' + (d.ids.乙.map((n) => n + 1).join(' → ') || '空'), 34, fresh, 'end')
  p.label(352, 292, '甲读到「' + (d.a || '空') + '」', 36, ink)
  return p.svg
}
export function paperAt(i: number) {
  if (i < 78) return twoRows(i)
  if (i <= 83) return seaPass(i)
  if (i === 93) return pressedTime()
  if (i <= 89) return nextTime(1, i === 85)
  if (i <= 103) return readLine(i - 101)
  if (i <= 105) {
    const p = page(704, 318, '每个数两字节。单独算一个头。')
    title(p, '一份请求　·　一个键值头')
    p.label(352, 122, 'K 和 V　各 64 个数', 43, ink)
    p.label(352, 197, '2 字节　×　16 层', 42, old)
    p.label(352, 273, '×　4096 个位置', 42, old)
    return p.svg
  }
  if (i < 110) return perHead(memoryAt(i), i)
  return ledger(i)
}

// Pressure from the sheet above. A pale ridge follows the darker groove
// where she retraced the two strokes of 七.
function pressedTime() {
  const p = page(704, 300, '翻过去的那张纸，在下一页上压出了一个七。')
  for (const [k, c] of [...evening].entries()) {
    const x = 106 + k * 122,
      y = 167 + [0, 6, -3, 2, -5][k]
    const weight = c === '七'
    const g = p.mark('g', {
      transform: 'rotate(' + [2, -3, -7, 3, 6][k] + ' ' + x + ' ' + y + ')',
      opacity: weight ? 1 : 0.19,
    })
    for (const [a, tint] of [
      [4, '#fff1ca'],
      [0, '#704733'],
      [1.8, '#dba786'],
    ] as const) {
      const text = p.label(x + a * 0.5, y + a, c, 89, tint)
      text.classList.add('cache-char')
      g.append(text)
    }
    if (weight) {
      g.append(p.path('M326 141l61 -13', '#6c433a9e', 1.1), p.path('M349 99q-5 76 8 67', '#71473597', 1.2))
    }
  }
  return p.svg
}
function ledger(i: number) {
  const p = page(1672, 941, '深夜的计算器。一头、八头和多份请求。')
  const ins = i < 114 ? perHead(memoryAt(i), i) : pageMap(Math.max(0, Math.min(i - 113, 5)))
  ins.setAttribute('x', '264')
  ins.setAttribute('y', '233')
  ins.setAttribute('width', '817')
  ins.setAttribute('height', '367')
  ins.classList.add('budget-draft')
  p.svg.append(ins)
  const screen = p.mark('g', { transform: 'rotate(8 1322 341)' })
  const display = p.label(
    1396,
    352,
    i === 110 ? '4096' : i === 111 ? '16777216' : i <= 113 ? '16' : '',
    29,
    '#ebefc3',
    'end',
  )
  display.setAttribute('font-family', 'var(--mono, monospace)')
  display.setAttribute('data-calc', '')
  screen.append(display)
  const key = p.mark('g', { transform: 'rotate(8 1314 552)' })
  key.append(p.oval(1314, 553, 9, 9, 'none', '#ffcc8b', 0), p.path('M1306 550h16m-16 6h16', '#512811', 2.6))
  return p.svg
}
