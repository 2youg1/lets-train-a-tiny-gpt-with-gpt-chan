// SPDX-License-Identifier: MPL-2.0
import { page } from '../pageTools'

// All joints use local coordinates. The string, fin and bell have different
// pivots. CSS motion is optional. The drawing itself is the final held pose.
let serial = 0
export function scene(w: number, h: number, description: string) {
  const p = page(w, h, description)
  const defs = p.mark('defs', {})
  const key = 'w' + ++serial + '-'
  function shade(name: string, colors: string[], v = '100%', x = '0%') {
    const g = p.mark('linearGradient', { id: key + name, x1: 0, y1: 0, x2: x, y2: v })
    for (let i = 0; i < colors.length; i++)
      g.append(p.mark('stop', { offset: i / (colors.length - 1), 'stop-color': colors[i] }))
    defs.append(g)
    return 'url(#' + key + name + ')'
  }
  const refs = {
    yarn: shade('wool', ['#e85436', '#ca2a2a', '#791732'], '90%', '20%'),
    cuff: shade('cuff', ['#842039', '#ad2c31', '#5b1830']),
    clapper: shade('bell', ['#fff9ad', '#f8941f', '#803220', '#ffbb38'], '95%', '20%'),
    orb: shade('sun', ['#fffa98', '#ffb13e', '#e5482e']),
    waves: shade('sea', ['#63c4b0', '#22718d', '#172446']),
    near: shade('tide', ['#2ca09a', '#1f4261', '#202241']),
    pine: shade('pine', ['#309276', '#17566a', '#142947']),
    sky: shade('ice', ['#e7ebe6', '#62a3a7', '#35638b']),
    cake: shade('cake', ['#fff2bd', '#f5af59', '#ca6253']),
  }
  const group = (name: string, transform: string, draw: () => void) => {
    const g = p.mark('g', { class: name, transform })
    draw()
    while (g.nextElementSibling) g.append(g.nextElementSibling)
    return g
  }
  return { ...p, group, key, defs, refs }
}
export type Stage = ReturnType<typeof scene>
export const at = (x: number, y: number, s = 1, r = 0) =>
  'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')'
export const night = '#1d2a4a',
  ivory = '#fff9db',
  cider = '#803432',
  metal = '#68222c'

// Red yarn in the shape of a whale. The tail is a folded striped cuff,
// the fin is its one thumb, and the chipped brass bell remains tied to it.
export function whale(p: Stage, x: number, y: number, s: number, angle = 0, lift = false, asleep = false) {
  const { path, oval, group, refs } = p
  return group('whale-part', at(x, y, s, angle), () =>
    group('whale-float', '', () => {
      const rim = '#71132a',
        seam = '#ffa360'
      const mantle =
        'M-138 5C-132 -49 -82 -80 -16 -78Q35 -77 87 -41L109 -28L101 48Q73 55 35 65C-63 91 -148 65 -138 5Z'
      path(mantle, rim, 4, refs.yarn)
      path('M-126 -17Q-87 -78 -13 -70Q40 -67 89 -34', seam, 4)
      path('M-132 24Q-116 67 -12 54Q52 40 91 8L95 44Q66 52 26 63Q-112 93 -132 24Z', 'none', 0, '#650f2955')
      for (let j = 0; j < 6; j++) path('M' + (-44 + 13 * j) + ' -38l6 4l6 -5', '#ffc18f50', 3.1)
      group('wool-cuff', at(94, 2, 1, 8), () => {
        path('M-16 -46Q19 -44 73 -78Q75 -24 62 2Q74 34 68 66Q20 43 -12 49Q-25 -2 -16 -46Z', rim, 4, refs.cuff)
        path('M18 -47L36 -54Q29 -1 36 49L18 43Q9 -2 18 -47Z', 'none', 0, '#ffe5aa')
        for (const a of [-9, 0, 43, 54]) {
          path('M' + a + ' -' + (a < 5 ? 40 : 54) + 'q-6 54 1 ' + (a < 5 ? 82 : 105), '#e25c3a', 2.8)
        }
        for (let j = 0; j < 8; j++) path('M20 ' + (-37 + j * 10) + 'l5 3l5 -4', '#b95339', 1.8)
      })
      group('wool-star', at(12, -15, 1, 8), () => {
        for (let j = 0; j < 6; j++)
          path('M0 0V-32M-10 -25L0 -16L10 -25', '#fff1c9', 5).setAttribute(
            'transform',
            'rotate(' + j * 60 + ')',
          )
        oval(0, 0, 6, 6, 'none', ivory)
      })
      // A dash in the child's drawing. No other facial features sewn on the puppet.
      if (asleep) path('M-103 8Q-93 18 -83 8', night, 5.4)
      else {
        oval(-94, 6, 6.6, 7.4, 'none', night)
        oval(-96, 4, 1.9, 1.9, 'none', ivory)
      }
      for (let k = 0; k < 3; k++) path('M' + (-89 + k * 7) + ' 24l-3 6', '#ffae82', 2.4)
      if (!lift) thumb(p, -20, 37, 1, 0)
    }),
  )
}

