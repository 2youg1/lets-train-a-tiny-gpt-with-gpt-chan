// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { questions, timetables } from './content/exam'
import './weekday.css'

export function fareSlip() {
  const p = page(722, 174, '沿海线补票。至岬西，四站，两人。')
  const ink = '#213f49',
    deep = '#164953',
    stamp = '#9c3328'
  p.rect(18, 23, 120, 125, deep, 'none', 6, 5)
  p.label(78, 75, '补', 52, deep)
  p.label(78, 132, '票', 52, deep)
  p.label(209, 112, '至', 68, ink)
  p.label(438, 112, '岬 西', 74, ink)
  p.path('M181 141h338', deep, 4)
  p.path('M552 12V157', deep, 2).setAttribute('stroke-dasharray', '6 6')
  p.label(633, 81, '4 站', 57, ink)
  p.label(633, 142, '2 人', 57, ink)
  const seal = p.mark('g', { transform: 'translate(279 36) rotate(-19) scale(.83)', opacity: '.79' })
  seal.append(
    p.oval(21, 29, 61, 60, stamp, 'none', 5),
    p.oval(21, 29, 55, 54, stamp, 'none', 2),
    p.label(21, 18, '沿海线', 28, stamp),
    p.path('M-33 25H75', stamp, 2),
    p.label(21, 60, '收讫', 33, stamp),
  )
  return p.svg
}

const blu = '#172d4d',
  red = '#a72c24',
  green = '#0f615e'
export function firstPaper(i: number) {
  if (i >= 69 && i < 95) {
    const p = page(850, 408, '测什么？用哪些题？怎样作答？谁来判分？')
    p.label(12, 48, '出题之前', 45, blu, 'start')
    p.path('M9 76H831', blu, 2)
    const plan = [
      ['评测', 'Eval', '查错，分析结果'],
      ['基准测试', 'Benchmark', '同一套考试'],
      ['基线', 'Baseline', '比较用的旧办法'],
    ]
    for (const [j, [name, en, meaning]] of plan.entries()) {
      if (i < 69 + j) continue
      const y = 150 + 86 * j,
        c = i === 69 + j ? red : blu
      p.label(13, y, name, 42, c, 'start')
      p.label(218, y, en, 40, c, 'start')
      p.label(831, y, meaning, 41, c, 'end')
    }
    if (i >= 73) p.label(420, 400, '新时刻表，能读懂吗？', 46, green).setAttribute('font-family', 'var(--serif)')
    return p.svg
  }
  if (i < 48) {
    const p = page(850, 408, '沿海线试卷 A。一百分。')
    p.label(425, 76, '沿 海 线　・　试 卷 A', 51, blu)
    p.path('M71 120H779', blu, 2)
    const mark = p.mark('g', { transform: 'translate(425 251) rotate(-9)' })
    mark.append(p.label(0, 65, '100', 229, red), p.path('M-201 90Q7 138 214 74', red, 10))
    return p.svg
  }
  const p = page(850, 408, '沿海线试卷 A。题干不同，答案相同。')
  p.label(7, 49, '沿海线　・　试卷 A', 44, blu, 'start')
  p.path('M7 77H820', blu, 2)
  const mark = p.mark('g', { transform: 'translate(695 39) rotate(-11)' })
  mark.append(p.label(9, 36, '100', 89, red), p.path('M-76 45Q19 68 109 41', red, 5))
  for (const j of [0, 1, 2]) {
    const y = 154 + j * 99,
      color = i === 49 + j ? red : blu
    const row = p.mark('g', { 'data-question': j + 1 })
    row.append(
      p.label(13, y, String(j + 1).padStart(2, '0'), 38, color, 'start'),
      p.label(89, y, questions[j], 42, color, 'start'),
      p.label(838, y, timetables[0].time, 45, green, 'end'),
      p.path('M7 ' + (y + 33) + 'H837', '#55555659', 1.7),
    )
    if (i === 49 + j) row.append(p.oval(35, y - 15, 34, 36, red, 'none', 3.2))
  }
  return p.svg
}
export function homeScreen(i: number) {
  if (i >= 86) {
    const p = page(790, 372, '五月一日，傍晚六点。')
    const teal = '#82efdc',
      ink = '#fffce9',
      dim = '#92b9ed'
    p.label(395, 62, '重查　·　出发前', 46, ink)
    p.path('M22 99H769', '#729ece87', 3)
    p.label(395, 188, '5 月 1 日', 54, dim)
    p.label(395, 309, '18:00', 101, teal)
    return p.svg
  }
  const p = page(790, 372, i === 42 ? '100 道题都正确。' : i >= 63 ? '给它什么，考它什么？' : '等车小程序。')
  const teal = '#82efdc',
    ink = '#fffce9',
    dim = '#92b9ed'
  p.label(25, 45, i >= 63 ? '出题之前' : '等车小程序.py', 40, teal, 'start')
  p.path('M22 76H769', '#729ece87', 3)
  if (i >= 63) {
    if (i >= 64) {
      p.label(46, 150, '我想知道，', 48, ink, 'start')
      p.label(46, 239, '给它', 48, ink, 'start')
      p.label(46, 320, '它能否', 48, ink, 'start')
      p.path('M197 246H739M197 326H739', dim, 3)
    } else p.path('M46 111v53', teal, 5).classList.add('unsent-caret')
  } else {
    if (i >= 41) {
      p.label(54, 156, '沿海线时刻表', 46, ink, 'start')
      p.label(54, 236, '试卷 A', 46, ink, 'start')
      p.label(728, 236, '100 题', 48, ink, 'end')
    }
    if (i === 42) {
      p.label(54, 335, '正确率', 46, teal, 'start')
      p.label(728, 334, '100%', 86, teal, 'end')
    } else p.path(i >= 41 ? 'M54 293v51' : 'M54 111v51', teal, 5).classList.add('unsent-caret')
  }
  return p.svg
}
