// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { stops, edges, tour, roadNotes, waitingLine } from './content/whaleroad'
import './whaleInk.css'

const places = [
  [95, 225],
  [365, 85],
  [365, 350],
  [666, 85],
  [666, 350],
  [920, 225],
]
// Small crayon pictograms traced from Xiaoman's letter.
const drawings = [
  ['M-57 10L-13 -38L5 -18L25 -31L55 10Z M-30 -19L-18 -14L-11 -20L-4 -12L8 -15', '#728bb6'],
  [
    'M-5 12L-3 -2Q-40 4 -29 -18Q-39 -36 -14 -38Q-4 -55 11 -40Q38 -39 28 -19Q40 1 5 -2L9 12Z M0 -19V6M0 -9L13 -23M0 -11L-14 -25',
    '#8caa72',
  ],
  ['M-29 10L-28 -21H28V10Z M-44 -17H43L23 -34H-30Z M-8 8V-7H8V8', '#dcab62'],
  [
    'M-18 14L-8 -22H6L20 14Z M0 -22L-18 -51L-5 -55Z M0 -22L32 -42L37 -31Z M0 -22L-14 10L-25 3Z M0 -22L-39 -18L-42 -29Z M0 -22L27 -6L18 5Z',
    '#cf8072',
  ],
  ['M-40 4Q-28 -8 -6 -1T40 7 M6 -5L16 -34 M-20 -34Q15 -60 39 -21Q14 -29 -20 -34Z', '#e1b661'],
  [
    'M-41 -29Q-29 -42 -16 -31T9 -31T37 -31M-41 -10Q-29 -23 -16 -12T9 -12T37 -12M-41 8Q-29 -4 -16 6T9 6T37 6',
    '#8bc1ce',
  ],
] as const
type Highlight = {
  path?: number[]
  seen?: number[]
  weights?: boolean
  steps?: boolean
  first?: number
  next?: number[]
  links?: number[]
  whale?: number
  numbered?: boolean
  footer?: string
  waiting?: number[]
}
const ink = '#483335',
  red = '#ad392e',
  dark = '#215860'
