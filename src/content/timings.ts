// SPDX-License-Identifier: MPL-2.0
// A two-job schedule with one CPU input thread and one in-order GPU queue.
// Times are illustrative milliseconds. Waiting for a result stalls the host.
export function timeline(secondRead = 6, serial = false) {
  const readA = 2,
    launch = 1,
    work = 4
  const sentA = readA + launch
  const doneA = sentA + work
  const readB = serial ? doneA : sentA
  const readyB = readB + secondRead
  const sentB = readyB + launch
  const startB = Math.max(doneA, sentB)
  const doneB = startB + work
  return {
    readA,
    sentA,
    doneA,
    readB,
    readyB,
    sentB,
    startB,
    doneB,
    gap: startB - doneA,
    work,
    launch,
    secondRead,
    serial,
  }
}

export type Trace = ReturnType<typeof timeline>
export function traceFor(i: number) {
  const serial = i === 44 || i === 45
  return timeline(i === 50 ? 3 : i >= 51 && i <= 53 ? 1 : 6, serial)
}

export const samples = [
  { name: '甲', time: 10, size: 10 },
  { name: '乙', time: 15, size: 30 },
] as const

export function pace(row: (typeof samples)[number], steps: number) {
  return { amount: steps * row.size, elapsed: steps * row.time, perSecond: (row.size * 1000) / row.time }
}

export const serialProfile = [
  ['读数据', 5],
  ['矩阵乘法', 20],
  ['同步梯度', 10],
  ['更新权重', 5],
] as const
