// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { mountainNote, privateMessages } from './content/messages'
import './firstNight.css'

// The little program belongs to the player. Both nights on this screen
// use the story's own output, even if a later translation changes it.
export function privateScreen(i: number) {
  const charging = i === 47
  const replies = privateMessages(i)
  const { svg, label, path, rect, oval, mark } = page(
    392,
    800,
    '等车小程序。' + replies.map((r) => r.text).join(''),
  )
  const ink = '#182145',
    pale = '#f1f8ff',
    cyan = '#acf3ed'
  const title = label(196, 102, '等车小程序', 36, pale)
  title.setAttribute('letter-spacing', '2')
  path('M31 74L18 89L31 103 M334 89h1m14 0h1m14 0h1', pale, 5)
  path('M12 130H380', '#788dbb', 1.4)
  if (charging) {
    rect(297, 23, 47, 19, cyan, 'none', 3, 1.7)
    path('M348 28v9', cyan, 3)
    path('M324 18l-11 15h9l-5 13 14-17h-9l3-11Z', cyan, 1, cyan)
  }
  for (const row of replies) {
    const mine = row.mine
    const lines = row.text.length <= 7 ? [row.text] : [row.text.slice(0, 6), row.text.slice(6)]
    const length = Math.max(...lines.map((l) => l.length))
    const w = length * 40 + 42
    const x = mine ? 376 - w : 16,
      y = mine ? 179 : 306
    const g = mark('g', { 'data-out': String(mine), 'data-cue': row.key })
    g.append(rect(x, y, w, lines.length * 57 + 40, 'none', mine ? cyan : pale, 23, 1))
    lines.forEach((text, n) => g.append(label(x + 21, y + 61 + n * 57, text, 40, ink, 'start')))
  }
  rect(16, 687, 266, 72, '#869fca', '#101733', 26, 2)
  oval(333, 723, 36, 36, '#87a8d5', '#2f4d7c', 2)
  path('M333 742v-38l-16 16m16-16l16 16', pale, 4)
  path('M136 773h120', pale, 4)
  return svg
}

const ink = '#253053',
  red = '#8d3727'
// First the route as she marked it. Show her last line only once the
// reader has turned the paper over and reached the sentence in question.
export function shortcut(i: number) {
  if (i !== 171) {
    const hungry = i >= 173
    const [one, two] = mountainNote
    const { svg, label, path } = page(810, 642, one + (hungry ? two : ''))
    label(72, 220, one, 72, ink, 'start').setAttribute('transform', 'rotate(-2 72 220)')
    if (hungry) {
      label(131, 398, two, 80, ink, 'start').setAttribute('transform', 'rotate(1 130 398)')
      path('M291 438Q351 429 451 435 M309 447Q373 440 447 444', red, 5)
    }
    return svg
  }
  const { svg, path, label, rect, oval } = page(
    810,
    642,
    '防水笔画的近路。天文台到歪脖子樟树有十六级，下山往车站去。',
  )
  const draw = (line: string) => path(line, ink, 5)
  // Dome and telescope
  draw(
    'M47 164L47 99H206V164ZM61 98A66 65 0 0 1 179 57L190 98M66 91Q73 51 114 41M109 162V128A19 19 0 0 1 148 128V162',
  )
  draw('M151 60L214 18L222 35L157 71Z M213 13L227 39')
  for (const x of [75, 179]) rect(x - 7, 119, 13, 21, ink, ink, 2, 1)
  label(132, 226, '天文台', 43, ink)
  // Sixteen steps down to the camphor tree
  for (let k = 0; k < 16; k++) {
    const x = 243 + k * 15,
      y = 102 + k * 13
    draw('M' + x + ' ' + y + 'l16 1v12')
  }
  label(412, 136, '十六级', 42, red).setAttribute('transform', 'rotate(33 412 136)')
  draw('M566 302q-16-26 6-62L602 198L610 206L594 245Q580 271 613 302ZM538 304h112')
  draw(
    'M575 226C528 228 510 183 549 161C513 121 568 85 602 100C636 54 696 83 688 131C755 137 739 215 694 211C695 244 653 255 617 229',
  )
  label(625, 366, '樟树', 44, ink)
  // The last bend leads right to a small gabled station.
  const line = path('M487 323Q468 370 369 368C209 369 169 493 342 504L492 505', red, 8)
  line.setAttribute('stroke-dasharray', '18 18')
  path('M454 483L494 505L452 525', red, 7)
  draw('M518 485L616 411L721 486L518 485M540 489V543H702L700 488M604 544V492H638V545M524 551H718')
  oval(618, 459, 14, 14, ink, 'none', 4)
  label(617, 609, '车站', 47, ink)
  return svg
}
