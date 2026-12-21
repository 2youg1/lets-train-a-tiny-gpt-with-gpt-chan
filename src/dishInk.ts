// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { tray, perCard, persistent, trayLimit, twoMeans, combined, readingRace } from './content/trays'

const wine = '#913223'
const blue = '#34395e'
const rice = '#ffedc2'

function china(p: Page, x: number, y: number, n: number) {
  p.oval(x + 1, y + 5, 45, 45, 'none', '#1e05139e')
  p.oval(x, y, 44, 44, '#d59f49', '#fff5d4', 3)
  p.oval(x, y, 39, 39, '#5a5997', '#e1e0f5', 2)
  p.oval(x, y, 28, 28, '#7680ad', '#fffaee', 1)
  for (const a of [-1, 1]) {
    for (const dy of [-5, 0, 5])
      p.oval(x + a * (dy ? 33 : 34), y + dy, 3, 3, 'none', dy ? '#8f7ccc' : '#5a5e9e')
  }
  p.label(x, y + 12, '' + n, 35, blue)
}

export function trayInk(i: number, attempt?: number) {
  const n = attempt ?? (i === 87 ? 0 : i === 88 ? trayLimit : i <= 90 ? 8 : 4)
  const count = Math.min(n, trayLimit)
  const stored = i === 97
  const rest = n > trayLimit
  const caption = rest
    ? '第七只没有位置'
    : i === 91 && count === 4
      ? '一次放四只'
      : stored
        ? '第二轮　保留前一轮的梯度'
        : i === 96
          ? '第一轮　算完先不更新'
          : count
            ? '每只碟子占两格'
            : '固定占用 ' + persistent + ' 格'
  const t = tray(count, 1, 1)
  const p = page(640, 360, caption + '。占用 ' + t.memory + ' GiB，还剩 ' + t.free + ' GiB。')
  p.label(320, 33, '一格 1 GiB　·　已占 ' + t.memory + ' / ' + perCard + ' 格', 30, rice)
  for (let j = 0; j < 10; j++) {
    const x = 6 + (j % 5) * 126,
      y = j < 5 ? 54 : 174
    p.rect(x, y, 120, 111, '#efbf795c', 'none', 9)
    p.path('M' + (x + 60) + ' ' + y + 'v111', '#efbf795c')
    if (j < 4) {
      const color = ['#efe8d1', '#c1dfda', '#f5d19f', '#f5d19f'][j]
      const title = ['参数', stored ? '梯度＋' : '梯度', '优化器', '优化器'][j]
      p.rect(x + 6, y + 9, 108, 93, '#cca378', color, 4, 1)
      p.label(x + 60, y + 55, title, 31)
      p.label(x + 60, y + 87, '2 格', 23, wine)
    } else if (j - 4 < count) china(p, x + 60, y + 54, j - 3 + (stored ? 4 : 0))
  }
  if (rest) {
    p.oval(180, 327, 25, 25, '#e3ad72', '#ffeed8')
    p.oval(243, 327, 25, 25, '#e3ad72', '#ffeed8')
    p.label(180, 338, '7', 30, blue)
    p.label(243, 338, '8', 30, blue)
    p.path('M156 350l49 -45 M217 350l53 -45', '#b8442a', 4)
    p.label(402, 338, '还剩两只', 33, rice)
  } else p.label(320, 338, caption, 31, rice)
  return p.svg
}

