// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import './vault.css'

// Labels on the five oldest logs. The lamp has thrown its shadow on the last one.
export function weatherLabels() {
  const p = page(1000, 206, '晴，微风。阴，有浪。雨，停航。雨，停航。雨，今天也是。')
  for (const [k, [x, words]] of (
    [
      [90, '晴微风'],
      [295, '阴有浪'],
      [497, '雨停航'],
      [709, '雨停航'],
      [915, '雨今天也是'],
    ] as const
  ).entries()) {
    p.label(x, 43, words[0], 44, '#4c3021')
    p.path('M' + (x - 14) + ' 56h28', '#8f4f38', 2)
    for (let i = 1; i < words.length; i++)
      p.label(x, k === 4 ? 58 + 30 * i : 67 + 43 * i, words[i], k === 4 ? 30 : 38, '#3b3045')
  }
  return p.svg
}

// Straight-on glass. Each light belongs to ONE physical cabinet. These old
// machines are not the cards the player is about to use for the DDP example.
export function nightRoom() {
  const p = page(880, 132, '夜间计算室。隔着玻璃，一排八个柜子。每柜亮一盏灯。')
  for (let k = 0; k < 8; k++) {
    const x = 55 + 110 * k
    for (const [span, stroke] of [
      [45, '#009dff18'],
      [33, '#008fff33'],
      [21, '#00baff66'],
      [14, '#17c1ffbb'],
      [9, '#59fdff'],
      [5, '#efffff'],
    ] as const) {
      p.path('M' + (x - 19) + ' 66h38', stroke, span)
    }
  }
  return p.svg
}

// Keep the ninth line blank until the player writes it in front of her.
// The return trip briefly holds on a detail that the narrator missed.
export function listInk(cue: string) {
  if (cue === 'forme') {
    const p = page(760, 432, '清单的背面。削得很尖的红铅笔写着「那我呢」。')
    p.path('M2 213Q390 220 757 214M372 2Q370 110 376 429', '#95694140', 1.7)
    p.path('M2 217Q390 224 757 218M375 2Q373 110 379 429', '#ffffffab', 3)
    for (const [n, w] of [...'那我呢'].entries()) {
      const x = 434 + 54 * n,
        y = [314, 311, 302][n]
      const mark = p.label(x, y, w, [54, 51, 49][n], '#a62b20')
      mark.setAttribute('transform', 'rotate(' + [-13, -4, -8][n] + ' ' + x + ' ' + y + ')')
    }
    return p.svg
  }
  const secret = cue === 'handover'
  const extra = Number(cue) >= 183
  const p = page(
    760,
    432,
    '旧天文台装箱单。前面三箱打了勾。第八箱是一本食谱。' +
      (secret ? '右下角夹着一张月底交接的签。' : extra ? '第九箱写的是我们的初稿。' : ''),
  )
  const ink = '#38334a',
    red = '#9c3424'
  p.label(375, 45, '旧天文台　装箱单', 43, ink)
  p.path('M96 65Q241 62 660 65', ink, 1.8)
  const items = ['天文年鉴', '旧报纸', '星图', '观测记录', '镜筒', '工具', '茶具', '食谱']
  for (const [n, name] of items.entries()) {
    const x = n >= 4 ? 421 : 49
    const y = 85 + 58 * (n % 4)
    p.rect(x, y, 34, 34, ink, 'none', 2, 2.5).setAttribute(
      'transform',
      'rotate(' + ((n % 3) - 1) * 2 + ' ' + x + ' ' + y + ')',
    )
    if (n < 3) p.path('M' + (x + 4) + ' ' + (y + 16) + 'l11 12q8 -20 26 -36', red, 4)
    p.label(x + 60, y + 31, '一二三四五六七八'[n] + '　' + name, 35, ink, 'start')
  }
  const g = p.mark('g', { transform: 'translate(622 226) rotate(-9)' })
  g.append(
    p.path('M36 5Q31 16 16 22C-6 32 -4 62 28 63C66 69 80 40 53 25Q44 19 36 5Z', '#63322d', 2.9, '#cb8053'),
    p.path('M4 49Q26 43 63 49Q57 66 23 62Q9 61 4 49Z', '#63322d', 2, '#d69c50'),
    p.path('M24 19L24 34L37 30L39 50L52 33L48 21L38 13Z', '#63322d', 3, '#ffd47d'),
    p.path('M12 19L3 8M24 10L20 1M58 16l11 -8M67 26l10 -1', red, 3),
  )
  p.path('M40 328Q292 330 703 327', ink, 1.4)
  if (secret) {
    const tag = p.mark('g', { transform: 'rotate(-3 572 380)' })
    tag.append(
      p.path('M459 338 H721 V425 H459 L429 382Z', '#a6734d', 1.5, '#fad7a4'),
      p.oval(460, 382, 8, 8, '#a6734d', '#87613a', 2),
      p.path('M458 383q-42 -10 -50 -60q0 -16 10 -13t5 18', '#675441', 4),
    )
    p.label(588, 397, '月底交接', 39, red)
    p.path('M615 355Q488 345 489 387C490 435 688 423 685 383C679 359 619 354 589 357', red, 2.5)
  } else if (extra) {
    p.label(369, 397, '第九箱　我们的初稿。随身携带。', 42, '#193361').setAttribute(
      'transform',
      'rotate(-1 380 394)',
    )
  }
  return p.svg
}

