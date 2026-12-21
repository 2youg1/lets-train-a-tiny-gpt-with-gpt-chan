// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import {
  cardNames,
  deal,
  round,
  slips,
  unequal,
  placeBuses,
  pipeline,
  type Round,
  type Plan,
} from './content/parallelism'

const ink = '#2e3454',
  green = '#14554a',
  red = '#9e3225',
  blue = '#1d4778'
const colors = [blue, red, green, '#72416d']
const tint = ['#388aa11a', '#b946271f', '#0a8f5e1c', '#9946a220']
const heading = (p: Page, s: string, w = 704) => {
  p.label(w / 2, 38, s, 35, ink)
  p.path('M17 56H' + (w - 17), ink, 1.5)
}
export function plan(i: number) {
  if (i === 68 || i === 69) return 'repeat'
  return i === 72 || i === 73 ? 'pile' : 'even'
}
export function allotment(i: number, arrangement: Plan = plan(i), cards: 4 | 8 = i === 74 ? 4 : 8) {
  const d = deal(arrangement, cards),
    question = i === 56 || i === 74,
    separate = i === 57 || i === 58
  const p = page(704, 302, '八页观测记录的分法。卡上的字母是卡号。')
  heading(
    p,
    i === 56
      ? '八页记录　·　一份小模型'
      : i === 74
        ? '八页记录　·　请你分到四张卡上'
        : separate
          ? '试八种学习率　·　各练各的'
          : '每卡一个副本　·　共同更新',
  )
  for (let n = 0; n < cards; n++) {
    const x = 12 + (n % 4) * 172,
      y = 70 + Math.floor(n / 4) * 91
    const pages = d.cards[n]
    const count = pages.length
    const s = question
      ? '？'
      : separate
        ? '独立'
        : !count
          ? '空着'
          : count > 2
            ? count + ' 页'
            : '页 ' + pages.join('、')
    const color = separate
      ? colors[n % 4]
      : (arrangement === 'pile' && count === d.longest) || arrangement === 'repeat'
        ? red
        : blue
    p.rect(x, y, 161, 81, color, separate ? tint[n % 4] : color + '10', 8, 1.9)
    p.label(x + 27, y + 52, cardNames[n], 32, color)
    p.path('M' + (x + 51) + ' ' + (y + 13) + 'v55', color, 1.5)
    p.label(x + 106, y + 51, s, s.length < 4 ? 30 : 26, ink)
  }
  if (cards === 4) {
    for (let n = 0; n < 8; n++) {
      p.rect(38 + n * 80, 177, 65, 50, green, 'none', 2, 1.5)
      p.label(70 + n * 80, 213, String(n + 1), 32, green)
    }
  }
  const note = question
    ? '每一页都要读到，不能读重。'
    : separate
      ? '八本答案。最后各不相同。'
      : d.repeats
        ? '只读到 ' + d.unique + ' 页　·　重复 ' + d.repeats + ' 次'
        : '读全 8 页　·　最慢一张要读 ' + d.longest + ' 页'
  p.label(352, 287, note, 31, question || separate ? ink : d.repeats || arrangement === 'pile' ? red : green)
  return p.svg
}
function star(p: Page, x: number, y: number, c: string, r = 20) {
  let d = ''
  for (let n = 0; n < 10; n++) {
    const a = (n / 5 - 0.5) * Math.PI,
      size = (n % 2 ? 0.44 : 1) * r
    d += (n ? 'L' : 'M') + (x + size * Math.cos(a)) + ' ' + (y + size * Math.sin(a))
  }
  return p.path(d + 'Z', c, 2.4, c + '24')
}

