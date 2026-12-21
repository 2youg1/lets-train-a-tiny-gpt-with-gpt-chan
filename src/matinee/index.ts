// SPDX-License-Identifier: MPL-2.0
import { asset } from '../media'
import { Orchestra, type Levels } from './orchestra'
import { type Print, duration, poster } from './score'
import { phone, theatre } from './stage'
import './player.css'

type Screening = {
  initial?: Print
  levels?: Levels
  motion?: boolean
  onClose?: () => void
}
function node<T extends keyof HTMLElementTagNameMap>(parent: Node, tag: T, style = '', value = '') {
  const element = document.createElement(tag)
  if (style) element.className = 'mt-' + style
  if (value) element.textContent = value
  parent.appendChild(element)
  return element
}
function button(parent: Node, style: string, label: string, click: () => void) {
  const el = node(parent, 'button', style, label)
  el.type = 'button'
  el.onclick = click
  return el
}
function options(
  parent: HTMLElement,
  label: string,
  labels: string[],
  active: number,
  pick: (n: number) => void,
) {
  const set = node(parent, 'div', 'choices')
  set.setAttribute('role', 'group')
  set.setAttribute('aria-label', label)
  node(set, 'span', 'prompt', label)
  const controls = labels.map((name, n) => {
    const b = button(set, 'option', name, () => {
      controls.forEach((el, k) => el.setAttribute('aria-pressed', String(k === n)))
      pick(n)
    })
    b.setAttribute('aria-pressed', String(n === active))
    return b
  })
}
const stamp = (v: number) => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')

