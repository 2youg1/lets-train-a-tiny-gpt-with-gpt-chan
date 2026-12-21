// SPDX-License-Identifier: MPL-2.0
// The handbill and all three trials use the very same undirected graph.
export const stops = ['山顶', '樟树', '茶棚', '风车', '沙滩', '大海']
export const edges = [
  [0, 1, 1],
  [0, 2, 1],
  [1, 3, 1],
  [1, 4, 6],
  [2, 4, 3],
  [3, 4, 1],
  [4, 5, 1],
] as const
export const neighbors: number[][] = stops.map((_, i) =>
  edges.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])),
)
export const length = (a: number, b: number) =>
  edges.find(([u, v]) => u === Math.min(a, b) && v === Math.max(a, b))?.[2]
export const cost = (path: number[]) =>
  path.slice(1).reduce((n, b, i) => n + (length(path[i], b) ?? Infinity), 0)

// A photo of the queue after each expansion, including candidates who
// arrived via two roads. New arrivals are marked on entry, not exit.
export function walk() {
  const distance = new Map<number, number>([[0, 0]])
  const waiting = [0]
  const rows = []
  while (waiting.length) {
    const at = waiting.shift()!
    const added = []
    for (const n of neighbors[at]) {
      if (distance.has(n)) continue
      distance.set(n, distance.get(at)! + 1)
      waiting.push(n)
      added.push(n)
    }
    rows.push({ at, added, waiting: [...waiting], known: [...distance.keys()] })
  }
  return { rows, distance }
}

export const tour = walk()
export function hike(path = [0]): number[][] {
  const at = path.at(-1)!
  if (at === 5) return [path]
  return neighbors[at].flatMap((n) => (path.includes(n) ? [] : hike([...path, n])))
}

// Offsets in Xiaoman's letter. The sketches and the large-type edition
// both take snapshots after the same pop-and-enqueue as the experiment.
export function roadNotes(k: number) {
  if (k >= 109 && k <= 110)
    return {
      weights: true,
      footer: '直走 ' + cost([1, 4]) + ' 分钟　绕风车 ' + length(1, 3) + ' ＋ ' + length(3, 4) + ' 分钟',
    }
  if (!Number.isInteger(k) || k < 100 || k > 106) return
  if (k === 100) return { numbered: true, footer: '山顶　0 号的邻居　[' + neighbors[0].join(', ') + ']' }
  if (k === 101 || k === 106) return { numbered: true, waiting: [0] }
  const row = tour.rows[k === 102 ? 0 : k === 103 ? 1 : 2]
  return { numbered: true, waiting: row.waiting, expanded: row }
}
export function waitingLine(waiting: number[]) {
  return '队头　' + waiting.map((j) => j + ' ' + stops[j]).join('　') + '　队尾'
}