export function whaleMap({
  path = [],
  seen = [],
  weights = false,
  steps = false,
  first,
  next = [],
  links,
  whale,
  numbered = false,
  footer,
  waiting,
}: Highlight = {}) {
  const bottom = waiting ? waitingLine(waiting) : footer
  const p = page(
    1020,
    bottom ? 543 : 456,
    (numbered ? stops.map((name, n) => n + ' 号' + name).join('，') + '。' : '') +
      edges
        .map(([a, b, minutes]) => stops[a] + '到' + stops[b] + (weights ? ' ' + minutes + ' 分钟' : ''))
        .join('，') +
      '。每条路都能来回走。' +
      (bottom ?? ''),
  )
  for (const [a, b, d] of edges) {
    const chosen = path.some((n, i) => (n === a && path[i + 1] === b) || (n === b && path[i + 1] === a))
      || (first === a && links?.includes(b)) || (first === b && links?.includes(a))
    const [x1, y1] = places[a],
      [x2, y2] = places[b]
    const x = (x1 + x2) / 2,
      y = (y1 + y2) / 2
    const line = p.path(`M${x1} ${y1} Q${x} ${y - 5} ${x2} ${y2}`, chosen ? red : dark, chosen ? 13 : 6)
    line.dataset.edge = a + '-' + b
    if (chosen) line.dataset.picked = 'true'
    if (!chosen) line.setAttribute('stroke-dasharray', '10 9')
    if (weights) {
      p.oval(x, y, 27, 27, ink, '#fff4d8', 2.9)
      p.label(x, y + 14, d + '', 40, ink).dataset.minutes = a + '-' + b
    }
  }
  for (const [i, [x, y]] of places.entries()) {
    const active = path.includes(i) || first === i
    const queued = next.includes(i)
    const highlight = active || seen.includes(i) || queued
    const color = active ? red : queued ? '#2f6967' : highlight ? '#537a62' : '#886854'
    const fill = active ? '#fbdbbf' : queued ? '#caebd5' : highlight ? '#dce6cc' : '#fff3d5'
    const spot = p.mark('g', {
      transform: `translate(${x},${y})`,
      'data-stop': i,
      'data-visited': String(highlight),
    })
    const frame = p.oval(0, 0, 84, 73, color, fill, highlight ? 8 : 3)
    frame.setAttribute('transform', 'rotate(' + (i % 2 ? -4 : 3) + ')')
    spot.append(frame)
    if (i !== whale) spot.append(p.path(drawings[i][0], ink, 4, drawings[i][1]))
    const tag = p.label(0, 53, stops[i], 44, ink)
    spot.append(tag)
    if (queued) {
      const check = p.mark('g', { 'data-queued': i, transform: numbered ? 'translate(62,-43)' : 'translate(-60,-43)' })
      check.append(p.oval(0, 0, 25, 25, '#286560', '#286560', 2), p.path('M-14 -1 l9 10 19 -21', '#fff9de', 7))
      spot.append(check)
    }
    if (numbered) {
      const id = p.label(-60, -28, String(i), 42, '#fff8e7')
      id.dataset.numbered = String(i)
      spot.append(p.oval(-60, -43, 27, 27, ink, active ? red : dark, 1.5), id)
    }
    if (seen.includes(i) && steps) {
      spot.append(
        p.oval(71, -37, 25, 25, '#87422e', '#ab302b', 2),
        p.label(71, -25, String(tour.distance.get(i)), 37, '#fff8d8'),
      )
    }
  }
  if (whale != null) {
    const [x, y] = places[whale]
    const cutout = p.mark('g', {
      transform: `translate(${x} ${y - 18})`,
      'data-paper-whale': whale,
      'pointer-events': 'none',
    })
    cutout.append(
      p.path('M-28 4Q-46 1 -48 -19Q-43 -21 -34 -13Q-30 -25 -18 -26Q-16 -18 -25 -9Q-17 -5 -8 -15C9 -36 47 -23 48 -1C48 20 -4 34 -28 4Z', '#7e332b', 3.7, '#ce503c'),
      p.path('M-13 13Q15 23 46 -2Q44 13 20 19Q3 23 -13 13Z', '#7e332b', 1.3, '#fff5d7'),
      p.oval(24, -5, 3.7, 4.5, ink, ink),
      p.path('M0 5Q-9 8 -13 16Q4 16 9 5', '#89332a', 3, '#e56649'),
      p.path('M-5 -11l9 -5m4 -1 4 -1', '#ffd197', 3),
    )
    if (whale === 5) {
      cutout.append(p.path('M-42 16Q-26 25 -11 19T20 19T49 16M-31 24Q-9 33 6 26T35 26', '#2b7791', 4))
    }
  }
  if (bottom) {
    p.path('M44 449H976', '#9b6756', 1.6).setAttribute('stroke-dasharray', '10 6')
    if (waiting) {
      const g = p.mark('g', { 'data-queue': waiting.join(',') })
      g.append(p.label(85, 510, '队头', 43, dark), p.label(935, 510, '队尾', 43, dark))
      waiting.forEach((n, j) => {
        const x = 510 + (j - (waiting.length - 1) / 2) * 228
        const card = p.mark('g', { 'data-waiting': n })
        card.append(
          p.rect(x - 103, 461, 206, 69, dark, '#fff5cf', 9, 3),
          p.label(x - 62, 512, String(n), 46, red),
          p.label(x + 28, 511, stops[n], 45, ink),
        )
        g.append(card)
      })
    } else {
      p.label(510, 510, bottom, 45, ink).dataset.mapNote = ''
    }
  }
  return p.svg
}
export function mapScene(copy: string) {
  if (copy === 'start0') return whaleMap({ path: [0, 1] })
  if (copy === 'start1') return whaleMap({ path: [0, 2] })
  const k = Number(copy)
  if (k === 78 || k === 79) return whaleMap({ path: [0, 1, 3, 4, 5] })
  if (k >= 80 && k <= 82) return whaleMap({ path: [0, 1, 4, 5] })
  if (k >= 86 && k < 93) {
    const depth = k < 91 ? 2 : 3
    return whaleMap({
      seen: stops.flatMap((_, i) => (tour.distance.get(i)! <= depth ? [i] : [])),
      steps: true,
    })
  }
  const note = roadNotes(k)
  if (note?.weights) return whaleMap({ weights: true, footer: note.footer, path: [1, 3, 4] })
  if (note?.numbered) {
    const row = note.expanded
    return whaleMap({
      numbered: true,
      seen: row?.known,
      first: row?.at,
      next: note.waiting,
      waiting: note.waiting,
      footer: note.footer,
    })
  }
  return whaleMap()
}
