// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import type { Example } from './ExamPage'
import { levels, tTable, tails, display as f } from './content/egretMath'
import { critical5 } from './content/paired'
import {
  trial,
  repeat,
  pilot,
  finalDeltas,
  scatter,
  signal,
  truth,
  examples,
  batches,
  cover,
  type Interval,
} from './content/paired'
import { threshold } from './content/recordBook'
import './pair.css'

const cream = '#fff3d7',
  mint = '#97f1da',
  light = '#b3c8f1',
  apricot = '#ffbb92',
  line = '#738dd4'
const ink = '#31273e',
  red = '#8c362b',
  teal = '#125855'
const signed = (n: number) => n.toString().replace('-', '−')

// The painting and the interactive insert open on the same example, even in
// the gallery or when the reader hides the text window.
export function initialReport(i: number) {
  if (i >= 210) return i < 212 ? 0 : i === 212 ? 1 : 2
  if (i >= 199) return i < 201 ? 1 : 0
  return i === 196 ? 1 : 0
}
export function reportScreen(i: number) {
  if (i >= 210) return losses(initialReport(i))
  if (i === 207) return fullReport()
  if (i >= 199) return seconds(initialReport(i))
  if (i === 198) return seconds(0, 'tap')
  if (i >= 194) return coverage(initialReport(i))
  if (i >= 189) {
    const page = intervalExample(i)
    return page.draw(page.initial)
  }
  if (i === 188) return seconds(0, 'mean')
  const p = page(800, 377, i < 175 ? '报告中一条被删去的数据。' : '雨滴一组的配对用时。')
  const old = i < 175
  p.label(18, 51, old ? '改动报告' : '另试　·　雨滴', 48, mint, 'start')
  p.label(779, 51, old ? '草稿' : '同一目标', 42, light, 'end')
  p.path('M17 81H780', line, 2)
  p.label(47, 162, old ? '旧版' : '旧版 A', 48, light, 'start')
  p.label(262, 162, '132 秒', 56, cream, 'start')
  p.label(47, 249, old ? '新版' : '新版 B', 48, light, 'start')
  if (old) {
    p.label(262, 249, '129 秒', 56, cream, 'start')
    if (i >= 161) {
      const color = i < 166 ? apricot : mint
      const last = p.mark('g', { 'data-deleted': String(i < 166) })
      last.append(p.label(570, 249, '140 秒', 54, color, 'start'))
      if (i < 166) last.append(p.path('M553 233L753 225', color, 6))
    }
    if (i >= 158)
      p.label(
        401,
        353,
        i >= 166 ? '保留全部记录' : i >= 161 ? '删除记录　·　1 项' : '获得巨大成功',
        52,
        i >= 166 ? mint : apricot,
      )
    else p.path('M47 289v69', cream, 4).classList.add('unsent-caret')
  } else {
    p.label(262, 249, i >= 177 ? '130 秒' : '？', 56, i >= 177 ? mint : light, 'start')
    if (i >= 177) p.label(404, 355, '132 − 130 ＝ 2 秒', 58, mint)
    else p.label(403, 355, 'A 和 B，谁先跑？', 48, light)
  }
  return p.svg
}

export function twoCards(i: number) {
  const p = page(800, 348, '两组试跑。各自平均都省两秒。')
  p.label(400, 49, '各省了几秒？', 51, ink)
  p.path('M35 77H765', ink, 2)
  for (const [j, [a, b]] of examples.entries()) {
    const y = 164 + j * 95,
      c = j === 0 ? teal : red
    p.label(60, y, j ? '乙' : '甲', 48, ink)
    p.label(223, y, signed(a), 62, c)
    p.label(406, y, signed(b), 62, c)
    p.label(638, y, '平均 2', 54, c)
  }
  if (i >= 182) p.path('M143 182Q313 193 444 179', teal, 5)
  return p.svg
}

export function dispersion(k: number) {
  const p = page(810, 344, '每次节省的秒数与本组平均相比。逐步计算样本标准差。')
  p.label(404, 52, ['各自减掉平均 2 秒', '把差值乘自己', '平方和 ÷ (2 − 1)', '开方，回到秒'][k], 50, ink)
  p.path('M22 82H788', ink, 3)
  for (const [j, xs] of examples.entries()) {
    const y = 181 + j * 127,
      c = j === 0 ? teal : red
    const { residuals, squares, ss, df, sd } = scatter(xs)
    const signedDiff = residuals.map(signed).join('，')
    const value = [
      xs.map(signed).join('，') + '　→　' + signedDiff,
      signedDiff + '　→　' + squares.join('，'),
      '(' + squares.join(' + ') + ') ÷ ' + df + ' = ' + ss / df,
      '√' + ss / df + '　≈　' + sd.toFixed(2) + ' 秒',
    ][k]
    p.label(60, y, j ? '乙' : '甲', 56, ink)
    p.label(474, y, value, 52, c)
  }
  return p.svg
}

