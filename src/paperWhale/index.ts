// SPDX-License-Identifier: MPL-2.0
import { playbill } from '../titleInk'
import { scene, at, night, cider, ivory, whale, sun } from './props'
import { mountain } from './mountains'
import { beach, fourth } from './tide'
import './stage.css'

// A take spans several lines. Recover the final pose directly from the
// bookmark even if the reader skips straight into the middle of a shot.
const storyboard: [number, string][] = [
  [84, '山顶上的手套'],
  [95, '小红在雪里'],
  [101, '早饭后的第一觉'],
  [102, '山腰乘凉'],
  [103, '午后的沙滩'],
  [109, '一座长脚的风车'],
  [111, '转一圈'],
  [114, '第一、第二片'],
  [116, '第三片'],
  [117, '太阳贴近海面'],
  [119, '太阳下山之前的第三觉'],
  [121, '浪头卷过去'],
  [123, '第四张纸片。家。'],
  [135, '太阳也来睡一觉'],
  [139, '闭眼'],
  [140, '海浪给它们盖被子'],
  [141, '小红举起鳍。四。'],
]
export function takeNumber(i: number) {
  return storyboard.reduce((n, [first]) => (first <= i ? first : n), 84)
}

export function paperShow(i: number, tea = false) {
  const take = takeNumber(i)
  const p = scene(
    1000,
    500,
    take === 102
      ? tea
        ? '茶棚里的一块方糖'
        : '樟树上掉下一片叶子'
      : storyboard.find((x) => x[0] === take)![1],
  )
  p.svg.classList.add('little-play')
  p.svg.dataset.beat = String(take)
  if (take === 102) p.svg.dataset.route = tea ? 'tea' : 'tree'
  const mask = p.mark('clipPath', { id: p.key + 'screen' })
  // A tiny theatre has very little usable space. Keep wings and moving
  // strings inside the side-curtains and above the carved wave apron.
  mask.append(
    p.path(
      'M30 -2H970L1012 153V409Q909 383 843 494Q770 477 737 506H278Q135 435 87 425L-5 389V149Z',
      'none',
      0,
      'black',
    ),
  )
  p.defs.append(mask)
  const actors = p.group('light-troupe', '', () => {
    if (i < 103) mountain(p, take, tea)
    else if (i < 135) beach(p, take)
    else fourth(p, take)
  })
  actors.setAttribute('clip-path', 'url(#' + p.key + 'screen)')
  return p.svg
}

export function sign(i: number, live = true) {
  const panels = playbill(111 + Math.min(i - 77, 3))
  const chain = scene(820, 290, '第四根空线')
  const g = chain.group('empty-line', '', () => {
    chain.path('M718 1V84', '#653525', 8)
    chain.path('M718 1V86Q700 105 718 110T718 86', '#efcc6a', 5)
    chain.oval(718, 82, 7, 7, '#803632', '#fbc478', 3)
  })
  panels.append(g)
  if (live && i === 80) {
    // Use the spare strip of red curtain directly below 回. The same
    // woollen whale and bell will swim past on the computer monitor.
    chain.group('cross-sign', '', () => whale(chain, 350, 322, 0.425, -6))
    panels.append(...Array.from(chain.svg.children))
    panels.setAttribute('aria-label', '小红回。第四根线还空着。小鲸鱼从圆窗底下游过。')
  }
  panels.classList.add('nap-sign')
  panels.dataset.beat = String(i)
  return panels
}

export function credits() {
  const p = scene(
    842,
    536,
    '小红回家。原作小满、小惠。主演小红。报幕风车、白龙。布景和灯光风车。改灯站长。风铃由五点钟的太阳提供。作曲和抄谱风车、白龙。敲门小矮凳。',
  )
  p.svg.classList.add('nap-credits')
  const { path, label } = p
  label(421, 71, '小 红 回 家', 72, cider).setAttribute('font-family', 'var(--serif)')
  path('M25 98H817M75 109H767', cider, 2.4)
  const rows = [
    ['原作', '小满、小惠'],
    ['主演', '小红'],
    ['报幕', '风车、白龙'],
    ['作曲', '风车、白龙'],
    ['抄谱', '风车、白龙'],
    ['布景', '风车'],
    ['灯光', '风车'],
    ['改灯', '站长'],
    ['风铃', ''],
    ['敲门', '小矮凳'],
  ]
  for (const [n, [role, name]] of rows.entries()) {
    const x = n >= 5 ? 532 : 78,
      y = 181 + (n % 5) * 78
    label(x, y, role, 42, '#185364')
    if (name) label(x + 86, y, name, 52, night, 'start').setAttribute('font-family', 'var(--serif)')
    else sun(p, 683, y - 13, 23, true)
  }
  path('M444 146V503', '#b36e51', 2).setAttribute('stroke-dasharray', '4 10')
  return p.svg
}

// Within the old computer display in the play's final scene. A copy of
// the same three title cards. The whale must pass below the porthole.
export function replay(opening = false) {
  const p = scene(
    800,
    450,
    opening ? '屏幕亮了，露出一幅红帘。' : '放映中。红帘前，一条小鲸鱼从回字下面游过去。',
  )
  const { rect, oval, path, group } = p
  p.svg.classList.add('seat-show')
  rect(-1, -1, 802, 452, 'none', '#8b1831', 12)
  for (let k = 0; k < 14; k++) {
    const x = k * 58
    path('M' + x + ' 0l-10 456h34l-9 -456Z', 'none', 0, '#5c062874')
    path('M' + (x + 24) + ' 3L' + (x + 34) + ' 445', '#ff76613b', 8)
  }
  for (let k = 0; k < 4; k++) {
    path('M' + k * 200 + ' 0q98 103 200 0V-20h-200Z', '#eabb64', 4, night)
  }
  if (!opening)
    group('film-sign', at(138, 50, 0.787), () => {
      p.svg.append(...Array.from(sign(80, false).children))
    })
  for (let i = 0; i < 3; i++) {
    const edge = 'M-14 ' + (365 + i * 32) + 'q67 -22 134 0t134 0t134 0t134 0t134 0t134 0t134 0v120H-14Z'
    path(edge, ivory, 3, ['#297299', '#23567e', '#3b3462'][i])
  }
  if (opening) {
    p.svg.classList.add('red-curtain')
    return p.svg
  }
  group('across-screen', '', () => whale(p, 345, 305, 0.45, -6))
  for (const [x, y, r] of [
    [244, 282, 11],
    [189, 259, 6],
    [231, 198, 8],
    [529, 327, 11],
    [554, 308, 6],
  ])
    oval(x, y, r, r, ivory, 'none', 2)
  return p.svg
}
