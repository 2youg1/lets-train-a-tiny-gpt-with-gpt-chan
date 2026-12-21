// SPDX-License-Identifier: MPL-2.0
import { type Rule, tags, jobs, needs, arrange } from './content/deliveries'
import { page } from './pageTools'

const blue = '#2c3153',
  red = '#962b24',
  green = '#135449'
export function listInk(i: number, rule?: Rule, n = 7) {
  const show = i >= 135
  const list = tags(rule ?? (i < 140 ? '照抄整行' : i < 142 ? '只比门牌' : '核对住户'), n)
  const count = list.filter((r) => r.keep).length
  const p = page(614, 401, '名单共七行，读到第 ' + n + ' 行。' + (show ? '留下 ' + count + ' 个地址。' : ''))
  p.label(
    304,
    34,
    show ? '已读 ' + n + ' 行　·　写了 ' + count + ' 张标签' : '前台　·　阅览室　·　借书处',
    31,
    blue,
  )
  p.path('M14 51H600', blue, 2)
  for (const r of tags('照抄整行')) {
    const y = 90 + 47 * r.idx
    const lit = r.idx < n
    const tone = i === 133 && (r.idx === 1 || r.idx === 6) ? red : lit ? blue : '#72595a'
    p.label(34, y, String(r.idx + 1), 28, tone)
    p.label(90, y, r.door, 34, tone, 'start')
    p.label(398, y, r.name, 33, tone)
    if (show && lit) {
      const key = list[r.idx]
      if (key.keep) p.label(553, y, '写', 31, green)
      else {
        p.path('M78 ' + (y - 10) + 'l395 -6', red, 3)
        p.label(553, y, '跳过', 30, red)
      }
    } else if (i === 133 && tone === red) p.oval(341, y - 11, 244, 22, red)
  }
  return p.svg
}

export function routeTree(i: number) {
  const p = page(690, 318, '一棵以山上为根的配送树。星见町三户，汐见町两户。')
  const node = (x: number, y: number, s: string, r = 57, ink = blue) => {
    p.rect(x - r, y - 30, 2 * r, 42, ink, 'none', 9)
    p.label(x, y, s, 29, ink)
  }
  node(345, 33, '山上', 52, red)
  for (const [pos, x] of [213, 548].entries()) {
    p.path('M345 45L' + x + ' 79', blue, 3)
    node(x, 109, ['星见町', '汐见町'][pos], 81)
  }
  for (const [pos, s] of ['17 花店', '17 二楼', '4 书店', '8 木工', '5 茶行'].entries()) {
    const x = 76 + pos * 134
    p.path('M' + (pos < 3 ? 213 : 548) + ' 121L' + x + ' 164', blue, 3)
    node(x, 194, s, 61)
    if (i >= 149 && i <= 150) {
      for (const [j, k] of [-34, 0, 34].entries()) {
        p.path('M' + x + ' 208l' + k + ' 44', blue, 2)
        p.label(x + k, 281, ['梅', '茶', '奶'][j], 30, i === 150 ? red : blue)
      }
    }
    if (i >= 151) p.path('M' + x + ' 207L345 259', pos === 0 || i >= 153 ? red : '#40254466', 2)
  }
  if (i >= 151) node(345, 289, '同一份说明书', 121, red)
  return p.svg
}

export function planInk(i: number, cycle = i === 159 || i === 160, done: number[] = [], hint = -1) {
  const p = page(
    710,
    305,
    cycle ? '送达又指向烘烤，构成环。' : '烤饼干十分钟，印说明六分钟，两项都完成后装盒三分钟，再送达五分钟。',
  )
  const xy = [
    [123, 87],
    [123, 228],
    [399, 158],
    [616, 158],
  ]
  const prev = needs(cycle)
  if (i >= 156) {
    for (const [a, b, d, head] of [
      [0, 2, 'M214 85L311 141', 'M286 143l25 -2 -12 -21'],
      [1, 2, 'M214 226L311 171', 'M288 168l23 3 -11 21'],
      [2, 3, 'M482 157h49', 'M515 142l16 15 -16 15'],
      [3, 0, 'M617 104V12H123v21', 'M110 18l13 15 13-15'],
    ] as const) {
      if (!prev[b].includes(a)) continue
      const color = a === 3 ? red : done.includes(a) ? '#282a492f' : blue
      p.path(d, color, 4)
      p.path(head, color, 4)
    }
  }
  for (const [k, v] of jobs.entries()) {
    const [x, y] = xy[k],
      color = done.includes(k) ? green : hint === k ? red : blue
    p.rect(x - 79, y - 48, 158, 94, color, 'none', 17, 3)
    p.label(x, y - 10, v.name, 36, color)
    p.label(x, y + 32, v.time + ' 分', 33, color)
    if (done.includes(k)) p.path('M' + (x + 36) + ' ' + (y - 29) + 'l18 19 36-42', green, 7)
  }
  if (cycle) p.label(489, 74, '等人试吃才开烤？', 31, red)
  if (i >= 163) p.label(459, 265, '两边一起开工　共 ' + arrange().total + ' 分', 33, red)
  return p.svg
}

export function dispatchInk(i: number) {
  if (i < 144) return listInk(i)
  if (i < 154) return routeTree(i)
  return planInk(i)
}

// A single first stroke on the outbound reading. The return adds two
// strokes, graphite rubbed over the first strokes and the puncture.
export function wednesday(all: boolean) {
  const p = page(200, 148, all ? '铅笔写的三。最后一横戳破了车票。' : '一笔铅痕。')
  const graphite = '#35304d'
  p.path('M43 32Q83 32 153 23', graphite, 3.2)
  p.path('M45 35Q90 31 151 24', '#4036568c', 2.2)
  if (all) {
    p.path('M59 76Q107 70 141 67', graphite, 4)
    p.path('M17 124Q62 116 174 113', graphite, 4.6)
    p.path('M46 30l98 -9M66 72q46 -4 73 -8M24 126q58 -10 151 -13', '#4b4966c9', 2.1)
    p.path('M151 108l23 4M151 119l30-10M166 117l16-8M160 111l14-3', '#4b486797', 1.6)
    p.path('M169 111l-2-7 7 3 4-4 4 8 2 4-8 5-7-3z', '#6b463e', 2, '#1d182a')
    p.path('M165 110l1-6 6 2m10 3l4 7-5 2', '#fff0d1', 2.5)
  }
  return p.svg
}
