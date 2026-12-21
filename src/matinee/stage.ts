// SPDX-License-Identifier: MPL-2.0
import { asset } from '../media'
import { sign, credits, paperShow } from '../paperWhale'
import { type Print, film, captions, upright, duration, poster } from './score'

export const phone = '(max-aspect-ratio: 83/100)'
const light = (x: number) => Math.max(0, Math.min(1, x))
function placement(line: number, tall: boolean) {
  if (line === 170) return tall ? [0.421, 0.9] : [0.493, 0.664]
  if (line <= 80) return tall ? [0.506, 0.702] : [0.371, 0.532]
  return tall ? [0.432, 0.88] : [0.49, 0.86]
}
function puppets(line: number, print: Print) {
  if (line === 170) return credits()
  if (line >= 77 && line <= 80) return sign(line)
  if ((line >= 84 && line < 91) || (line >= 95 && line < 125) || (line >= 135 && line < 143))
    return paperShow(line, print.shelter === 1)
}

export function theatre(root: HTMLElement, print: Print, animate = true) {
  const scenes = film(print.ending)
  const words = captions(print)
  const picture = root.querySelector<HTMLElement>('.mt-picture')!
  const art = root.querySelector<HTMLImageElement>('.mt-art')!
  const backdrop = root.querySelector<HTMLImageElement>('.mt-wings')!
  const characters = root.querySelector<HTMLElement>('.mt-cast')!
  const subtitle = root.querySelector<HTMLElement>('.mt-caption')!
  const role = subtitle.querySelector('b')!,
    line = subtitle.querySelector('span')!
  let active = '',
    take = -1,
    next = -1
  const portrait = matchMedia(phone)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let movements: Animation[] = []
  let current: (typeof words)[number] | undefined
  let preloaded: HTMLImageElement | undefined
  const file = (name: string) =>
    asset((portrait.matches && upright.has(name) ? '/portrait/' : '/art/') + name + '.webp')
  const allow = () => animate && !still.matches
  function clear() {
    active = ''
    take = next = -1
    movements = []
    current = undefined
    preloaded = undefined
    characters.replaceChildren()
    art.removeAttribute('src')
    backdrop.removeAttribute('src')
    line.textContent = role.textContent = ''
    subtitle.hidden = true
  }
  function show(sec: number) {
    let k = 0
    while (k + 1 < scenes.length && sec >= scenes[k + 1].at) k++
    const shot = scenes[k]
    const tall = portrait.matches && upright.has(shot.art)
    const id = shot.art + (tall ? 'Tall' : '')
    const moving = allow()
    if (id !== active) {
      picture.dataset.art = shot.art
      picture.classList.toggle('mt-vertical', tall)
      art.src = backdrop.src = file(shot.art)
      // One extra scene, rather than an entire decoded gallery on a phone.
      active = id
      take = next = -1
    }
    if (take !== k || picture.classList.contains('film-motion') !== moving) {
      take = k
      picture.dataset.cue = String(shot.line)
      picture.classList.toggle('film-motion', moving)
      const figures = puppets(shot.line, print)
      characters.replaceChildren()
      movements = []
      if (figures) {
        const [y, w] = placement(shot.line, tall)
        characters.style.top = y * 100 + '%'
        characters.style.width = w * 100 + '%'
        characters.append(figures)
        // Read the original CSS keyframes once per pose. Scrub them from
        // the soundtrack, including on a jump back through the curtain.
        if (moving && characters.getAnimations) {
          movements = characters.getAnimations({ subtree: true })
          for (const item of movements) item.pause()
        }
      }
    }
    const before = sec - shot.at
    for (const item of movements) item.currentTime = 1000 * before
    if (shot.line === 114) {
      const second = characters.querySelector<SVGElement>('.sail-2')!
      second.style.opacity = String(sec >= 119.51 ? 1 : 0)
    }
    const phrase = words.find((w) => sec >= w.start && sec < w.end)
    if (phrase !== current) {
      current = phrase
      subtitle.hidden = !phrase
      role.textContent = phrase?.role ?? ''
      line.textContent = phrase?.text ?? ''
      subtitle.dataset.speaker = phrase?.role ?? ''
      subtitle.dataset.line = String(phrase?.line ?? '')
    }
    let exposure = 1
    if (moving) {
      exposure = Math.min(light(sec / 0.41), light((duration - sec) / 1.55))
      // The lamps go out. Let the invitation come from the dark.
      if (sec > 211.55 && sec < 214.16) exposure = 0.35 + 0.65 * light((212 - sec) / 0.45)
      if (sec >= 214.16 && sec < 214.88) exposure = 0.35 + 0.65 * light(before / 0.72)
      if (sec >= 221.84 && sec < 222.93) exposure = Math.min(1, 0.15 + Math.abs(sec - 222.28) * 1.85)
    }
    picture.style.opacity = String(exposure)
    backdrop.style.opacity = String(0.26 * exposure)
    let slot = k + 1
    while (slot < scenes.length && scenes[slot].art === shot.art) slot++
    if (next !== slot && (slot === scenes.length || scenes[slot].at - sec < 5)) {
      next = slot
      preloaded = new Image()
      preloaded.src = file(scenes[slot]?.art ?? poster)
    }
  }
  return { show, clear }
}
