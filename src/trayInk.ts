// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { delivery, mailReadout } from './content/expertTray'

// All placements are relative to the inside of the wooden tray.
export function mailTray(i: number) {
  const { title, letters } = delivery(i)
  const description = mailReadout(i)
    .paths.map((r) => r.label + '，' + r.body)
    .join(' ')
  const p = page(860, 466, title + '。' + description)
  p.svg.dataset.trip = String(i)
  const gold = '#fadc9b'
  const navy = '#162547'
  const red = '#812e25'
  // A narrow brass-edged nameplate on the tray.
  const w = Math.max(340, title.length * 54 + 92)
  p.rect(430 - w / 2, 5, w, 84, gold, '#231728', 19, 3)
  for (const shift of [-1, 1]) p.oval(430 + shift * (w / 2 - 24), 47, 5, 5, gold, gold)
  p.label(430, 65, title, 51, '#fff1c5')
  for (const [j, { token, reply, turn }] of letters.entries()) {
    const x = letters.length === 1 ? 430 : j === 0 ? 218 : 642
    const moon = token === '回'
    const ink = moon ? red : navy
    const sheet = p.mark('g', {
      'data-mail': token,
      'data-turn': turn,
      'data-side': reply ? 'reply' : 'task',
      transform: 'translate(' + x + ' 275) rotate(' + (j ? 2 : -2) + ')',
    })
    const start = p.svg.children.length
    p.rect(-195, -151, 399, 326, 'none', '#230e0a94', 12, 0)
    p.rect(-199, -160, 398, 323, '#e4b96d', reply ? '#fff4d1' : '#fce4b4', 12, 3)
    p.rect(-187, -148, 374, 299, '#bf8e50', 'none', 7, 2)
    if (!reply) p.path('M-196 -152 L-45 -26 Q0 8 45 -26 L196 -152', '#c49761', 3, '#ffeacc')
    else for (const x1 of [-160, 160]) p.path('M' + x1 + ' -132 v145', '#dcb985', 2)
    p.oval(-109, -57, 54, 54, ink, moon ? '#a5392d' : '#243768', 6)
    p.oval(-109, -57, 47, 47, '#e6b66e', 'none', 2)
    if (moon) p.path('M-102 -91 a34 34 0 1 0 25 45 a34 34 0 0 1 -25 -45Z', gold, 2, gold)
    else p.path('M-109 -94 l10 24 26 2 -20 18 6 26 -22 -14 -23 14 6 -26 -20 -18 27 -2Z', gold, 2, gold)
    p.label(54, -18, token, 115, ink)
    p.path('M-167 22 H167', '#c3955a', 2)
    p.label(-94, 110, reply ? '答卷' : '题目', 58, ink)
    p.rect(-11, 41, 176, 93, ink, ink, 9)
    const rising = turn === '上楼'
    if (rising || turn === '下楼') {
      const arrow = p.path('M13 101 V72 M2 83 L13 70 L24 83', gold, 6)
      if (!rising) arrow.setAttribute('transform', 'rotate(180 13 86)')
    }
    p.label(turn === '甲桌' || turn === '收到' ? 77 : 92, 108, turn, 56, '#fff0cd')
    sheet.append(...Array.from(p.svg.children).slice(start))
  }
  return p.svg
}
