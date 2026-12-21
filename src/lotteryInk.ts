// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { opening, actions } from './content/lottery'
const ink = '#422637',
  blue = '#12485d',
  rust = '#99301e',
  green = '#005d52'
export function lottery(i: number) {
  const p = page(920, 536, '请小红给大家……')
  const { label, rect, oval, path, svg } = p
  if (i >= 43) {
    label(460, 62, '从左往右核对', 54, ink)
    const token = (x: number, y: number, s: string, shade: string, fg = ink) => {
      rect(x - 54, y - 55, 108, 108, fg, shade, 9, 3)
      label(x, y + 23, s, 62, fg)
    }
    const ribbon = (y: number, a: string) => {
      label(97, y + 17, a, 44, ink)
      token(283, y, '好', '#cff0cf', green)
      token(425, y, '。', '#cff0cf', green)
    }
    ribbon(172, '草稿')
    token(567, 172, '明', '#f7c1a6', rust)
    token(709, 172, '天', '#ece0ce')
    token(851, 172, '见', '#ece0ce')
    path('M491 96L908 236 M904 97L499 234', rust, 6)
    ribbon(327, '改完')
    token(567, 327, '一', '#fdf3bf', blue)
    label(761, 342, '后面重写', 48, blue)
    if (i >= 45) {
      path('M29 420H886', ink, 2)
      label(460, 493, '全收了，还能继续　→　多抽一个', 45, green)
    }
    svg.setAttribute('aria-label', '「好。」已经通过，「明」换成「一」，后面的「天见」作废。')
    return svg
  }
  label(460, 61, i < 30 ? '下面，请小红给大家……' : '两行对一对', 51, ink)
  for (let j = 0; j < 3; j++) {
    const x = 315 + j * 231
    label(x, 144, actions[j], 61, blue)
    path('M' + (x - 106) + ' 157h212', blue, 2)
  }
  for (const [line, values] of [opening.q, opening.p].entries()) {
    if (i < (line ? 17 : 14)) continue
    const y = 232 + line * 135
    label(96, y + 17, line ? '目标' : '草稿', 49, line ? green : blue)
    values.forEach((n, j) => {
      const x = 315 + j * 231
      for (let k = 0; k < n; k++) {
        const r = x + ((k % 3) - 1) * 62
        const cy = y + (Math.floor(k / 3) - 0.5) * 56
        const matched = k < opening.keep[j]
        const graded = i >= 30 || (i >= 22 && j === 0) || i >= 24
        const extra = graded && !matched
        const shade = !graded ? (line ? green : blue) : matched ? green : line ? rust : ink
        oval(r, cy, 24, 23, shade, extra && line ? '#ffd47b' : graded && matched ? '#bce2c9' : 'none', 4)
        if (extra && !line) {
          path('M' + (r - 18) + ' ' + (cy + 19) + 'l36 -38m-36 0l36 38', rust, 5)
        } else if (graded && matched) {
          path('M' + (r - 12) + ' ' + cy + 'l9 10l16 -19', green, 4)
        } else if (extra && line) path('M' + (r - 11) + ' ' + cy + 'h22m-11 -11v22', rust, 4)
      }
    })
  }
  let note = ''
  if (i >= 31) note = '新筒　　睡 1 张　　唱 2 张'
  else if (i >= 30) note = '还差　　睡 1 张　　唱 2 张'
  else if (i >= 24) note = '收下　　游 3 张　睡 3 张　唱 1 张'
  else if (i >= 22) note = '「游」收下　3 ÷ 6 ＝ 一半'
  else if (i >= 17) note = '同一段前文，两行各十张'
  else if (i >= 14) note = '草稿　　游 6 张　睡 3 张　唱 1 张'
  if (note) {
    path('M23 448 H897', rust, 3)
    label(460, 512, note, 47, rust)
  }
  svg.setAttribute(
    'aria-label',
    '游、睡、唱。' + (i >= 14 ? '草稿为六、三、一。' : '') + (i >= 17 ? '目标为三、四、三。' : '') + note,
  )
  return svg
}
