// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import './watchInk.css'

// The observatory keeps a private night mark. The same shape reappears when
// the player leaves their own sentence on the back of the envelope.
export function nightMail(copy: string) {
  const { svg, label, oval, path, rect } = page(760, 380, copy)
  const ink = '#394263',
    red = '#9a3431'
  if (copy === '请交下一位值夜人') {
    // The broad left margin is also the place to tear the paper.
    path('M31 11 V369', '#755339', 1.4).setAttribute('stroke-dasharray', '5 6')
    rect(625, 20, 99, 115, red, 'none', 3, 4).setAttribute('stroke-dasharray', '6 5')
    rect(632, 27, 85, 101, red, 'none', 1, 2)
    path(
      'M642 109 Q678 89 708 109 M652 103 V82 Q672 77 694 82 V102 M652 80 A21 21 0 0 1 694 80 L686 79 A15 15 0 0 0 677 62 M665 99 V85 M678 98 V85 M689 99 V85',
      red,
      2,
    )
    path('M660 56 Q645 41 662 34 Q636 34 640 50 Q644 65 660 56 Z', red, 1, red)
    label(695, 55, '✧', 20, red)
    path('M641 115 H706 M644 119 H678', red, 1.6)
    oval(596, 93, 49, 49, ink, 'none', 2.2)
    oval(596, 93, 41, 41, ink, 'none', 1)
    path('M548 77 H643 M548 108 H643', ink, 2)
    label(596, 99, '夜　間', 17, ink)
    for (let n = 0; n < 3; n++) {
      const y = 76 + 16 * n
      path('M394 ' + y + ' q20 -10 39 0 t39 0 t39 0 t39 0', ink, 1.65)
    }
  }
  const title = label(385, 221, copy, copy.length > 9 ? 42 : 55, ink)
  title.setAttribute('transform', 'rotate(-1.5 385 221)')
  title.setAttribute('letter-spacing', copy.length > 9 ? '2' : '9')
  title.setAttribute('style', 'font-family:var(--serif)')
  return svg
}

import type { Example } from './ExamPage'
import {
  accepted,
  criteria,
  examples,
  grade,
  minLong,
  minQuestions,
  questions,
  hits,
  result,
  sizes,
} from './content/protocol'
const plum = '#38304a',
  sea = '#08605c',
  cherry = '#913632',
  faint = '#af9079',
  warm = '#fff4d8'

export function folders() {
  const p = page(1672, 941, '候选模型 A 和 B。除了模型，其他条件尽量保持一致。')
  p.label(570, 395, 'A', 66, plum)
  p.label(1112, 395, 'B', 66, plum)
  return p.svg
}

function timeCheck(k: number, counterexample: boolean) {
  const p = page(
    840,
    373,
    counterexample ? '四份答卷。机器给的分，和应得的一样吗？' : '三份答卷。机器给的分，和应得的一样吗？',
  )
  p.label(165, 47, '答　卷', 38, plum)
  p.label(412, 47, '机器给分', 36, plum)
  p.label(572, 47, '应得', 36, plum)
  p.label(727, 47, '判对了吗', 36, plum)
  p.path('M27 70 H813', faint)
  examples.forEach((text, n) => {
    const y = 118 + n * 72
    if (!counterexample && n === 3) {
      p.path('M38 ' + y + ' H802', faint).setAttribute('stroke-dasharray', '5 8')
      return
    }
    const expected = n < 2
    const machine = grade(text, k === 0 ? 0 : 2, k === 2)
    const match = machine === expected
    if (!match) p.rect(24, y - 40, 792, 58, 'none', '#c84d282a')
    p.label(29, y, '「' + text + '」', 36, plum, 'start')
    p.label(412, y, machine ? '1 分' : '0 分', 38, match ? plum : cherry)
    p.label(572, y, expected ? '1 分' : '0 分', 38, plum)
    p.label(748, y, match ? '判对' : '误判', 36, match ? sea : cherry).dataset.match = String(match)
    if (match) p.path('M663 ' + (y - 12) + ' l11 11 l22 -29', sea, 6)
    else p.path('M665 ' + (y - 27) + ' l29 29 m0 -29 l-29 29', cherry, 6)
  })
  return p.svg
}

