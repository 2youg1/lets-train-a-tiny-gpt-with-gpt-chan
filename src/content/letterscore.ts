// SPDX-License-Identifier: MPL-2.0
// One fixed tokenization per model. Distinct sentences start from the same
// empty prefix, and the first token counts. No BOS, EOS or padding to score.
export type Block = readonly [text: string, probability: number]
export type Pair = readonly [first: readonly Block[], second: readonly Block[]]
export const cut: Pair = [
  [
    ['小', 1 / 4],
    ['红', 1 / 4],
    ['回', 1 / 4],
    ['家', 1 / 4],
  ],
  [
    ['小红', 1 / 8],
    ['回家', 1 / 8],
  ],
]
export const call: Pair = [
  [
    ['小', 1 / 4],
    ['红', 1 / 2],
    ['!', 1 / 2],
  ],
  [
    ['小红', 1 / 4],
    ['!', 1 / 2],
  ],
]
export const wait: Pair = [
  [
    ['等', 1 / 2],
    ['等', 1 / 2],
    ['我', 1 / 2],
  ],
  [
    ['等等', 1 / 8],
    ['我', 1 / 4],
  ],
]
export const columns = ['甲', '乙']
const utf8 = new TextEncoder()
export const bytes = (s: string) => Array.from(utf8.encode(s))
export const letters = (a: readonly Block[]) => a.map(([text]) => text).join('')
export const bits = (p: number) => -Math.log2(p)
export function account(a: readonly Block[]) {
  const charge = a.reduce((sum, [, p]) => sum + bits(p), 0)
  const n = bytes(letters(a)).length
  return { bytes: n, pieces: a.length, total: charge, average: charge / a.length, bpb: charge / n }
}
export function together(...sentences: Pair[]) {
  if (!sentences.length) throw new Error('Empty samples')
  for (const pair of sentences) {
    if (!pair[0].length || letters(pair[0]) !== letters(pair[1])) throw new Error('Mismatched texts')
    if (pair.flat().some(([s, p]) => !s.length || !(p > 0 && p <= 1))) throw new Error('Bad prediction')
  }
  return [0, 1].map((i) => account(sentences.flatMap((row) => row[i])))
}
export function perByte(pieces: number, nats: number, size: number) {
  return (nats * pieces) / (Math.LN2 * size)
}