export function galaxy(i: number) {
  const p = page(706, 336, '两列各四颗星，右边一列被抹成一道银河。')
  const band = p.mark('g', {})
  band.classList.add('erased-streak')
  for (let j = 0; j < 86; j++) {
    const x = 176 + ((j * 17) % 123)
    band.append(p.path('M' + x + ' 4q-42 92 13 170t-4 156', '#45375d17', 0.5 + (j % 5) * 0.54))
  }
  for (let j = 0; j < 179; j++) {
    const t = (j * 37) % 319
    const x = 225 + Math.sin(t / 48 + Math.PI) * 31 + (((j * 91) % 127) - 63)
    const r = 0.7 + (j % 5) * 0.32
    band.append(p.oval(x, t + 6, r, r, 'none', j % 2 ? '#54324e6d' : '#fffad3aa', 0))
  }
  for (let k = 0; k < 4; k++) {
    const y = 43 + k * 83
    star(p, 100, y, ink, 28)
    const erased = star(p, 235, y, ink, 28)
    erased.style.opacity = '.105'
    erased.classList.add('erased-star')
    for (let j = 0; j < 8; j++) {
      const x = 157 + ((14 * j + 3 * k) % 106)
      const curve =
        'M' +
        x +
        ' ' +
        (y + ((j * 47) % 60) - 30) +
        'q' +
        (25 + (j % 21)) +
        ' ' +
        (-3 - (j % 8)) +
        ' ' +
        (50 + (j % 59)) +
        ' ' +
        (-8 - (j % 11))
      const stroke = p.path(curve, j % 3 === 1 ? '#36223945' : '#54426a39', j % 2 === 1 ? 0.8 : 1.6)
      stroke.classList.add('erased-streak')
    }
  }
  if (i >= 76) {
    p.label(520, 69, '四张卡', 44, ink)
    p.path('M391 93H649', ink)
    for (let k = 0; k < 4; k++) {
      const x = 404 + k * 66
      p.rect(x, 132, 42, 110, colors[k], tint[k], 4, 2)
      for (let j = 0; j < 6; j++)
        p.path('M' + (x + 8) + ' ' + (147 + j * 16) + 'h' + (10 + ((k * 12 + j * 11) % 18)), colors[k], 2.3)
    }
    p.label(520, 304, '四份梯度', 35, green)
  }
  return p.svg
}
export function firstCell(i: number, marked = false) {
  const p = page(704, 307, '四个梯度的第一格。按约定使用求和。')
  const show = i >= 82,
    done = i >= 84 || marked
  const { sums } = round('reduce')
  heading(p, i === 81 ? '先看第一格' : done ? '全员归约　·　求和' : 'All-Reduce　·　求和')
  for (let j = 0; j < 4; j++) {
    const y = 88 + j * 60
    star(p, 43, y, colors[j], 18)
    p.label(83, y + 11, String(j + 1), 30, colors[j])
    if (show) {
      p.rect(128, y - 23, 98, 47, colors[j], tint[j], 4)
      p.label(177, y + 12, String(slips[j][0]), 35, colors[j])
      p.path('M236 ' + y + 'L305 177', colors[j], 1.7)
      p.path('M388 177L468 ' + y + 'h25l-10 -6m0 12l10 -6', green, 2)
      p.rect(504, y - 23, 146, 47, green, 'none', 4)
      p.label(577, y + 11, done ? String(sums[0]) : '？', 34, green)
    } else p.path('M130 ' + y + 'h497', ink, 1)
  }
  if (show) {
    p.oval(347, 177, 42, 42, green, '#4e8b5615', 2.4)
    p.label(347, 190, '＋', 45, green)
  }
  return p.svg
}
export function weighted(a = 1, b = 3, explain = true) {
  const p = page(704, 299, '甲乙各自的平均梯度。分别按卡数和按样本数合并。')
  const d = unequal(a, b)
  for (const [j, [card, n, v]] of (
    [
      ['甲', a, 2],
      ['乙', b, 6],
    ] as const
  ).entries()) {
    const x = 15 + j * 344
    p.rect(x, 12, 329, 136, colors[j], tint[j], 6)
    p.label(x + 162, 54, card + '卡　均值 ' + v + '　' + n + ' 条', 33, colors[j])
    for (let k = 0; k < n; k++) {
      const left = x + 164 + (k - (n - 1) / 2) * 67
      p.rect(left - 25, 73, 50, 55, colors[j], 'none', 4, 1.7)
      p.label(left, 113, String(v), 35, colors[j])
    }
  }
  p.label(16, 207, '按卡', 33, ink, 'start')
  p.label(393, 207, '(2 ＋ 6) ÷ 2 ＝ ' + (explain ? d.naive : '？'), 32, ink)
  const fmt = (n: number) => Number(n.toFixed(3))
  p.label(16, 275, '按条', 33, green, 'start')
  const answer = fmt(d.fair) === d.fair ? ' ＝ ' : ' ≈ '
  p.label(
    394,
    275,
    '(' + a + '×2 ＋ ' + b + '×6) ÷ ' + d.count + (explain ? answer + fmt(d.fair) : ' ＝ ？'),
    32,
    green,
  )
  return p.svg
}

