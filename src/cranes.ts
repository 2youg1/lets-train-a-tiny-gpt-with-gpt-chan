// SPDX-License-Identifier: MPL-2.0
import { arrangement } from './content/cache'
import { page, type Page } from './pageTools'
import './cranes.css'

// Four papers, in the same order on the desk, beneath her hands, and at
// the window. Each plane takes either the lamplight or the light on the bay.
const colors = [
  ['#fff7df', '#fbebde', '#ded4de', '#afa3c6', '#776990', '#f7f5ff'],
  ['#fff1ff', '#e5d9fa', '#c4afd9', '#9c8bbe', '#6b598f', '#eee7ff'],
  ['#e8fff5', '#aff2e3', '#82c8c6', '#518da0', '#385876', '#cdfaff'],
  ['#fff8cf', '#ffe3aa', '#edc18d', '#c89270', '#9c6151', '#ffefca'],
]
const faces: [string, number][] = [
  // Far wing. The second fold is visible above the back.
  ['M-32 -35L-137 -111L-19 -85L32 -35Z', 1],
  ['M-32 -35L-137 -111L-24 -64L32 -35Z', 3],
  ['M-137 -111L-19 -85L-24 -64Z', 2],
  ['M-32 -35L-24 -64L32 -35Z', 4],
  // Tail.
  ['M-14 -15L99 -163L44 -16Z', 5],
  ['M-13 -15L99 -163L26 -13Z', 2],
  ['M40 -33L99 -163L44 -16Z', 3],
  // Neck, inverted head fold and beak.
  ['M-44 -6L-80 -148L-64 -139L4 -15Z', 2],
  ['M-44 -6L-80 -148L-29 -24Z', 5],
  ['M-55 -98L-64 -139L4 -15L-28 -32Z', 3],
  ['M-80 -148L-64 -139L-120 -107Z', 1],
  ['M-80 -148L-83 -132L-120 -107Z', 4],
  ['M-80 -148L-64 -139L-83 -132Z', 0],
  // Puffed centre and locked bottom.
  ['M-47 -12L-3 -96L48 -22L33 -1L-23 1Z', 1],
  ['M-47 -12L-3 -96L-9 -28Z', 5],
  ['M-9 -28L-3 -96L48 -22Z', 3],
  ['M-44 -7L-80 -82L-8 -28L34 -2L-23 2Z', 1],
  ['M-44 -7L-80 -82L-23 2Z', 2],
  ['M-23 2L-8 -28L34 -2Z', 4],
  // Nearest wing, two sharper facets on the underside.
  ['M-9 -28L26 -72L143 -101L33 -2Z', 3],
  ['M-9 -28L26 -72L143 -101Z', 0],
  ['M-9 -28L143 -101L77 -32L35 -7Z', 1],
  ['M-9 -28L143 -101L77 -32Z', 2],
  ['M-9 -28L77 -32L38 -19Z', 1],
  ['M-9 -28L35 -7L33 -2Z', 4],
]
function folded(p: Page, k: number) {
  const origami = p.mark('g', { class: 'bird-body' })
  const c = colors[k]
  for (const [d, t] of faces) origami.append(p.path(d, c[t], 0.72, c[t]))
  origami.append(
    p.path(
      'M-121 -107L-80 -148L-64 -139L-36 -88M-102 -100L-137 -111L-52 -76M-33 -47L-3 -96L15 -70M16 -54L99 -163M-9 -28L26 -72L143 -101',
      '#fff2d7d4',
      1.34,
    ),
    p.path(
      'M-9 -28L77 -32L143 -101M-23 2L-44 -7L-80 -82M-44 -7L-63 -90M-9 -28L35 -7L60 -19',
      '#5d42682b',
      1.2,
    ),
    p.path('M-42 -9L-24 -1M-9 -28L56 -60M-35 -39L-5 -92', '#ffffff8f', 1.3),
  )
  return origami
}
function setBird(p: Page, k: number, x: number, y: number, s: number, sill = false, tipped = false) {
  const spot = p.mark('g', {
    transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')',
    'data-bird': k + 1,
  })
  const shade = p.mark('g', { class: 'bird-shade' })
  shade.append(
    p.oval(13, 0, 99, 14, 'none', '#140e303b'),
    p.path('M-89 0L-8 -4L114 -3L139 11L43 6L113 21L-31 7L-67 11Z', 'none', 0, '#0d09264a'),
    p.oval(1, 0, 51, 6, 'none', '#22153888'),
  )
  const rock = p.mark('g', { class: 'bird-sway' })
  const dir = k === 0 || k === 2 ? -1 : 1
  const bird = p.mark('g', { transform: 'scale(' + dir + ' 1) rotate(' + [-6, 1, 4, -3][k] + ')' })
  bird.append(folded(p, k))
  rock.append(bird)
  if (sill) {
    const reflection = p.mark('g', {
      transform: 'translate(0 6) scale(1 -.23)',
      opacity: 0.2,
      class: 'bird-reflection',
    })
    reflection.append(bird.cloneNode(true))
    spot.append(reflection)
    if (tipped) spot.classList.add('tipped')
  }
  spot.append(shade, rock)
}
const groups = [4, 2, 1]
export const layoutAt = (i: number) => (i < 123 ? 0 : i <= 126 || i >= 133 ? 1 : 2)
export function cranePaper(i: number, layout = layoutAt(i), lesson = false) {
  const d = arrangement(4, groups[layout])
  const p = page(
    1160,
    lesson ? 506 : 440,
    '四只小纸鹤。' + (i === 120 ? '每只面前放两张纸片。' : '每 ' + d.each + ' 个查询头用一对 K 和 V。'),
  )
  const row = [
    [149, 436, 723, 1010],
    [171, 402, 757, 988],
    [220, 460, 699, 939],
  ][layout]
  const shelf = lesson ? 228 : 243,
    stubs = lesson ? 347 : 300
  for (const [k, bundle] of d.bundles.entries()) {
    const a = row[bundle[0] - 1],
      b = row[bundle.at(-1)! - 1],
      middle = (a + b) / 2
    const color = ['#25526e', '#774c7a', '#19504c', '#854421'][k]
    if (i !== 120) {
      const cord = lesson ? color : '#ffdeb3'
      for (const id of bundle) {
        const x = row[id - 1]
        p.path('M' + x + ' ' + (shelf + 11) + 'v30H' + middle + 'V' + stubs, cord, lesson ? 4 : 2.4)
      }
      if (bundle.length > 1) p.oval(middle, shelf + 41, 6, 6, 'none', cord)
    }
    for (const j of [0, 1]) {
      const x = middle + (j === 0 ? -59 : 59)
      const note = p.mark('g', {
        'data-kv': (j ? 'V' : 'K') + (k + 1),
        transform: 'translate(' + x + ' ' + stubs + ') rotate(' + (j ? -2 : 2) + ')',
      })
      note.append(
        p.path('M-50 8L51 9L58 95L-51 93Z', 'none', 0, '#1a14234d'),
        p.path('M-50 0L48 1L54 87L-54 85Z', '#e3c892', 1.9, j ? '#d2dfeb' : '#ffedc4'),
        p.path('M-47 0L48 1', '#fff8d4', 2.6),
      )
      if (i > 120) note.append(p.label(0, 63, (j ? 'V' : 'K') + (k + 1), 55, color))
    }
  }
  for (let k = 0; k < 4; k++) {
    const x = row[k]
    if (lesson) p.label(x, 58, 'Q' + (k + 1), 57, '#273658')
    setBird(p, k, x, shelf, lesson ? 0.82 : layout === 0 ? 0.98 : 0.88)
  }
  if (lesson)
    p.label(
      580,
      500,
      d.style + '　·　' + (layout === 0 ? '各用一对' : layout === 1 ? '两两合用' : '共用一对'),
      55,
      '#243655',
    )
  return p.svg
}
export function windowBirds(i: number) {
  const fall = i === 136
  const p = page(1160, 420, fall ? '两只歪着，另两只掉下了窗沿。' : '四只纸鹤。乳白、浅紫、薄荷、淡黄。')
  for (let k = 0; k < 4; k++) setBird(p, k, 159 + k * 279, 300 + [7, 2, -5, 5][k], 0.99, true, fall)
  return p.svg
}

