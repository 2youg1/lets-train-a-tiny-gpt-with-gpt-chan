// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'

// Snippets of the player's working sheet under the blue pen. The leading
// run of each line is occluded by the barrel. Glyph positions follow the
// page as the draught lifts the right-hand edge.
export function windNotes() {
  const { svg, label, path } = page(645, 363, '手稿。切成字，编号。输入和答案错开一格。算完损失，往回走。')
  const notes: [number, number, string, number][] = [
    [281, 200, '从头开始，把来信切成一个个字。', -1.4],
    [272, 209, '一个字，只领一个号。　输入和答案错开一格。', -1.2],
    [242, 219, '雨 停 以 后　　　停 以 后 ……', -0.5],
    [204, 230, '字的向量 ＋ 位置　　　　不能去看后面的字。', 0.1],
    [170, 240, '她来的时候，会是晴天吗？', 0.7],
    [135, 250, '最后，给每一个字打分。　算完损失，往回走。', 1.2],
    [106, 260, '第二遍。种子没换，顺序没换。　　还跟昨天一样。', 1.9],
    [76, 271, '我想再读一遍。', 2.6],
  ]
  for (const [x, y, text, tilt] of notes) {
    let px = x
    for (const ch of text) {
      const u = Math.max(0, px - 340),
        dy = (px - x) * tilt * 0.017 - u * u * 0.00155
      if (px > 450) break
      if (ch.trim()) {
        const mark = label(px, y + dy + Math.sin(px * 0.19) * 0.47, ch, 11.8, '#2f2756')
        mark.setAttribute(
          'transform',
          'translate(' +
            px +
            ' ' +
            (y + dy) +
            ') skewX(-29) scale(.88 .58) translate(' +
            -px +
            ' ' +
            (-y - dy) +
            ')',
        )
      }
      px += ch === ' ' ? 5 : 9.72
    }
  }
  path('M275 252q28 3 71 1M353 252l12 -1 M183 273q12 -3 36 1', '#853a38', 0.8)
  return svg
}