export function stamps() {
  const p = page(690, 298, '两枚星星印章。梯度只平均一次。')
  for (let k = 0; k < 2; k++) {
    const x = k ? 490 : 200,
      y = k ? 143 : 151
    const group = p.mark('g', { transform: 'rotate(' + (k ? 8 : -14) + ' ' + x + ' ' + y + ')' })
    group.append(
      p.oval(x, y, 124, 124, red, '#9e322509', 4),
      p.oval(x, y, 114, 114, red, 'none', 1.75),
      star(p, x, y - 27, red, 68),
      p.label(x, y + 74, k ? '等权' : '求和', 32, red),
    )
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      group.append(p.oval(x + 102 * Math.cos(a), y + 102 * Math.sin(a), 1.5, 1.5, red, red))
    }
  }
  return p.svg
}
export function tableExchange(op: Round) {
  const { received } = round(op)
  const p = page(706, 308, '四张卡，四行梯度，每行的四列按列求和。')
  const title = {
    local: '本地梯度　·　每列分给一人',
    scatter: 'Reduce-Scatter　·　求和分片',
    gather: 'All-Gather　·　收回四片和',
    reduce: 'All-Reduce　·　全员得到和',
  }
  heading(p, title[op], 706)
  for (let i = 0; i < 4; i++) {
    const y = 70 + i * 59
    star(p, 49, y + 23, ink, 17)
    p.label(88, y + 34, String(i + 1), 31, ink)
    for (let j = 0; j < 4; j++) {
      const x = 135 + j * 139
      const v = received[i][j]
      p.rect(x, y, 116, 49, v === null ? '#8e776545' : colors[j], v === null ? 'none' : tint[j], 5, 1.9)
      p.label(x + 58, y + 37, v === null ? '·' : String(v), 35, colors[j])
    }
  }
  return p.svg
}

export function exchangeAt(i: number): Round {
  return i === 111 ? 'local' : i < 114 || i === 117 ? 'scatter' : i === 115 ? 'reduce' : 'gather'
}
export function slipPage(i: number, marked = false) {
  if (i < 75) return allotment(i)
  if (i < 81) return galaxy(i)
  if (i < 86) return firstCell(i, marked)
  if (i < 90) return weighted(1, 3, i !== 86)
  if (i === 90) return stamps()
  return tableExchange(exchangeAt(i))
}

const chalk = '#f3e8c0',
  mint = '#91f9ec',
  pink = '#ffbc94'
