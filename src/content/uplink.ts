// SPDX-License-Identifier: MPL-2.0
// This miniature MoE uses the exponential of each router logit as a
// positive integer. Rank is preserved. Renormalize over the selected pair.
export const desks = ['甲', '乙', '丙', '丁'] as const
export type Desk = 0 | 1 | 2 | 3
export type Floor = '楼上' | '楼下'
export type Weights = readonly [number, number, number, number]
export type Dispatch = { glyph: string; from: Floor; masses: Weights }
export const upstairs: Desk[] = [0, 1]
export function floor(id: Desk): Floor {
  return upstairs.includes(id) ? '楼上' : '楼下'
}
export const placements: Dispatch[] = [
  { glyph: '小', from: '楼上', masses: [2, 9, 6, 3] },
  { glyph: '红', from: '楼下', masses: [3, 1, 5, 6] },
  { glyph: '回', from: '楼上', masses: [12, 1, 3, 4] },
  { glyph: '家', from: '楼下', masses: [5, 1, 6, 2] },
]
export function pair(masses: Weights) {
  if (masses.some((v) => !Number.isFinite(v) || v <= 0)) throw new RangeError('Use positive finite masses')
  const order: Desk[] = [0, 1, 2, 3]
  order.sort((a, b) => masses[b] - masses[a] || a - b)
  const [a, b] = order
  const total = masses[a] + masses[b]
  if (!Number.isFinite(total)) throw new RangeError('Router mass overflow')
  return { ids: [a, b] as const, total, parts: [masses[a] / total, masses[b] / total] as const }
}
export function addReplies(x: readonly number[], y: readonly number[], parts: readonly [number, number]) {
  if (!x.length || x.length !== y.length) throw new RangeError('Two equal-length vectors are required')
  return x.map((v, j) => parts[0] * v + parts[1] * y[j])
}
export function manifest(orders: Dispatch[]) {
  const loads = [0, 0, 0, 0]
  const letters = orders.flatMap(({ glyph, masses, from }, i) => {
    const { ids, parts } = pair(masses)
    return ids.map((desk, j) => {
      loads[desk]++
      const to = floor(desk)
      return { glyph, i, key: 2 * i + j, from, desk, to, across: from !== to, weight: parts[j] }
    })
  })
  // The toy counts *logical* input and return vectors. It says nothing
  // about the number of network operations, packets or bytes on real GPUs.
  const deliveries = letters.filter((l) => l.across).map((l) => l.key)
  const busiest = desks.flatMap((_, j) => (loads[j] === Math.max(...loads) ? [j] : []))
  return { letters, loads, deliveries, busiest }
}
export const loadSheet = manifest(placements)
export const picked = pair(placements[0].masses)
export const bids = pair(placements[2].masses)
export const replies = [
  [2, 12],
  [7, -3],
]
export const answer = addReplies(replies[0], replies[1], picked.parts)
