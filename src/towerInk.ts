// SPDX-License-Identifier: MPL-2.0
import { initials } from './content/initials'
import { page } from './pageTools'

const blue = '#243f59',
  red = '#912e28',
  pencil = '#755949'
export function towerInk(copy: string) {
  if (copy.startsWith('name')) return fullName(Number(copy.slice(4)))
  const i = Number(copy),
    writer = i === 206,
    translation = i >= 203,
    named = i >= 204
  const { svg, path, rect, label, oval } = page(
    1000,
    550,
    writer
      ? '仅解码器。接着前文写下一个字。'
      : named
        ? '编码器读全句，解码器边写译文边查原文。'
        : translation
          ? '左边读英语，右边译成德语。'
          : '从前的图有两摞，我们只搭了一摞。',
  )
  svg.dataset.sheet = copy
  function pile(x: number, ink: string, name: string, note: string) {
    for (const y of [106, 134, 162]) {
      rect(x - 167, y, 334, 116, ink, '#ffddaa', 13, 4)
    }
    label(x, 239, name, 60, ink).dataset.tower = name
    if (note) label(x, 67, note, 43, ink)
  }
  if (writer) {
    label(230, 83, '只留这一摞', 53, red)
    path('M 136 103 Q 236 96 324 105 M 359 91 Q 460 78 535 163 l -29 -5 M 535 163 l -4 -28', red, 5)
    pile(753, red, '解码器', '')
    oval(753, 195, 199, 126, red, 'none', 4).setAttribute('transform', 'rotate(-5 753 195)')
    label(239, 251, '仅解码器', 55, blue)
    label(281, 438, '晚安，明天', 65, blue)
    path('M495 415 h121 l-25 -15 M616 415 l-25 16', pencil, 5)
    rect(703, 353, 110, 113, red, 'none', 14, 4)
    label(758, 437, '见', 68, red)
    label(283, 527, '已有的前文', 44, pencil)
    label(759, 527, '猜下一个字', 44, pencil)
    return svg
  }
  pile(210, blue, named ? '编码器' : '读原文', translation ? '能看全句' : '')
  pile(790, red, named ? '解码器' : '写译文', translation ? '接着前文写' : '')
  if (named) {
    path('M385 228 Q500 242 596 226 l -28 -13 M596 226 l -25 19', blue, 5)
    label(492, 184, '查原文', 42, blue)
  }
  if (translation) {
    label(210, 396, 'Good night.', 58, blue)
    label(790, 396, named ? 'Gute Nacht.' : 'Gute …', 58, red)
    path('M426 377 h140 l-24 -15 M566 377 l-24 15', pencil, 4)
    label(210, 489, '英语', 42, pencil)
    label(790, 489, '德语', 42, pencil)
  } else {
    label(500, 465, '我们搭的是哪一摞？', 58, blue)
  }
  return svg
}
function fullName(revealed: number) {
  const { svg, path, label, oval } = page(
    1000,
    550,
    initials.map(([id, en, cn], i) => (i < revealed ? [id, en, cn].join('，') : id)).join('。'),
  )
  svg.dataset.sheet = 'name' + revealed
  for (const [row, [id, en, cn]] of initials.entries()) {
    const y = 106 + row * 166
    const active = row < revealed
    const letter = label(115, y + 33, id, 96, active ? red : pencil)
    letter.dataset.initial = id
    letter.dataset.read = String(active)
    letter.setAttribute('font-family', 'Georgia,serif')
    path('M32 ' + (y + 70) + ' q415 -5 929 0', pencil, 2).setAttribute('opacity', '.45')
    if (!active) continue
    oval(115, y, 63, 61, red, 'none', 4)
    label(234, y + 22, en, 64, blue, 'start').setAttribute('font-family', 'Georgia,serif')
    label(827, y + 21, cn, 58, blue)
  }
  return svg
}
