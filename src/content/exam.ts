// SPDX-License-Identifier: MPL-2.0
// A hundred ways to ask for the very same departure. These are the
// sentences on the first paper, not a sample from a trained language model.
const prefixes = ['', '我想问问，', '打扰一下，', '劳驾，']
const subjects = ['今天的末班车', '最后一班车', '这趟末班电车', '这条线的末班车', '今天最后一班电车']
const verbs = ['几点发车？', '什么时候出发？', '的发车时刻是几点？', '几点开？', '什么时候开走？']
export const questions = prefixes.flatMap((start) => subjects.flatMap((s) => verbs.map((v) => start + s + v)))
questions[0] = '末班车什么时候开？'
questions[1] = '今天的末班车是几点发车？'
questions[2] = '末班电车的发车时刻是？'
questions[99] = '请问，今天的末班车几点开？'

export const timetables = [
  { line: '沿海线', time: '22:00' },
  { line: '沿海线 · 暑期', time: '22:30' },
  { line: '山麓线', time: '23:07' },
] as const

// Each line of a simulated answer sheet looks up the timetable, or
// returns what it remembered from home. A deliberately simple baseline.
export function compareTimetable(id: number) {
  const { line, time } = timetables[id]
  const count = (fn: (q: string) => string) =>
    questions.reduce((points, q) => points + Number(fn(q) === time), 0)
  return { line, time, memory: count(() => timetables[0].time), lookup: count(() => time) }
}

export const sources = [
  ['白鹭', '原表'],
  ['舟山', '英译'],
  ['白鹭', '换种问法'],
  ['风铃', '原表'],
  ['舟山', '原表'],
  ['白鹭', '改问到站时间'],
] as const
export const families = ['白鹭', '舟山', '风铃'] as const
export const months = ['一月', '二月', '三月', '四月', '五月', '六月']
export const heldOut = sources.flatMap(([name], i) => (name === '白鹭' ? [i] : []))
export const variantsOf = (name: string) => sources.flatMap(([origin], i) => (origin === name ? [i] : []))
export const mixed = (name: string, held: number[]) => {
  const family = variantsOf(name)
  const n = family.filter((i) => held.includes(i)).length
  return n > 0 && n < family.length
}
export const splitExamples = [[1, 2, 4], heldOut, variantsOf('舟山')]

export const newForecast = [
  '17:00 发布的预报',
  '22:00 的实测雨量',
  '上周的行车记录',
  '今晚末班车的到站记录',
] as const
export const visibleAtSix = [true, false, true, false]
export const onTime = visibleAtSix.flatMap((ok, i) => (ok ? [i] : []))
export function checkSnapshot(border: number, ids: number[]) {
  if (border !== 4) return '五、六月只用来考试。四月底封卷，哪几个月能参与训练？'
  if (ids.includes(3)) return '还没出发，今晚的到站记录怎么就写好了？那是事后核对的答案。'
  if (ids.includes(1)) return '现在是傍晚六点。雨下了多少，十点的观测员才能告诉你。'
  if (!ids.includes(0)) return '差一份天气消息。五点就发出来的那份，还能在六点前赶到。'
  if (!ids.includes(2)) return '上周的记录已经归档。把它也带上。'
  return ''
}
