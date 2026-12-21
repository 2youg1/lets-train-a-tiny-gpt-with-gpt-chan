// SPDX-License-Identifier: MPL-2.0
// Each decision lives on the bookmark, never on the shared journal. Rewinding
// before a decision, loading another slot or choosing a chapter rewinds it too.
// The serialized positions are append-only. A dash means the scene was skipped.
import type { Mark } from '../book'
export const moments = [
  ['umbrella', 0, 77],
  ['reply', 0, 119],
  ['drink', 1, 79],
  ['paper', 1, 168],
  ['street', 2, 123],
  ['glasses', 3, 55],
  ['photo', 4, 69],
  ['cup', 5, 66],
  ['jam', 5, 217],
  ['first', 6, 223],
  ['minutes', 7, 122],
  ['notice', 9, 71],
  ['sky', 10, 137],
  ['home', 12, 9],
  ['letter', 13, 282],
  ['ticket', 14, 131],
  ['close', 14, 191],
  ['rain', 15, 63],
  ['oolong', 3, 203],
  ['find', 4, 166],
  ['parts', 6, 181],
  ['knockfirst', 8, 21],
  ['reason', 13, 107],
  ['rescue', 1, 201],
  ['road', 2, 273],
  ['pearl', 3, 257],
  ['ticketseat', 4, 425],
  ['switch', 5, 346],
  ['composer', 6, 368],
  ['curtain', 7, 169],
  ['sunclock', 8, 233],
  ['sew', 9, 182],
  ['playerseat', 10, 256],
  ['citrus', 11, 310],
  ['take', 12, 391],
] as const
export type Moment = (typeof moments)[number][0]
const indices = new Map(moments.map(([name], i) => [name, i]))
export function cleanTrail(value: unknown) {
  if (typeof value !== 'string' || value.length > moments.length || !/^[-012]+$/.test(value)) return undefined
  return value
}
export function remember(m: Mark) {
  if (m.choice == null) return m.trail
  const index = moments.findIndex(([, c, i]) => c === m.c && i === m.i)
  if (index < 0) return m.trail
  const trail = (m.trail ?? '').padEnd(index, '-')
  return trail.slice(0, index) + m.choice + trail.slice(index + 1)
}
export function answer(trail: string | undefined, name: Moment) {
  const letter = trail?.[indices.get(name)!]
  return letter === undefined || letter === '-' ? -1 : Number(letter)
}
