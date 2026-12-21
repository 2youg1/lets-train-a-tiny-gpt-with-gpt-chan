// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { lessonSlope, challenge, familiar, ceiling, lostDirection } from './content/shorten'
const ink = '#453041',
  red = '#992637',
  teal = '#065c59',
  paper = '#fff3d3'
function trace(
  p: Page,
  goal: number[],
  now: number[],
  circle: boolean,
  square: boolean,
  zoom: boolean,
  tint: 'quarter' | 'all' | '' = '',
) {
  const { path, oval, rect, label } = p
  const u = zoom ? 30 : 31,
    x = zoom ? 200 : 223,
    y = zoom ? 268 : 307,
    r = ceiling * u
  const X = (n: number) => x + u * n,
    Y = (n: number) => y - u * n
  const [a, b] = goal
  const start = 'M' + x + ' ' + y + 'L'
  for (let k = -5; k <= 8; k++) {
    path('M' + X(k) + ' ' + Y(-5) + 'V' + Y(8), '#b39479', 1.1)
    path('M' + X(-5) + ' ' + Y(k) + 'H' + X(8), '#b39479', 1.1)
  }
  if (circle) {
    oval(x, y, r, r, teal, '#c6e5c4', 6).setAttribute('fill-opacity', '.55')
    if (square)
      rect(x - r, y - r, 2 * r, 2 * r, '#965842', tint === 'all' ? '#ffb72929' : 'none', 0, 4).setAttribute(
        'stroke-dasharray',
        '6 11',
      )
    if (tint) {
      for (let j = 0; j < ceiling; j++)
        for (let k = 0; k < ceiling; k++) {
          const tile = rect(X(k) + 1.5, Y(j + 1) + 1.5, u - 3, u - 3, 'none', '#dc792d80', 1)
          tile.dataset.walk = String(j * ceiling + k)
          if (tint === 'quarter') tile.style.setProperty('--tile', String(j * ceiling + k))
        }
      path('M' + x + ' ' + Y(5) + 'h' + r + 'v' + r, '#9e4227', 5)
    }
  }
  path('M' + X(-5) + ' ' + y + 'H' + (X(8) + 13) + 'M' + x + ' ' + Y(-5) + 'V' + (Y(8) - 17), ink, 2.3)
  if (circle) {
    label(X(5), y + 41, '5', 35, teal)
    label(x - 25, Y(5) + 13, '5', 35, teal)
  }
  if (a || b) {
    path('M' + X(a) + ' ' + y + 'V' + Y(b) + 'H' + x, red, 3).setAttribute('stroke-dasharray', '7 10')
    path(start + X(a) + ' ' + Y(b), red, 5).setAttribute('stroke-dasharray', '11 10')
    oval(X(a), Y(b), 11, 11, red, paper, 4)
    if (a !== 5 && a !== 0) label(X(a), y + 41, String(a), 38, red)
    if (b !== 5 && b !== 0) label(x - 22, Y(b) + (b === 6 ? -1 : 9), String(b), 38, red)
  }
  oval(x, y, 8, 8, 'none', ink)
  if (now.length) {
    const [h, v] = now
    path(start + X(h) + ' ' + Y(v), ink, 10)
    path(start + X(h) + ' ' + Y(v), '#ffb729', 5)
    oval(X(h), Y(v), 17, 17, ink, '#c53437', 3.2)
    oval(X(h) - 4, Y(v) - 7, 6, 5, 'none', '#fff2ad')
  }
}

export function targetGrid(h: number, v: number) {
  const p = page(490, 450, '圆心到红点，右 ' + h + ' 上 ' + v + '。原来右八上六，圆的半径为五。')
  trace(p, challenge, [h, v], true, true, true)
  return p.svg
}

export function slopeInk(i: number) {
  const small = i === 71 || i === 72
  const task = i >= 47 && !small ? lessonSlope : small ? [2, 0] : [0, 0]
  const square = i >= 51 && i < 64
  const pos = i < 47 ? [] : i <= 52 ? task : square ? [5, 5] : i >= 68 ? (small ? task : familiar.step) : []
  const detour = lostDirection(i)
  const lines =
    detour ??
    (i === 46
      ? ['从圆心出发']
      : i < 49
        ? ['往右 6 格', '往上 8 格']
        : i < 51
          ? ['右 6　上 8', '半径 5 格']
          : i < 57
            ? i <= 52
              ? ['试一试', '右 5　上 5？']
              : ['右 5　上 5', '在圈里吗？']
            : i < 66
              ? ['右 6　上 8', '斜着几格？']
              : i < 68
                ? ['6² + 8²', '= 100', '√100 = 10']
                : small
                  ? ['右 2　上 0', '长 2，留着']
                  : i < 81
                    ? ['5 ÷ 10 = ½', '右 6 → 3', '上 8 → 4', '还朝原方向']
                    : i < 84
                      ? ['梯度 (6, 8)', '长度 10', '上限 5']
                      : i < 87
                        ? ['各自平方', '全加起来', '最后开平方']
                        : ['长度 10 → 5', '(6, 8) × ½', '= (3, 4)'])
  const p = page(884, 531, lines.join('。'))
  p.svg.dataset.spot = String(i)
  trace(
    p,
    task,
    pos,
    i >= 49,
    square && i >= 60,
    false,
    i === 59 ? 'quarter' : i >= 60 && i < 64 ? 'all' : '',
  )
  const y0 = 273 - (lines.length - 1) * 49
  for (let j = 0; j < lines.length; j++) {
    const c = j === lines.length - 1 ? teal : ink
    p.label(688, y0 + j * 98, lines[j], lines[j].length > 9 ? 44 : 47, c)
  }
  return p.svg
}