// The player gets to try related but different messages when they open the seal.
const warmup = [
  { text: '这么大的人，还要我教你叫车？', marks: [true, false, false] },
  { text: '真不巧啊。您一定很累了吧。', marks: [true, false, true] },
  { text: '请到站内等，我替您叫辆车。', marks: [true, true, true] },
]
function threeChecks(k: number) {
  const p = page(840, 373, '长问试评。只有三项全部通过才记一分。')
  p.label(420, 47, '今夜　·　站员可以替乘客叫车', 39, sea)
  p.rect(25, 78, 790, 87, faint, warm, 10)
  p.label(420, 135, warmup[k].text, 42, plum)
  const marks = warmup[k].marks
  criteria.forEach((text, i) => {
    const x = 151 + i * 270
    const colour = marks[i] ? sea : cherry
    p.label(x, 232, text, 39, plum)
    if (marks[i]) p.path('M' + (x - 24) + ' 270 l16 15 l33 -35', colour, 7)
    else p.path('M' + (x - 15) + ' 252 l31 31 m0 -31 l-31 31', colour, 7)
  })
  p.label(
    420,
    349,
    accepted(marks)
      ? '三项齐全　·　一分'
      : '零一两三'[marks.filter((pass) => !pass).length] + '项没过　·　零分',
    39,
    accepted(marks) ? sea : cherry,
  )
  return p.svg
}

function firstWins(k: number) {
  const p = page(840, 373, '模拟有位置偏好的裁判。反过来放，第一封还是赢。')
  p.label(420, 49, '谁的答复更好？　·　模拟裁判', 40, plum)
  const lines = ['甲　请在东口等我，我去叫车。', '乙　东口避雨，我来帮您叫车。']
  const which = ['甲', '乙']
  for (const j of [0, 1]) {
    const y = 81 + 104 * j
    const index = (k + j) % 2,
      picked = k === 2 || j === 0
    p.rect(46, y, 748, 85, picked ? sea : faint, picked ? '#0f857a18' : warm, 8, picked ? 4 : 2)
    p.label(420, y + 56, lines[index], 40, picked ? sea : plum)
  }
  p.label(420, 344, k === 2 ? '各赢一次　·　请人复核' : '裁判选中了' + which[k], 43, k === 2 ? cherry : sea)
  return p.svg
}

function twoPrompts(k: number) {
  const p = page(840, 373, '换两种问法，同一组开发题的排名发生变化。')
  p.label(420, 43, '开发卷　·　同一组到站时间', 38, plum)
  questions.forEach((question, j) => {
    const y = 73 + j * 145
    const on = k === j || k === 2
    p.rect(19, y, 802, 130, on ? sea : faint, on ? warm : 'none', 8, on ? 4 : 2)
    p.label(420, y + 48, (j === 0 ? '① ' : '② ') + question, 37, plum)
    if (on) {
      const a = [86, 81][j],
        b = [83, 84][j]
      p.label(252, y + 108, 'A　' + a + '%', 44, a > b ? sea : plum)
      p.label(588, y + 108, 'B　' + b + '%', 44, a < b ? sea : plum)
      p.label(420, y + 108, a > b ? '＞' : '＜', 39, cherry)
    } else p.label(420, y + 105, '·　·　·', 41, faint)
  })
  return p.svg
}
function weights(k: number) {
  const p = page(840, 373, '先决定如何汇总。拿九道短问和一道长问举例。')
  if (k === 2) {
    p.label(420, 52, '今夜议定　·　开封前', 45, plum)
    p.path('M64 81 H776', faint)
    const terms = [
      '短问、长问　各占一半',
      '每类独立题　至少 ' + minQuestions + ' 道',
      '长问通过率　至少 ' + minLong + '%',
      '限时十秒　超时记零分',
    ]
    terms.forEach((text, i) => {
      p.label(420, 140 + 66 * i, text, 40, i === 0 ? sea : plum)
    })
  } else {
    const short = k === 0 ? 5 : 9
    p.label(420, 50, '举例　·　九道短问，一道长问', 39, plum)
    p.label(67, 132, '短问', 40, sea, 'start')
    p.label(420, 128, '每格占总分一成', 35, plum)
    p.label(773, 132, '长问', 40, cherry, 'end')
    for (let j = 0; j < 10; j++) {
      const x = 52 + j * 74
      p.rect(x, 166, 68, 82, 'none', j < short ? sea : cherry, 7)
      p.label(x + 34, 218, '10%', 31, warm)
    }
    p.label(420, 322, '权重　　 ' + short * 10 + '%　∶　' + (10 - short) * 10 + '%', 45, plum)
  }
  return p.svg
}

