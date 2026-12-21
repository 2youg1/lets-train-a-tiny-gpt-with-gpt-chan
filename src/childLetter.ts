// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'

export const thePlay = [
  '对不起，小红最后一场的故事，',
  '不能借给你们。',
  '我跟小惠商量好了，送给你们。',
  '这样就不用还了。每年都可以演。',
]

// The crossed-out line remains unreadable, including when zoomed. We
// don't put the surprise into the DOM until the player has read it.
export function blueReply(i: number) {
  const ink = '#303750'
  const part = i >= 325 ? 4 : i >= 324 ? 3 : 2
  const copy = thePlay.slice(0, part)
  const p = page(950, 497, copy.slice(0, 2).join('') + '下一行有一大团墨。' + copy.slice(2).join(''))
  const small = [1, 3, -3, 0, 1, 4, 3, -3, -2, 3, 0, -2, -1, 1, 0]
  for (const [k, row] of copy.entries()) {
    const line = p.mark('g', {
      'data-written': k,
      transform:
        'translate(' +
        [90, 43, 79, 43][k] +
        ' ' +
        [67, 148, 341, 424][k] +
        ') rotate(' +
        [0.45, -1.4, -0.7, 0.29][k] +
        ')',
    })
    for (const [j, char] of [...row].entries()) {
      const n = small[(k * 6 + j) % small.length]
      const x = j * 56 + 27
      const letter = p.label(x, n, char, (k === 2 && j > 8 ? 63 : 54) + n, ink)
      letter.setAttribute('transform', 'rotate(' + n + ' ' + x + ' 0)')
      line.append(letter)
    }
  }
  const streak = p.mark('g', { 'data-blot': '', transform: 'translate(54 207) rotate(-1)' })
  for (let i = 0; i < 8; i++) {
    let path = 'M' + (8 + i * 4) + ' ' + (i * 5 - 7)
    for (let j = 0; j < 15; j++)
      path +=
        ' q' +
        (10 + (i % 2)) +
        ' ' +
        (-35 + ((i + j) % 11)) +
        ' 21 0 t20 ' +
        small[(i * 5 + j) % small.length]
    streak.append(p.path(path, ink, 3.2))
  }
  streak.append(p.path('M4 1Q360 -23 646 -8Q325 34 17 17Q304 2 674 24 M13 -18L645 32L-2 0', ink, 7))
  return p.svg
}
