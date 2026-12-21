// SPDX-License-Identifier: MPL-2.0
import { type Trace, traceFor, samples, serialProfile } from './content/timings'

// The print in the gallery and the adjustable copy on the desk use the same
// drawing. Each row is linear in elapsed time, never in the number of tasks.
export function drawTrace(t: Trace, step: number) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 640 232')
  svg.setAttribute('role', 'img')
  svg.setAttribute(
    'aria-label',
    '两批任务。CPU 为第一批发令用 1 毫秒，GPU 每批算 4 毫秒，批间空闲 ' +
      t.gap +
      ' 毫秒。全过程 ' +
      t.doneB +
      ' 毫秒。',
  )
  function mark(tag: string, attrs: Record<string, string | number>, value?: string) {
    const el = document.createElementNS(ns, tag)
    for (const [name, val] of Object.entries(attrs)) el.setAttribute(name, String(val))
    if (value != null) el.textContent = value
    svg.append(el)
    return el
  }
  const x = (n: number) => 91 + 24 * n
  const label = (x: number, y: number, value: string, size = 24, fill = '#24374b') =>
    mark('text', { x, y, fill, 'font-size': size, 'text-anchor': 'middle' }, value)
  const line = (a: number, b: number, c: number, d: number, stroke: string, sw = 1) =>
    mark('line', { x1: a, y1: b, x2: c, y2: d, stroke, 'stroke-width': sw })
  const bar = (a: number, b: number, row: number, value: string, fill: string, ink = '#fff7dd') => {
    const y = 19 + row * 66
    if (b <= a) return
    mark('rect', { x: x(a) + 0.8, y, width: 24 * (b - a) - 1.6, height: 44, fill, rx: 3 })
    const narrow = b - a === 1
    label((x(a) + x(b)) / 2, y + (narrow ? 29 : 30), value, narrow ? 20 : 24, ink)
  }
  for (let i = 0; i <= 22; i += 2) {
    line(x(i), 14, x(i), 144, '#89624740')
    label(x(i), 172, String(i), 21)
  }
  label(42, 50, 'CPU', 27)
  label(42, 115, 'GPU', 27)
  label(42, 172, '毫秒', 23)
  bar(0, t.readA, 0, '读', '#2c6884')
  bar(t.readA, t.sentA, 0, '发', '#733854')
  if (t.serial) bar(t.sentA, t.doneA, 0, '等', '#eed7b8', '#903b28')
  bar(t.readB, t.readyB, 0, t.secondRead > 2 ? '读乙' : '读', '#2c6884')
  bar(t.readyB, t.sentB, 0, '发', '#733854')
  bar(t.sentA, t.doneA, 1, '算甲', '#307366')
  if (t.gap > 0) bar(t.doneA, t.startB, 1, t.gap > 1 ? '空闲' : '空', '#f9d7ac', '#863414')
  bar(t.startB, t.doneB, 1, '算乙', '#307366')
  for (const [a, b] of [
    [t.sentA, t.sentA],
    [t.sentB, t.startB],
  ]) {
    line(x(a), 63, x(b), 84, '#713252', 2.7)
    mark('path', { d: 'M' + (x(b) - 5) + ' 77l5 7 5-7', fill: 'none', stroke: '#713252', 'stroke-width': 2 })
  }
  const snip = step === 41 || step === 42
  if (snip)
    mark('rect', {
      x: x(t.readA) - 4,
      y: 14,
      width: 32,
      height: 54,
      rx: 3,
      stroke: '#b33221',
      'stroke-width': 3,
      fill: 'none',
    })
  if (step === 46 || step === 47)
    mark('rect', {
      x: x(t.doneA) - 3,
      y: 80,
      width: 24 * t.gap + 6,
      height: 54,
      rx: 4,
      stroke: '#b33221',
      'stroke-width': 3,
      fill: 'none',
    })
  line(x(t.doneB), 2, x(t.doneB), 145, '#962e24', 2.6)
  label(
    320,
    215,
    snip ? '圈内只量到发令的 1 毫秒' : '批间空闲 ' + t.gap + ' 毫秒　　走完两批 ' + t.doneB + ' 毫秒',
    26,
    '#883427',
  )
  return svg
}

export function reportInk(i: number) {
  if (i < 58) return drawTrace(traceFor(i), i)
  const slip = document.createElement('span')
  slip.className = 'time-card'
  const line = (text: string) => {
    const span = document.createElement('span')
    span.textContent = text
    slip.append(span)
  }
  if (i <= 59) {
    line('串行一轮　·　40 毫秒')
    for (const [name, ms] of serialProfile) line(name + '　' + ms + ' 毫秒')
  } else if (i <= 77) {
    line('训练一步')
    line('①　取数据')
    line('②　前向计算')
    line('③　反向传播')
    line('④　更新参数')
  } else {
    line('同机　·　样本等长')
    for (const r of samples) line(r.name + '　' + r.time + ' 毫秒　' + r.size + ' 条')
  }
  return slip
}
