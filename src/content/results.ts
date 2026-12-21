// SPDX-License-Identifier: MPL-2.0
import { RainModel, vocab, contextLength } from '../labs/firstModel'
import { trainingInfo } from '../labs/keepsake'
import { raceScore } from '../labs/racePlan'

// The caption that was on screen belongs to the save. A new run in the
// library must not silently change what she read on that particular night.
// No program, weights, free-form note, or private editor draft is stored here.
export type Result =
  | { type: 'sample'; before: string; after: string; steps: number }
  | { type: 'race'; steps: number; mask: number }
  | { type: 'letter'; seed: number; tenths: number }

function sentence(s: unknown): s is string {
  return (
    typeof s === 'string' &&
    s.length > 0 &&
    s.length <= contextLength &&
    [...s].every((x) => vocab.indexOf(x) > 0)
  )
}
const choices = (mask: number) => [0, 1, 2, 3, 4].filter((i) => mask & (1 << i))
export const shownScore = (result: Extract<Result, { type: 'race' }>) =>
  raceScore(choices(result.mask), result.steps)
export function cleanResult(c: number, i: number, value?: Result): Result | undefined {
  if (!value) return
  if (value.type === 'letter') {
    const { seed, tenths } = value
    if (
      c !== 5 ||
      i < 271 ||
      i > 276 ||
      !Number.isInteger(seed) ||
      seed < 0 ||
      seed >= 2 ** 32 ||
      !Number.isInteger(tenths) ||
      tenths < 3 ||
      tenths > 20 ||
      tenths === 10
    )
      return
    return { type: 'letter', seed, tenths }
  }
  const n = value.steps
  if (c === 6 && i >= 216 && i <= 222 && value.type === 'sample') {
    if (!sentence(value.before) || !sentence(value.after) || ![120, 240, 360].includes(n)) return
    return { type: 'sample', before: value.before, after: value.after, steps: n }
  }
  if (c === 14 && i >= 152 && i <= 158 && value.type === 'race') {
    if (
      !Number.isInteger(n) ||
      n < 700 ||
      n > 1000 ||
      n % 20 !== 0 ||
      !Number.isInteger(value.mask) ||
      value.mask < 0 ||
      value.mask >= 31
    )
      return
    const score = shownScore(value)
    if (score.seconds > 90 || score.goal > n) return
    return { type: 'race', steps: n, mask: value.mask }
  }
}
export function souvenir(c: number, i: number, note?: string) {
  if (!note || typeof note !== 'string') return
  if (c === 5 && i === 271) {
    const sampling = note.match(/^seed = (\d{1,10})\ntemperature = ([012]\.\d)$/m)
    if (!sampling) return
    return cleanResult(c, i, { type: 'letter', seed: Number(sampling[1]), tenths: Number(sampling[2]) * 10 })
  }
  if (c === 6 && i === 216) {
    const info = trainingInfo(note)
    if (!info) return
    const before = new RainModel().sample(info.prompt, info.temperature, info.seed)
    return cleanResult(c, i, { type: 'sample', steps: info.steps, before, after: info.sample })
  }
  if (c === 14 && i === 152) {
    const config = note.match(
      /^bf16, flash, overlap, muon, tune = \[([01](?:,\s?[01]){4})\]\nsteps = (\d{3,4})$/m,
    )
    if (!config) return
    const mask = config[1].split(',').reduce((value, bit, index) => value | (+bit << index), 0)
    return cleanResult(c, i, { type: 'race', steps: Number(config[2]), mask })
  }
}
