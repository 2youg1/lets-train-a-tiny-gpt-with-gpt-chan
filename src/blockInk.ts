// SPDX-License-Identifier: MPL-2.0
import { RainModel, width } from './labs/firstModel'
import { page } from './pageTools'

export const phrases = ['我想回家', '我想等你', '一起回家']
export const phases = ['输入 x', '注意力相加后', '前馈相加后']
const m = new RainModel()
const traces = phrases.map((t) => m.blockStates(t))
// A single colour scale is vital. Rescaling on each edit would change the
// apparent values above the edit even when their bits stayed identical.
const limit = Math.max(...traces.flatMap((row) => row.flatMap((v) => Array.from(v, Math.abs))))
const ink = '#fff0d3',
  rose = '#ffa498',
  blue = '#73d4ed'
export const firstBlock = (i: number) => (i === 185 ? [0, 0] : i === 186 ? [0, 2] : [1, 2])
export function blockInk(phrase: number, phase: number, column = 0) {
  const values = traces[phrase][phase]
  const p = page(
    850,
    342,
    phrases[phrase] + '，' + phases[phase] + '。一条句子，四个位置，每个位置十二个数。',
  )
  const format = (x: number) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(3)
  p.label(38, 44, '字', 36, ink)
  for (let i = 0; i < width; i++) {
    p.label(101 + 46 * i, 44, String(i + 1), i === column ? 39 : 32, i === column ? ink : '#accbdc')
  }
  p.label(752, 44, '第 ' + (column + 1) + ' 列', 37, ink)
  p.path('M12 62 H837', '#778db0')
  for (const [r, char] of [...phrases[phrase]].entries()) {
    const y = 78 + 65 * r
    p.label(38, y + 41, char, 42, ink)
    for (let j = 0; j < width; j++) {
      const v = values[r * width + j]
      const colour = v < 0 ? rose : blue
      const cell = p.rect(81 + j * 46, y, 40, 52, 'none', colour, 4)
      cell.setAttribute('opacity', String(0.15 + 0.85 * Math.sqrt(Math.abs(v) / limit)))
      cell.dataset.value = String(v)
    }
    const value = values[r * width + column]
    p.label(752, y + 41, format(value), 40, value < 0 ? rose : blue).dataset.measure = String(r)
  }
  p.rect(78 + column * 46, 73, 46, 258, ink, 'none', 6, 4)
  return p.svg
}
