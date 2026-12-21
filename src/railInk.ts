// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import type { Chat } from './content/lastTrain'
import { evening } from './content/cache'
import './rail.css'

function wrapped(s: string) {
  const a = Array.from(s)
  const lines: string[] = []
  while (a.length > 15) {
    let n = 15
    if ('，。？、！”」'.includes(a[n])) n--
    if ('「（'.includes(a[n - 1])) n--
    lines.push(a.splice(0, n).join(''))
  }
  lines.push(a.join(''))
  return lines
}
export function railInk(chat: Chat) {
  const p = page(680, 572, '与 GPT 酱的短信。' + (chat.draft ? '尚未发送。' : ''))
  const white = '#eef6ff',
    mint = '#95dfdc'
  p.path('M38 19L16 39L38 59M615 38h2m14 0h2m14 0h2', white, 5)
  p.label(340, 53, chat.typing ? '对方正在输入…' : 'GPT酱', 42, chat.typing ? mint : white).setAttribute(
    'class',
    chat.typing ? 'lamp-typing' : '',
  )
  p.path('M6 85H674', '#b1c6e3a1', 2)
  if (!chat.typing) {
    const whale = p.mark('g', { transform: 'translate(209 18) scale(1.24)' })
    whale.append(
      p.path(
        'M30 19c5 0 7-1 9-5-3-1-6-4-6-8 4 0 7 2 8 6 1-3 3-5 7-5 0 5-4 7-5 8-1 9-9 16-23 16C7 31 1 25 1 19 1 12 8 8 16 8c7 0 12 4 14 11Z',
        'none',
        0,
        '#84d9ff',
      ),
      p.path('M4 24q7 6 20 4M16 4q3-5 6-3M13 5Q11 1 8 3', white, 1.8),
      p.oval(9, 18, 1.65, 1.65, 'none', '#112d48', 0),
    )
  }
  // Fill from the bottom, but keep chronological order in the DOM.
  const thread = p.mark('g', {})
  let y = 462
  for (const msg of chat.rows.slice().reverse()) {
    const lines = wrapped(msg.text)
    const w = 47 + 36 * Math.max(...lines.map((line) => [...line].length))
    const h = 25 + 48 * lines.length
    const x = msg.me ? 662 - w : 18
    y -= h
    if (y < 96) break
    const g = p.mark('g', { 'data-sender': msg.me ? 'me' : 'her' })
    g.append(p.rect(x, y, w, h, 'none', msg.me ? '#9de5dd' : '#e7efff', 18))
    for (const [k, line] of lines.entries())
      g.append(p.label(x + 23, y + 48 + 48 * k, line, 36, '#182342', 'start'))
    thread.prepend(g)
    y -= 13
  }
  p.rect(10, 488, 577, 78, '#7b99b7', '#192442', 22, 2)
  if (chat.draft) p.label(31, 540, chat.draft, 35, white, 'start').setAttribute('data-writing', '')
  if (!chat.rows.length)
    p.path('M' + (34 + [...chat.draft].length * 35) + ' 506v42', mint, 3).classList.add('unsent-caret')
  p.oval(635, 527, 36, 36, '#7d98b3', chat.draft ? '#347b80' : '#3a4b69', 2)
  p.path('M635 545v-36l-16 16m16 -16l16 16', chat.draft ? white : '#adc3d4', 5)
  return p.svg
}

// Match each wet stone to the heel click in stoneflight(). Only the new
// traverse runs. Holding on the following line keeps the last trace visible.
export function stonePath(i: number) {
  const chars = evening.slice(0, i === 49 ? 3 : i < 55 ? 4 : 5)
  const p = page(925, 904, '从第九级起，一步一个字。' + [...chars].join('、'))
  const x = [208, 391, 334, 497, 659],
    y = [815, 594, 391, 185, 79]
  for (const [k, ch] of [...chars].entries()) {
    const tip = k === chars.length - 1
    const hue = tip ? '#ffdd94' : '#b3edff'
    const foot = p.mark('g', { transform: 'translate(' + x[k] + ' ' + y[k] + ')', 'data-stone': k + 9 })
    const pool = p.mark('g', {
      class: 'stone-waves',
      style: '--heel:' + (65 + k * 480 + 19 * (k % 2)) + 'ms',
    })
    foot.append(pool)
    const sweep = p.oval(0, 19, 94, 31, hue, '#162b4f88', 3)
    sweep.setAttribute('opacity', '.7')
    const ripple = p.path(
      'M-109 21C-105 36-69 50-31 53M66 51Q102 44 115 26M61 -12Q85 -10 103 1M-91 -3Q-80 -13-54 -15',
      hue,
      2,
    )
    const circle = p.oval(0, -7, 57, 57, hue, '#152448e3', 3)
    const label = p.label(0, 20, ch, 78, tip ? '#fff2c9' : '#eafaff')
    pool.append(sweep, ripple, circle, label)
    for (let j = 0; j < 5; j++) {
      const a = j * 1.5 + k
      pool.append(p.oval(105 * Math.sin(a), 11 + 45 * Math.cos(a), 3 + (j % 2), 2 + (j % 2), 'none', hue, 0))
    }
  }
  return p.svg
}