// First pen strokes. The ink on the left has bled through. The dragon pressed
// too hard on the last hook, right through to the purple velvet below.
export function firstLetter(i: number) {
  const p = page(
    728,
    426,
    i < 137
      ? '木匣里一页泛黄的旧纸。'
      : i < 138
        ? '纸的左列写着「有人吗」。'
        : '左边写着「有人吗」。右边歪歪扭扭地写了个「有」字。',
  )
  if (i >= 137)
    for (const [n, w] of [...'有人吗'].entries()) {
      const g = p.mark('g', {
        transform:
          'translate(' + [228, 225, 238][n] + ' ' + (135 + n * 111) + ') rotate(' + [1, -2, -4][n] + ')',
      })
      const edge = p.label(0, 0, w, 109, '#3517245c')
      edge.style.filter = 'blur(3.4px)'
      g.append(edge, p.label(0.5, -1, w, 109, '#3c2824'))
    }
  if (i >= 138) {
    const g = p.mark('g', { transform: 'translate(410 59) rotate(5 86 98)' })
    const strokes = [
      'M5 62L40 57L87 55L110 51Q143 51 173 42L178 44',
      'M91 15L82 43Q68 70 59 74Q30 108 12 117L7 115',
      'M58 83L58 108L54 123L56 167L53 190',
      'M62 86Q100 76 130 80L149 78L144 112Q148 132 143 152L144 167L139 187L114 179',
      'M60 121L136 113',
      'M58 148L97 147Q129 145 140 150',
    ]
    for (const [j, d] of strokes.entries()) {
      g.append(p.path(d, '#63392b32', 11), p.path(d, '#2d1f27', [5.5, 8, 7, 5.5, 4, 5][j]))
    }
    g.append(
      p.path('M142 168L147 177L141 194L134 191L122 193L137 184Z', '#f2cd94', 4, '#653c39'),
      p.path('M142 169L141 184L137 189L130 190L139 184Z', '#2a192a', 2, '#1a1020'),
      p.path('M146 174L152 163M141 193l1 5M132 191l-6 8', '#7b4b43', 1),
    )
  }
  return p.svg
}

// Inputs appear one beat before the answer, so there is still time for
// the reader to anticipate the very literal rule she once wrote.
export function fogRule(i: number) {
  const p = page(760, 404, '值夜用的第一段程序。收到的话里有一个雾字就打印「别出船」。')
  const ink = '#2b2641',
    red = '#973428',
    lead = '#534740'
  const note = (x: number, y: number, text: string, tilt: number, color = lead, size = 34) => {
    const label = p.label(x, y, text, size, color, 'start')
    label.style.fontFamily = 'Ume,var(--serif)'
    label.setAttribute('transform', 'rotate(' + tilt + ' ' + x + ' ' + y + ')')
  }
  const mono = (x: number, y: number, text: string, c = ink) => {
    const label = p.label(x, y, text, 41, c, 'start')
    label.style.fontFamily = 'ui-monospace,"Liberation Mono",monospace'
  }
  note(24, 56, '值夜　第一版', -4)
  note(488, 33, '接到的消息', 4)
  p.path('M504 46q-34 28-75 28l12 -8m1 17l-13 -9', lead, 2.2)
  if (i >= 162) {
    note(48, 217, '停航', -9)
    p.path('M41 218l93 -29m-91 15l87 8', lead, 1.8)
    note(544, 209, '记得加引号', -7)
    p.path('M531 196l194 -3m-182 -12l181 11', lead, 2)
    note(566, 119, '再试一次', 8, red)
  }
  mono(74, 118, 'if "雾" in msg:')
  mono(179, 177, 'print("别出船")')
  p.path('M21 244Q383 238 740 244', '#562e35', 1.7)
  if (i < 164) {
    note(25, 332, '先在自己家试。别接到船上去。', -3, lead, 39)
    p.path('M301 346q94 -12 236 -24', red, 2.3)
  } else {
    const message = i < 165 ? '今晚有雾' : i < 167 ? '雾散了' : '你这个人让我一头雾水'
    const start = 204
    note(35, 314, '来信', -3)
    p.label(start, 314, message, 40, ink, 'start').style.letterSpacing = '0'
    p.oval(start + 40 * message.indexOf('雾') + 21, 299, 26, 27, red, 'none', 2.5)
    note(35, 390, '回话', -5)
    note(start, 390, i % 2 === 0 ? '别出船' : '？', -2, red, 44)
  }
  return p.svg
}

export function nameBadge() {
  const p = page(640, 238, '海岸研究站值夜员。GPT酱。')
  p.label(288, 45, '海 岸 研 究 站', 39, '#244556')
  for (let k = 0; k < 3; k++) {
    const y = 28 + k * 9
    p.path('M69 ' + y + 'q12 -9 24 0t24 0', '#235968', 3)
  }
  p.path('M25 64H615', '#425063', 2)
  p.label(319, 162, 'GPT', 94, '#2d2933').setAttribute('text-anchor', 'end')
  const last = p.label(351, 170, '酱', 113, '#363453', 'start')
  last.style.fontFamily = 'Ume,var(--serif)'
  last.setAttribute('transform', 'rotate(-11 362 136)')
  p.label(301, 228, '夜 间 值 班', 35, '#325168')
  return p.svg
}