export function precisionOfMean(k: number) {
  const n = [2, 4, 8, 16][k],
    s = 2 / Math.sqrt(n)
  const p = page(810, 366, '假定样本标准差同为两秒，配对越多，标准误越小。')
  p.label(402, 55, '标准差都取 2 秒', 52, ink)
  p.label(407, 143, '2 ÷ √' + n + '　≈　' + s.toFixed(2) + ' 秒', 59, teal)
  p.path('M74 244H736', ink, 3)
  for (const x of [-1, 0, 1]) {
    p.path('M' + (405 + x * 180) + ' 245v20', ink, 3)
    p.label(405 + x * 180, 310, x === 0 ? '均值' : x < 0 ? '−1 秒' : '+1 秒', 40, ink)
  }
  const d = s * 180
  p.path('M' + (405 - d) + ' 241h' + d * 2, teal, 14)
  p.oval(405, 242, 14, 14, teal, '#fffbdb', 4)
  return p.svg
}

// All interval views use the same zero line and scale in seconds. A
// mirrored and shifted pair of examples keep the hypothetical cases apart
// from the results derived from the logs.
const moved = (c: Interval, by: number) => ({
  ...c,
  lower: c.lower + by,
  upper: c.upper + by,
  mean: c.mean + by,
})
const scenarios = [trial, moved(trial, 1), moved(trial, -3.8)]
export function seconds(
  k: number,
  step: 'mean' | 'width' | 'table' | 'tap' | 'explore' = 'explore',
  scale = 1,
) {
  const sample = scenarios[k]
  const p = page(840, 373, '旧版减新版的平均用时差。金色为零，正数表示新版快。')
  const x = (v: number) => 420 + v * 76
  const a = x(step === 'width' ? sample.mean - scale * sample.se : sample.lower),
    b = x(step === 'width' ? sample.mean + scale * sample.se : sample.upper)
  p.label(22, 52, k === 0 ? '试跑　·　5 对' : '假设　·　5 对', 45, mint, 'start')
  p.label(816, 52, 'A − B　秒', 42, light, 'end')
  p.path('M30 218H810', line, 3)
  for (const n of [-4, -2, 0, 2, 4]) {
    const tone = n === 0 ? apricot : light
    p.path('M' + x(n) + ' 208v22', tone, 4)
    p.label(x(n), 276, signed(n), 42, tone)
  }
  p.path('M420 84V214', apricot, 4)
  const span = p.mark('g', { 'data-range': k, 'data-open': String(step === 'mean') })
  span.setAttribute('style', 'transform-origin:' + x(sample.mean) + 'px 165px')
  span.append(p.path('M' + a + ' 166H' + b, mint, 10), p.path('M' + a + ' 145v42M' + b + ' 145v42', mint, 6))
  p.oval(x(sample.mean), 166, 14, 14, cream, '#0a213f', 6)
  p.label(x(sample.mean), 121, signed(+sample.mean.toFixed(2)), 50, cream)
  if (step === 'tap') {
    const pencil = p.mark('g', { class: 'axis-pencil', transform: 'translate(420 168) rotate(-150)' })
    pencil.append(
      p.path('M0 0L26 -10L26 10Z', '#42312f', 2, '#edbd84'),
      p.path('M0 0L8 -3L8 3Z', '#382f3c', 2, '#4e3c44'),
      p.path('M26 -11H186L194 -6L194 6L186 11H26Z', '#d8d2a1', 2, '#635453'),
      p.path('M29 -5H182', '#f3dfae', 3),
    )
  }
  const caption =
    step === 'mean'
      ? pilot.map(signed).join('，') + '　秒'
      : step === 'width'
        ? f(sample.mean, 2) + ' ± ' + scale + ' × ' + f(sample.se, 3) + ' 秒'
        : step === 'table'
          ? f(sample.mean, 2) + ' ± ' + critical5 + ' × ' + f(sample.se, 3) + ' 秒'
          : '95%　[ ' + signed(+sample.lower.toFixed(2)) + '，' + signed(+sample.upper.toFixed(2)) + ' ] 秒'
  p.label(420, 354, caption, 46, cream)
  return p.svg
}

