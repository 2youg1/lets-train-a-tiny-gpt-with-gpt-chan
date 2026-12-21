// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { replies, seats, waitingRoom, verifyDraft, pocket } from './content/reply'

const ink = '#293053',
  green = '#115646',
  red = '#882e23',
  navy = '#194871',
  grey = '#735959'
const line = '#adc6ed',
  white = '#ffeed3',
  cyan = '#8aebdb'
function rule(p: Page, title: string) {
  p.label(352, 38, title, 35, ink)
  p.path('M20 56h664', ink, 1.75)
}
function span(p: Page, from: number, to: number, y: number, label: string, color: string) {
  p.path('M' + from + ' ' + (y + 9) + 'v-10H' + to + 'v10', color, 2.8)
  p.label((from + to) / 2, y - 12, label, 33, color)
}
export function timing(k: number, group = 0) {
  const d = replies(group, 0, [1, 4, 10][k])
  const p = page(
    704,
    307,
    '模拟计时。' + d.count + ' 个请求。首词元 ' + d.ttft + ' 毫秒，其后 ' + d.intervals + ' 个间隔。',
  )
  rule(p, '练习机　·　每人 ' + d.tokens + ' 个词元')
  const start = 52,
    w = 603 / d.total
  const first = start + w * d.ttft
  span(p, start, first, 122, d.ttft + ' ms', red)
  if (d.intervals) span(p, first, 655, 122, d.intervals + ' × ' + d.itl + ' ms', green)
  p.path('M52 160H655', ink, 3)
  p.oval(start, 160, 8, 8, ink, ink)
  p.label(start, 213, '发送', 31, ink)
  d.ms.forEach((ms, j) => {
    const x = start + ms * w
    p.oval(x, 160, 13, 13, j ? green : red, j ? '#8cd5be' : '#ebaa76', 3).setAttribute(
      'data-token',
      String(j + 1),
    )
    if (!j || j === d.tokens - 1) p.label(x, 211, !j ? '首个' : '末个', 33, !j ? red : green)
  })
  p.label(
    352,
    287,
    d.intervals
      ? '平均间隔　(' + d.total + ' − ' + d.ttft + ') ÷ ' + d.intervals + ' = ' + d.itl + ' ms'
      : '只有一个词元　·　没有后续间隔',
    33,
    ink,
  )
  return p.svg
}

export function bench(k: number) {
  const d = seats(k === 1)
  const p = page(704, 302, '每拍，每个座位走一个词元。甲乙丙丁各有四、一、二、三个词元。')
  rule(p, '甲 4　乙 1　丙 2　丁 3　·　两个座位')
  for (const [n, frame] of d.frames.entries()) {
    const x = 135 + n * 84
    p.label(x, 97, String(n + 1), 32, ink)
    for (const [seat, who] of frame.entries()) {
      const color = [green, red, navy, '#7c386a'][d.jobs.indexOf(who)] ?? grey
      p.rect(x - 37, 110 + 62 * seat, 74, 56, color, who ? color + '18' : 'none', 5, 2).setAttribute(
        'stroke-dasharray',
        who ? 'none' : '5 4',
      )
      p.label(x, 151 + 62 * seat, who || '空', 36, color)
    }
  }
  for (const [n, label] of ['拍', '座一', '座二'].entries()) p.label(50, 96 + n * 59, label, 33, ink)
  p.label(352, 281, '共 ' + d.frames.length + ' 拍　·　空了 ' + d.idle + ' 个座次', 35, ink)
  return p.svg
}
export function queue(k: number) {
  const d = waitingRoom(k),
    p = page(
      704,
      314,
      '从短到长。平均 ' + d.mean + ' 毫秒。P95 为 ' + d.p95 + ' 毫秒，P99 为 ' + d.p99 + ' 毫秒。',
    )
  rule(p, '100 人　·　平均 ' + d.mean + ' 毫秒')
  const count = d.sorted.length - d.count
  p.label(
    352,
    99,
    count + ' 人等 ' + d.quick + ' ms' + (d.count ? '，' + d.count + ' 人等 ' + d.slow + ' ms' : ''),
    33,
    ink,
  )
  // Five 20-position rows, in increasing elapsed time. Each dot is one request.
  for (const [i, v] of d.sorted.entries()) {
    const hot = v > d.quick
    const point = p.oval(
      48 + (i % 20) * 32,
      122 + Math.floor(i / 20) * 23,
      8.9,
      8.9,
      hot ? red : green,
      hot ? '#c45529' : '#468077',
      1,
    )
    point.setAttribute('data-rank', String(i + 1))
    if (i === 94 || i === 98) p.oval(48 + (i % 20) * 32, 214, 14.3, 14.3, ink, 'none', 3)
  }
  p.path('M496 231v11l-131 15H55M624 231v12l-26 14H450', ink, 2.3)
  p.label(200, 301, 'P95　' + d.p95 + ' ms', 36, navy)
  p.label(535, 301, 'P99　' + d.p99 + ' ms', 36, navy)
  return p.svg
}

