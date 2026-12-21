// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { raceScore } from './labs/racePlan'
import { threshold } from './content/recordBook'

const blue = '#204769',
  red = '#952f2e',
  teal = '#155c51',
  line = '#835d4b'
function card(title: string, detail: string) {
  const p = page(704, 308, title + '。' + detail)
  p.label(352, 42, title, 37, blue)
  p.path('M21 61H683', line, 1.75)
  return p
}

// Count adjacent pairs within an item only. Red tea is the unique most
// frequent pair on this menu. Left-to-right merges never cross an item.
export function menuPairs(k: number) {
  const items = ['红茶', '红茶拿铁', '红茶冻', '绿茶']
  const counts = new Map<string, number>()
  for (const item of items)
    for (let i = 1; i < item.length; i++) {
      const pair = item.slice(i - 1, i + 1)
      counts.set(pair, (counts.get(pair) || 0) + 1)
    }
  const [[pair, times]] = Array.from(counts).sort((a, b) => b[1] - a[1])
  const merged = k === 2
  const p = card('茶单　·　从单字开始', merged ? '用一格记红茶，省下三格。' : '相邻的红和茶一共出现三次。')
  let total = 0
  items.forEach((item, n) => {
    let x = 28 + (n % 2) * 332
    const y = n < 2 ? 82 : 160
    for (let i = 0; i < item.length;) {
      const hit = item.startsWith(pair, i)
      const unit = hit && merged ? pair : item[i]
      const active = k > 0 && (hit || (!merged && i > 0 && item.startsWith(pair, i - 1)))
      const w = unit.length === 1 ? 70 : 114
      p.rect(x, y, w, 64, active ? red : blue, active ? '#e9b89c5c' : 'none', 5, 2)
      p.label(x + w / 2, y + 46, unit, 40, active ? red : blue)
      total++
      i += unit.length
      x += w + 6
    }
  })
  p.label(352, 283, '「' + pair + '」出现 ' + times + ' 次　·　共用 ' + total + ' 格', 36, teal)
  return p.svg
}

export function corridor(k: number) {
  const sentence = '雨停了就回家'
  const visible = sentence.slice(k, k + 3)
  const p = card('双端队列　·　只留三格', '当前只保留' + visible)
  p.label(
    352,
    115,
    k === 0 ? '从左往右读' : sentence[k - 1] + ' 从左边走　　　' + visible[2] + ' 从右边来',
    37,
    k === 0 ? blue : red,
  )
  for (let i = 0; i < 3; i++) {
    const x = 118 + i * 162
    p.rect(x, 137, 144, 90, i === 2 && k ? teal : blue, i === 2 && k ? '#17776516' : 'none', 4, 2)
    p.label(x + 72, 202, visible[i], 57, i === 2 && k ? teal : blue)
  }
  p.label(352, 284, sentence.slice(0, k + 3) + '　·　已读 ' + (k + 3) + ' 个字', 37, teal)
  return p.svg
}

export function stackTop(k: number) {
  const a = ['明', '天']
  if (k > 0) a.push('见')
  const back = k === 2 ? a.pop() : ''
  const p = card(
    ['列表 a', 'a.append("见")', 'a.pop()'][k],
    '现在列表里是' + a.join('') + (back ? '，取出' + back : ''),
  )
  a.forEach((v, n) => {
    const x = 114 + 164 * n
    p.rect(x, 95, 146, 102, blue, 'none', 5, 2)
    p.label(x + 73, 164, v, 57, n === 2 ? red : blue)
  })
  p.label(352, 268, ['起初有两项', '在原列表末尾添了一项', '你取出的字　·　' + back][k], 38, teal)
  return p.svg
}

export function gate(k: number) {
  const x = [-2, 0, 3][k]
  const p = card('ReLU　·　取输入和零中更大的那个', '输入 ' + x + '，输出 ' + Math.max(0, x))
  const left = 245
  p.path('M59 239 H640 M' + left + ' 270V81', line, 2)
  p.path('M60 239H' + left + 'L535 85', teal, 6)
  for (let n = -2; n <= 3; n++) {
    const x0 = left + n * 83
    p.path('M' + x0 + ' 237v10', line, 2)
    p.label(x0, 284, String(n), 29, blue)
  }
  const u = left + x * 83,
    v = 239 - (Math.max(0, x) * 83 * 154) / 290
  p.path('M' + u + ' 239V' + v, red, 3)
  p.oval(u, v, 10, 10, red, red)
  p.label(147, 112, '输入　' + x, 35, red)
  p.label(147, 170, '输出　' + Math.max(0, x), 35, teal)
  return p.svg
}

export function scores(k: number) {
  const row = [-1, 0, 1]
  const temp = [0.5, 1, 2][k]
  const unscaled = row.map((x) => Math.exp(x / temp))
  const total = unscaled.reduce((s, v) => s + v, 0)
  const values = unscaled.map((x) => x / total)
  const p = card(
    '「晚」后面　·　温度 ' + temp,
    '三个候选。安的分数最高，概率约为 ' + (values[2] * 100).toFixed(1) + '%。',
  )
  for (let n = 0; n < 3; n++) {
    const y = 82 + 76 * n
    p.label(48, y + 39, ['霞', '风', '安'][n], 39, blue)
    p.label(168, y + 39, '分数 ' + row[n], 34, blue)
    p.rect(252, y, 288, 54, line, 'none', 5, 1.5)
    p.rect(252, y, 288 * values[n], 54, 'none', n === 2 ? teal : blue, 5)
    p.label(615, y + 39, (values[n] * 100).toFixed(1) + '%', 35, n === 2 ? teal : blue)
  }
  return p.svg
}

// A different scenario from the timed puzzle. It uses the same simulator
// without giving away the winning combination or touching its race history.
export function removeOne(k: number) {
  const chips = [0, 1, 2]
  const full = raceScore(chips, 1000)
  const result = raceScore(
    chips.filter((n) => n !== k),
    1000,
  )
  const difference = result.seconds - full.seconds
  const p = card('教学模拟　·　固定 1000 步', '拿走一项后比原方案多用 ' + difference + ' 秒')
  ;[full, result].forEach((r, i) => {
    const y = 80 + i * 78
    p.label(86, y + 41, i === 0 ? '三项全开' : '撤掉一项', 34, blue)
    p.rect(184, y, 355, 57, line, 'none', 4, 2)
    p.rect(184, y, (r.seconds / 120) * 355, 57, 'none', i ? red : teal, 4)
    p.label(615, y + 41, r.seconds + ' 秒', 37, i ? red : teal)
  })
  p.label(352, 277, '损失均为 ' + threshold + '　·　多用 ' + difference + ' 秒', 37, red)
  return p.svg
}
