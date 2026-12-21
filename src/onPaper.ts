// SPDX-License-Identifier: MPL-2.0
import { kettleSketch } from './kettleSketch'

// The final evening shows exactly the sheet written on the morning of chapter 6.
// It also appears in the standalone reading without loading the story or any saves.
export const nightPage = [0.49, 0.5, 0.03] as const
export const sleepyPage = [0.237, 0.831, 0.0107] as const
export const writtenSteps = [
  [20, '切成字　→　编号'],
  [21, '输入和答案，错开一格'],
  [22, '字的向量 ＋ 位置'],
  [25, '给每个字打分'],
  [26, '算损失，然后……'],
] as const
export function homework(line: HTMLSpanElement, i: number) {
  line.className = 'from-memory'
  const row = (step: number, value: string) => {
    const el = document.createElement('span')
    if (i >= step) el.textContent = value
    line.append(el)
    return el
  }
  for (const [step, value] of writtenSteps.slice(0, 3)) row(step, value)
  const diagram = row(23, '')
  if (i >= 23) diagram.append(kettleSketch(i === 23 ? 'myFirst' : 'myBlock'))
  row(...writtenSteps[3])
  const finish = row(...writtenSteps[4])
  if (i >= 27) finish.className = 'long-line'
  if (i >= 28) {
    const turn = document.createElement('b')
    turn.textContent = '往回走。'
    finish.append(turn)
  }
}

export function mountInk(
  photo: HTMLImageElement,
  label: HTMLSpanElement,
  x: number,
  y: number,
  em: number,
  reading = 0,
) {
  photo.after(label)
  const position = () => {
    const w = photo.clientWidth,
      h = photo.clientHeight
    if (!w || !h || !photo.naturalWidth) return
    const css = getComputedStyle(photo)
    const fit = css.objectFit === 'cover' ? Math.max : Math.min
    const ratio = fit(w / photo.naturalWidth, h / photo.naturalHeight)
    const width = photo.naturalWidth * ratio,
      height = photo.naturalHeight * ratio
    const [ax, ay] = css.objectPosition.split(' ').map((v) => parseFloat(v) / 100)
    label.style.left = photo.offsetLeft + 'px'
    label.style.top = photo.offsetTop + 'px'
    label.style.width = w + 'px'
    label.style.height = h + 'px'
    label.style.transform = photo.style.transform
    const phone = reading && height > width
    const font = reading ? Math.min(phone ? 0.044 : 0.025, (phone ? 0.236 : 0.251) / reading) : em
    label.style.setProperty('--ink-x', (w - width) * ax + width * (phone ? 0.299 : x) + 'px')
    label.style.setProperty('--ink-y', (h - height) * ay + height * (phone ? 0.476 : y) + 'px')
    label.style.fontSize = width * font + 'px'
  }
  return { position, clear: () => label.remove() }
}
