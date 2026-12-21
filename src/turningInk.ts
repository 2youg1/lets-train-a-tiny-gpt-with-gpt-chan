// SPDX-License-Identifier: MPL-2.0
import { decayStep } from './labs/adam'
import { page, type Page } from './pageTools'
import { jobs, angle, learningRate, muonFrame, pencilPose, routeMode } from './content/turning'

const ink = '#392f45',
  indigo = '#283961',
  red = '#a52d24',
  green = '#15555c',
  ochre = '#b3782f'

export function weekList(i: number) {
  const p = page(474, 390, '这个星期到天文台的时间。每天比前一天早一分钟。')
  p.label(237, 42, '到山上的时间', 43, ink)
  p.path('M27 63H448', ink, 2)
  for (let d = 0; d < 6; d++) {
    const y = 111 + 52 * d
    if (i >= Math.min(3, d) && (d < 5 || i >= 5)) {
      p.label(128, y, '星期' + '一二三四五六'[d], 40, ink)
      p.label(315, y, d === 5 ? '？' : '19 : ' + (59 - d), 45, d === 5 ? red : indigo)
      if (d === 5) p.path('M282 ' + (y + 6) + 'q46 3 74 -5', red, 3)
    }
  }
  return p.svg
}

export function pocketNote(visible: boolean) {
  const p = page(510, 176, '她把纸条推回了口袋。')
  for (let n = 0; n < 29; n++) {
    const x = 55 + ((n * 47) % 350),
      y = n % 2 ? 50 : 114
    p.path('M' + x + ' ' + y + 'q52 13 78 -3', '#7b5d5944', 0.75)
  }
  if (visible) {
    p.label(251, 67, '从明天起，', 49, indigo)
    p.label(260, 137, '七点来，好不好？', 49, indigo)
  } else {
    p.label(166, 69, '从明天起，', 42, ink)
    p.path('M44 59Q183 43 321 64M52 52Q173 62 307 56', ink, 2)
  }
  return p.svg
}

function pencil(p: Page, x: number, y: number, a: number, color: string) {
  const tool = p.mark('g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + a + ')' })
  const parts = [
    p.path('M0 0L34 -10H121L126 -7V7L121 10H34Z', '#4e2c24', 1.8, '#f6cca0'),
    p.path('M0 0L11 -3V3Z', ink, 1, ink),
    p.path('M34 -10H122Q127 -6 122 10H34L30 6L33 1L29 -4Z', ink, 1.6, color),
    p.path('M36 -5H120M36 6H120', '#f7cea3', 1.1),
    p.path('M111 -8V9M116 -9V9', '#f1bb63', 3),
  ]
  tool.append(...parts)
}
export function pencils(start: number, diff: number) {
  const p = page(690, 305, '两支铅笔笔尖相抵。蓝色是查询，朱色是键。')
  p.oval(155, 152, 126, 126, '#b79472', 'none', 1)
  for (let i = 0; i < 12; i++) {
    const a = angle(30 * i)
    const x = Math.cos(a),
      y = Math.sin(a)
    p.path('M' + (155 + 122 * x) + ' ' + (152 + 122 * y) + 'l' + 8 * x + ' ' + 8 * y, ochre, 2)
  }
  const first = start * 30 - 90
  pencil(p, 155, 152, first, red)
  pencil(p, 155, 152, first + 30 * diff, indigo)
  p.oval(155, 152, 6, 6, ink, ink)
  p.label(480, 44, '每往后一格，转 30°', 31, ink)
  p.path('M316 65H648', ink)
  p.label(485, 112, '蓝笔 Q　位置 ' + (start + diff), 34, indigo)
  p.label(485, 162, '红笔 K　位置 ' + start, 34, red)
  p.label(485, 225, '差 ' + diff + ' 格　·　夹角 ' + diff * 30 + '°', 34, green)
  const score = Math.cos(angle(30 * diff))
  p.label(
    485,
    279,
    '单位向量点积　' + (Math.abs(score) < 1e-8 ? '0' : score.toFixed(3).replace('-', '−')),
    29,
    ink,
  )
  return p.svg
}