export function foldedReminder(copy: string) {
  const wing = copy === 'wing'
  const full = copy === 'opened'
  const caption = full ? '停电那天，如果还有人没走，记得陪那个人下山。' : '停电那天，如果'
  const p = page(760, wing ? 146 : 455, caption)
  if (wing) {
    const strip = p.mark('g', { opacity: 0.72 })
    for (const [i, c] of [...caption].entries()) {
      const x = 55 + i * 103
      const v = p.label(x, 104 + [0, -6, 2, 0, 5, -4, -2][i], c, i === 4 ? 67 : 87, '#6f4936')
      if (i > 4) v.setAttribute('opacity', i === 5 ? '.89' : '.69')
      strip.append(v)
    }
    return p.svg
  }
  const lines = ['停电那天，', '如果还有人没走，', '记得陪那个人下山。']
  for (const [n, s] of lines.entries()) {
    if (n > 0 && !full) break
    for (const [j, c] of [...s].entries()) {
      const x = 56 + j * 80,
        y = 92 + 136 * n + [1, -1, 3, 0, -4, 2, -3, 1, 3, 0][j]
      const t = p.label(x, y, c, 72, '#493241')
      t.setAttribute('transform', 'rotate(' + [-1, -4, -1, 3, 1, -3, 2, 1, 3][j] + ' ' + x + ' ' + y + ')')
    }
  }
  return p.svg
}
