// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import './thirdPlum.css'

// A worn five-petal seal. Keep the same dry patches on reloading, on the
// contact sheet, and when the player goes back to take a closer look.
export function thirdPlum() {
  const p = page(240, 240, '第三朵梅花。印章向左歪了一点点。')
  p.svg.dataset.flower = 'three'
  const ink = '#a52317',
    paper = '#f7d69e'
  const turn = p.mark('g', { transform: 'rotate(-16 120 120)' })
  const ring = p.oval(120, 120, 107, 106, ink, 'none', 4.8)
  ring.setAttribute('stroke-dasharray', '121 4 15 1 13 2 98 5 72 1 68 3 295')
  turn.append(ring)
  function flower(x: number, y: number, size: number, angle: number) {
    const bloom = p.mark('g', {
      transform: 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + size + ')',
    })
    for (let j = 0; j < 5; j++) {
      const g = p.mark('g', { transform: 'rotate(' + 72 * j + ')' })
      const petal = p.path(
        'M0 -3Q-35 -21 -28 -43Q-20 -64 -6 -64L1 -56L6 -64Q24 -60 28 -42Q34 -22 0 -3Z',
        ink,
        2,
        ink,
      )
      g.append(petal)
      for (let k = -1; k <= 1; k++) {
        const x = k * 12,
          y = k === 0 ? -32 : -24
        g.append(
          p.path('M0 0Q' + k * 8 + ' -14 ' + x + ' ' + y, paper, 2.6),
          p.oval(x, y, 2.9, 3.6, paper, paper, 1),
        )
      }
      bloom.append(g)
    }
    bloom.append(p.oval(0, 0, 7, 7, paper, ink, 2.4))
    turn.append(bloom)
  }
  flower(120, 120, 1.305, 0.4)
  // Broken flecks of dry pigment. Use a single short path per colour.
  let state = 176
  const rand = () => (state = (state * 16807) % 2147483647) / 2147483647
  for (const [shade, n, weight] of [
    [paper, 260, 1.6],
    [ink, 150, 1.1],
  ] as const) {
    let d = ''
    for (let k = 0; k < n; k++) {
      const angle = rand() * Math.PI * 2
      const radius = k % 3 === 0 ? rand() * 14 + 98 : Math.sqrt(rand()) * 81
      const x = Math.round(120 + Math.cos(angle) * radius),
        y = Math.round(120 + Math.sin(angle) * radius)
      d += 'M' + x + ' ' + y + 'l' + (1 + Math.floor(rand() * 4)) + ' -1'
    }
    p.path(d, shade, weight).setAttribute('opacity', '.58')
  }
  return p.svg
}

export function replyCard() {
  const p = page(470, 194, '小满的回信。我戴上啦。')
  p.label(233, 107, '我戴上啦！', 65, '#443149')
  p.label(372, 169, '小满', 43, '#413358')
  return p.svg
}

// Only add the person’s own note, in their own playthrough. A player
// opening this chapter from scratch gets the plain back of the score sheet.
export function lastAddendum(choice: number, text: string) {
  const p = page(820, 394, text)
  const ink = '#373458',
    red = '#a5352c'
  if (choice === 0) {
    p.label(376, 168, text, 56, ink)
    p.path('M512 118C579 85 709 105 705 155 C701 198 575 204 518 182 C469 165 485 125 530 116', red, 4)
    p.path('M565 98C633 83 740 111 718 167C702 203 590 214 515 190Q442 159 507 112Q545 93 595 91', red, 3)
  } else if (choice === 1) {
    p.label(396, 154, text, 54, ink)
    p.path('M562 171 Q655 178 696 163 M611 183l-91 57', red, 3)
    p.label(437, 300, '研究站　内线 204', 53, red)
  } else {
    p.label(386, 142, text, 55, ink)
    p.label(438, 268, '先问问讲故事的人。', 54, ink)
  }
  return p.svg
}