export function ellipse(n: number, degrees = 24, wide = 0.08) {
  const p = page(716, 302, '一张二维更新矩阵怎样改变一个圆。比较原来等长的两根轴。')
  const unit = n === -1,
    goal = n === 6
  const m = muonFrame(Math.max(0, Math.min(5, n)), degrees, wide)
  const x = unit || goal ? 1 : m.horizontal,
    y = unit || goal ? 1 : m.vertical
  const ratio = Math.max(x, y) / Math.min(x, y)
  const a = unit ? 0 : degrees
  const radius = 111
  p.oval(157, 152, radius, radius, '#988074', 'none', 2).setAttribute('stroke-dasharray', '6 6')
  p.path('M9 152h293M157 7v291', '#b39984', 1.5)
  p.oval(157, 152, radius * x, radius * y, green, '#0e795518', 3).setAttribute(
    'transform',
    'rotate(' + -a + ' 157 152)',
  )
  const arrow = (length: number, turn: number, color: string) => {
    const l = length * radius,
      tip = Math.min(14, l * 0.6)
    const g = p.mark('g', { transform: 'translate(157 152) rotate(' + -turn + ')' })
    g.append(p.path('M0 0H' + l, color, 5), p.path('M' + l + ' 0l-' + tip + ' -7v14Z', color, 2, color))
  }
  arrow(x, a, red)
  arrow(y, a + 90, indigo)
  p.oval(157, 152, 4, 4, ink, ink)
  p.label(
    511,
    45,
    unit
      ? '出发　·　单位圆'
      : goal
        ? '理想的正交方向'
        : n === 0
          ? '第 0 轮　·　已缩放'
          : '第 ' + n + ' 轮　·　近似处理',
    33,
    ink,
  )
  p.path('M325 64H693', ink)
  p.label(342, 116, '原横轴　' + x.toFixed(2), 32, red, 'start')
  p.label(342, 167, '原竖轴　' + y.toFixed(2), 32, indigo, 'start')
  p.label(658, 144, a + '°', 33, green)
  p.label(511, 230, '长度比　' + ratio.toFixed(2) + ' ∶ 1', 35, green)
  p.label(511, 285, '只处理更新矩阵', 29, ink)
  return p.svg
}
export function timetable(mode: number, unmarked = false) {
  const end = mode === 2 ? 0 : 0.1
  const cos = mode === 1
  const p = page(
    686,
    287,
    unmarked
      ? '一条上坡、走平、再下坡的小路，停在海平面上方一点。'
      : '先热身，再保持，最后缩小步幅。每个标记是一次更新。',
  )
  if (unmarked) {
    // Hold back the axes for three lines. The same twenty points double as a
    // contour in the player's notebook and a schedule on the next spread.
    p.path('M22 222C98 224 199 221 260 222S562 223 670 222', indigo, 2.6)
    for (let i = 0; i < 27; i++) {
      const x = 25 + ((i * 79) % 579)
      const y = 229 + ((i * 17) % 36)
      p.path('M' + x + ' ' + y + 'q17 2 ' + (12 + ((i * 7) % 34)) + ' 0', '#3151778f', 1.3)
    }
    p.oval(546, 71, 24, 24, ochre, '#ad59251a', 2)
    p.path('M436 67q8 -7 17 2q7 -14 19 -12M394 40q6 -5 12 0q4 -8 12 -9', indigo, 2.5)
  } else {
    p.label(344, 35, '学习率　·　二十步的小路', 34, ink)
    p.path('M30 60V222H655', ink, 2)
  }
  let line = ''
  const marks = []
  for (let i = 0; i < 20; i++) {
    const r = learningRate(i, 3, 9, end, cos)
    const x = 50 + 31 * i,
      y = 222 - 148 * r
    const c = i < 3 ? red : i < 11 ? indigo : green
    if (!unmarked && (i === 3 || i === 11))
      p.path('M' + (x - 15) + ' 53V222', ink, 1.5).setAttribute('stroke-dasharray', '4 4')
    if (!unmarked) p.rect(x - 8, y, 16, Math.max(0, 222 - y), 'none', c + '35', 1, 0)
    marks.push({ x, y, c })
    line += (i === 0 ? 'M' : 'L') + x + ' ' + y
  }
  if (unmarked) {
    p.path('M19 222L' + line.slice(1) + 'L670 222', green, 3, '#49765d1c')
    p.oval(639, 207.2, 6, 6, red, red)
    return p.svg
  }
  p.path(line, green, 2.4)
  for (const { x, y, c } of marks) p.oval(x, y, 6, 6, c, c)
  p.label(78, 270, '热身', 30, red)
  p.label(244, 270, '保持', 30, indigo)
  p.label(514, 270, cos ? '余弦冷却' : '线性冷却', 30, green)
  return p.svg
}
function sketch() {
  const p = page(690, 275, '圆旁边的椭圆。两支曾经等长的箭头。')
  for (const [k, x, y] of [
    [0, 152, 108],
    [1, 516, 10],
  ]) {
    p.oval(x, 135, k ? 137 : 108, y, green, '#877a3111', 3)
    const a = k ? 137 : 108
    p.path('M' + x + ' 135h' + a + 'l-13 -7m0 14l13 -7', red, 4)
    p.path('M' + x + ' 135v-' + y + 'l-6 7m12 0l-6 -7', indigo, 4)
  }
  p.path('M285 135h66l-17 -11m17 11l-17 11', ink, 3)
  return p.svg
}
export function turnInk(i: number) {
  if (i >= 77 && i <= 80) return sketch()
  if (i < 40) return pencils(...pencilPose(i))
  if (i < 100) return ellipse(i === 81 ? -1 : i < 87 ? 0 : i <= 89 ? 6 : i === 90 ? 0 : 5, i < 84 ? 0 : 24)
  return timetable(routeMode(i), i <= 112)
}