export function matinee(config: Screening = {}) {
  const { initial, levels = { music: 0.48, noise: 0.52, mute: false }, onClose } = config
  const ticket: Print = { shelter: initial?.shelter ?? 0, ending: initial?.ending ?? 0 }
  const box = node(document.body, 'dialog', 'theatre')
  box.setAttribute('aria-label', '第四觉 · 纸偶小剧场')
  const screen = node(box, 'div', 'screen')
  screen.tabIndex = -1
  const posterPage = node(screen, 'section', 'poster')
  const cover = node(posterPage, 'picture', 'cover')
  const upright = node(cover, 'source')
  upright.media = phone
  upright.srcset = asset('/portrait/' + poster + '.webp')
  const still = node(cover, 'img')
  still.alt = '白龙从红幕背后探出头，红手套的小铃铛还垂着。'
  still.src = asset('/art/' + poster + '.webp')

  const opener = node(posterPage, 'div', 'opener')
  node(opener, 'small', 'venue', '星见天文台　·　纸偶小剧场')
  node(opener, 'h2', 'name', '第四觉')
  node(opener, 'p', 'tagline', '从前，在一座很高很高的山上……')
  const choose = node(opener, 'div', 'slip')
  options(choose, '第一觉', ['樟树下', '茶棚里'], ticket.shelter, (n) => (ticket.shelter = n === 1 ? 1 : 0))
  options(
    choose,
    '片尾',
    ['我来答', '留给小满', '再拍小矮凳'],
    ticket.ending,
    (n) => (ticket.ending = n === 2 ? 2 : n === 1 ? 1 : 0),
  )
  const seat = node(opener, 'div', 'seat')
  const start = button(seat, 'admit', '开演', () => void begin())
  node(seat, 'time', '', '3′55″')
  node(seat, 'small', 'edition', '配乐 · 字幕')
  const brand = node(posterPage, 'footer', 'brand', '白龙形象来自 ZipZipPipe，保留原许可。')
  const info = document.querySelector<HTMLTemplateElement>('#mt-notices')
  if (info) {
    const note = node(screen, 'div', 'notice')
    note.hidden = true
    const exit = button(note, 'paper-back', '返回海报', () => {
      note.hidden = true
      posterPage.inert = false
      volume.hidden = false
      legal.focus()
    })
    note.append(info.content.cloneNode(true))
    const legal = button(brand, 'notices', '制作与许可', () => {
      note.hidden = false
      posterPage.inert = true
      volume.hidden = true
      exit.focus()
    })
    note.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.preventDefault()
        exit.click()
      }
    })
  }
  const stage = node(screen, 'section', 'reel')
  stage.hidden = true
  stage.setAttribute('aria-label', '放映中')
  const audience = node(stage, 'div', 'audience')
  node(audience, 'img', 'wings').alt = ''
  const pic = node(audience, 'div', 'picture')
  node(pic, 'img', 'art').alt = ''
  node(pic, 'div', 'cast')
  const sub = node(stage, 'div', 'caption')
  sub.setAttribute('aria-live', 'polite')
  sub.setAttribute('aria-atomic', 'true')
  node(sub, 'b')
  node(sub, 'span')
  const controls = node(stage, 'div', 'controls')
  const play = button(controls, 'play', '暂停', toggle)
  const time = node(controls, 'time', 'time')
  const progress = node(controls, 'input', 'seek')
  progress.type = 'range'
  progress.min = '0'
  progress.max = String(duration)
  progress.step = '.01'
  progress.value = '0'
  progress.setAttribute('aria-label', '放映进度')
  node(controls, 'time', 'length', stamp(duration))
  const subs = button(controls, 'sub', '字幕', () => {
    const off = stage.classList.toggle('mt-nosub')
    subs.setAttribute('aria-pressed', String(!off))
    screen.focus()
  })
  subs.setAttribute('aria-pressed', 'true')
  const view = button(controls, 'expand', '全屏', () => void expand())
  if (!document.fullscreenEnabled) view.hidden = true
  button(stage, 'bill', '返回海报', back)
  const status = node(screen, 'div', 'status')
  status.setAttribute('role', 'status')
  const volume = button(screen, 'sound', '', mute)
  const loading = node(screen, 'div', 'waiting')
  loading.hidden = true
  node(loading, 'p', '', '乐师正在调音……')
  const skip = button(loading, 'hush', '先看无声版', () => project(true))
  if (onClose) button(screen, 'return', '返回鉴赏', close)
  else box.dataset.standalone = ''
  const band = new Orchestra({ ...levels })
  let muted = levels.mute
  let pending = 0,
    run = 0,
    withoutSound = false
  let playing = false,
    ended = false,
    moment = 0,
    hand = 0,
    timer = 0,
    gone = false
  let camera: ReturnType<typeof theatre> | undefined
  const fullAtStart = document.fullscreenElement
  const stopDefault = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
  }
  box.addEventListener('pointerdown', (e) => e.stopPropagation())
  box.addEventListener('cancel', (e) => {
    e.preventDefault()
    if (camera || pending) back()
    else if (onClose) close()
  })
  function refreshVolume() {
    volume.setAttribute('aria-pressed', String(!muted))
    volume.setAttribute('aria-label', muted ? '恢复声音' : '静音')
    volume.textContent = muted ? '开启声音' : '静音'
    volume.hidden = withoutSound
  }
  function mute() {
    if (withoutSound) return
    muted = !muted
    band.volume(muted)
    refreshVolume()
    if (camera) screen.focus()
  }
  function expandTitle() {
    view.textContent = document.fullscreenElement ? '退出全屏' : '全屏'
  }
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      view.hidden = true
    }
    screen.focus()
  }
  function reveal() {
    clearTimeout(timer)
    box.classList.remove('mt-hidden')
    if (playing)
      timer = window.setTimeout(() => {
        if (
          !playing ||
          controls.contains(document.activeElement) ||
          box.querySelector('button:focus-visible')
        )
          return
        box.classList.add('mt-hidden')
      }, 2600)
  }
  function draw(sec: number) {
    moment = Math.max(0, Math.min(duration, sec))
    camera?.show(moment)
    progress.value = String(moment)
    progress.setAttribute('aria-valuetext', stamp(moment) + ' / ' + stamp(duration))
    time.textContent = stamp(moment)
  }
  function tick() {
    if (!playing || !camera) return
    draw(Math.max(moment, band.time()))
    if (moment >= duration) {
      ended = true
      pause()
      return
    }
    hand = requestAnimationFrame(tick)
  }
  function pause() {
    cancelAnimationFrame(hand)
    playing = false
    band.stop()
    play.textContent = ended ? '重放' : '继续'
    reveal()
  }
  function roll() {
    if (!camera || gone) return
    cancelAnimationFrame(hand)
    if (ended || moment >= duration) draw(0)
    ended = false
    playing = true
    band.resume()
    band.play(moment, ticket.ending, withoutSound)
    play.textContent = '暂停'
    reveal()
    hand = requestAnimationFrame(tick)
  }
  function toggle() {
    if (!camera) return
    screen.focus()
    if (playing) pause()
    else roll()
  }
  function seek(t: number) {
    const resume = playing
    ended = t >= duration
    pause()
    draw(t)
    if (resume && !ended) roll()
  }
  function project(silent: boolean) {
    if (!pending || gone) return
    pending = 0
    withoutSound = silent
    status.textContent = silent ? '无声放映' : ''
    refreshVolume()
    loading.hidden = true
    posterPage.hidden = true
    stage.hidden = false
    start.disabled = false
    camera = theatre(screen, ticket, config.motion)
    ended = false
    draw(0)
    screen.focus()
    if (document.hidden) pause()
    else roll()
  }
  async function begin() {
    if (camera || pending || gone) return
    const id = (pending = ++run)
    progress.value = '0'
    loading.hidden = false
    posterPage.inert = true
    start.disabled = true
    skip.focus()
    const prepared = await band.prepare()
    if (pending === id) project(!prepared)
  }
  function back() {
    pause()
    pending = 0
    camera?.clear()
    camera = undefined
    loading.hidden = true
    stage.hidden = true
    posterPage.hidden = false
    posterPage.inert = false
    start.disabled = false
    status.textContent = ''
    withoutSound = false
    refreshVolume()
    start.focus({ preventScroll: true })
  }
  function close() {
    if (gone) return
    gone = true
    pause()
    camera?.clear()
    band.close()
    document.removeEventListener('visibilitychange', suspend)
    document.removeEventListener('fullscreenchange', expandTitle)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pagehide', suspend)
    box.close()
    box.remove()
    if (!fullAtStart && document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    onClose?.()
  }
  function suspend(e: Event) {
    if (playing && (document.hidden || e.type === 'pagehide')) pause()
  }
  function resize() {
    if (camera) camera.show(moment)
  }
  box.addEventListener('keydown', (e) => {
    e.stopPropagation()
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (pending) back()
      else if (onClose) close()
      else if (camera) back()
      return
    }
    if (!camera) return
    reveal()
    const key = e.key.toLowerCase()
    if (key === 'arrowleft' || key === 'arrowright') {
      stopDefault(e)
      seek(moment + (key === 'arrowleft' ? -5 : 5))
      return
    }
    if (key === 'home' || key === 'end') {
      stopDefault(e)
      seek(key === 'home' ? 0 : duration)
      return
    }
    if ((key === ' ' || key === 'enter') && !(e.target instanceof HTMLButtonElement)) {
      stopDefault(e)
      if (!e.repeat) toggle()
    } else if (key === 'm' && !e.repeat) mute()
    else if (key === 'f' && !e.repeat && document.fullscreenEnabled) void expand()
    else if (key === 'c' && !e.repeat) subs.click()
  })
  box.addEventListener('focusin', reveal)
  box.addEventListener('pointermove', reveal)
  box.addEventListener('pointerdown', reveal)
  audience.onclick = toggle
  progress.oninput = () => seek(+progress.value)
  progress.onchange = () => {
    if (!progress.matches(':focus-visible')) screen.focus()
    reveal()
  }
  document.addEventListener('visibilitychange', suspend)
  document.addEventListener('fullscreenchange', expandTitle)
  window.addEventListener('pagehide', suspend)
  window.addEventListener('resize', resize)
  expandTitle()
  refreshVolume()
  box.showModal()
  start.focus({ preventScroll: true })
  return close
}
