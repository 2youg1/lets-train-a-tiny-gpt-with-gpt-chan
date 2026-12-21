// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'

// Only the shell and its contact shadow move. A separate layer of light
// stays on the lamp side as the shell rolls under it.
export function nut() {
  const p = page(168, 180, '栗子滚过两页纸的中缝，又滚了回来。')
  p.svg.dataset.nut = 'true'
  const shadow = p.mark('g', { class: 'nut-shadow' })
  for (let n = 0; n < 11; n++) shadow.append(p.oval(96, 157, 72 - n * 4, 18 - n, 'none', '#54212218'))
  const skin = p.mark('g', { class: 'nut-shell' })
  skin.append(
    p.path(
      'M73 18Q84 12 92 4L93 14Q140 32 151 76C166 146 118 162 68 156Q17 151 12 100C7 60 27 34 73 18Z',
      '#391529',
      3,
      '#3e161a',
    ),
  )
  skin.append(p.oval(80, 80, 67, 62, 'none', '#57191a'))
  skin.append(p.path('M13 99Q6 37 88 15Q31 57 50 142Q21 135 13 99Z', 'none', 0, '#873f26'))
  skin.append(p.path('M16 117Q23 83 69 11L78 19Q37 69 45 146Z', 'none', 0, '#843523'))
  for (let i = 0; i < 26; i++) {
    const x = 21 + 4.85 * i,
      y = 29 + Math.abs(i - 13) * 2.8
    skin.append(
      p.path(
        'M' +
          (72 + i * 0.7) +
          ' ' +
          y +
          ' Q' +
          (x + (i - 13) * 4) +
          ' 77 ' +
          x +
          ' ' +
          (138 - Math.abs(i - 13) * 1.7),
        i % 3 === 0 ? '#ffd07550' : '#190e1f5c',
        0.9,
      ),
    )
  }
  skin.append(p.path('M36 139Q63 114 131 132Q107 169 51 149Z', '#4a201c', 1.8, '#a46738'))
  for (let j = 0; j < 35; j++)
    skin.append(
      p.oval(
        48 + ((j * 7) % 73),
        134 + Math.sin(j) * 4 + Math.floor(j / 17) * 4,
        1.5,
        0.9,
        'none',
        '#411427a6',
      ),
    )
  skin.append(p.path('M96 26Q34 52 30 116L23 112Q24 76 43 55Q70 17 96 26Z', 'none', 0, '#f9b5488e'))
  p.path('M23 76Q29 41 68 32L42 50L43 57Q29 56 23 76Z', 'none', 0, '#fff3c38c')
  p.oval(37, 56, 6, 9, 'none', '#fff4c2')
  p.oval(48, 46, 4, 3, 'none', '#ffffd2')
  p.path('M125 52Q146 89 135 108L145 96Q146 68 125 52Z', 'none', 0, '#aba8ec76')
  return p.svg
}

export const sampleAccounts = (i: number) =>
  [
    ['梯度', '90%'],
    ['梯度的平方', '99%'],
  ].slice(0, i < 55 ? 1 : 2)
export function ledgerInk(i: number) {
  const p = page(780, 266, '两本账簿分别记下梯度和它的平方的移动平均。')
  const gold = '#ffdf95'
  for (const [k, [s, keep]] of sampleAccounts(i).entries()) {
    const x = k ? 590 : 190
    p.label(x, 79, s, 39, gold)
    p.path('M' + (x - 107) + ' 110h214', gold, 2)
    p.label(x, 170, '移动平均', 38, gold)
    p.label(x, 237, '保留 ' + keep, 32, gold)
  }
  return p.svg
}
