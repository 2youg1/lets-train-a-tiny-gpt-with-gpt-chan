// SPDX-License-Identifier: MPL-2.0
import { cleanFont, fontDefaults, type FontPreferences } from './fonts'
import {bookAt} from './content/recordBook'
import { normalizeStudy, type Progress } from './study'
import { cleanResult, shownScore, souvenir, type Result } from './content/results'
import { sampleLetter } from './labs/firstSampling'
import { isTrainingNote } from './labs/keepsake'
import { prints } from './content/frames'
import { route } from './direction'
import { remember, recall, cleanTrail } from './content/recollections'
import type { Chapter, Line } from './types'
import { chapters, endings, split } from './content/reels'
export { chapters, endings, split, route }

export const plates: Record<string, string> = {
  ...Object.fromEntries(Object.entries(prints).map(([id, [title]]) => [id, title])),
  title: '雨落星海',
  look: '第二遍也得脱鞋',
  tape: '还有十七秒',
  towel: '不收钱。喝。',
  reflection: '玻璃上的眼睛',
  rainy: '末班车',
  rain: '山顶天文台',
  meet: '初次见面',
  desk: '连搁眼镜的空儿都没有',
  tea: '第三泡的回甘',
  ticket: '夹在值班簿里的慢车票',
  train: '海岸线',
  smile: '被你发现了',
  lab: '值班员的帮手',
  sky: '星星的另一端',
  memory: '一杯月亮',
  archive: '藏书室',
  race: '都在秒表外面',
  break: '山上的值班室',
  promise: '那一个小时',
  dawn: '这里',
  door: '那道门',
  umbrella: '往你那边偏了偏',
  snacks: '还是旧的那一对',
  lantern: '海灯祭',
  street: '第三棵榕树',
  carriage: '向海的座位',
  winter: '另一头的站台',
  chalk: '白龙老师',
  paper: '四只纸鹤',
  midnight: '还来吗',
  tail: '门槛之前',
  blush: '请勿转交计数器',
  chart: '白龙的星图',
  notebook: '初稿',
  trainlight: '她的海灯',
  focus: '映在你眼里的曲线',
  power: '从前的事',
  kettle: '倒计时',
  victory: '第三下掌声',
  platform: '站台的另一边',
  earphones: '等我',
  shop: '靠海的小茶室',
}
export const volumes = ['从 Python 到自己的 nano-GPT', '原来我也能 nanoGPT Speedrun！']
export const roman = (n: number) =>
  ['序章', '第一章', '第二章', '第三章', '第四章', '第五章', '第六章', '第七章', '第八章'][n]
export function number(c: number) {
  return c >= chapters.length
    ? '尾声'
    : c === split - 1 || c === chapters.length - 1
      ? '终章'
      : roman(c < split ? c : c - split)
}
export const volume = (c: number) => (c < split ? 0 : 1)
export const section = (c: number) =>
  (c >= chapters.length ? '' : c < split ? '上篇 · ' : '下篇 · ') + number(c)