function volumeInk(i: number) {
  const p = page(732, 324, '每个数四字节。一亿个这样的梯度需要四亿字节。')
  const small = i <= 91
  p.label(366, 41, small ? '四张卡　·　每张四格' : '只算一张梯度表', 36, chalk)
  p.path('M10 67H722', mint, 1.3)
  if (small) {
    for (let row = 0; row < 4; row++) {
      p.label(130, 119 + 59 * row, '卡 ' + (row + 1), 32, pink)
      for (let col = 0; col < 4; col++) {
        p.label(261 + 115 * col, 119 + 59 * row, String(slips[row][col]), 34, mint)
      }
    }
  } else {
    p.label(366, 129, '100 000 000 × 4 字节', 43, mint)
    p.label(366, 197, i === 92 ? '＝ ？' : '＝ 400 000 000 字节', 43, mint)
    if (i > 92) p.label(366, 287, '400 MB　·　约 381.5 MiB', 36, pink)
  }
  return p.svg
}
function boarding(i: number) {
  const p = page(736, 310, '前向从第一层到第四层。反向从第四层起。先算好的可以先上车。')
  const back = i > 96
  p.label(368, 37, back ? '反向　·　第四层先算好' : '前向　·　第一层先出发', 34, chalk)
  for (let j = 0; j < 4; j++) {
    const x = 30 + j * 181
    const c = back ? (j >= 2 ? mint : chalk) : mint
    p.rect(x, 78, 125, 77, c, c + '16', 8, 3)
    p.label(x + 62, 128, '层 ' + (j + 1), 34, c)
    if (j !== 3)
      p.path('M' + (x + 132) + ' 116h40' + (back ? 'm-28 -7l-12 7l12 7' : 'l-12 -7m12 7l-12 7'), mint, 3)
  }
  if (i >= 98) {
    p.path('M340 225h-42l12 -11m0 22l-12 -11M561 163v21', chalk, 3)
    const c = i === 98 ? mint : pink
    p.rect(371, 191, 311, 82, c, 'none', 15, 3)
    p.path('M379 241h294M420 191v50', c, 3)
    p.oval(409, 277, 15, 15, c, '#102b3e', 4)
    p.oval(642, 277, 15, 15, c, '#102b3e', 4)
    const pass = i === 98 ? 2 : 1
    for (let k = 0; k < 4; k++) {
      p.rect(433 + k * 61, 201, 44, 30, c, pass > k ? c : 'none', 3, 1.6)
      if (pass > k) p.label(455 + k * 61, 226, String(4 - k), 26, '#172641')
    }
    p.label(154, 245, pass === 1 ? '只送一个？' : '先上车？', 36, c)
  } else p.label(368, 254, back ? '先有梯度的层先排队。' : '先算完这一遍，再往回走。', 33, mint)
  return p.svg
}
export const runSizes = [4, 2, 1] as const
export const busPlan = (i: number) => (i === 104 ? 2 : 1)
export function busInk(index: number, light = false) {
  const d = placeBuses(runSizes[index])
  const p = page(704, 287, '四层的反向和梯度传输时间。一次只发一桶。')
  const a = light ? chalk : ink,
    b = light ? mint : green,
    c = light ? pink : red
  const l = 100,
    w = 42
  p.label(352, 38, '每趟先等 2 毫秒　·　每层传 1 毫秒', 31, a)
  for (let t = 0; t <= 14; t += 2) {
    const x = l + t * w
    p.path('M' + x + ' 65V227', a + '55', 1).setAttribute('stroke-dasharray', '5 5')
    p.label(x, 259, String(t), 28, a)
  }
  p.label(42, 116, '反向', 31, a)
  p.label(42, 197, '发送', 31, a)
  for (let j = 0; j < 4; j++) {
    p.rect(l + 2 * w * j, 76, 2 * w - 3, 56, b, b + '1c')
    p.label(l + w * (2 * j + 1), 115, '层 ' + (4 - j), 27, b)
  }
  for (const [i, u] of d.rides.entries()) {
    const left = l + w * u.start
    p.path('M' + (l + w * u.ready) + ' 136v16H' + left + 'v11', c, 2.6)
    p.rect(left, 161, w * 2 - 2, 52, c, c + '16', 3)
    p.label(left + w, 197, '发车', 26, c)
    p.rect(left + 2 * w, 161, w * u.size - 3, 52, c, c + '30', 3)
    p.label(left + w * (2 + u.size / 2), 198, u.size > 1 ? i + 1 + ' 号' : String(i + 1), 27, c)
  }
  p.label(48, 258, '毫秒', 27, a)
  return p.svg
}
export function busScreen(i: number) {
  return i < 96 ? volumeInk(i) : i < 100 ? boarding(i) : busInk(busPlan(i), true)
}

export function splitAt(i: number) {
  return i === 124 ? 1 : i === 125 || i === 126 ? 2 : 0
}
export function scales(which: number, count = 3) {
  const p = page(704, 295, '两卡示意。数据并行、张量并行、流水线并行。')
  heading(p, ['模型相同　·　读不同的页', '同一层　·　各算一组输出', '流水线　·　只看前向'][which])
  for (let n = 0; n < 2; n++) {
    const x = n * 332 + 21
    if (which === 0) {
      p.label(x + 154, 111, '卡 ' + (n + 1) + '　·　页 ' + (n + 1), 33, colors[n])
      for (let j = 0; j < 3; j++) {
        p.rect(x + j * 105, 149, 97, 79, ink, tint[j + 1])
        p.label(x + j * 105 + 48, 201, '层 ' + (j + 1), 32)
      }
    } else if (which === 1) {
      p.label(x + 159, 114, '卡 ' + (n + 1), 33, colors[n])
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) p.rect(x + 20 + j * 95, 143 + k * 28, 85, 21, colors[n], tint[n], 2)
    } else {
      p.label(72, 115 + 75 * n, (n ? '后' : '前') + '半段', 32, colors[n])
      const width = 509 / (count + 1)
      for (const [k, b] of pipeline(2, count)[n].entries()) {
        const left = 169 + k * width
        p.rect(left, 66 + 75 * n, width - 5, 65, b ? colors[n] : '#60517752', b ? tint[n] : 'none')
        p.label(left + width / 2 - 2, 111 + 75 * n, b ? '批 ' + b : '空', 29, b ? colors[n] : '#6b584e')
      }
    }
  }
  p.label(
    352,
    278,
    ['各自算梯度，再一起更新。', '输出按列拼回去。', '每列一拍，左右两头都有空档。'][which],
    30,
    ink,
  )
  return p.svg
}