export function draftSheet(k: number) {
  const v = verifyDraft(k)
  const p = page(
    704,
    304,
    '贪心核对。接受 ' +
      v.accepted +
      ' 个词元。' +
      (v.complete ? '写下结束记号。' : '首次不同时改用「' + v.replacement + '」。'),
  )
  rule(p, '大模型每次只选最可能的一项')
  p.label(58, 119, '草稿', 35, ink)
  p.label(58, 219, '收下', 35, ink)
  for (let i = 0; i <= v.proposal.length; i++) {
    const x = 153 + 81 * i,
      c = v.proposal[i]
    if (c) {
      const color = i < v.accepted ? green : i === v.accepted ? red : grey
      p.rect(x - 34, 73, 68, 62, color, color + '12')
      p.label(x, 119, c, 39, color)
      if (i > v.accepted) p.path('M' + (x - 27) + ' 123l54 -39', red, 3)
    }
    if (i <= v.accepted) {
      const replace = i === v.accepted
      const color = replace ? navy : green
      if (!replace) p.path('M' + x + ' 140v26l-8 -9m8 9l8 -9', color, 3)
      p.rect(x - 34, 175, 68, 62, color, color + '20', 5, replace ? 4 : 2).setAttribute(
        'data-emitted',
        replace ? 'chosen' : 'accepted',
      )
      p.label(x, 220, v.emitted[i], 40, color)
    }
  }
  p.label(
    352,
    291,
    v.complete
      ? '全对，再多拿一个「终」。'
      : '到「' + v.proposal[v.accepted] + '」为止，换成「' + v.replacement + '」。',
    35,
    v.complete ? green : red,
  )
  return p.svg
}
export const variants = [
  [4, 8],
  [4, 4],
  [8, 8],
] as const
export function pocketWeights(k: number) {
  const [bits, group] = variants[k]
  const q = pocket(bits, group),
    p = page(704, 303, '八个权重，整数占 ' + q.bytes + ' 字节，另外存 ' + q.scales + ' 把尺。')
  rule(p, bits + ' 位　·　整数从 ' + q.low + ' 到 ' + q.high)
  const r = q.rows[4]
  p.label(352, 106, group + ' 个数用一把尺　·　看第 5 个', 35, ink)
  p.rect(58, 128, 590, 78, green, green + '16')
  const n = (v: number) => String(+v.toFixed(4))
  p.label(352, 182, r.w + ' ≈ ' + r.code + ' × ' + n(r.scale) + ' ≈ ' + n(r.approx), 38, green)
  p.label(352, 272, '8 个整数占 ' + q.bytes + ' 字节　＋　' + q.scales + ' 把尺', 34, ink)
  return p.svg
}

export function throughput(k: number) {
  const d = replies(k),
    p = page(704, 303, '同一时间开始，输出十个词元。整批吞吐约 ' + d.rate.toFixed(1) + ' 词元每秒。')
  rule(p, '每人 10 个词元　·　' + d.count + ' 人同批')
  p.label(350, 114, '首个 ' + d.ttft + ' ms　＋　9 × ' + d.itl + ' ms', 39, ink)
  p.label(351, 184, '整批 ' + d.count * 10 + ' 个　÷　' + (d.total / 1000).toFixed(3) + ' 秒', 38, green)
  p.rect(72, 213, 560, 78, green, green + '1a', 7)
  p.label(351, 268, '每秒约 ' + d.rate.toFixed(1) + ' 个词元', 41, green)
  return p.svg
}

// These two displays are embedded in the paintings, so the original
// program still runs on the little beige computer in the gallery.
export const firstQueue = (i: number) => (i === 183 ? 2 : 1)
export function clockFace(i: number) {
  const p = page(704, 300, '模拟机　·　正在等回复')
  const k = i > 178 ? waitingRoom(firstQueue(i)) : null
  if (k) {
    p.label(352, 58, '100 份请求　·　首词元延迟', 40, cyan)
    p.path('M22 84h660', line, 2)
    p.label(352, 159, 100 - k.count + ' 份各等 ' + k.quick + ' 毫秒', 47, white)
    p.label(352, 232, k.count + ' 份各等 ' + k.slow + ' 毫秒', 47, white)
  } else {
    const first = i <= 170,
      last = i <= 173
    p.label(352, 57, first ? '按下发送' : '首个词元出现', 41, white)
    const stops = first ? 1 : 10
    for (let t = 0; t < stops; t++) {
      const x = 243 + t * 43
      p.oval(x, 143, 10, 10, cyan, cyan, 2)
    }
    p.path('M52 143H244', white, 4)
    if (!first) p.path('M244 143h388', cyan, 3)
    p.oval(50, 143, 12, 12, white, white, 3)
    p.label(352, 252, first ? '多久会有回音？' : last ? '首个之后　·　9 个间隔' : '每个人都在等', 45, cyan)
  }
  return p.svg
}
export function oldProgram(i: number) {
  const p = page(650, 389, '等车小程序。输入我想回家。' + (i === 186 ? '' : '答复好。明天见。'))
  p.label(20, 55, '候车室.py', 42, cyan, 'start')
  p.path('M20 86h610', line, 2)
  p.label(25, 177, '›　我想回家。', 58, white, 'start')
  p.label(25, 285, i === 186 ? '_' : '　 好。明天见。', 60, cyan, 'start')
  return p.svg
}

export function bedside() {
  const p = page(560, 155, '凌晨三点。')
  const lit = '#ffae73',
    shape = ['M16 9h66', 'M92 20v46', 'M92 89v46', 'M16 146h66', 'M7 89v46', 'M7 20v46', 'M16 78h66']
  for (const [j, x] of [14, 144, 315, 445].entries()) {
    const digit = p.mark('g', {
      transform: 'translate(' + x + ' 0) skewX(-3.5)',
      'data-segment': j === 1 ? 3 : 0,
    })
    for (const [n, d] of shape.entries()) {
      const on = (j === 1 ? '01236' : '012345').includes(String(n))
      const part = p.path(d, on ? lit : '#4c3d49', 10)
      if (!on) part.setAttribute('opacity', '.38')
      digit.append(part)
    }
  }
  const blink = p.mark('g', { class: 'third-colon' })
  blink.append(p.oval(277, 48, 8, 8, 'none', lit), p.oval(274, 106, 8, 8, 'none', lit))
  return p.svg
}
