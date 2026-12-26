// SPDX-License-Identifier: MPL-2.0
import {startingTime,threshold} from '../content/recordBook'
// A reproducible teaching simulation, independent of machine or wall time.
export function raceScore(changes: readonly number[], steps: number) {
  const has = (i: number) => changes.includes(i)
  // At 1,000 baseline steps the time in seconds equals the per-step time in ms.
  const stepMs = startingTime - (has(0) ? 14 : 0) - (has(1) ? 10 : 0) - (has(2) ? 8 : 0) + (has(3) ? 4 : 0)
  const goal = 1000 - (has(3) ? 160 : 0) - (has(4) ? 40 : 0)
  const seconds = (stepMs * steps) / 1000
  const loss = threshold + (goal - steps) * 0.00015
  return { stepMs, goal, seconds, loss }
}

// Give step-count advice only if the plan can actually meet both limits.
// When one axis is already exhausted, point the player at the other one.
export function raceAdvice(changes: readonly number[], steps: number) {
  if (changes.length > 4) return '移植的时间只够四项。再点一次就能撤下。'
  const { goal, seconds, stepMs } = raceScore(changes, steps)
  const need = goal - steps
  const minimum = (stepMs * goal) / 1000
  if (minimum <= 90) {
    if (need > 0) return `还差 ${need} 步，壶还没响。把训练步数补上，看看剩几秒。`
    if (seconds > 90) return '已经学够了。把多跑的那几步收回来，听听壶响了没有。'
    return ''
  }
  const why =
    need <= 0 ? '壶先响了。' : seconds > 90 ? '两条线都没过。' : `用时过关了。还差 ${need} 步才学够。`
  const bound = `按这套方案，刚好学够也要 ${minimum.toFixed(2)} 秒。`
  if (goal === 800) return why + bound + '步数已经压到最低了。找找能让每一步更快的卡。'
  if (stepMs === 100) return why + bound + '这已经是最快的一步。试试让它少走几步就能学够。'
  if (changes.length === 4) return why + bound + '四张卡都用完了。换一张，重新算算每步用时乘以达标步数。'
  return why + bound + '换张卡试试。每步的时间和学够要走的步数，两边都看看。'
}

// A fifth card is only held in your hand. The forecast and the notebook
// keep using the same four cards until you name the one to give up.
export type Selection = { items: number[]; pending: number }
export function takePatch(plan: Selection, id: number): Selection {
  const { items, pending } = plan
  if (pending === id) return { items, pending: -1 }
  if (items.includes(id)) {
    return {
      items: pending < 0 ? items.filter((v) => v !== id) : items.map((v) => v === id ? pending : v),
      pending: -1,
    }
  }
  return items.length === 4 ? { items, pending: id } : { items: [...items, id], pending: -1 }
}

export function runTicket(items: number[], steps: number) {
  const sorted = items.slice().sort((a, b) => a - b)
  return { items: sorted, steps, ...raceScore(items, steps), id: sorted.join('-') + '/' + steps }
}
export type Ticket = ReturnType<typeof runTicket>
export function compareRuns(before: Ticket, after: Ticket) {
  const cost = (difference: number, precision: number, unit: string) =>
    Math.abs(difference) < .0001 ? '不变' :
      (difference > 0 ? '多花 ' : '省下 ') + Math.abs(difference).toFixed(precision) + ' ' + unit
  return '每步' + cost(after.stepMs - before.stepMs, 0, 'ms') +
    '，合计' + cost(after.seconds - before.seconds, 2, '秒')
}