export function averages(how: 'both' | 'simple' | 'weighted') {
  const weighted = how === 'weighted'
  const p = page(656, 290, '左边三个有效 token 的平均梯度为 1，右边只有一个，梯度为 3。')
  p.label(328, 34, '看一个参数　·　每格一个有效 token', 29)
  twoMeans.forEach(({ average, count }, j) => {
    const x = 202 + 327 * j
    for (let k = 0; k < count; k++) {
      const mid = x + (k - (count - 1) / 2) * 103
      p.rect(mid - 46, 64, 92, 65, j ? wine : blue, j ? '#e7a87960' : '#80b6cc57')
      p.label(mid, 109, String(average), 39)
    }
    p.label(x, 178, '平均 ' + average, 32)
  })
  if (how === 'both') p.label(328, 251, '两边各占一半？', 37, wine)
  else {
    const value = weighted
      ? combined(twoMeans)
      : twoMeans.reduce((sum, v) => sum + v.average, 0) / twoMeans.length
    p.label(
      328,
      248,
      (weighted ? '(3 × 1 ＋ 1 × 3) ÷ 4' : '(1 ＋ 3) ÷ 2') + ' ＝ ' + value,
      38,
      weighted ? blue : wine,
    )
  }
  return p.svg
}

export function batchPicture(micro: number, rounds: number, cards: number, mode: 'ask' | 'draw' | 'answer') {
  const t = tray(micro, rounds, cards)
  const p = page(
    656,
    245,
    '每卡微批量 ' +
      micro +
      '，累积 ' +
      rounds +
      ' 轮，' +
      cards +
      ' 张卡。' +
      (t.fits ? '每卡占 ' + t.memory + ' GiB。' : '显存不足。'),
  )
  for (let j = 0; j < micro; j++) {
    const x = 328 + (j - (micro - 1) / 2) * 77
    p.oval(x, 36, 32, 26, blue, '#c7d9e134', 3)
    p.oval(x, 36, 24, 18, blue, 'none', 1)
    p.label(x, 46, '' + (j + 1), 27)
  }
  const dx = micro * 38
  p.path('M' + (328 - dx) + ' 67q-2 9 9 9h' + (dx - 17) + 'l8 10 8-10h' + (dx - 17) + 'q9 1 9-9', wine, 3)
  p.label(
    328,
    123,
    '每卡一轮 ' + micro + ' 条　·　' + t.memory + ' / ' + perCard + ' GiB',
    32,
    t.fits ? blue : wine,
  )
  if (mode === 'draw') return p.svg
  for (let j = 0; j < cards; j++) {
    const left = 328 + (j - (cards - 1) / 2) * 78 - 32
    p.rect(left, 141, 64, 38, t.fits ? blue : wine, t.fits ? '#93b7cb4d' : '#ba796a73')
    p.label(left + 32, 170, '卡' + (j + 1), 26)
  }
  const total = !t.fits ? '显存不足' : mode === 'ask' ? '？' : t.global + ' 条'
  p.label(328, 227, micro + ' 条 × ' + rounds + ' 轮 × ' + cards + ' 卡 ＝ ' + total, 34, wine)
  return p.svg
}

export function raceInk(i: number) {
  const p = page(768, 344, '模拟报告。甲每秒读 1000 个，乙每秒读 900 个。甲需读 18 万个，乙需读 13.5 万个。')
  for (const [j, x] of [182, 586].entries()) {
    p.label(x, 35, j ? '过线时读了多少' : '每秒读多少', 36, wine)
    p.label(x, 79, '举例　·　token', 27)
    if (i < 114) continue
    for (const [n, r] of readingRace.entries()) {
      const y = 139 + n * 87
      const v = j ? r.count : r.rate
      p.label(x, y, r.runner + '　' + v, 39)
      p.rect(x - 125, y + 15, (v / (j ? 180000 : 1000)) * 250, 11, 'none', n ? wine : blue, 1)
    }
    if (i >= 115) {
      const r = readingRace[j]
      p.label(x, 312, r.runner + ' 用时 ' + r.count / r.rate + ' 秒', 37, wine)
    }
  }
  return p.svg
}

export const batchOnSheet = (i: number) =>
  [4, 2, i >= 106 ? 8 : 1, i === 101 ? 'draw' : i === 102 || i === 106 ? 'ask' : 'answer'] as const
export function dishPage(i: number) {
  if (i < 98) return trayInk(i)
  if (i <= 99) return averages(i === 98 ? 'both' : 'weighted')
  if (i <= 108) return batchPicture(...batchOnSheet(i))
  return raceInk(i)
}
