// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
// Album order. Timing is in seconds. The renderer updates this block from the scores.
type Track = { title: string; duration: number; type: string; url: string }
const album: [string, number, string][] = [
  ["雨落在第一个字上", 191.24, "雨滴钢琴"],
  ["天文台生活守则", 144.32, "日常"],
  ["尾巴请勿入镜", 146.15, "小步舞曲"],
  ["北天的慢信", 215.52, "星夜"],
  ["杯壁的温度", 206.82, "暖意"],
  ["纸上的小宇宙", 189.24, "实验"],
  ["听见你没说的那句", 226.39, "倾诉"],
  ["白龙与海", 218.96, "交响"],
  ["余量警报", 204.42, "紧张"],
  ["落雨散场", 171.97, "小别"],
  ["向九十秒奔去", 175.91, "竞速"],
  ["训练结束以后", 349.50, "终曲"],
  ["一盏春山", 183.78, "茶室"],
  ["海岸线始发", 180.03, "晨光"],
  ["旧鳞的年轮", 209.34, "往昔"],
  ["错开的时间", 167.16, "寂寞"],
  ["雾中的站台", 202.37, "低潮"],
  ["星图展开", 195.97, "探索"],
  ["破晓的八颗星", 267.99, "决战交响"],
  ["七点见", 203.26, "钢琴尾声"],
  ["等我", 185.81, "雨夜录音"],
  ["海灯里的电车", 176.09, "祭典"],
  ["第九箱的星光", 250.82, "室内乐"],
  ["第四觉", 235.20, "小剧场"],
]

export const tracks: Track[] = album.map(([title, duration, type], i) => ({
  title,
  duration,
  type,
  url: '/audio/' + String(i).padStart(2, '0') + '.mp3',
}))

// No media is requested until the listener starts the game or selects a track.
export type Passage = 'first' | 'climb' | 'high' | 'fragment' | 'cut' | 'release'
const gate = { first: 6.32, climb: 8.05, high: 9.46, fragment: 9.46, cut: 0, release: Infinity }
let current: HTMLAudioElement | undefined
let old: HTMLAudioElement | undefined
let index = -1
let entrance = 0
let level = 0.58
let gain = 1
let duck = 1
let visibilityPause = false
let fading: number | undefined
let shading: number | undefined
let watching: number | undefined
let pendingSeek: number | undefined
let section: Passage | undefined
let waiting = false
let nextTrack: (() => void) | undefined
let progress = 1

function dispose(a: HTMLAudioElement | undefined) {
  if (!a) return
  a.pause()
  a.removeAttribute('src')
  a.load()
}
function mix() {
  const master = level * gain
  if (old) old.volume = Math.cos((progress * Math.PI) / 2) * master
  if (current) current.volume = Math.sin((progress * Math.PI) / 2) * master
}
function clearFade() {
  window.clearInterval(fading)
  fading = undefined
  dispose(old)
  old = undefined
  progress = 1
  mix()
}

function seek(seconds: number) {
  if (!current || !Number.isFinite(seconds)) return
  pendingSeek = Math.max(0, seconds)
  if (current.readyState >= 1 && Number.isFinite(current.duration)) {
    current.currentTime = Math.min(current.duration, pendingSeek)
    pendingSeek = undefined
  }
}

function start(a: HTMLAudioElement) {
  if (waiting || visibilityPause) return
  // A browser may decline autoplay. The next gesture will retry.
  void a.play().catch(() => {
    if (a === current && a.paused) clearFade()
  })
}

function stopWatch() {
  window.clearInterval(watching)
  watching = undefined
}

function hold() {
  if (!current || !section || section === 'release' || waiting) return
  const end = gate[section]
  if ((pendingSeek ?? current.currentTime) < end) return
  waiting = true
  current.pause()
  clearFade()
  stopWatch()
  seek(end)
}

function replace(i: number, instant = false) {
  clearFade()
  const a = new Audio(asset(tracks[i].url))
  a.loop = !nextTrack
  pendingSeek = undefined
  a.addEventListener(
    'loadedmetadata',
    () => {
      if (a === current && pendingSeek != null) seek(pendingSeek)
    },
    { once: true },
  )
  a.addEventListener('ended', () => {
    if (a === current && !a.loop) nextTrack?.()
  })
  if (current && !current.paused && !instant) old = current
  else dispose(current)
  current = a
  index = i
  if (!old) {
    mix()
    return
  }
  progress = 0
  mix()
  const begin = performance.now()
  const duration = i === 20 ? 380 : 1250
  fading = window.setInterval(() => {
    progress = Math.min(1, (performance.now() - begin) / duration)
    mix()
    if (progress >= 1) clearFade()
  }, 25)
}

function play(i: number, to?: Passage, entry = 0, replay = false) {
  if (!tracks[i]) return
  if (!replay && index === i && current && section === to && entrance === entry) {
    if (current.paused) start(current)
    return
  }
  const before = section
  section = to
  stopWatch()
  waiting = false
  const fresh = index !== i || !current || entrance !== entry
  entrance = entry
  if (fresh) replace(i, (!!before && before !== 'release') || !!to)
  if (!current) return
  if (!to) {
    if (entry || before) seek(entry)
  } else if (to === 'cut') {
    clearFade()
    current.pause()
    waiting = true
    return
  } else if (to === 'release') {
    // Retain a held note. A fast read or direct load needs the pickup
    // immediately so that the first resolution belongs to this line.
    if (fresh || replay || before !== 'fragment' || (pendingSeek ?? current.currentTime) < gate.climb) seek(gate.climb)
  } else {
    seek(to === 'climb' ? gate.first : to === 'high' ? gate.climb : 0)
    watching = window.setInterval(hold, 16)
  }
  start(current)
}

function shade(value: number) {
  if (!Number.isFinite(value)) return
  value = Math.min(1, Math.max(0, value))
  if (value === duck) return
  duck = value
  window.clearInterval(shading)
  const begin = performance.now(),
    from = gain
  shading = window.setInterval(() => {
    const t = Math.min(1, (performance.now() - begin) / (duck < from ? 270 : 860))
    gain = from + (duck - from) * (0.5 - 0.5 * Math.cos(t * Math.PI))
    mix()
    if (t >= 1) window.clearInterval(shading)
  }, 24)
}

function background(hidden: boolean) {
  if (hidden) {
    if (current && !current.paused) {
      visibilityPause = true
      clearFade()
      current.pause()
    }
  } else if (visibilityPause) {
    visibilityPause = false
    hold()
    if (current) start(current)
  }
}

export const player = {
  play,
  seek,
  shade,
  background,
  pause() {
    visibilityPause = false
    clearFade()
    current?.pause()
  },
  resume() {
    if (current) start(current)
    else play(0)
  },
  volume(value: number) {
    if (!Number.isFinite(value)) return
    level = Math.min(1, Math.max(0, value))
    mix()
  },
  sequence(handler?: () => void) {
    nextTrack = handler
    if (current) current.loop = !handler
  },
  time: () => current?.currentTime ?? 0,
  paused: () => current?.paused ?? true,
  held: () => waiting,
}
