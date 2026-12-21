// SPDX-License-Identifier: MPL-2.0
import type { Example } from './ExamPage'
import { page } from './pageTools'
import { before, after, pilot, seedNames, trial } from './content/paired'
import { display as f, correct, steps, total, subtotal, rest, wing, guesses } from './content/egretMath'

const ink = '#302638',
  blue = '#0f585a',
  plum = '#923d2e',
  faint = '#b79271'
const mean = f(trial.mean, 1)
const firstRow = (k: number) => f(before[k]) + ' − ' + f(after[k]) + ' = ' + f(pilot[k]) + ' 秒'
const minus = (k: number) => f(pilot[k]) + ' − ' + mean + ' = ' + f(trial.residuals[k], 1) + ' 秒'
const squared = (k: number) => '(' + f(trial.residuals[k], 1) + ')² = ' + f(trial.squares[k], 2) + ' 秒²'
const choose = (n: number) => (n > 0 ? '+' : '') + f(n) + ' 秒'

// A column is one indivisible trial. The five columns stay in the same
// place from the two stopwatches to the last square on the worksheet.
function columns(offset: number, k: number) {
  const raw = offset <= 11
  const showSquares = offset >= 14
  const p = page(840, 373, raw ? '五对试跑的秒数。旧减新，算省了几秒。' : '每对省下的秒数减平均值，再平方。')
  const rows = raw ? ['旧版 A', '新版 B', '省下'] : ['省下', '减均值', '平方']
  const score = (i: number) => (offset >= 10 || i === k ? f(pilot[i]) : '？')
  const delta = (i: number) => (offset >= 14 || i === k ? f(trial.residuals[i], 1) : '？')
  const square = (i: number) => (showSquares && (offset >= 15 || i === k) ? f(trial.squares[i], 2) : '·')
  p.label(77, 45, raw ? '秒' : '试跑', 35, ink)
  for (const [n, t] of rows.entries()) p.label(81, 115 + n * 69, t, 37, ink)
  seedNames.forEach((name, i) => {
    const x = 225 + 133 * i
    if (k === i) p.rect(x - 59, 6, 118, 265, blue, '#f3ead3', 10, 3)
    p.label(x, 45, name, 37, k === i ? blue : ink)
    const values = raw ? [f(before[i]), f(after[i]), score(i)] : [f(pilot[i]), delta(i), square(i)]
    values.forEach((v, j) => {
      const el = p.label(x, 115 + j * 69, v, 43, v.startsWith('−') ? plum : j === 2 || i === k ? blue : ink)
      el.dataset.column = String(i)
      el.dataset.row = String(j)
    })
  })
  p.path('M20 65 H820 M20 279 H820', faint, 2)
  const line =
    offset === 11
      ? total + ' ÷ ' + pilot.length + ' = ' + mean + ' 秒'
      : offset >= 15
        ? '平方和 = ' + f(trial.ss, 1) + ' 秒²'
        : k < 0
          ? raw
            ? '旧版用时 − 新版用时'
            : '每对省下的秒数 − ' + mean
          : raw
            ? firstRow(k)
            : showSquares
              ? squared(k)
              : minus(k)
  p.label(420, 347, line, 45, blue)
  return p.svg
}

function coverOne(k: number) {
  const p = page(840, 373, '有一对成绩被遮住，五个数的总和仍要等于七。')
  p.label(420, 50, '平均 ' + mean + ' 秒 × ' + pilot.length + ' 对 = ' + total + ' 秒', 43, ink)
  p.path('M25 81H815', faint)
  const right = k === correct
  const tone = k < 0 ? ink : right ? blue : plum
  pilot.forEach((n, j) => {
    const x = 130 + 145 * j
    const hidden = j === wing
    if (hidden) p.rect(x - 57, 93, 114, 134, tone, right ? '#e2edd3' : '#ffedce', 8, 3)
    p.label(x, 136, seedNames[j], 38, hidden ? tone : ink)
    p.label(x, 208, hidden ? (k < 0 ? '？' : f(guesses[k])) : f(n), 46, hidden ? tone : ink)
  })
  p.label(420, 280, rest.map((n) => f(n)).join(' + ') + ' = ' + subtotal, 41, ink)
  const equation =
    k < 0
      ? subtotal + ' + ？ = ' + total
      : subtotal + ' + (' + f(guesses[k]) + ') = ' + (subtotal + guesses[k]) + (right ? '' : ' ≠ ' + total)
  p.label(420, 352, equation, 42, tone)
  return p.svg
}

function arithmetic(k: number) {
  const p = page(840, 373, '从五对的平方和求样本标准差和均值的标准误。计算时保留中间结果的全部精度。')
  const descriptions = ['平方和', '样本方差', '样本标准差', '均值标准误']
  for (let j = 0; j <= k; j++) {
    const y = 67 + 91 * j
    if (j === k) p.rect(10, y - 53, 820, 78, blue, '#edf1d3', 6, 2)
    p.label(29, y, descriptions[j], 39, j === k ? blue : ink, 'start')
    p.label(787, y, steps[j][1], 44, j === k ? blue : ink, 'end')
  }
  if (k === 0) {
    const values = trial.squares.map((n) => f(n, 2))
    p.label(420, 192, values.slice(0, 3).join(' + '), 49, ink)
    p.label(420, 262, '+ ' + values.slice(3).join(' + '), 49, ink)
    p.label(420, 345, '= ' + f(trial.ss, 1) + ' 秒²', 48, blue)
  }
  if (k === 1) p.label(420, 288, '自由度　' + pilot.length + ' − 1 = ' + trial.df, 53, ink)
  if (k === 2) p.label(420, 349, '开平方，单位回到秒', 43, blue)
  return p.svg
}