export const experiments = (c: number) => route.indices[c].flatMap((i) => chapters[c].lines[i].lab ?? [])
export type Mark = {
  c: number
  i: number
  lap: 1 | 2
  choice?: number
  echo?: boolean
  trail?: string
  result?: Result
}
export const firstPage: Mark = { c: 0, i: 0, lap: 1 }
export const chapter = (m: Mark): Chapter => chapters[m.c] ?? endings[m.lap - 1]
// The chapter order contains the inserted episodes. Use that order for
// positions and progress even when an episode has its own display title.
export function pageInfo(m: Mark) {
  const episode = route.extra(m)?.episode
  const line = route.ordinal(m) + 1
  return {
    section: episode ? '失物簿' : section(m.c),
    title: episode?.title ?? chapter(m).title,
    line,
    progress: line / chapter(m).lines.length,
  }
}
export function source(m: Mark): Line {
  return chapter(m).lines[m.i]
}
export function say(m: Mark): Line {
  const line = source(m)
  if (m.c === 5 && m.i === 271 && m.result?.type === 'letter') {
    const { seed, tenths } = m.result
    const letter = sampleLetter(seed, tenths / 10)
    return { ...line, text: '「' + letter.text + '」　最后一个句号，落在屏幕中央。' }
  }
  if (m.c === 14 && m.i === 152 && m.result?.type === 'race') {
    const { seconds, loss } = shownScore(m.result)
    return {
      ...line,
      text: `天文台模拟赛　${m.result.steps} 步　${seconds.toFixed(2)} 秒　平均验证损失 ${loss.toFixed(3)}　达标`,
    }
  }
  const detail = recall(m)
  if (m.echo && line.echo) return { text: detail?.text ?? line.echo, who: '' }
  if (detail) return { ...line, text: detail.text }
  if (m.choice != null && line.choices?.[m.choice])
    return m.c === 12 && m.i === 9
      ? { text: line.choices[m.choice].reply, who: '终端' }
      : { text: line.choices[m.choice].reply, who: 'GPT酱' }
  return line
}
export function speaker(m: Mark) {
  const who = say(m).who
  if (m.echo) return '回声'
  const sender = route.extra(m)?.episode.sender
  if (sender && who === '终端') return sender
  if (m.c === 15 && m.lap === 1) {
    if (m.i === 75) return '杯里的声音'
    if (((m.i >= 36 && m.i <= 46) || (m.i >= 61 && m.i <= 63)) && who === 'GPT酱') return 'GPT酱 · 电话'
  }
  if (m.c === 15 && m.lap === 2) {
    if (m.i === 3) return '杯里的声音'
    if (m.i === 154) return '耳机 · 正在播放'
  }
  if (m.c === 13 && m.i >= 293 && m.i < 300 && who === 'GPT酱') return 'GPT酱 · 电话'
  if (m.c === 13 && (m.i === 257 || m.i === 258)) return '开发卷'
  if(who==='终端' && bookAt(m.c,m.i)) return '蓝皮夹'
  if (m.c === 5 && m.i >= 10 && m.i <= 18 && who === 'GPT酱') return 'GPT酱 · 电话'
  if (m.c === 6 && who === '终端') {
    if (m.i >= 20 && m.i <= 28) return '我的草稿'
    if (m.i >= 146 && m.i <= 148) return '训练小票'
    if (m.i >= 182 && m.i <= 184) return '参数清单'
  }
  if (m.c === 12 && m.i === 9 && m.choice != null) return '终端 · GPT酱'
  if (m.c === 0 && m.i < 38 && who === 'GPT酱') return m.i < 26 ? '门内的声音' : '白发的女子'
  return who || '旁白'
}
export function following(m: Mark, note?: string): Mark | null {
  const { c, lap } = m
  if (lap === 2 && source(m).echo && !m.echo) return { ...m, echo: true }
  const trail = remember(m)
  const i = route.nextLine(m)
  if (i != null) {
    const next: Mark = { c, i, lap, trail }
    const result = cleanResult(c, i, m.result) ?? souvenir(c, i, note)
    if (result) next.result = result
    return next
  }
  if (c < chapters.length && chapter({ c: c + 1, i: 0, lap }).lines.length)
    return { c: c + 1, i: 0, lap, trail }
  return null
}
export function cue(m: Mark) {
  let art: string | undefined, music: number | undefined
  const lines = chapter(m).lines
  for (let n = m.i; n >= 0 && (!art || music == null); n--) {
    art ??= lines[n].art
    music ??= lines[n].music
  }
  return { art: art || 'rain', music: music ?? 0 }
}
export const tag = (m: Mark) =>
  [m.c === chapters.length ? 'e' + m.lap : m.c, m.i, m.choice ?? '-', Number(!!m.echo)].join('.') +
  (recall(m)?.choice ?? '')
export function valid(m: Mark) {
  return (
    !!m &&
    [1, 2].includes(m.lap) &&
    Number.isInteger(m.c) &&
    m.c >= 0 &&
    m.c <= chapters.length &&
    Number.isInteger(m.i) &&
    !!source(m)
  )
}
// First appearance determines gallery order. Every later appearance also
// counts for unlocking newly illustrated pages in existing v0.1 save files.
export const appearances = new Map<string, Mark[]>([['title', []]])
for (const [r, ch] of chapters.concat(endings).entries()) {
  for (const i of route.indices[r]) {
    const line = ch.lines[i]
    if (!line.art) continue
    const positions = appearances.get(line.art) ?? []
    positions.push({ c: Math.min(r, chapters.length), i, lap: r > chapters.length ? 2 : 1 })
    appearances.set(line.art, positions)
  }
}
export const galleryOrder = [...appearances.keys()]

