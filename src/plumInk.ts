// SPDX-License-Identifier: MPL-2.0
// A doodle on the first jar. The second jar is named by the player.
const ns = 'http://www.w3.org/2000/svg'
export function catchPlums() {
  const picture = document.createElementNS(ns, 'svg')
  picture.setAttribute('viewBox', '0 0 186 131')
  picture.setAttribute('aria-label', '一把倒过来的伞，里面全是青梅')
  const stroke = (d: string) => {
    const shape = document.createElementNS(ns, 'path')
    shape.setAttribute('d', d)
    picture.append(shape)
  }
  stroke('M89 126 Q89 113 90 109 L94 24 Q94 4 78 6 Q65 7 67 18 M69 18 Q70 7 79 9 Q92 8 91 23 L90 33')
  stroke('M7 49 Q33 62 48 49 Q69 63 92 49 Q114 62 135 50 Q153 58 178 47 Q168 96 90 113 Q21 103 7 49Z')
  stroke('M49 51 Q52 96 91 112 Q127 97 135 51 M91 54 L90 111')
  for (const [x, y, r] of [
    [25, 41, 7],
    [41, 37, 8],
    [61, 44, 7],
    [78, 36, 8],
    [105, 41, 8],
    [124, 34, 7],
    [143, 43, 6],
    [157, 34, 7],
    [53, 26, 6],
    [68, 22, 7],
    [115, 20, 7],
    [138, 21, 7],
    [45, 10, 5],
    [160, 10, 4],
  ]) {
    stroke('M' + (x - 1) + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 1 0 1 0 l-3 -3')
  }
  return picture
}
