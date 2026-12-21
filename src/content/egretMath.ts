// SPDX-License-Identifier: MPL-2.0
import { seedNames, pilot, trial, critical5, critical10 } from './paired'

// Always keep the full precision from scatter() for the next operation.
export const display = (x: number, places = 0) => x.toFixed(places).replace('-', '−')
export const total = pilot.reduce((sum, n) => sum + n, 0)
export const wing = seedNames.indexOf('白鹭')
export const hidden = pilot[wing]
export const rest = pilot.filter((_, i) => i !== wing)
export const subtotal = rest.reduce((sum, n) => sum + n, 0)
export const guesses = [1, -1, -2]
export const correct = guesses.indexOf(hidden)
export const variance = trial.ss / trial.df
export const steps = [
  ['平方和', display(trial.ss, 1) + ' 秒²'],
  ['除以四', display(trial.ss, 1) + ' ÷ ' + trial.df + ' = ' + display(variance, 1) + ' 秒²'],
  ['开方', '√' + display(variance, 1) + ' ≈ ' + display(trial.sd, 2) + ' 秒'],
  ['标准误', '√' + display(variance, 1) + ' ÷ √' + pilot.length + ' ≈ ' + display(trial.se, 3) + ' 秒'],
]
// Small excerpt of the two-sided Student table, not one-sided p values.
// The five-pair pilot and ten-pair confirmation use their own rows.
export const levels = [90, 95, 99]
export const tTable = [
  { df: 1, cells: [6.314, 12.706, 63.657] },
  { df: trial.df, cells: [2.132, critical5, 4.604] },
  { df: 9, cells: [1.833, critical10, 3.25] },
]
export const tails = (level: number) => (100 - level) / 2
export const egretSteps = (offset: number) =>
  (offset >= 7 && offset <= 16) || (offset >= 18 && offset <= 24) || (offset >= 39 && offset <= 45)