function bell(k: number) {
  const p = page(840, 373, '假定差值服从正态分布。两侧的带子与中间同宽，越远面积越小。')
  const x = (n: number) => 420 + n * 113
  const y = (n: number) => 286 - 192 * Math.exp(-0.5 * n * n)
  const curve = (a: number, b: number) =>
    Array.from({ length: 121 }, (_, j) => {
      const n = a + ((b - a) * j) / 120
      return x(n).toFixed(1) + ' ' + y(n).toFixed(1)
    }).join(' L')
  const centre = (k - 1) * 2
  p.label(420, 48, '假定　·　差值服从正态分布', 41, ink)
  p.path(
    'M' + x(centre - 0.5) + ' 286 L' + curve(centre - 0.5, centre + 0.5) + ' L' + x(centre + 0.5) + ' 286Z',
    blue,
    2,
    '#368b8359',
  )
  p.path('M' + curve(-3.4, 3.4), blue, 5)
  p.path('M30 286H810', ink, 3)
  p.path('M420 94V288', ink, 2).setAttribute('stroke-dasharray', '6 7')
  for (const [j, title] of ['更慢', '平均差', '更快'].entries()) {
    const px = x((j - 1) * 2)
    p.path('M' + (px - 56.5) + ' 296v11h113v-11', j === k ? blue : faint, j === k ? 5 : 2)
    p.label(px, 358, title, 39, j === k ? blue : ink)
  }
  return p.svg
}

export function egretExample(offset: number): Example {
  if (offset <= 16) {
    const raw = offset <= 11
    const ops = raw ? firstRow : offset < 14 ? minus : squared
    return {
      options: seedNames,
      initial: [7, 8, 12].includes(offset) ? -1 : wing,
      draw: (k) => columns(offset, k),
      prompt: raw ? '点一对，试算能省几秒。' : '点一对，看看它偏了多少。',
      explanation: seedNames.map((s, i) => s + '　' + ops(i)),
    }
  }
  if (offset <= 21)
    return {
      options: guesses.map(choose),
      initial: offset < 20 ? -1 : correct,
      draw: coverOne,
      prompt: '白鹭那格该填几秒？',
      explanation: ['多了两秒。再看看正负号。', '正好凑够七秒。', '还差一秒。'],
    }
  if (offset <= 40) {
    const n = offset < 24 ? 3 : 4
    return {
      options: steps.slice(0, n).map(([s]) => s),
      initial: n - 1,
      draw: arithmetic,
      explanation: [
        '负的偏差平方后也记在内。',
        '五对共用一个均值，除以四。',
        '量这五个差值散得多开。',
        offset === 39 ? '往两边量几个标准误？' : '计算时保留开方后的尾数。',
      ],
    }
  }
  return {
    options: ['左边', '中间', '右边'],
    initial: 1,
    draw: bell,
    explanation: ['同样宽，左边罩住的面积小。', '试着把色带挪到两边。', '离平均越远，越少见。'],
  }
}

// In both cuts her hand hides the third result and leaves four in view.
export function craneNote(tall: boolean) {
  const p = tall
    ? page(1024, 1536, '两秒、三秒、遮住、两秒、一秒。')
    : page(1672, 941, '两秒、三秒、遮住、两秒、一秒。')
  const points = tall
    ? [
        [75, 842],
        [131, 835],
        [0, 0],
        [399, 843],
        [477, 833],
      ]
    : [
        [139, 743],
        [217, 730],
        [0, 0],
        [549, 739],
        [641, 728],
      ]
  points.forEach(([x, y], n) => {
    if (n === wing) return
    const digit = p.label(x, y, f(pilot[n]), tall ? 37 : 43, ink)
    digit.setAttribute('transform', 'rotate(-9 ' + x + ' ' + y + ')')
  })
  const [ax, ay] = tall ? [512, 987] : [768, 823]
  const avg = p.label(ax, ay, pilot.length + ' × ' + mean, tall ? 38 : 45, blue)
  avg.setAttribute('transform', 'rotate(-10 ' + ax + ' ' + ay + ')')
  p.path(tall ? 'M382 1020 l237 -43' : 'M608 862 l317 -55', blue, 2)
  return p.svg
}
export function craneKey() {
  const p = page(736, 414, '删除键')
  const t = p.label(0, 0, 'Del', 20, '#56393f')
  t.setAttribute('transform', 'translate(399 322) rotate(10) skewX(12) scale(1 .88)')
  t.setAttribute('font-family', 'sans-serif')
  return p.svg
}
