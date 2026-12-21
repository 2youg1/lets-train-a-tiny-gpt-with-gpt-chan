// SPDX-License-Identifier: MPL-2.0
// An intentionally tiny example of defining equality. Only convert the two
// spellings of 17 in these lists. This is not a postal address parser.
export const mailing = [
  ['星见町十七番', '一楼花店'],
  ['星见町四番', '书店'],
  ['汐见町八番', '木工房'],
  ['星见町 17 番', '一楼花店'],
  ['星见町 17 番', '二楼住户'],
  ['汐见町五番', '茶行'],
  ['星见町四番', '书店'],
] as const
export const rules = ['照抄整行', '只比门牌', '核对住户'] as const
export type Rule = (typeof rules)[number]
export const unified = (s: string) => s.replaceAll(' ', '').replace('十七', '17')
export function tags(rule: Rule, n = mailing.length as number) {
  const seen = new Set<string>()
  return mailing.slice(0, n).map(([door, name], idx) => {
    const key =
      rule === '照抄整行' ? door + ' ' + name : unified(door) + (rule === '核对住户' ? ' ' + name : '')
    const keep = !seen.has(key)
    seen.add(key)
    return { door, name, key, keep, idx }
  })
}

export const jobs = [
  { name: '烤饼干', time: 10 },
  { name: '印说明', time: 6 },
  { name: '装盒', time: 3 },
  { name: '送达', time: 5 },
] as const
export const needs = (cycle = false) => [cycle ? [3] : [], [], [0, 1], [2]]
export const missing = (step: number, done: readonly number[], cycle = false) =>
  needs(cycle)[step].filter((a) => !done.includes(a))
export function arrange(cycle = false) {
  const before = needs(cycle)
  const order: number[] = [],
    finish = jobs.map(() => 0)
  // There are two people, at most two independent tasks in this example.
  while (order.length < jobs.length) {
    const i = before.findIndex((prev, n) => !order.includes(n) && prev.every((p) => order.includes(p)))
    if (i < 0) return { order, finish, blocked: true, total: null }
    finish[i] = Math.max(0, ...before[i].map((p) => finish[p])) + jobs[i].time
    order.push(i)
  }
  return { order, finish, blocked: false, total: Math.max(...finish) }
}