// Long enough for the entire longest chapter plus its decisions and echoes.
export const historyLimit = 512
export type Slot = { mark: Mark; time: number; history: Mark[]; model?: string }
export interface Journal {
  auto: Slot | null
  /** Last place left by a rewind, load or chapter jump. Never a manual save. */
  previous: Slot | null
  quick: Slot | null
  saves: (Slot | null)[]
  firstModel?: string
  exposures: Record<string, Result>
  codes: Record<string, string>
  endings: number[]
  plates: string[]
  favorites: string[]
  study: Progress
  read: string[]
  prefs: FontPreferences & {
    volume: number
    score: number
    room: number
    cues: number
    muted: boolean
    speed: number
    autoDelay: number
    resumeAuto: boolean
    fx: boolean
    movies: boolean
    sounds: boolean
    hoverSounds: boolean
    uiVolume: number
    dialogueOpacity: number
    panelOpacity: number
    artBrightness: number
    wheel: boolean
    swipes: boolean
    rightClickMenu: boolean
    skipUnread: boolean
    pauses: boolean
  }
}
type PreferenceKey<T> = {
  [K in keyof Journal['prefs']]: Journal['prefs'][K] extends T ? K : never
}[keyof Journal['prefs']]
export type NumericPreference = PreferenceKey<number>
export type TogglePreference = PreferenceKey<boolean>

