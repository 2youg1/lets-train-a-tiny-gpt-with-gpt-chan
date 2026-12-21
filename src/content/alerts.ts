// SPDX-License-Identifier: MPL-2.0
// Rows are what the system does. Columns are what actually happened.
// Keep this order on the train window, the lab and in the generated Python.
export const cellCodes = ['TP', 'FP', 'FN', 'TN'] as const
export const cellNames = ['命中', '误报', '漏报', '正确静默'] as const
export const actual = ['实际晚点', '实际准时'] as const
export const action = ['发提醒', '没提醒'] as const
export const cell = (sent: boolean, delayed: boolean) => (sent ? 0 : 2) + (delayed ? 0 : 1)
export const hundred = { tp: 6, fp: 6, fn: 4, tn: 84 }
export const silent = { tp: 0, fp: 0, fn: 10, tn: 90 }

// A different, smaller set held out for choosing a threshold. The scores
// are ordered, not calibrated probabilities. Equality counts as an alert.
export const risk = [95, 87, 74, 66, 54, 46, 32, 28, 22, 15, 8, 2]
export const late = [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0]
export const cutoffs = [80, 70, 65, 45] as const
export function score(threshold: number) {
  const counts = [0, 0, 0, 0]
  risk.forEach((s, i) => {
    counts[cell(s >= threshold, !!late[i])]++
  })
  const [tp, fp, fn, tn] = counts
  return {
    tp,
    fp,
    fn,
    tn,
    counts,
    sent: tp + fp,
    delayed: tp + fn,
    precision: tp / (tp + fp),
    recall: tp / (tp + fn),
    accuracy: (tp + tn) / risk.length,
    cost: fp + 5 * fn,
  }
}
