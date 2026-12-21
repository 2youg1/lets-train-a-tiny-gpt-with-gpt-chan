// SPDX-License-Identifier: MPL-2.0
import { type Stage, at, night, ivory, sun, whale, thumb } from './props'
import { playbill } from '../titleInk'
import { mill, breaker } from '../windTheatre'

function sea(p: Stage, y: number, near = false) {
  const { group, oval, path, refs } = p
  return group(near ? 'near-tide' : 'distant-tide', at(0, y), () => {
    const edge = near
      ? 'M-65 11Q6 -26 62 -3C213 53 257 -41 334 -9Q460 28 514 -3T705 -4T848 -7T1064 11'
      : 'M-48 -6 Q55 19 110 -3T250 0T389 -9T572 0T752 -9T926 2L1053 -7'
    path(edge + 'V310H-65Z', '#f2de9c', 5, near ? refs.near : refs.waves)
    for (let k = 0; k < 2; k++)
      path(edge, near ? '#6cc7bd' : '#defce6', 2 - k).setAttribute(
        'transform',
        'translate(0 ' + (13 + 10 * k) + ')',
      )
    for (let j = 0; j < 35; j++) {
      const x = (j * 427) % 1001
      path(
        'M' + x + ' ' + (45 + ((j * 719) % 111)) + ' q' + (j % 22) + ' -3 ' + ((j % 27) + 5) + ' 0',
        j % 3 ? '#ffe6a8a1' : '#aae9dfaf',
        2 + (j % 2),
      )
    }
    for (let k = 0; k < 13; k++)
      oval(633 + Math.sin(k * 21) * 37, 29 + k * 5, 21 + k * 3, 1.6, 'none', '#ffe08b85')
  })
}
function sand(p: Stage) {
  const { group, path, refs } = p
  group('paper-beach', '', () => {
    path('M-45 335Q137 281 387 337Q445 366 736 361Q864 348 1055 381V526H-45Z', '#b26137', 2, refs.cake)
    path('M-67 381Q227 321 422 387Q500 425 831 403L979 436', '#ffebb0', 4)
    for (let i = 1; i < 40; i++) {
      const x = (i * 267) % 976,
        y = 369 + ((i * 23) % 70)
      path('M' + x + ' ' + y + 'l' + (3 + (i % 6)) + ' -1', '#6d353369', 2.6)
    }
    for (const [x, y, s] of [
      [123, 383, 0.71],
      [832, 421, 1],
      [902, 410, 0.43],
    ]) {
      group('paper-shell', at(x, y, s, -14), () => {
        path('M-21 11L-34 -18Q-29 -38 -13 -30Q0 -49 15 -29Q28 -32 36 -17L16 11Z', '#953321', 3, '#ffbd80')
        path('M-12 4L-28 -17M-4 4L-9 -25M4 4L11 -25M12 4L27 -16', ivory, 3.1)
      })
    }
  })
}
function hinge(p: Stage, i: number) {
  const dropping = i === 123
  p.group('last-four', at(118, -1, 0.94), () => {
    const cast = playbill(0)
    cast.querySelectorAll('g')[3]?.classList.add('last-card')
    p.svg.append(...Array.from(cast.children))
  }).setAttribute('data-drop', String(dropping))
}
export function beach(p: Stage, i: number) {
  const { group, path, oval } = p
  const last = i >= 121
  const low = i >= 117
  const radius = low ? 67 : 63
  const centre = low ? 274 : 127
  sun(p, low ? 502 : 226, centre, radius)
  if (i < 117) {
    for (const [x, y, r] of [
      [91, 88, 1],
      [122, 67, 0.71],
      [391, 108, 0.68],
    ]) {
      group('sea-swallow', at(x, y, r, -12), () => {
        path('M-39 -18Q-18 -13 0 2Q18 -18 37 -21Q3 0 4 15L-6 13Q-17 -4 -39 -18Z', night, 1.8, night)
      })
    }
  }
  sea(p, 292)
  if (!last) sand(p)
  if (i >= 109 && !last) {
    group('wind-walk', '', () => {
      const model = mill(p, 266, 218, 1.06, 0)
      model.classList.add('first-promise')
      if (i >= 111 && i <= 116) {
        const v = model.querySelector('.fd-vanes')!
        const pivot = p.mark('g', { class: 'vane-once' })
        v.replaceWith(pivot)
        pivot.append(v)
      }
    })
    if (i >= 111 && i < 117) {
      group('high-breaker', '', () => {
        breaker(p, 473, 334, 0.8)
      })
    }
  }
  if (i < 121) {
    const sleeping = i >= 119
    const x = i < 107 ? 576 : 706
    const y = i < 109 ? 244 : sleeping ? 298 : 258
    oval(x, y + 100, 123, 15, 'none', '#81352352')
    whale(p, x, y, 0.91, sleeping ? -11 : 6, false, sleeping)
    if (i === 103 || i === 104) {
      for (let j = 0; j < 12; j++) {
        oval(x - 119 - ((j * 13) % 37), y + 21 + j * 6, 3 + (j % 4), 3.6, '#8a4135', '#f7cd65', 1.5)
      }
    }
    if (i >= 114 && i <= 116) {
      const n = i === 114 ? 2 : 3
      for (let j = 0; j < n; j++) {
        const a = -2.3 + (Math.PI / 2) * j
        const cx = 265 + Math.cos(a) * 153,
          cy = 219 + Math.sin(a) * 153
        group('count-sail sail-' + (j+1), '', () => {
          oval(cx, cy, 23, 23, night, ivory, 3)
          p.label(cx, cy + 13, String(j + 1), 39, night)
        })
      }
    }
  } else {
    if (i < 123) {
      group('wave-pass', '', () => breaker(p, 615, 322, 1.46))
      group('surge', '', () => breaker(p, 334, 339, 1.25))
    } else hinge(p, i)
  }
  sea(p, last ? 365 : 454, true)
}
export function fourth(p: Stage, i: number) {
  const { path, group, oval } = p
  for (const [x, y] of [
    [134, 119],
    [330, 70],
    [601, 48],
    [859, 102],
    [906, 217],
    [127, 247],
    [472, 148],
  ]) {
    const star = path('M-23 0Q-5 -2 0 -27Q5 -2 22 0Q5 1 0 26Q-4 1 -23 0Z', 'none', 0, ivory)
    star.setAttribute('transform', at(x, y, 0.5 + (x % 11) / 20, 9))
  }
  sea(p, 258)
  const under = i >= 140
  sun(p, 669, under ? 312 : 263, 122, true)
  if (!under) whale(p, 360, 236, 1.19, 7, false, i === 139)
  else {
    whale(p, 365, 328, 1.07, -6, true, true)
    if (i >= 141) {
      group('peek-fin', '', () => {
        thumb(p, 355, 263, 1.36, 31, true)
        for (const [x, y, r] of [
          [285, 243, 9],
          [310, 211, 6],
          [491, 186, 8],
          [513, 166, 5],
        ])
          oval(x, y, r, r, ivory, 'none', 2.7)
      })
    }
  }
  sea(p, under ? 302 : 347, true)
  group('sea-hem', '', () => {
    breaker(p, 127, 392, 1.12)
    breaker(p, 860, 375, 1.29)
    breaker(p, 515, 437, 0.91)
    sea(p, 454)
  })
  // A final layer like a quilt over both travellers.
  if (i >= 140) {
    group('eiderdown', '', () => {
      for (let k = -1; k < 3; k++) {
        breaker(p, 229 + 314 * k, 373 + (k === 0 ? 5 : -2), 1.34)
      }
      sea(p, 394, true)
    })
  }
}