function cleanMark(m: Mark): Mark {
  const pos: Mark = { c: m.c, i: m.i, lap: m.lap }
  const trail = cleanTrail(m.trail)
  if (trail) pos.trail = trail
  const result = cleanResult(m.c, m.i, m.result)
  if (result) pos.result = result
  if (m.choice != null && Number.isInteger(m.choice) && source(pos).choices?.[m.choice]) pos.choice = m.choice
  if (m.echo === true && m.lap === 2 && source(pos).echo) pos.echo = true
  return pos
}
export function cleanSlot(raw?: Slot | null, local = false): Slot | null {
  if (!raw || !valid(raw.mark)) return null
  const mark = cleanMark(raw.mark)
  const history = Array.isArray(raw.history)
    ? raw.history.slice(-historyLimit).filter(valid).map(cleanMark)
    : []
  if (!history.length || tag(history[history.length - 1]) !== tag(mark)) history.push(mark)
  const time = Number.isSafeInteger(raw.time) && raw.time >= 0 && raw.time <= 8.64e15 ? raw.time : Date.now()
  const slot: Slot = { mark, history: history.slice(-historyLimit), time }
  if (local && typeof raw.model === 'string' && isTrainingNote(raw.model)) slot.model = raw.model
  return slot
}
// Gallery exposures live longer than the scrolling 512-line log. There are
// just 16 possible positions. Allow only data that could appear on that exact
// screen and never derive a missing result from a later notebook run.
const screenRanges = [[5, 271, 272], [6, 216, 222], [14, 152, 158]]
export function rememberScreen(exposures: Journal['exposures'], m: Mark) {
  if (!m.result || !screenRanges.some(([c, a, b]) => c === m.c && m.i >= a && m.i <= b)) return exposures
  const result = cleanResult(m.c, m.i, m.result)
  return result ? { ...exposures, [tag(m)]: result } : exposures
}
function restoreScreens(state: Partial<Journal>, read: string[], auto: Slot | null) {
  const saved: Journal['exposures'] = {}
  const confirmed = new Set(read)
  for (const [c, first, last] of screenRanges) {
    for (let i = first; i <= last; i++) {
      const key = tag({ c, i, lap: 1 })
      if (!confirmed.has(key)) continue
      const result = cleanResult(c, i, state.exposures?.[key])
      if (result) saved[key] = result
    }
  }
  // Upgrade a pre-archive save while the exact output still exists.
  for (const m of auto?.history ?? []) {
    if (!m.result) continue
    const key = tag(m)
    if (confirmed.has(key) && !saved[key] && screenRanges.some(([c, a, b]) => m.c === c && m.i >= a && m.i <= b))
      saved[key] = m.result
  }
  return saved
}
export function normalize(state: Partial<Journal>): Journal {
  const defaults = {
    volume: 56,
    score: 85,
    room: 74,
    cues: 92,
    muted: false,
    speed: 33,
    autoDelay: 2.5,
    resumeAuto: true,
    fx: typeof matchMedia === 'undefined' || !matchMedia('(prefers-reduced-motion: reduce)').matches,
    movies: true,
    sounds: true,
    hoverSounds: true,
    uiVolume: 65,
    dialogueOpacity: 84,
    panelOpacity: 90,
    artBrightness: 100,
    wheel: true,
    swipes: true,
    rightClickMenu: false,
    skipUnread: false,
    pauses: true,
    ...fontDefaults,
  }
  const num = (
    key: NumericPreference,
    min: number,
    max: number,
  ) => {
    const n = state.prefs?.[key]
    return n != null && Number.isFinite(n) && n >= min && n <= max ? n : defaults[key]
  }
  const bool = (key: TogglePreference) =>
    typeof state.prefs?.[key] === 'boolean' ? state.prefs[key] : defaults[key]
  const seen = Array.isArray(state.plates)
    ? state.plates.filter((k) => typeof k === 'string' && Object.hasOwn(plates, k))
    : []
  const codes = Object.fromEntries(
    Object.entries(state.codes || {}).filter(
      ([k, v]) => /^[a-z][a-z0-9-]{1,40}$/.test(k) && typeof v === 'string' && v.length <= 50000,
    ),
  )
  const read = Array.isArray(state.read)
    ? [...new Set(state.read.filter((key) => typeof key === 'string' && key.length < 28))]
    : []
  const auto = cleanSlot(state.auto, true)
  const readKeys = new Set(read.map((t) => t.split('.', 2).join('.')))
  for (const [art, positions] of appearances) {
    if (positions.some((m) => readKeys.has(tag(m).split('.', 2).join('.')))) seen.push(art)
  }
  // The opening set is a packet of unpeopled postcards. Character moments
  // and the two epilogues are always discovered through the script.
  const collection = [...new Set(['title', 'rainy', 'rain', 'desk', 'train', 'street', 'snacks', ...seen])]
  const favorites = Array.isArray(state.favorites)
    ? [...new Set(state.favorites.filter((k) => collection.includes(k)))]
    : []
  return {
    prefs: {
      volume: num('volume', 0, 100),
      score: num('score', 0, 100),
      room: num('room', 0, 100),
      cues: num('cues', 0, 100),
      muted: bool('muted'),
      speed: num('speed', 10, 100),
      autoDelay: num('autoDelay', 1, 8),
      resumeAuto: bool('resumeAuto'),
      fx: bool('fx'),
      movies: bool('movies'),
      sounds: bool('sounds'),
      hoverSounds: bool('hoverSounds'),
      uiVolume: num('uiVolume', 0, 100),
      dialogueOpacity: num('dialogueOpacity', 65, 100),
      panelOpacity: num('panelOpacity', 65, 100),
      artBrightness: num('artBrightness', 50, 100),
      wheel: bool('wheel'),
      swipes: bool('swipes'),
      rightClickMenu: bool('rightClickMenu'),
      skipUnread: bool('skipUnread'),
      pauses: bool('pauses'),
      uiFont: cleanFont('uiFont', state.prefs?.uiFont),
      readingFont: cleanFont('readingFont', state.prefs?.readingFont),
      codeFont: cleanFont('codeFont', state.prefs?.codeFont),
      size: num('size', 85, 135),
      codeSize: num('codeSize', 12, 24),
      codeLeading: num('codeLeading', 1.3, 2.2),
      ligatures: bool('ligatures'),
    },
    auto,
    previous: cleanSlot(state.previous, true),
    quick: cleanSlot(state.quick, true),
    exposures: restoreScreens(state, read, auto),
    firstModel: [state.firstModel, codes.train].find((v) => typeof v === 'string' && isTrainingNote(v)),
    saves: Array.from({ length: 6 }, (_, i) => cleanSlot(state.saves?.[i], true)),
    codes,
    plates: collection,
    favorites,
    study: normalizeStudy(state.study),
    endings: [1, 2].filter((n) => Array.isArray(state.endings) && state.endings.includes(n)),
    read,
  }
}
export const journalKey = 'raintrain-v1'
export function readJournal(): Journal {
  try {
    return normalize(JSON.parse(localStorage.getItem(journalKey) || '{}'))
  } catch {
    return normalize({})
  }
}
export function parseBackup(data: string) {
  return unpackJournal(JSON.parse(data))
}
export function unpackJournal(parsed: { format?: string; progress?: Partial<Journal> }) {
  if (
    parsed.format !== 'raintrain-v1' ||
    !Array.isArray(parsed.progress?.saves) ||
    !Array.isArray(parsed.progress?.read)
  )
    throw Error('format')
  const result = normalize(parsed.progress)
  if (parsed.progress.auto != null && !result.auto) throw Error('invalid mark')
  if (parsed.progress.quick != null && !result.quick) throw Error('invalid quick save')
  if (parsed.progress.previous != null && !result.previous) throw Error('invalid return point')
  const slots: unknown[] = parsed.progress.saves
  if (slots.length !== result.saves.length || slots.some((slot, i) => slot != null && !result.saves[i]))
    throw Error('invalid save slot')
  return result
}
export const persist = (s: Journal) => localStorage.setItem(journalKey, JSON.stringify(s))
