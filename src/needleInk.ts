// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { beforeCut, bits, snapped } from './content/notches'

const umber = '#492738',
  plum = '#932943',
  sea = '#175152',
  stitch = '#9b5933',
  straw = '#fff5dc'
const at = (q: number) => 420 + q * 46
function pin(p: Page, x: number, y: number, hot: boolean) {
  p.oval(x, y, 13, 11, '#926149', '#f7dab7')
  p.oval(x, y - 2, 10, 9, '#582e26', '#44222a')
  if (!hot) return
  p.path('M' + x + ' ' + y + 'l-9 -44', umber, 5)
  p.path('M' + (x - 1) + ' ' + y + 'l-9 -44', '#fcf1ba', 2)
  p.oval(x - 10, y - 46, 17, 16, '#962233', '#c12939', 4)
  p.oval(x - 15, y - 52, 6, 5, 'none', '#ffe4c9')
}
function thread(p: Page, x: number) {
  const reel = 'M10 142Q120 114 279 139T' + x + ' 148Q' + (x + 35) + ' 148 849 138'
  p.path(reel, stitch, 14)
  p.path(reel, '#efa516', 10)
  p.path(reel, '#fff2a6', 3).setAttribute('stroke-dasharray', '3 9')
  for (const dx of [-6, 6]) {
    const wrap = 'M' + (x + dx - 8) + ' 131q-4 23 16 31'
    p.path(wrap, '#6b351d', 22)
    p.path(wrap, '#f3ad0d', 15)
    p.path(wrap, '#fdee9e', 4)
  }
}
function wood(i: number) {
  const v =
    i < 48
      ? null
      : i <= 51
        ? 3
        : i <= 53
          ? 3.4
          : i < 62
            ? 9
            : i <= 66
              ? 8
              : i <= 70
                ? 9.4
                : i <= 72
                  ? 9
                  : i === 73
                    ? 11
                    : 17
  const s = i < 63 ? 1 : 2
  const sample = v == null ? null : snapped(v, s)
  const first = i < 62
  const head = first
    ? i < 51
      ? '左八　　　  右七'
      : i < 52
        ? '向右数三格'
        : i < 54
          ? '落在两格之间'
          : '超过最后一格'
    : '每格长 ' + s + '　　要记 ' + v
  let line = '',
    back = ''
  if (i === 51) line = '记 +3'
  if (i === 53) line = '往近处靠'
  if (i === 55 || i === 62) line = '最远只能记 +7'
  if (i === 63) line = '第 4 格能走多远？'
  if (i >= 64 && sample) {
    line = v + ' ÷ ' + s + ' = ' + sample.raw
    if (i === 71) back = '第 4 格　还是　第 5 格？'
    else if (i === 74) back = '越过了第 7 格'
    else if (i !== 67) {
      if (i >= 66 && i !== 69) back = '读回　' + sample.q + ' × ' + s + ' = ' + sample.back
      if (i === 68 || i === 69) back = '记 5 格'
      if (i === 72) back = '4 和 5　取偶数 4'
      if (i === 73) back = '5 和 6　取偶数 6'
      if (i === 75) back = '记 7 格　读回 14'
    }
  }
  const p = page(860, 460, [head, line, back].filter(Boolean).join('。'))
  const { label, path, oval } = p
  label(430, 63, head, 49, umber)
  if (sample) thread(p, at(sample.raw))
  for (let q = -8; q <= 7; q++) {
    const x = at(q)
    if (
      sample &&
      q === sample.q &&
      (i === 51 || i === 53 || i === 55 || (i >= 64 && ![67, 71, 74].includes(i)))
    ) {
      oval(x, 220, 20, 19, sea, '#afe0bf', 4)
      if (i > 62 && q !== 7 && q % 2 !== 0) label(x, 286, String(q), 39, sea)
    }
    pin(p, x, 220, q === 0)
    if (q === 0 || q === -8 || q === 7) label(x, 286, q === -8 ? '−8' : String(q), 42, q === 0 ? plum : umber)
    else if ((q > 0 && i >= 51 && i < 54) || (q > 0 && i >= 62 && q % 2 === 0))
      label(x, 286, String(q), 37, umber)
  }
  if (i < 51) path('M56 349h310m-269 -19l-41 19 41 19 M741 349H474m230 -19l37 19 -37 19', stitch, 6)
  if (line) label(430, back ? 358 : 388, line, 49, sea)
  if (back) label(430, 435, back, 52, plum)
  return p.svg
}
function paper(i: number) {
  const labels = i <= 61 ? '十六档' : i < 95 ? '合用一把尺' : '八个数，几把尺？'
  const p = page(860, 468, labels)
  const { rect, label } = p
  label(430, 68, labels, 55, umber)
  if (i <= 61) {
    for (let j = 0; j < 16; j++) {
      const x = 80 + 100 * (j % 8),
        y = j < 8 ? 155 : 247
      rect(x - 44, y - 43, 88, 85, j === 8 ? plum : stitch, j === 8 ? '#f8c0a6' : straw, 10)
      label(x, y + 17, String(j - 8).replace('-', '−'), 45, j === 8 ? plum : umber)
    }
    if (i >= 57) label(430, 365, '2 × 2 × 2 × 2 = 16', 56, sea)
    if (i >= 58) label(430, 447, 'INT4　每个格号占 4 位', 48, plum)
  } else if (i < 95) {
    for (let j = 0; j < 2; j++) {
      const x = j ? 614 : 246
      rect(x - 161, 108, 322, 276, stitch, straw, 9, 3)
      if (i >= 83) label(x, 199, j ? '56' : '1', 79, umber)
      if (i >= 85 && (j || i >= 87)) {
        const w = snapped(j ? 56 : 1, 8)
        label(x, 271, '第 ' + w.q + ' 格', 50, sea)
        label(x, 350, '读回 ' + w.back, 51, plum)
      } else label(x, 320, '？', 60, stitch)
    }
    if (i >= 85) label(430, 452, '每格长 8', 48, umber)
  } else {
    for (let j = 0; j < 2; j++) {
      const y = 133 + j * 188
      for (let k = 0; k < 8; k++) {
        const x = 75 + k * 102
        const color = j && k >= 4 ? sea : plum
        rect(x - 47, y - 40, 94, 81, color, j && k >= 4 ? '#c5dfc3' : '#ffdfac', 9)
        label(x, y + 18, String(beforeCut[k]).replace('-', '−'), 46, color)
      }
      label(
        430,
        y + 114,
        (j ? '两把尺' : '一把尺') + '　共 ' + bits(beforeCut.length, j + 1) + ' 位',
        48,
        j ? sea : plum,
      )
    }
  }
  return p.svg
}
export const needleInk = (id: string, i: number) => (id === 'aquarterinch' ? wood(i) : paper(i))