export function thumb(p: Stage, x: number, y: number, scale: number, angle: number, above = false) {
  const { path, oval, group, refs } = p
  // The little gold suspension loop stays vertical, including when the arm
  // reaches above the water. The sleeping puppet can peek out fin first.
  group('whale-thumb', at(x, y, scale, angle), () => {
    const fin = group('fin-wave', '', () => {
      path('M-24 0Q-33 16 -41 47Q-44 76 -21 80C4 84 11 46 28 21Q33 6 22 -2', '#751c31', 4, refs.yarn)
      path('M-34 50Q-33 36 -17 6', '#fa7044', 3)
      path('M-27 42l8 8l12 -3 M-29 57l7 5l10 -2', '#ffb57988', 3)
    })
    if (above) fin.setAttribute('transform', 'scale(-1 -1)')
    group('bell-hinge', at(above ? 20 : -20, above ? -79 : 79, 0.98, -angle), () => {
      group('bell-dance', '', () => {
        path('M0 -3q-8 18 2 26', metal, 6)
        path('M0 -3q-8 18 2 26', '#ffd866', 2.8)
        oval(2, 38, 20, 20, metal, refs.clapper, 2.6)
        path('M-17 36Q2 41 21 35', metal, 2.7)
        path('M-11 27l6 -4', '#fffce1', 3.5)
        oval(-3, 46, 3.1, 3.1, night, night)
        path('M-3 46l5 11', night, 2.5)
      })
    })
  })
}

export function sun(p: Stage, x: number, y: number, r: number, nighttime = false) {
  const { group, path, oval, refs } = p
  return group('sun-part', at(x, y, r / 84), () => {
    group('sun-drop', '', () => {
      for (let i = 0; i < 6; i++) {
        const a = 83 + i * 11
        oval(0, 0, a, a, 'none', '#fff2a512', 0)
      }
      // Five uneven rays from the baker's signature in the market.
      for (let j = 0; j < 5; j++) {
        const a = 1.06 + (j * 2 * Math.PI) / 5
        const u = 108,
          v = [140, 157, 143, 152, 133][j]
        const xy = (r: number) => r * Math.cos(a) + ' ' + r * Math.sin(a)
        path('M' + xy(u) + 'L' + xy(v), '#ffda7a', 10)
        path('M' + xy(u) + 'L' + xy(v), '#f9973a', 5.5)
      }
      oval(0, 0, 87, 87, '#ffeb9e', refs.orb, 5)
      path('M-71 -25Q-60 -63 -23 -69', ivory, 4.6)
      if (nighttime) {
        path('M-51 -10q11 12 23 0M18 -17q12 11 24 -1', cider, 6)
        path('M-16 4q9 11 24 -2', cider, 4)
      }
    })
  })
}