export function decayInk(lambda = 0.1) {
  const d = decayStep(lambda)
  const p = page(696, 291, '初始权重为一。任务梯度为零，只看衰减造成的差别。')
  p.label(348, 37, '第一步　·　权重 1　学习率 0.1', 34)
  p.path('M21 57H675', ink)
  p.label(349, 99, '记入账簿的梯度', 30)
  p.label(580, 99, '新权重', 30)
  p.label(115, 155, '加罚分', 34, indigo)
  p.label(350, 155, String(d.penalty.g), 36, indigo)
  p.label(580, 155, d.l2.toFixed(2), 36, indigo)
  p.label(115, 218, '单独衰减', 34, green)
  p.label(350, 218, String(d.plain.g), 36, green)
  p.label(580, 218, d.adamw.toFixed(2), 36, green)
  p.label(348, 280, '单独衰减　1 − 0.1 × ' + lambda + ' = ' + d.adamw.toFixed(2), 31, red)
  return p.svg
}

export function nameTags(i: number) {
  const p = page(784, 356, i === 100 ? '六张名牌。轮到你来分组。' : '早期的六项分工。')
  p.label(392, 37, i === 100 ? '换你分组' : '最初的分工', 34, '#ffe2a4')
  for (const [k, [job, size, who]] of jobs.entries()) {
    const x = 5 + 260 * (k % 3),
      y = 58 + 151 * Math.floor(k / 3)
    const high = who === 'Muon'
    const show = i < 100 && (high || i >= 98)
    const tint = show ? (high ? '#a4451e' : '#21505a') : '#584050'
    p.rect(x, y, 246, 139, '#ac7252', '#fce9c7', 7)
    p.label(x + 123, y + 39, job, 31, ink)
    p.label(x + 123, y + 77, size, 28, ink)
    p.path('M' + (x + 23) + ' ' + (y + 87) + 'h200', tint, 1)
    p.label(x + 123, y + 125, show ? who : '?', 30, tint)
  }
  return p.svg
}
