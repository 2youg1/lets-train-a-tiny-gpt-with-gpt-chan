// SPDX-License-Identifier: MPL-2.0
import { projected } from './content/projected'
import { page, type Page } from './pageTools'
import './shadowPlay.css'

export function glint(p: Page, x: number, y: number, scale: number, fill: string) {
  const star = p.path('M0 -17 Q1.6 -2 11 0 Q1.6 2 0 17 Q-1.6 2 -11 0 Q-1.6 -2 0 -17Z', 'none', 0, fill)
  star.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + scale + ')')
  return star
}

// The tip of the beak and the leftmost point of the crescent both
// have x = 520. Art and model share this origin in story and lesson.
const ink = '#3d2330'
const copper = '#89442b'
const gold = '#f5c96d'
function swallow(p: Page, y: number, lean = 0) {
  const fg = p.mark('g', { transform: 'translate(520 ' + y + ') rotate(' + lean + ')' })
  const tail = p.path(
    'M-50 23 Q-113 54 -167 31 Q-201 34 -277 94 Q-227 33 -200 22 Q-245 9 -287 23 Q-225 -13 -158 6 Q-90 1 -69 -16 Q-46 -36 -23 -11 L1 0 L-21 5 Q-31 19 -50 23Z',
    ink,
    2,
    ink,
  )
  fg.append(
    p.path('M-104 27 L-153 552', '#64342e', 6),
    p.path('M-148 24 Q-152 -54 -258 -87 Q-206 -95 -152 -72 Q-79 -38 -69 12Z', ink, 1, ink),
    tail,
    p.oval(-41, -8, 4.8, 4.8, 'none', gold),
    p.path('M-26 6 Q-65 14 -75 30 Q-38 23 -26 6Z', 'none', 0, gold),
    p.path(
      'M-151 25 Q-116 28 -106 25 Q-116 80 -184 130 Q-129 123 -70 59 Q-55 39 -61 17 Q-102 16 -151 25Z',
      ink,
      2,
      ink,
    ),
    p.oval(-100, 23, 5.5, 5.5, copper, gold, 2),
  )
  return fg
}
function moon(p: Page, y: number, bite = false) {
  const fg = p.mark('g', { transform: 'translate(520 ' + y + ')' })
  fg.append(
    p.path('M37 33 L109 545', '#7b4634', 5),
    p.path('M0 0 A95 95 0 0 1 153 -75 A85 85 0 1 0 153 75 A95 95 0 0 1 0 0Z', copper, 2, '#914126'),
    p.path('M13 30 Q42 97 113 83 M24 -38 Q48 -79 91 -78', gold, 2.4),
    glint(p, 27, -13, 0.89, gold),
    glint(p, 49, 53, 0.82, gold),
    p.oval(36, -41, 3.1, 3.1, 'none', gold),
    p.oval(113, -82, 4.4, 4.4, 'none', gold),
  )
  if (bite) fg.append(p.oval(3, 1, 10, 10, 'none', '#fff0b5'))
  return fg
}