function criticalTable(k: number) {
  const p = page(840, 373, '双侧 t 表节选。由自由度确定行，置信水平确定列。')
  p.label(416, 49, '双侧 t 表　·　置信水平', 43, cream)
  const x = (i: number) => 330 + i * 192
  p.label(123, 115, '自由度', 39, light)
  levels.forEach((level, i) => p.label(x(i), 115, level + '%', 43, i === k ? mint : light))
  p.path('M35 141H805', line, 3)
  tTable.forEach(({ df, cells }, j) => {
    const y = 197 + j * 77
    const selected = df === trial.df
    if (selected) p.rect(32, y - 51, 778, 67, mint, '#89d4e116', 6, 2)
    p.label(123, y, String(df), 46, selected ? mint : light)
    cells.forEach((n, i) => {
      const found = selected && i === k
      if (found) p.rect(x(i) - 82, y - 49, 164, 63, mint, mint, 7, 2)
      const v = p.label(x(i), y, f(n, 3), 44, found ? '#162b43' : selected ? cream : light)
      if (found) v.dataset.critical = String(n)
    })
  })
  return p.svg
}
export function intervalExample(i: number): Example {
  if (i === 189)
    return {
      options: ['一倍', '两倍', '三倍'],
      initial: 0,
      draw: (k) => seconds(0, 'width', k + 1),
      explanation: [1, 2, 3].map((n) => '左端到 ' + f(trial.mean - n * trial.se, 2) + ' 秒。'),
    }
  if (i === 190)
    return {
      options: levels.map((level) => level + '%'),
      initial: -1,
      prompt: '五对，自由度四。选哪一列？',
      draw: criticalTable,
      explanation: levels.map(
        (level) =>
          '每侧留 ' +
          tails(level) +
          '%。' +
          (level === 95 ? '正好。' : level < 95 ? '两头留多了。' : '两头留少了。'),
      ),
    }
  return {
    options: ['查 t 表', '算长度', '看两端'],
    initial: 1,
    draw: (k) => (k === 0 ? criticalTable(1) : seconds(0, k === 1 ? 'table' : 'explore')),
    explanation: ['自由度四，双侧 95%。', '每边约 ' + f(trial.margin, 2) + ' 秒。', '左端刚好越过零。'],
  }
}

export function fullReport() {
  const p = page(810, 378, '十对独立复跑，平均节省 1.6 秒，双侧百分之九十五区间从0.76秒到2.44秒。')
  p.label(21, 47, '确认　·　独立 10 对', 42, mint, 'start')
  p.label(788, 47, 'A − B　秒', 41, light, 'end')
  finalDeltas.forEach((d, i) => {
    const x = 59 + (i % 5) * 173,
      y = i < 5 ? 129 : 196
    p.label(x, y, (d > 0 ? '+' : '') + signed(d), 52, d > 0 ? cream : apricot)
  })
  p.path('M14 224H798', line, 2)
  p.label(405, 285, '新版平均少用 ' + repeat.mean.toFixed(2) + ' 秒', 49, mint)
  p.label(405, 361, '95%　[ ' + repeat.lower.toFixed(2) + '，' + repeat.upper.toFixed(2) + ' ] 秒', 46, cream)
  return p.svg
}

export function coverage(k: number) {
  const { cases, count } = cover(batches[k])
  const p = page(803, 363, '模拟一百次，每次抽取五对，真值为两秒。其中有' + count + '个区间罩住真值。')
  p.label(16, 46, '真值 ' + truth + ' 秒', 43, mint, 'start')
  p.label(788, 46, '罩住　' + count + ' / 100', 45, cream, 'end')
  for (let col = 0; col < 10; col++) p.path('M' + (45 + 79 * col) + ' 73V354', '#f6d38c', 3)
  cases.forEach((ci, j) => {
    const x = 45 + 79 * (j % 10),
      y = 86 + 27.5 * Math.floor(j / 10)
    const translate = (n: number) => x + Math.min(35, Math.max(-35, (n - truth) * 5.8))
    const tone = ci.hit ? mint : apricot
    const row = p.mark('g', { 'data-hit': String(ci.hit) })
    row.append(p.path('M' + translate(ci.lower) + ' ' + y + 'H' + translate(ci.upper), tone, 5.5))
    if (!ci.hit) row.append(p.oval(x, y, 11, 11, apricot, 'none', 3))
  })
  return p.svg
}

export function losses(k: number) {
  const { t, p: tail, losses: logs, mean } = signal(k)
  const p = page(844, 381, '五次验证损失。单样本左尾 t 检验，与 3.28 比较。')
  p.label(12, 47, '模拟　·　验证损失', 40, mint, 'start')
  p.label(822, 47, '过线值 ' + threshold, 41, cream, 'end')
  const x = (v: number) => 489 + (v - threshold) * 74500
  p.path('M18 139H830', line, 3)
  p.path('M489 76V184', apricot, 5)
  for (const v of logs) p.oval(x(v), 139, 8, 8, cream, mint, 3)
  p.label(15, 238, '平均　' + mean.toFixed(3), 46, mint, 'start')
  p.label(819, 238, 't　' + signed(+t.toFixed(2)), 46, light, 'end')
  p.path('M17 270H828', line, 2)
  const outcome = tail < 0.01
  p.label(
    414,
    354,
    'p = ' + tail.toFixed(4) + (outcome ? '  <  0.01' : '  >  0.01'),
    61,
    outcome ? mint : apricot,
  )
  return p.svg
}
