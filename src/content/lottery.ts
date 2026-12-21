// SPDX-License-Identifier: MPL-2.0
// Each unit of mass is one equally likely slip. Pair identical slips first.
// Uniform choice among a particular word's q slips implements min(1,p/q)
// without rounding a threshold. Replacements use a fresh independent draw.
export type Mass = readonly number[]
export const add = (xs: Mass) => xs.reduce((s, x) => s + x, 0)
export function reconcile(q: Mass, p: Mass) {
  const total = add(q)
  if (
    !Number.isSafeInteger(total) ||
    total <= 0 ||
    q.length !== p.length ||
    add(p) !== total ||
    [...q, ...p].some((n) => !Number.isSafeInteger(n) || n < 0)
  )
    throw new RangeError('Two rows of whole slips with identical positive totals required')
  const keep = q.map((n, i) => Math.min(n, p[i]))
  const spare = p.map((n, i) => n - keep[i])
  const accept = (word: number, serial: number) => {
    if (!Number.isInteger(word) || !Number.isInteger(serial) || !q[word] || serial < 1 || serial > q[word])
      throw new RangeError('No such draft slip')
    return serial <= keep[word]
  }
  const missing = add(spare)
  const replace = (serial: number) => {
    if (!Number.isInteger(serial) || serial < 1 || serial > missing)
      throw new RangeError('No such replacement')
    for (let i = 0; i < spare.length; i++) {
      serial -= spare[i]
      if (serial <= 0) return i
    }
    throw new Error('Unreachable')
  }
  return { q, p, total, keep, spare, missing, accept, replace }
}
export const opening = reconcile([6, 3, 1], [3, 4, 3])
export const drawing = reconcile([2, 6, 2, 0], [3, 2, 3, 2])
export const actions = ['游', '睡', '唱', '跳'] as const
// The second row is conditioned on 睡. The proposed 觉 was conditioned on
// 睡一 and is invalid after replacing 一 with 到. Indices on paper start at 1.
export const suffixes = ['了', '一', '到'] as const
export const afterNap = reconcile([2, 7, 1], [3, 4, 3])
export const firstSerial = 2,
  nextSerial = 5,
  newSerial = 2
export const eveningDraw = actions[1] + suffixes[afterNap.replace(newSerial)]
