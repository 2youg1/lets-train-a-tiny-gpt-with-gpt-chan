// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { values, tickets, turn, lift } from './content/windmill'
import './windTheatre.css'

const red = '#b24232',
  edge = '#76351f',
  wheat = '#efb655',
  pale = '#fff0bd',
  sea = '#176575',
  ink = '#423244',
  blue = '#31587c'

// The same pair of paper props can be placed in the notebook or on the
// illuminated screen. The brass pin is the local origin of the vanes.
export function mill(p: Page, x: number, y: number, s: number, spin: number) {
  const stand = p.mark('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' })
  stand.append(
    p.path('M-48 13 L-70 138 L70 138 L48 13 Z', edge, 3, wheat),
    p.path('M-68 133 L-52 29 L-29 20 L-48 135Z', 'none', 0, '#ffc664'),
    p.path('M-19 137 V112 A19 19 0 0 1 19 112 V137Z', edge, 3, red),
    p.path('M-14 70 V50 A14 14 0 0 1 14 50 V70Z', edge, 2, ink),
    p.path('M0 70 V36 M-13 56 H13', pale, 3),
    p.path('M-76 25 L0 -33 L76 25 Z', edge, 3, red),
    p.path('M-78 139 H78', edge, 5),
  )
  const axis = p.mark('g', { class: 'fd-vanes', transform: 'rotate(' + (spin * 20 - 42) + ')' })
  for (let k = 0; k < 4; k++) {
    const arm = p.mark('g', { transform: 'rotate(' + k * 90 + ')' })
    arm.append(
      p.path('M-5 0 L-19 -112 H19 L5 0Z', edge, 3, pale),
      p.path('M-16 -90 L-18 -111 H18 L16 -90 Z', edge, 2, red),
      p.path('M0 -85 V-18', '#bf7749', 1.8),
    )
    axis.append(arm)
  }
  axis.append(p.oval(0, 0, 13, 13, edge, wheat, 3), p.oval(0, 0, 6, 6, edge, '#ffce62'))
  stand.append(axis)
  return stand
}

export function breaker(p: Page, x: number, y: number, s: number) {
  const body = p.mark('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' })
  body.append(
    p.path(
      'M-170 55 Q-133 43 -113 14 Q-87 -22 -53 -14 Q-72 -7 -66 6 C-48 20 -21 4 4 -45 C22 -77 61 -96 95 -69 Q115 -55 104 -35 Q100 -57 85 -51 C57 -40 97 39 141 29 Q161 20 178 55 Z',
      '#274c55',
      3,
      sea,
    ),
    p.path(
      'M-170 55 Q-135 42 -114 13 Q-84 -25 -52 -15 Q-66 -10 -67 0 Q-77 -6 -99 18 Q-131 53 -170 55 M-155 46 C-111 33 -98 13 -82 10 Q-57 6 -61 17 C-21 15 -14 -11 3 -44 Q34 -95 82 -78 Q117 -65 105 -34 Q88 -60 83 -36 Q77 -47 69 -43 Q65 -52 55 -41 Q41 -62 20 -31 Q1 29 -52 27 Q-81 19 -88 24 Q-126 47 -155 46Z',
      'none',
      0,
      pale,
    ),
    p.path(
      'M-98 43 Q-12 54 36 -8 Q71 -50 79 -16 Q57 -32 41 -1 Q9 53 -98 43 M27 46 Q64 35 65 6 Q76 31 95 36 Q69 33 62 26 Q57 44 27 46',
      'none',
      0,
      '#64b9ad',
    ),
    p.path('M-13 44 Q28 31 44 7 M87 -25 Q118 27 138 22 Q161 18 178 53 M-22 -33 L-16 -41', pale, 5),
    p.oval(118, -12, 4, 4, 'none', pale),
    p.oval(-31, -24, 5, 5, 'none', pale),
    p.oval(20, -79, 3, 3, 'none', pale),
  )
  return body
}

export function stageMechanism(spin: number, wave: number) {
  const p = page(780, 278, '风车转到 ' + spin + ' 格，浪高 ' + wave + ' 格。')
  p.svg.dataset.spin = String(spin)
  p.svg.dataset.wave = String(wave)
  p.path('M15 247 Q122 242 361 247', edge, 3)
  p.path('M402 150 L753 150', blue, 2).setAttribute('stroke-dasharray', '6 9')
  p.path('M746 25 V259', sea, 3)
  for (let i = -5; i <= 5; i++) {
    const y = 150 - i * 13
    p.path('M' + (i === wave ? 720 : 734) + ' ' + y + ' H749', i === wave ? red : sea, i === wave ? 7 : 3)
  }
  p.label(702, 158, '0', 23, sea)
  // Every tick of the windmill moves its four paper blades twenty degrees.
  mill(p, 182, 112, 0.955, spin)
  breaker(p, 557, 150 - wave * 13 - 3, 0.83)
  p.path('M382 25 V253', '#7d5243', 2).setAttribute('stroke-dasharray', '2 10')
  return p.svg
}

