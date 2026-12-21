// SPDX-License-Identifier: MPL-2.0
// Shared toy example. Actual activation storage depends on the model,
// sequence length, precision and any buffers allocated by the implementation.
export const perCard = 20,
  persistent = 8,
  activation = 2
export const portions = [1, 2, 4, 8, 16]
export const trayLimit = Math.floor((perCard - persistent) / activation)
export function tray(micro: number, rounds: number, devices: number) {
  const memory = persistent + micro * activation
  return { memory, global: micro * rounds * devices, fits: memory <= perCard, free: perCard - memory }
}

export const twoMeans = [
  { count: 3, average: 1 },
  { count: 1, average: 3 },
] as const
export function combined(means: ReadonlyArray<{ count: number; average: number }>) {
  const total = means.reduce((a, b) => a + b.count, 0)
  return total ? means.reduce((a, b) => a + b.count * b.average, 0) / total : null
}
export const readingRace = [
  { runner: '甲', rate: 1000, count: 180000 },
  { runner: '乙', rate: 900, count: 135000 },
] as const