export function watchExamples(i: number): Example {
  if (i <= 249) {
    const counterexample = i >= 248
    const solved = i >= 249
    return {
      options: solved ? ['直接找', '统一后找', '整条比'] : ['直接找', '统一后找'],
      initial: solved ? 2 : 1,
      draw: (k) => timeCheck(k, counterexample),
      explanation: [
        counterexample ? '第二条漏了，第四条混了进来。' : '第二条写的是全角。漏了一分。',
        counterexample ? '最后一条也拿到了一分。' : '统一写法，三条都判对了。',
        ...(solved ? ['统一写法，再比整条回复。'] : []),
      ],
    }
  }
  if (i <= 252)
    return {
      options: ['第一封', '第二封', '第三封'],
      initial: i === 251 ? 1 : 2,
      draw: threeChecks,
      explanation: ['既没说怎么办，还责怪人。', '安慰过了。然后呢？', '能办到的才答应。'],
    }
  if (i <= 255)
    return {
      options: ['甲在前', '乙在前', '对照'],
      initial: i - 253,
      draw: firstWins,
      explanation: ['记下这一次的选择。', '换过位置，它也换了主意。', '顺序影响了选择。'],
    }
  if (i <= 260)
    return {
      options: i === 259 ? ['问法一', '问法二'] : ['问法一', '问法二', '并排看'],
      initial: i === 259 ? 0 : 2,
      draw: twoPrompts,
      explanation: ['A 在前。', 'B 在前。', ...(i === 259 ? [] : ['每种问法的成绩都留下。'])],
    }
  return {
    options: ['每类等重', '每题等重', '写入协议'],
    initial: i === 266 ? 2 : i === 265 ? 1 : 0,
    draw: weights,
    explanation: ['两类通过率的宏平均。', '这时短问占了九成。', '条件没满足，先不选帮手。'],
  }
}

function watchReport() {
  const p = page(840, 453, '盲测回执。宏平均 A 85%，B 70%。长问不足三十道，暂不选用。')
  const columns = [147, 415, 690]
  p.label(420, 56, '值班室　／　盲测回执', 43, plum)
  p.path('M44 85 H796 M44 165 H796 M44 305 H796', faint, 2)
  ;['通过 / 总数', 'A', 'B'].forEach((t, n) => p.label(columns[n], 142, t, 38, plum))
  ;['短问', '长问'].forEach((t, n) => {
    const y = 219 + n * 64
    p.label(columns[0], y, t, 41, plum)
    p.label(columns[1], y, hits.A[n] + ' / ' + sizes[n], 43, plum)
    p.label(columns[2], y, hits.B[n] + ' / ' + sizes[n], 43, plum)
  })
  p.label(columns[0], 361, '宏平均', 41, sea)
  p.label(columns[1], 361, result('A', 5).mark + '%', 43, sea)
  p.label(columns[2], 361, result('B', 5).mark + '%', 43, sea)
  p.label(420, 434, '长问不足三十道　·　暂缓', 39, cherry)
  return p.svg
}

export function watchSheet(i: number) {
  if (i === 281) return watchReport()
  if ((i >= 247 && i <= 255) || i >= 259) return watchExamples(i).draw(watchExamples(i).initial)
  const p = page(830, 455, '同一班车的两种问法。' + questions.join(' '))
  p.label(415, 68, '盐　仓　　／　　末班车', 43, sea)
  p.path('M38 101 H792', faint, 3)
  questions.forEach((text, k) => {
    const y = 143 + k * 135
    if (i === 257 + k) p.rect(16, y - 13, 798, 99, faint, warm, 8, 2)
    p.label(415, y + 52, (k === 0 ? '① ' : '② ') + text, 38, plum)
  })
  return p.svg
}

export function stacks() {
  const p = page(1672, 941, '每通电话算一题，短问积成一大叠，长问只剩一小叠。')
  p.label(512, 477, '短　问', 46, plum).setAttribute('transform', 'rotate(1 512 477) skewX(-4)')
  p.label(1084, 667, '长　问', 58, plum).setAttribute('transform', 'rotate(-1 1115 667) skewX(7)')
  return p.svg
}

export function bookEnd(text: string) {
  const p = page(360, 404, text)
  const rows = text.match(/[^。，]+[。，]/g) ?? [text]
  rows.forEach((word, j) => {
    const t = p.label(18 + j * 27, 104 + 77 * j, word, 47, '#36375a', 'start')
    t.setAttribute('style', 'font-family:var(--serif)')
    t.setAttribute('transform', 'rotate(-3 170 ' + (104 + 77 * j) + ')')
  })
  p.path('M94 300 q64 -13 167 -10 m-89 12 l48 -4', cherry, 2.5)
  return p.svg
}