const frac = ['0', '1/4', '1/2', '3/4', '1']
function saucer(p: Page, x: number, y: number, weight: number, value: number, head: number) {
  p.oval(x, y + 5, 107, 37, ink, pale, 3)
  p.oval(x, y + 3, 96, 31, '#805637', weight > 0 ? '#d99137' : pale)
  if (weight > 0) {
    p.label(x, y + 16, frac[weight], 44, ink)
    for (let i = 0; i < weight; i++) p.oval(x - 22 * (weight - 1) + 44 * i, y - 50, 6, 6, edge, red, 2)
  }
  if (value >= 0) p.label(x, y + 90, 'V = ' + value, 42, head === 0 ? red : blue)
}
const notes = [66, 69, 71, 76, 77, 78, 79, 80, 81, 82, 95, 97, 99, 100, 101, 102]
// Redraw the paper only when a new fact is added.
export function lineNumber(offset = 102) {
  return String(notes.filter((n) => n <= offset).at(-1) ?? 66)
}
export function notesOnDesk(k: number) {
  const first = k < 95
  const p = page(
    1000,
    540,
    first ? '第二个位置提问，两个头各自给两处的 V 分份额。' : '甲乙并排，乘上两列，风车取和，浪高取差。',
  )
  if (first) {
    const x = [374, 802]
    mill(p, x[0] - 88, 69, 0.36, 0)
    breaker(p, x[1] - 98, 73, 0.34)
    for (let i = 0; i < 2; i++) p.label(x[i] + 36, 87, i ? '海浪' : '风车', 52, ink)
    if (k >= 69) {
      p.path('M738 116 Q845 123 924 112', red, 4)
      p.label(530, 82, '提问', 43, red)
      p.path('M585 71 Q613 47 641 70 M632 52 L641 70 L624 76', red, 3)
    }
    if (k >= 71) {
      for (let h = 0; h < 2; h++) {
        const y = 207 + 192 * h
        p.label(80, y + 19, h ? '乙' : '甲', 57, h ? blue : red)
        p.path('M142 ' + y + ' h68', h ? blue : red, 3)
        if (k >= 76)
          for (let j = 0; j < 2; j++) {
            const w = j === 0 ? tickets[h] : 4 - tickets[h]
            saucer(p, x[j], y, k >= 77 + 2 * h + j ? w : 0, k > 81 ? values[h][j] : -1, h)
          }
      }
    }
  } else {
    const slot = (x: number, y: number, v: string, fill: string) => {
      p.rect(x - 65, y - 51, 130, 101, fill, 'none', 10, 3)
      p.label(x, y + 18, v, 55, fill)
    }
    p.label(193, 88, '两个头', 48, ink)
    slot(118, 237, '甲', red)
    slot(268, 237, '乙', blue)
    if (k >= 97) {
      mill(p, 579, 55, 0.37, 0)
      breaker(p, 815, 63, 0.47)
      p.label(407, 247, '×', 66, ink)
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const v = (j ? lift : turn)[i]
          slot(579 + j * 236, 174 + i * 125, k >= 99 + 2 * j ? (v < 0 ? '−1' : '1') : '', i ? blue : red)
        }
      p.label(579, 400, '第一列', 37, ink)
      p.label(815, 400, '第二列', 37, ink)
    }
    if (k >= 100) {
      p.label(178, 473, '风车', 47, red)
      p.label(394, 473, '甲 + 乙', 50, ink)
    }
    if (k >= 102) {
      p.label(640, 473, '浪高', 47, blue)
      p.label(855, 473, '甲 − 乙', 50, ink)
    }
  }
  return p.svg
}

// Only the blank space changes. She has room for a date until the player asks
// about it, at which point she fills it with stars in front of them.
export function admission(stars: boolean, drawing = stars) {
  const p = page(
    1000,
    152,
    stars
      ? '风车和白龙的连座券。给日期留的两处空白画满了星星。'
      : '蓝色连座券。左边画着风车，右边画着一双角。',
  )
  for (let n = 0; n < 2; n++) {
    const x = n * 500
    p.rect(x + 20, 12, 447, 126, ink, 'none', 19, 3)
    p.rect(x + 26, 18, 435, 114, ink, 'none', 15, 1.7)
    p.label(x + 213, 68, n ? '白龙' : '风车', 46, ink)
    p.path('M' + (x + 160) + ' 112 h242', ink, 2).setAttribute('stroke-dasharray', '8 4')
    if (n) {
      const g = p.mark('g', { transform: 'translate(595 72)' })
      for (const t of [-1, 1]) {
        const half = p.mark('g', { transform: 'scale(' + t + ' 1)' })
        half.append(
          p.path('M9 21 Q47 10 31 -40 Q68 2 32 31 Z', ink, 3, pale),
          p.path('M27 -9 L43 -2 M23 11 L41 17 M35 0 Q16 0 8 -12', ink, 2),
        )
        g.append(half)
      }
    } else mill(p, 93, 67, 0.33, 0.54)
    if (stars) {
      for (let j = 0; j < 6; j++) {
        const s = p.path(
          'M0 -16 L3 -5 L15 -5 L6 2 L9 14 L0 8 L-10 14 L-7 2 L-15 -6 L-4 -5 Z',
          ink,
          2.2,
          j % 2 ? pale : 'none',
        )
        s.setAttribute(
          'transform',
          'translate(' + (x + 171 + 42 * j) + ' 94) rotate(' + (j % 2 ? 13 : -14) + ')',
        )
        if (drawing) s.classList.add('sky-pencil')
        s.style.setProperty('--beat', (n * 6 + j) * 0.11 + 's')
      }
    }
    p.label(x + 379, 69, n ? '02' : '01', 52, ink)
  }
  const join = p.path('M494 2 V150', ink, 3)
  join.setAttribute('stroke-dasharray', '7 6')
  join.classList.add('tear-line')
  return p.svg
}