export function paperFlight(w: number, scene = -1) {
  const state = projected(w)
  const y = (n: number) => 220 - (n - 72) * 14
  const a = y(state.bird),
    b = y(state.moon)
  const story = scene >= 0
  const showMoon = scene !== 48
  const bite = state.gap === 0 && (!story || scene >= 104)
  const label = story
    ? !showMoon
      ? '一只纸燕飞进灯光。'
      : bite
        ? '燕嘴恰好碰到月亮。'
        : state.gap === 0
          ? '燕嘴与月亮一样高。'
          : state.gap < 0
            ? '燕子在月亮下方。'
            : '燕子飞过了头。'
    : '燕子嘴尖高 ' + state.bird + ' 毫米，月亮高 ' + state.moon + ' 毫米，高差 ' + state.gap + ' 毫米。'
  const p = page(1000, 462, label)
  if (story) p.svg.setAttribute('viewBox', '0 -69 1000 600')
  p.svg.setAttribute('data-gap', String(state.gap))
  const guide = !story || (scene >= 81 && scene < 102)
  const entering = story && scene < 52
  if (guide) {
    for (const [x, h, k] of [
      [95, a, state.bird],
      [903, b, state.moon],
    ]) {
      const l = p.path('M' + x + ' ' + h + ' H520', copper, 3)
      l.setAttribute('stroke-dasharray', '9 10')
      p.oval(x, h, 62, 36, copper, '#fff1cd', 2)
      p.label(x, h + 14, k + '', 39, ink)
    }
    p.label(95, 64, '嘴尖', 37, ink)
    p.label(903, 64, '月亮', 37, ink)
  } else {
    for (const [x, h, z] of [
      [102, 128, 0.74],
      [227, 77, 0.53],
      [882, 280, 0.58],
      [749, 173, 0.74],
      [408, 82, 0.55],
      [664, 360, 0.84],
    ])
      glint(p, x, h, z, '#ad683b')
    p.path(
      'M-15 386 Q50 405 116 381T252 386 M70 415 Q124 401 166 405 M735 364 Q785 354 848 375T990 362 M895 417H987',
      copper,
      5,
    )
  }
  const cake = showMoon ? moon(p, b, bite || scene >= 107) : undefined
  const bird = swallow(p, a, scene === 53 || scene === 104 ? 4 : 0)
  const moving = [48, 52, 58, 81, 94, 100, 104, 107].includes(scene)
  if (moving) {
    const shove = scene === 58 ? 2 : scene === 107 || scene === 100 ? -1 : 1
    const start = (node: SVGElement, x: number, y: number) => {
      node.style.setProperty('--travel-x', x + 'px')
      node.style.setProperty('--travel-y', y + 'px')
      node.setAttribute('class', 'puppet-rod')
    }
    start(bird, scene === 48 ? -248 : scene === 52 ? -150 : 0, scene < 58 ? 24 : shove * 84)
    if (cake && scene >= 58) start(cake, 0, shove * 28)
  }
  if (entering) bird.setAttribute('transform', 'translate(368 ' + a + ') rotate(-8)')
  if (bite) {
    const stars = p.mark('g', { class: 'crumb-flight' })
    for (const [x, h, z] of [
      [40, -55, 1.32],
      [-38, -76, 0.82],
      [-10, 49, 0.75],
      [87, 5, 0.92],
      [-9, -48, 0.51],
    ])
      stars.append(glint(p, 520 + x, a + h, z, '#b24a29'))
  }
  return p.svg
}
// On this cut we leave the puppets behind. The abscissa is the signed
// difference of heights, not the position of the slider under the stage.
function squaredGap() {
  const { gap, loss, incoming } = projected(0)
  const p = page(
    1000,
    600,
    '横轴是高差，纵轴是损失。高差为负四时，平方损失为十六。红线是这一点的切线，坡度为两倍高差。',
  )
  p.svg.setAttribute('viewBox', '0 -69 1000 600')
  p.svg.dataset.gapBowl = String(gap)
  const x = (d: number) => 482 + 64 * d
  const y = (v: number) => 355 - 10 * v
  const point = (d: number) => x(d) + ' ' + y(d * d)
  const tangent = (u: number) => x(gap + u) + ' ' + y(loss + incoming * u)
  p.path('M57 355H931l-18 -12M931 355l-18 12 M482 355V39l-11 18M482 39l11 18', ink, 5)
  p.label(482, 15, '损失', 48, ink)
  p.label(905, 418, '高差', 48, ink)
  p.label(482, 418, '0', 48, ink)
  p.path('M' + point(-5.7) + ' Q482 ' + y(-(5.7 ** 2)) + ' ' + point(5.7), ink, 9)
  const guides = p.path('M92 ' + y(loss) + ' H482 M' + point(gap) + ' V355', copper, 4)
  guides.setAttribute('stroke-dasharray', '10 12')
  p.label(64, y(loss) + 16, String(loss), 49, ink)
  p.label(x(gap), 418, String(gap).replace('-', '−'), 51, ink)
  p.path('M' + tangent(-1.82) + ' L' + tangent(1.59), '#ad491e', 9)
  p.oval(x(gap), y(loss), 17, 17, ink, gold, 5)
  p.label(490, 493, '坡度 ＝ 2 × 高差', 51, ink)
  return p.svg
}
export function flightAt(k: number) {
  if (k === 101) return squaredGap()
  const w = k === 58 ? 2 : k >= 81 && k <= 88 ? 1 : k >= 94 && k < 100 ? 1 : k >= 104 && k <= 106 ? 1 : 0
  return paperFlight(w, k)
}
