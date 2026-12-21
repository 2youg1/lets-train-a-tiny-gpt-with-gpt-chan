// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import {
  compareTimetable,
  sources,
  families,
  variantsOf,
  mixed,
  splitExamples,
  newForecast,
  visibleAtSix,
  months,
  timetables,
} from './content/exam'

const ink = '#272c46',
  wash = '#f6e9ce',
  teal = '#125b55',
  red = '#943624',
  muted = '#6d5249'
export function challenge(k: number) {
  const { line, time, memory, lookup } = compareTimetable(k)
  const p = page(800, 356, '同样一百个问法，换一张表再试。两种答题办法的对照。')
  p.rect(0, 0, 800, 91, 'none', ink, 9)
  p.label(31, 59, line, 43, wash, 'start')
  p.label(760, 60, '末班　' + time, 45, wash, 'end')
  p.label(21, 159, '模拟答法', 39, muted, 'start')
  p.label(456, 159, '回答', 39, muted)
  p.label(759, 159, '答对', 39, muted, 'end')
  p.path('M21 182H774', muted, 2)
  for (const [n, label] of ['只背旧时刻', '照表查找'].entries()) {
    const y = 249 + n * 92,
      points = n ? lookup : memory
    const row = p.mark('g', { 'data-mode': n ? 'lookup' : 'memorized' })
    row.append(
      p.label(21, y, label, 47, ink, 'start'),
      p.label(456, y, n ? time : timetables[0].time, 48, ink),
      p.label(764, y, points + ' / 100', 45, points === 100 ? teal : red, 'end'),
    )
  }
  return p.svg
}
export function origins(k: number) {
  const held = splitExamples[k]
  const p = page(800, 382, '同一张表出的题要在同一边。')
  p.label(89, 55, '原表', 41, ink)
  p.label(320, 55, '训练', 41, teal)
  p.label(635, 55, '测试', 41, red)
  p.path('M9 78H790M476 84V381', muted, 2)
  for (const [i, name] of families.entries()) {
    const y = 97 + i * 98
    const row = p.mark('g', { 'data-original': name, 'data-cross': String(mixed(name, held)) })
    row.append(
      p.rect(5, y, 162, 80, 'none', mixed(name, held) ? '#f1c0a7' : '#e1d5b7', 8),
      p.label(86, y + 54, name, 42, ink),
    )
    for (const b of [false, true]) {
      const ids = variantsOf(name).filter((id) => held.includes(id) === b)
      const x = b ? 637 : 321,
        shade = b ? red : teal
      if (ids.length === 0) row.append(p.label(x, y + 56, '—', 39, muted))
      for (const [n, id] of ids.entries()) {
        const offset = (n - (ids.length - 1) / 2) * 95
        const short = ['原', '译', '改', '原', '原', '问'][id]
        const item = p.mark('g', {
          'data-origin': name,
          'data-place': b ? 'held' : 'train',
          'aria-label': sources[id].join(' · '),
        })
        item.append(
          p.rect(x - 40 + offset, y + 4, 80, 72, shade, b ? '#fff3e0' : '#e0f0e0', 5, 2),
          p.label(x + offset, y + 55, short, 42, shade),
        )
        row.append(item)
      }
    }
    if (mixed(name, held)) {
      row.append(p.path('M13 ' + (y + 78) + 'q72 7 147 0', red, 6))
    }
  }
  return p.svg
}
export function snapshot(k: number) {
  const p = page(800, 394, '四月底封卷，每天傍晚六点交答案。')
  const dateOnly = k === 0
  p.label(19, 52, '封卷 · 4 月末', 42, ink, 'start')
  p.label(777, 54, dateOnly ? '共六个月' : '5 月 1 日　18:00', 42, ink, 'end')
  for (const [i, m] of months.entries()) {
    const x = 10 + i * 131
    const c = i < 4 ? teal : red
    p.rect(x, 82, 122, 70, 'none', c, 7)
    p.label(x + 61, 131, m, 38, '#fff9ec')
  }
  p.path('M529 68v100', '#854c26', 5)
  if (dateOnly) {
    p.label(262, 232, '训练', 47, teal)
    p.label(662, 232, '测试', 47, red)
    p.rect(9, 275, 781, 96, muted, '#f1dfc1', 5)
    p.label(400, 338, '补缺用的平均也只从训练期算。', 43, ink)
  } else {
    for (const [t, id] of [2, 0, 1, 3].entries()) {
      const x = t < 2 ? 21 : 423,
        y = 238 + (t % 2) * 101
      const ok = visibleAtSix[id],
        hide = !ok && k === 1
      const c = ok ? teal : red
      const item = p.mark('g', { 'data-asof': ok ? 'yes' : 'no' })
      item.append(
        p.rect(x - 11, y - 57, 376, 86, c, ok ? '#dfebdc' : '#f6dbc9', 9),
        p.label(x + 179, y, hide ? '？' : newForecast[id].replace('末班车的', ''), hide ? 45 : 36, c),
      )
    }
    p.path('M402 177v193', '#9b7058', 2)
  }
  return p.svg
}
