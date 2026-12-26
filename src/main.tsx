// SPDX-License-Identifier: MPL-2.0
import { journalStorage, samePage } from './journalStorage'
import { allSaves, downloadSave, importSave, type ImportPlan } from './savefiles'
import { fontStyle } from './fonts'
import { asset } from './media'
import { render } from '@solidjs/web'
import { createSignal, createMemo, Show, For, onCleanup, createEffect } from 'solid-js'
import { Correspondence } from './Correspondence'
import { EveningTray } from './EveningTray'
import { sampling } from './content/monitor'
import { Inserts } from './Inserts'
import { AttentionPage } from './AttentionPage'
import { largePrint } from './content/largePrint'
import { diagram } from './content/initials'
import { KettleLesson } from './KettleLesson'
import { Addressed } from './Addressed'
import { ParameterSheet } from './ParameterSheet'
import { FirstReceipt } from './FirstReceipt'
import { ExamPage, hasExam } from './ExamPage'
import { ReplyLesson, replyLessonAt } from './ReplyLesson'
import {CacheLesson,showCacheLesson} from './CacheLesson'
import {Cooperation} from './Cooperation'
import {Turning} from './Turning'
import {BlocksLesson} from './BlocksLesson'
import {ScaleLesson} from './ScaleLesson'
import {Delivery} from './Delivery'
import {BatchLesson} from './BatchLesson'
import {Report} from './Report'
import {MedianSteps} from './MedianSteps'
import { AdamFootsteps } from './AdamFootsteps'
import { GoodnightLesson } from './GoodnightLesson'
import { WindowLesson } from './WindowLesson'
import { SeaWindow } from './SeaWindow'
import { TeaChest } from './TeaChest'
import { Rehearsal } from './Rehearsal'
import { LastLesson } from './LastLesson'
import { Closing } from './Closing'
import { lettering } from './lettering'
import { backdrop } from './backdrop'
import { Gesture, handAt } from './Gesture'
import { correspondence } from './content/messages'
import { Title, type Entry } from './Title'
import { Icon, Flourish } from './icons'
import { atmosphere } from './atmosphere'
import { feedback } from './feedback'
import { typewriter } from './typing'
import { weatherAt } from './weather'
import { practice, evaluate, type Help, type Answer } from './study'
import { earlierChoices } from './content/recollections'
import { inset, portraitScreen } from './content/frames'
import { edition, festivalPhotos } from './content/memoryArt'
import {
  automaticDelay,
  delayedGesture,
  entranceAt,
  passage,
  gesture,
  presence,
  roomAt,
  reel,
} from './direction'
import { ambience } from './ambience'
import { tracks, player } from './audio'
import {
  chapters,
  chapter,
  route,
  firstPage,
  cue,
  say,
  speaker,
  tag,
  following,
  volume,
  pageInfo,
  journalKey,
  rememberScreen,
  historyLimit,
  source,
  split,
  type Mark,
  type Journal,
  type Slot,
} from './book'
import { stopwatch, timeKey, type Focus } from './readingTime'
import { Dialog, prepareWorksheet, titles, extraLab, type Pane, type LabState, type Worksheet } from './panels'
import { Screening, StoryFilm } from './Screening'
import { cutAt, screeningSeconds, type Film } from './cinema'
import './base.css'
import './novel.css'
import './feedback.css'
import './labs/landscape.css'

function App() {
  const disk = journalStorage()
  let current = disk.load()
  const [journal, setJournal] = createSignal(current)
  const [story, setStory] = createSignal(false)
  const [position, setPosition] = createSignal<Mark>(firstPage)
  const [pane, setPane] = createSignal<Pane>('')
  const [lab, setLab] = createSignal<LabState>({ id: '', from: 'library' })
  const [storySheet, setStorySheet] = createSignal<Worksheet>()
  const [studySheet, setStudySheet] = createSignal<Worksheet>()
  const sheet = () => lab().from ? studySheet() : storySheet()
  function discardSheet(from: LabState['from']) {
    if (from) {
      studySheet()?.dispose()
      setStudySheet(undefined)
    } else {
      storySheet()?.dispose()
      setStorySheet(undefined)
    }
  }
  onCleanup(() => {
    storySheet()?.dispose()
    studySheet()?.dispose()
  })
  const [query, setQuery] = createSignal('')
  const [shelf, setShelf] = createSignal(0)
  const [part, setPart] = createSignal(0)
  const [album, setAlbum] = createSignal(0)
  const [image, setImage] = createSignal('')
  const [replay, setReplay] = createSignal<Film>()
  const [auto, setAuto] = createSignal(false)
  const [fast, setFast] = createSignal(false)
  const [hidden, setHidden] = createSignal(false)
  const [complete, setComplete] = createSignal(false)
  const [typed, setTyped] = createSignal(0)
  const writer = typewriter(setTyped)
  const [countdown, setCountdown] = createSignal<{ ms: number }>()
  const [comparison, compare] = createSignal<number>()
  const [toast, setToast] = createSignal('')
  const [full, setFull] = createSignal(false)
  const [engine, setEngine] = createSignal('…')
  const [song, setSong] = createSignal(0)
  const [inactive, setInactive] = createSignal(document.hidden)
  const [audioStarted, setAudioStarted] = createSignal(false)
  const clock = stopwatch(chapters.length)
  const [afterDemo, setAfterDemo] = createSignal(false)
  createEffect(
    (): Focus | undefined => {
      if (inactive() || hidden() || fast() || replay()) return
      const page = pane()
      const m = position()
      const chapterKey = m.lap + '.' + m.c
      if (page === 'lab') {
        const row = !lab().from ? chapterKey : extraLab(lab().id) ? 'extra' : 'library'
        return { row, mode: afterDemo() ? 'demo' : 'work' }
      }
      if (page === 'library') return { row: shelf() === 2 ? 'extra' : 'library', mode: 'read' }
      if (story() && !complete() && (!page || page === 'paper')) return { row: chapterKey, mode: 'read' }
    },
    (attention) => clock.enter(attention),
  )
  const prefs = createMemo(() => journal().prefs)
  const stills = window.matchMedia('(prefers-reduced-motion: reduce)')
  const [reduced, setReduced] = createSignal(stills.matches)
  const reduce = () => setReduced(stills.matches)
  stills.addEventListener('change', reduce)
  onCleanup(() => stills.removeEventListener('change', reduce))
  const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  const motion = () => prefs().fx && !reduced() && !dataSaver
  const film = createMemo(() => story() && !complete() && !fast() ? cutAt(position()) : undefined)
  const showing = createMemo(() => motion() && prefs().movies ? film() : undefined)
  const shot = createMemo(() => (story() ? cue(position()) : { art: 'title', music: 0 }))
  const reciting = () => position().c === 14 && position().i >= 48 && position().i <= 58 && !position().echo
  const moment = createMemo(() => handAt(position()))
  // The seaside station has its own live, lettered phone on the right.
  const transcript = createMemo(() => position().c===12 ? undefined : correspondence(position()))
  const line = createMemo(() => say(position()))
  const ready = createMemo(() => typed() >= line().text.length)
  createEffect(() => !!pane() || hidden() || inactive() || !!replay(), writer.pause)
  const log: Mark[] = []
  // Keep the whole reading session when undoing a jump. Only the regular
  // bounded slot goes to localStorage, including after a backup or reload.
  let previousLog: Mark[] | undefined
  let rewinding = false
  const read = new Set(current.read)
  let back!: HTMLDivElement, particles!: HTMLDivElement
  let nextLine = 0,
    messageTimer = 0,
    savedTimer = 0
  let previousButton: HTMLElement | null = null
  let beat: number | undefined
  function cancelBeat() {
    window.clearTimeout(beat)
    beat = undefined
  }
  const soundLevel = () => (prefs().muted ? 0 : prefs().volume / 100)
  const cueLevel = () => (prefs().sounds ? (soundLevel() * prefs().cues) / 100 : 0)
  const scoreLevel = (v = current.prefs) => (v.muted ? 0 : (v.volume * v.score) / 10000)
  function notify(text: string) {
    window.clearTimeout(messageTimer)
    setToast(text)
    messageTimer = window.setTimeout(() => setToast(''), 2250)
  }
  const [damaged, setDamaged] = createSignal(disk.damaged())
  function warnStorage() {
    if (disk.unavailable()) notify('浏览器不允许本地存档。请在系统设置中导出进度。')
    else if (disk.damaged() != null) notify('原存档无法读取。已保留原文，可在系统设置中导出或恢复备份。')
  }
  let dirty = false
  function save(): boolean | 'conflict' {
    clearTimeout(savedTimer)
    // An idle window closing must not overwrite a newer save in another tab.
    if (!dirty) return true
    try {
      const local = { ...current, read: [...read] }
      const written = disk.write(local)
      if (!written) {
        notify('另一页已恢复或清除了整本存档。请先导出本页进度，再刷新。')
        return 'conflict'
      }
      dirty = false
      if (written.journal !== local) {
        current = written.journal
        for (const key of current.read) read.add(key)
        setJournal(current)
        if (!story()) modelOnPage = current.auto?.model
        player.volume(scoreLevel())
      }
      if (written.conflict) {
        notify('另一页已写入这个档位。已保留该存档，如需覆盖请重新确认。')
        return 'conflict'
      }
      return true
    } catch {
      notify('本次进度仅保留在内存中。请在系统设置中导出存档。')
      return false
    }
  }
  function change(delta: Partial<Journal>) {
    dirty = true
    current = { ...current, ...delta }
    setJournal(current)
    clearTimeout(savedTimer)
    savedTimer = window.setTimeout(save, 120)
  }
  function favorite(id: string) {
    if (!current.plates.includes(id)) return
    const f = current.favorites
    change({ favorites: f.includes(id) ? f.filter((k) => k !== id) : [...f, id] })
  }
  function pref(delta: Partial<Journal['prefs']>) {
    const v = { ...current.prefs, ...delta }
    change({ prefs: v })
    player.volume(scoreLevel(v))
    if (story() && !ready() && (delta.speed != null || delta.pauses != null))
      writer.start(line().text, v.speed, v.pauses, position().i === 0, typed())
  }
  function backup() {
    downloadSave(allSaves({ ...current, read: [...read] }), 'all')
  }
  function replaceJournal(next: Journal) {
    dirty = false
    clearTimeout(savedTimer)
    read.clear()
    for (const key of next.read) read.add(key)
    log.length = 0
    previousLog = undefined
    rewinding = false
    discardSheet('')
    discardSheet('library')
    current = next
    modelOnPage = next.auto?.model
    setJournal(next)
    player.volume(scoreLevel())
  }
  function recover(plan: ImportPlan) {
    const next = importSave({ ...current, read: [...read] }, plan)
    // A full replacement must never erase the last working save if storage is
    // unavailable or full. A single slot can still be played in this tab.
    if ('journal' in plan) {
      try {
        if (!disk.write(next, true)) return 'conflict'
      } catch {
        return false
      }
      replaceJournal(next)
      home()
      notify('进度已导入。选择「继续故事」即可阅读。')
      return true
    }
    change({ saves: next.saves })
    return save()
  }
  function music(index: number, at?: Mark, replay = false) {
    player.volume(scoreLevel())
    player.play(index, at && passage(at), at ? entranceAt(at) : 0, replay)
    setSong(index)
    setAudioStarted(true)
  }
  function mute() {
    pref({ muted: !current.prefs.muted })
    if (!audioStarted() && !current.prefs.muted) music(shot().music, story() ? position() : undefined)
  }
  function startMusic() {
    if (!audioStarted() && !prefs().muted) music(shot().music, story() ? position() : undefined)
  }
  async function screen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify('当前浏览器不支持全屏，可以使用系统全屏模式。')
    }
  }
  function fullscreen() {
    setFull(Boolean(document.fullscreenElement))
  }
  function open(page: Pane) {
    cancelBeat()
    if (!pane()) previousButton = document.activeElement as HTMLElement
    setToast('')
    if (page === 'extra' || page === 'chapters') {
      current = { ...current, read: [...read] }
      setJournal(current)
    }
    if (page === 'extra') {
      // The two withheld tracks must never start playing through a scene
      // hold or show their titles by opening the menu at the wrong moment.
      if (song() === 19 || song() === 20) music(0)
    }
    // Menus pause the auto timer. Restore the mode when the player returns.
    setFast(false)
    window.clearTimeout(nextLine)
    setHidden(false)
    setPane(page)
  }
  function close() {
    if (image()) {
      setImage('')
      return
    }
    if (pane() === 'lab') {
      if (lab().id === 'windbells') ambience.clear()
      if (sheet()?.changed()) sheet()?.pause()
      else discardSheet(lab().from)
      if (lab().from) {
        setPane(lab().from)
        return
      }
    }
    if (pane() === 'extra') {
      player.sequence()
      music(shot().music, story() ? position() : undefined)
    }
    setPane('')
    const returnTo = previousButton
    requestAnimationFrame(() => {
      if (returnTo?.isConnected && !pane()) returnTo.focus({ preventScroll: true })
    })
  }
  const page = createMemo(() => pageInfo(position()))
  function showLab(id: string, from: LabState['from'], term?: string) {
    // Scene exercises resume in place. The research shelf has an explicit
    // resume button so picking a fresh exercise can still start from scratch.
    if (!from && storySheet()?.lab.id === id) return resumeLab(storySheet()!)
    discardSheet(from)
    const worksheet = prepareWorksheet({
      lab: { id, from, term },
      get motion() { return motion() && prefs().movies },
      get journal() { return journal() },
      demonstrated: () => setAfterDemo(true),
      pass,
      answer,
    })
    if (from) setStudySheet(worksheet)
    else setStorySheet(worksheet)
    resumeLab(worksheet)
  }
  function resumeLab(worksheet: Worksheet) {
    setAfterDemo(worksheet.demonstrated())
    setLab(worksheet.lab)
    open('lab')
  }
  // A laboratory retry updates the notebook only. Each story save keeps its
  // own original training run, while the first collected letter stays pinned.
  let modelOnPage = current.auto?.model
  const answer: Answer = (turn, right) => change({ study: evaluate(current.study, turn, right) })
  function pass(code: string, method: Help) {
    const firstModel = current.firstModel ?? (lab().id === 'train' ? code : undefined)
    change({
      codes: { ...current.codes, [lab().id]: code },
      firstModel,
      study: practice(method, current.study, lab().id),
    })
    if (lab().id !== 'speedrun') ambience.done(cueLevel())
    discardSheet(lab().from)
    if (lab().from === '') {
      setPane('')
      progress()
    } else {
      setPane(lab().from)
      notify('已收进「Python 练习本」里的「实验手账」。')
    }
  }
  function stop() {
    cancelBeat()
    setAuto(false)
    setFast(false)
    window.clearTimeout(nextLine)
  }
  function slot(mark: Mark): Slot {
    return { mark, time: Date.now(), history: log.slice(-historyLimit), model: modelOnPage }
  }
  function record(i: number | 'quick') {
    const snapshot = slot(position())
    if (i === 'quick') change({ quick: snapshot })
    else {
      const slots = current.saves.slice()
      slots[i] = snapshot
      change({ saves: slots })
    }
    const written = save()
    if (written === 'conflict') return
    if (pane()) close()
    if (written) notify(i === 'quick' ? '已快速存档，按 W 读取。' : '已写入存档 ' + String(i + 1).padStart(2, '0'))
  }
  function finish() {
    const m = position()
    read.add(tag(m))
    const endings = [...new Set([...current.endings, m.lap])]
    change({ endings })
    if (m.lap === 1) music(22)
    save()
    stop()
    setComplete(true)
    setHidden(false)
    setPane('')
  }
  function visit(m: Mark, archive = true) {
    cancelBeat()
    if (storySheet() && m !== position()) discardSheet('')
    if (archive) rewinding = false
    setComplete(false)
    if (m.c < 6 || (m.c === 6 && m.i <= 215)) modelOnPage = undefined
    compare(undefined)
    setPosition(m)
    setStory(true)
    setHidden(false)
    setPane('')
    setPart(volume(m.c))
    if (fast() && skipBarrier(m)) setFast(false)
    const s = cue(m)
    music(s.music, m, !archive && !!passage(m))
    if (!archive || fast() || !m.i) ambience.clear()
    if (!fast() && cueLevel() > 0 && !document.hidden) {
      const fx = gesture(m)
      if (fx) ambience.strike(fx[0], cueLevel(), fx[1])
      const delayed = delayedGesture(m)
      if (delayed) ambience.strike(delayed[0], cueLevel(), { delay: delayed[1] })
      const i = route.nextLine(m)
      const next = i != null && gesture({ ...m, i, echo: false, choice: undefined })
      if (next) ambience.prepare(next[0])
    }
    const seen = current.plates
    if (archive) log.push(m)
    change({ auto: slot(m), plates: seen.includes(s.art) ? seen : [...seen, s.art] })
    writer.start(say(m).text, fast() ? 100 : prefs().speed, prefs().pauses, m.i === 0)
  }
  // The on-screen story can differ from the auto slot after another tab saved.
  function activePage() {
    const last = story() && log.at(-1)
    return last && last !== current.auto?.mark ? slot(last) : current.auto
  }
  function rememberPlace() {
    const here = activePage()
    if (!here) return
    previousLog = log.at(-1) === here.mark ? log.slice() : undefined
    change({ previous: here })
  }
  function restore(s: Slot) {
    stop()
    const here = activePage()
    const same = samePage(s, here)
    const sameSession = same && log.at(-1) === here?.mark
    const history = s === current.previous && previousLog ? previousLog : s.history
    if (!same) rememberPlace()
    rewinding = false
    modelOnPage = s.model
    if (!sameSession) log.splice(0, log.length, ...history)
    log[log.length - 1] = s.mark
    visit(s.mark, false)
  }
  function jump(c: number, lap?: 1 | 2, carry = false, i = 0) {
    stop()
    rememberPlace()
    log.length = 0
    modelOnPage = carry ? current.auto?.model : undefined
    const trail = carry ? earlierChoices(current.auto?.mark, c, i) : undefined
    visit({ c, i, lap: lap ?? (current.endings.includes(1) ? 2 : 1), trail })
  }
  function rewind(i: number) {
    if (i === log.length - 1) return close()
    if (!log[i]) return
    stop()
    if (!rewinding) rememberPlace()
    rewinding = true
    log.length = i + 1
    visit(log[i], false)
  }
  function home() {
    stop()
    writer.cancel()
    save()
    ambience.clear()
    setStory(false)
    setComplete(false)
    setPane('')
    setHidden(false)
    music(0)
  }
  function nextVolume() {
    visit({ c: split, i: 0, lap: position().lap, trail: position().trail })
  }
  function progress() {
    const m = position()
    if (line().lab && !prefs().resumeAuto) setAuto(false)
    read.add(tag(m))
    const exposures = rememberScreen(current.exposures, m)
    if (exposures !== current.exposures) change({ exposures })
    const n = following(m, current.codes[source(m).lab ?? ''])
    if (!n) return finish()
    if (source(m).lab === 'train' && n.result?.type === 'sample') modelOnPage = current.codes.train
    if (m.c !== n.c && m.c === split - 1) {
      stop()
      change({ read: [...read] })
      setPane('interval')
      return
    }
    visit(n)
  }
  function choose(index: number) {
    if (!prefs().resumeAuto) setAuto(false)
    read.add(tag(position()))
    visit({ ...position(), choice: index })
  }
  function chosen(index: number) {
    const m = position()
    // Immediately rewinding a reply mustn't mark unread text as skippable.
    return read.has(tag({ ...m, choice: index })) || !!journal().previous?.history.some(
      (old) => old.c === m.c && old.i === m.i && old.choice === index,
    )
  }
  function reveal() {
    writer.cancel()
    setTyped(line().text.length)
  }
  // A tap during playback means "wait here". In particular, never send an
  // extra advance into a stream of 54 ms skip ticks while trying to stop it.
  function turn(e?: MouseEvent) {
    if (e?.detail && stoppedOnPress) return
    if (fast() || (auto() && !line().lab && !line().choices?.length)) {
      stop()
      if (!ready()) reveal()
      return
    }
    advance()
  }
  function advance() {
    if (!story() || pane() || complete()) return
    if (hidden()) {
      setHidden(false)
      return
    }
    if (!ready()) {
      reveal()
      return
    }
    if (line().choices?.length) return
    const id = line().lab
    if (id) return showLab(id, '')
    // A single very quick tap still hears the onset of the last note.
    // A second tap, silent play, a reread or skip always goes straight on.
    if (
      beat == null &&
      passage(position()) === 'high' &&
      !fast() &&
      scoreLevel() &&
      !player.paused() &&
      !read.has(tag(position())) &&
      player.time() < 8.44
    ) {
      beat = window.setTimeout(
        () => {
          beat = undefined
          if (!document.hidden && story() && !hidden() && !complete() && !pane()) progress()
        },
        Math.min(390, (8.44 - player.time()) * 1000),
      )
      return
    }
    progress()
  }
  function skipBarrier(m: Mark) {
    const ln = say(m)
    if (ln.lab || ln.choices?.length) return '请先完成当前选择或实验。'
    if (!prefs().skipUnread && !read.has(tag(m))) return '已到未读内容。快进会在新对白前停下。'
  }
  function startFast() {
    const reason = skipBarrier(position())
    if (reason) {
      notify(reason)
      return false
    }
    cancelBeat()
    reveal()
    setAuto(false)
    setFast(true)
    return true
  }
  function toggleFast() {
    if (fast()) stop()
    else startFast()
  }
  function toggleAuto() {
    setAuto((x) => !x)
    setFast(false)
  }
  function lookup() {
    setLab({ id: '', from: 'library' })
    setShelf(4)
    setQuery('')
    open('library')
  }
  function hide() {
    stop()
    setToast('')
    setHidden(!hidden())
  }
  function enter(key: Entry) {
    if (key === 'start') {
      if (journal().auto || journal().endings.includes(1)) open('new')
      else jump(0)
    } else {
      if (key === 'chapters') setPart(volume(journal().auto?.mark.c ?? 0))
      if (key === 'library') {
        setShelf(0)
        setQuery('')
      }
      if (key === 'extra') setAlbum(0)
      open(key)
    }
  }
  const reading = () => story() && !pane() && !complete() && !inactive() && !replay()
  // Allow a Control chord (copy, zoom, etc.) to finish before treating the
  // modifier alone as a request to skip. Releasing it must not cancel K mode.
  let holdTimer = 0
  let holding = false
  function releaseControl() {
    clearTimeout(holdTimer)
    if (holding) stop()
    holding = false
  }
  let stoppedOnPress = false
  function pointerDown(e: PointerEvent) {
    // At skip speed a single press can span multiple lines. Stop on contact
    // and ignore the corresponding click, including when holding Ctrl.
    stoppedOnPress = e.isPrimary && e.button === 0 && fast() && !!storySurface(e.target)
    if (stoppedOnPress) stop()
    releaseControl()
  }
  function holdControl() {
    if (!reading() || hidden() || fast()) return
    clearTimeout(holdTimer)
    holdTimer = window.setTimeout(() => {
      if (!reading() || hidden() || fast()) return
      holding = startFast()
    }, 300)
  }
  function storySurface(target: EventTarget | null) {
    return target instanceof Element && target.closest('.story-tap, .dialogue') &&
      !target.closest('.quick, input, textarea, select, button, a, [contenteditable]')
  }
  function contextMenu(e: MouseEvent) {
    if (!reading() || e.shiftKey || !storySurface(e.target)) return
    e.preventDefault()
    if (!hidden() && prefs().rightClickMenu) open('menu')
    else hide()
  }
  let swipe: { id: number; x: number; y: number; start: number; mark: Mark } | undefined
  function touchStart(e: TouchEvent) {
    swipe = undefined
    if (!reading() || !prefs().swipes || e.touches.length !== 1 || !storySurface(e.target)) return
    const point = e.touches[0]
    swipe = { id: point.identifier, x: point.clientX, y: point.clientY, start: e.timeStamp, mark: position() }
  }
  function touchMove(e: TouchEvent) {
    if (!swipe || !e.cancelable || e.touches.length !== 1) return
    const point = e.touches[0]
    // Claim the vertical motion before a native fling can consume the next
    // tap. Only the reading surface owns a gesture, never a scrolling panel.
    if (Math.abs(point.clientY - swipe.y) > Math.abs(point.clientX - swipe.x)) e.preventDefault()
  }
  function touchEnd(e: TouchEvent) {
    const from = swipe
    swipe = undefined
    if (!from || e.touches.length || !reading() || !prefs().swipes) return
    const point = e.changedTouches[0]
    if (!point || point.identifier !== from.id || e.timeStamp - from.start > 1000) return
    const dy = point.clientY - from.y
    if (Math.abs(dy) < Math.max(52, 1.6 * Math.abs(point.clientX - from.x))) return
    // Once the browser has classified a swipe it already suppresses the tap
    // and can deliver a non-cancelable touchend.
    if (e.cancelable) e.preventDefault()
    if (from.mark !== position()) return
    if (hidden() || dy > 0) hide()
    else open('log')
  }
  // A trackpad emits a tail of small wheel events after one swipe. Require
  // a pause before accepting a second gesture, even after closing the log.
  let lastWheel = -Infinity
  let deltas = 0
  let turned = false
  function wheel(e: WheelEvent) {
    if (e.ctrlKey) releaseControl()
    if (e.timeStamp - lastWheel > 160) {
      deltas = 0
      turned = false
    }
    lastWheel = e.timeStamp
    if (
      turned || !reading() || !prefs().wheel || !storySurface(e.target) ||
      e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)
    ) return
    deltas += e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 1 : 40)
    if (Math.abs(deltas) < 32) return
    turned = true
    if (deltas < 0) open('log')
    else turn()
  }
  function keydown(e: KeyboardEvent) {
    if (replay()) return
    if (e.key !== 'Control') releaseControl()
    if (e.defaultPrevented || e.altKey || e.metaKey || e.isComposing) return
    const key = e.key.toLowerCase()
    // A range owns its navigation keys. Letters and Esc are available on a
    // story illustration, but never steal input from an editor or a dialog.
    const fromSlider = !pane() && story() && e.target instanceof HTMLInputElement &&
      e.target.type === 'range' && /^(?:[a-z]|escape)$/.test(key)
    const editing = !fromSlider && e.target instanceof HTMLElement &&
      (e.target.isContentEditable || e.target.matches('input, textarea, select'))
    if (e.key === 'Control' && !e.repeat && !e.shiftKey && !editing) holdControl()
    if (e.ctrlKey) return
    if (pane()) {
      const toggle = (pane() === 'paper' && key === 'z') || (pane() === 'log' && key === 'b')
      if (key === 'escape' || (!editing && toggle)) {
        e.preventDefault()
        if (!e.repeat) close()
      }
      if (pane() === 'quickLoad' && key === 'w' && !e.repeat && current.quick) restore(current.quick)
      if (pane() === 'log' && !editing && (key === 'pageup' || key === 'pagedown')) {
        e.preventDefault()
        const body = document.querySelector('.panel-body')
        if (body) body.scrollTop += (key === 'pageup' ? -1 : 1) * body.clientHeight * 0.85
      }
      if (e.key === 'Tab') {
        const buttons = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[role=dialog] button:not(:disabled),[role=dialog] input:not(:disabled),[role=dialog] a,[role=dialog] textarea,[role=dialog] select,[role=dialog] summary,[role=dialog] [tabindex="0"]',
          ),
        ).filter((el) => el.getClientRects().length && !el.closest('[inert]'))
        if (
          buttons.length &&
          (buttons[e.shiftKey ? 0 : buttons.length - 1] === document.activeElement ||
            !buttons.includes(document.activeElement as HTMLElement))
        ) {
          e.preventDefault()
          buttons[e.shiftKey ? buttons.length - 1 : 0].focus()
        }
      }
      return
    }
    if (e.repeat || editing) return
    if (key === 'f') return void screen()
    if (key === 'm') return mute()
    if (complete()) return
    if (key === 'c') return open('prefs')
    if (key === 'r' && !story() && current.auto) {
      e.preventDefault()
      ui.confirm()
      return restore(current.auto)
    }
    if (!reading()) return
    if (key === 'h' || (hidden() && key === 'escape')) return hide()
    if (key === 'escape') return open('menu')
    if (!hidden() && ready() && !e.shiftKey && (line().choices || line().lab)) {
      const options = [...document.querySelectorAll<HTMLButtonElement>('.decision button:enabled')]
      const n = options.indexOf(document.activeElement as HTMLButtonElement)
      if (options.length && (key === 'arrowdown' || (key === 'arrowup' && n >= 0))) {
        e.preventDefault()
        options[(n + (key === 'arrowdown' ? 1 : -1) + options.length) % options.length].focus()
        return
      }
      if (/^[1-3]$/.test(key) && line().choices?.[Number(key) - 1]) {
        e.preventDefault()
        ui.confirm()
        return choose(Number(key) - 1)
      }
    }
    if (key === 'b' || key === 'arrowup' || key === 'pageup') {
      e.preventDefault()
      return open('log')
    }
    if (key === 'enter' || key === ' ' || key === 'arrowright' || key === 'pagedown') {
      if (
        (key === 'enter' || key === ' ') &&
        document.activeElement?.matches('button:focus-visible, a:focus-visible')
      ) return
      e.preventDefault()
      return turn()
    }
    if (hidden()) return
    if (key === 'end' && rewinding && current.previous) {
      e.preventDefault()
      return restore(current.previous)
    }
    if (key === 'arrowleft' && log.length > 1) return rewind(log.length - 2)
    if (key === 'z' && paperCopy()) return open('paper')
    if (key === 'd') return lookup()
    if (key === 'a') return toggleAuto()
    if (key === 'k') return toggleFast()
    if (key === 's') return open('save')
    if (key === 'l') return open('load')
    if (key === 'q') return record('quick')
    if (key === 'w') return current.quick ? open('quickLoad') : notify('还没有快速存档。按 Q 保存当前进度。')
  }
  createEffect(
    () => [position(), auto(), fast(), ready(), pane(), complete(), hidden() || inactive() || !!replay(), showing()] as const,
    ([m, playing, skip, done, dialog, finished, hideUI, cut]) => {
      clearTimeout(nextLine)
      setCountdown(undefined)
      const ln = say(m)
      if (dialog || finished || hideUI || !done || ln.choices?.length || (!playing && !skip)) return
      if (ln.lab) return
      const wait = Math.max(automaticDelay(m, prefs().autoDelay, ln.text.length), cut ? screeningSeconds * 1000 + 350 : 0)
      if (playing && !skip) setCountdown({ ms: wait })
      nextLine = window.setTimeout(() => {
        if (reading() && !hidden() && (auto() || fast()) && m === position()) advance()
      }, skip ? 54 : wait)
    },
  )
  // Keep the previous full-resolution still visible until the next one has decoded.
  const layout = window.matchMedia(portraitScreen)
  const tablet = window.matchMedia('(max-aspect-ratio: 1/1)')
  const [tall, setTall] = createSignal(layout.matches)
  const [square, setSquare] = createSignal(tablet.matches)
  const rotate = () => {
    setTall(layout.matches)
    setSquare(tablet.matches)
  }
  // The two end cards reserve the bottom half of the vertical painting
  // for their titles and commands, including square tablets.
  const stagePrint = (id: string) =>
    edition(id, tall() || (square() && (id === 'afterhours' || id === 'returnpost')), position())
  for (const rule of [layout, tablet]) {
    rule.addEventListener('change', rotate)
    onCleanup(() => rule.removeEventListener('change', rotate))
  }
  const wanted = createMemo(() => {
    if (!story() || fast() || inactive() || complete()) return
    const m = position()
    const still = shot().art,
      lines = chapter(m).lines
    const order = route.itinerary(m)
    for (let index = route.ordinal(m) + 1; index < order.length; index++) {
      const art = lines[order[index]].art
      if (art && art !== still) return art
    }
    return m.c < chapters.length ? chapter({ c: m.c + 1, i: 0, lap: m.lap }).lines[0].art : undefined
  })
  const screenArt = backdrop(
    () => back,
    () => prefs().fx && !fast(),
    () => notify('插画载入失败，请检查网络连接。'),
  )
  onCleanup(screenArt.dispose)
  // Looking at the other diagram is local to this sentence. On advancing
  // or rewinding we follow her pencil again, even with auto reading on.
  const diagramIndex = () => comparison() ?? position().i
  const stageInk = createMemo(() => {
    if (shot().art !== 'twostacks') return lettering(shot().art, position())
    const i = diagramIndex()
    return diagram(i, i === 208 ? line().text.slice(0, typed()) : undefined)
  })
  createEffect(hidden, () => screenArt.align())
  createEffect(
    () => [shot().art, stagePrint(shot().art), stageInk()] as const,
    ([art, file, ink]) => screenArt.show(art, file, ink),
  )
  // One decoded still ahead. No other part of the story or gallery is marked
  // as seen, and data-saving browsers are not asked to fetch extra artwork.
  const upcoming = createMemo(() => {
    const art = wanted()
    return art && stagePrint(art)
  })
  createEffect(upcoming, (file) => {
    if (!file || dataSaver) {
      screenArt.forget()
      return
    }
    const timer = window.setTimeout(() => screenArt.prime(file), 120)
    return () => clearTimeout(timer)
  })
  createEffect(
    () => {
      const active = audioStarted() && !inactive() && pane() !== 'extra' && !complete()
      const [sound, level] = story() ? roomAt(position()) : (['rain', 0.6] as const)
      return [
        sound,
        active ? (soundLevel() * prefs().room) / 100 : 0,
        active ? cueLevel() : 0,
        level,
      ] as const
    },
    ([sound, room, cues, level]) => ambience.set(sound, room, cues, level),
  )
  createEffect(
    () =>
      pane() === 'extra' || !story() || complete()
        ? 1
        : presence(position()) * (pane() === 'lab' ? 0.6 : pane() ? 0.8 : 1),
    (value) => player.shade(value),
  )
  function visibility() {
    setInactive(document.hidden)
    player.background(document.hidden && pane() !== 'extra')
    if (document.hidden) {
      releaseControl()
      cancelBeat()
      ambience.clear()
      save()
    }
  }
  let sky: ReturnType<typeof atmosphere> | undefined
  createEffect(
    () =>
      prefs().fx && !inactive() && !pane() && !complete()
        ? weatherAt(shot().art, story() ? reel(position()) : -1, position().i)
        : undefined,
    (value) => {
      sky ??= atmosphere(particles, setEngine)
      sky.update(value)
    },
  )
  const events = new AbortController()
  const ui = feedback(prefs, events.signal)
  createEffect(prefs, ui.mix)
  const setup = () => {
    const { signal } = events
    for (const event of ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove'])
      window.addEventListener(event, clock.active, { passive: true, capture: true, signal })
    window.addEventListener('pagehide', clock.flush, { signal })
    warnStorage()
    window.addEventListener('storage', (e) => {
      if (e.key === timeKey || e.key == null) clock.sync()
      if (e.key === journalKey && e.newValue && !dirty && !story() && !pane() && !studySheet() && !storySheet()) {
        replaceJournal(disk.load())
        if (disk.damaged() != null) setDamaged(disk.damaged())
        warnStorage()
      }
    }, { signal })
    const checkpoint = window.setInterval(clock.flush, 15000)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('fullscreenchange', fullscreen)
    window.addEventListener('keydown', keydown, { signal })
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Control') releaseControl()
    }, { signal })
    window.addEventListener('blur', releaseControl, { signal })
    window.addEventListener('pointerdown', pointerDown, { signal })
    window.addEventListener('touchstart', touchStart, { passive: true, signal })
    document.querySelector<HTMLElement>('.game-content')?.addEventListener('touchmove', touchMove, { passive: false, signal })
    window.addEventListener('touchcancel', () => { swipe = undefined }, { signal })
    window.addEventListener('touchend', touchEnd, { passive: false, signal })
    window.addEventListener('wheel', wheel, { passive: true, signal })
    window.addEventListener('pagehide', save)
    window.addEventListener('pointerdown', startMusic)
    return () => {
      cancelBeat()
      sky?.close()
      events.abort()
      window.clearInterval(checkpoint)
      clock.enter()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pointerdown', startMusic)
      window.removeEventListener('pagehide', save)
      document.removeEventListener('fullscreenchange', fullscreen)
      clearTimeout(holdTimer)
    }
  }
  createEffect(
    () => true,
    () => setup(),
  )
  onCleanup(() => {
    writer.cancel()
    clearTimeout(nextLine)
    clearTimeout(messageTimer)
    clearTimeout(savedTimer)
  })
  // Use the actual top of the dialogue box. Large type and a short viewport can
  // otherwise cover a prop or the controls on the train window.
  let wordsBox!: HTMLDivElement
  createEffect(
    () => story() && !hidden() && !complete(),
    (shown) => {
      if (!shown) return
      const scene = back.parentElement!
      const panel = wordsBox.parentElement!
      const layout = new ResizeObserver(() => {
        const top = scene.getBoundingClientRect().top
        const y = wordsBox.getBoundingClientRect().top - top
        scene.style.setProperty('--panel-top', Math.max(0, panel.getBoundingClientRect().top - top) + 'px')
        scene.style.setProperty('--reading-top', Math.max(0, y) + 'px')
      })
      layout.observe(scene)
      layout.observe(wordsBox)
      layout.observe(panel)
      return () => layout.disconnect()
    },
  )
  const paperCopy = createMemo(() => {
    if (!story() || complete() || position().echo) return
    // The last page spells out three answers. Wait for the final initial
    // before showing its reading copy, just as the ink waits for the voice.
    if (shot().art === 'twostacks' && position().i === 208 && stageInk() !== 'name3') return
    return largePrint(shot().art, diagramIndex())
  })
  const doneLab = () => !!journal().codes[line().lab || '']
  return (
    <div
      id="stage"
      style={{
        ...fontStyle(prefs()),
        '--dialogue-opacity': String(prefs().dialogueOpacity / 100),
        '--panel-opacity': String(prefs().panelOpacity / 100),
        '--art-brightness': String(prefs().artBrightness / 100),
      }}
      data-shot={shot().art}
      data-line={position().c + '.' + position().i}
      data-full={hidden() || complete() ? 'true' : 'false'}
      data-picture={hidden() && !complete() ? 'true' : undefined}
      data-swipes={prefs().swipes ? 'true' : undefined}
      class={(story() ? 'playing' : 'home') + (prefs().fx ? '' : ' static')}
    >
      <div id="backdrop" ref={back} />
      <Show when={showing()} keyed>
        {(clip) => <StoryFilm film={clip} paused={!!pane() || inactive() || !!replay()} />}
      </Show>
      <div class="veil" />
      <div class="fx" aria-hidden="true" ref={particles} />
      <div class="game-content" inert={!!pane()} onContextMenu={contextMenu}>
        <Show when={!story()}>
          <Title
            enter={enter}
            replay={journal().endings.includes(1)}
            auto={journal().auto}
            resume={restore}
            hasSave={!!journal().auto || !!journal().quick || journal().saves.some(Boolean)}
          />
        </Show>
        <Show when={story() && !complete()}>
          <div class="story-tap" onClick={turn} />
          {/* A temporary H view of the underlying art mustn't erase the selection on a trial. */}
          <Show when={position().c===1 && !position().echo && sampling(position().i)}>
            <EveningTray sound={(back) => {
              stop()
              ambience.strike(back ? 'loosepages' : 'rustle', cueLevel(), { gain: back ? .3 : .55, rate: back ? 1.26 : 1.1 })
            }}/>
          </Show>
          <Show when={position().c === 3 && position().i >= 130 && position().i <= 149 && !position().echo}>
            <WindowLesson i={position().i} quiet={stop} touch={(level) => {
              stop()
              ambience.strike('dropSmall', cueLevel(), { gain: .37, rate: 1 + level * .09 })
            }} />
          </Show>
          <Show when={position().c===13 && !position().echo && hasExam(position().i)}>
            <ExamPage i={position().i} quiet={stop}/>
          </Show>
          {/* H temporarily hides the lesson. Keep the selected diagram, dial and answer mounted. */}
          <div class="story-lesson" style={{ display: hidden() ? 'none' : 'contents' }} inert={hidden()}>
            <Inserts mark={position()} quiet={stop} model={journal().auto?.model} />
            <Show when={position().c === 2 && position().i >= 57 && position().i <= 72 && !position().echo}>
              <SeaWindow i={position().i} typed={typed()} quiet={stop} motion={prefs().fx && !fast()} />
            </Show>
            <Show when={position().c === 4 && !position().echo}>
              <AttentionPage i={position().i} quiet={stop} />
            </Show>
            <Show when={position().c === 5 && !position().echo}>
              <KettleLesson i={position().i} quiet={stop} />
              <GoodnightLesson i={position().i} quiet={stop} />
            </Show>
            <Show when={(position().c === 6 || position().c === 10) && !position().echo}>
              <AdamFootsteps c={position().c} i={position().i} quiet={stop} />
            </Show>
            <Show when={position().c === 6 && position().i >= 140 && position().i <= 144 && !position().echo}>
              <FirstReceipt i={position().i} quiet={stop} />
            </Show>
            <Show when={position().c === 6 && position().i >= 182 && position().i <= 190 && !position().echo}>
              <ParameterSheet mark={position()} quiet={stop} />
            </Show>
            <Show when={position().c === 6 && position().i >= 263 && position().i <= 267 && !position().echo}>
              <Addressed i={position().i} quiet={stop} />
            </Show>
            <Show when={position().c===7 && position().i>=74 && position().i<=77 && !position().echo}>
               <MedianSteps i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===8 && ((position().i>=36 && position().i<=53)||(position().i>=79 && position().i<=84)) && !position().echo}>
              <Report i={position().i} quiet={stop} />
            </Show>
            <Show when={position().c===8 && !position().echo && ((position().i>=88 && position().i<=91)||(position().i>=98 && position().i<=99)||(position().i>=102 && position().i<=107))}>
              <BatchLesson i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===8 && !position().echo && [[135,137],[139,142],[157,161],[163,165]].some(([a,b])=>position().i>=a && position().i<=b)}>
              <Delivery i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===9 && !position().echo && ((position().i>=43&&position().i<=56)||(position().i>=59&&position().i<=67)||(position().i>=74&&position().i<=75)||(position().i>=80&&position().i<=83))}>
              <ScaleLesson i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===9 && !position().echo && [[106,113],[115,121],[127,128]].some(([a,b])=>position().i>=a && position().i<=b)}>
              <BlocksLesson i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===10 && !position().echo && [[26,30],[66,68],[81,94],[113,121]].some(([a,b])=>position().i>=a && position().i<=b)}>
              <Turning i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===11 && !position().echo && [[59,61],[64,69],[71,73],[86,89],[100,104],[111,117],[124,128]].some(([a,b])=>position().i>=a && position().i<=b)}>
              <Cooperation i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===12 && !position().echo && showCacheLesson(position().i)}>
              <CacheLesson i={position().i} quiet={stop}/>
            </Show>
            <Show when={position().c===12 && !position().echo && replyLessonAt(position().i)}>
              <ReplyLesson i={position().i} quiet={stop}/>
            </Show>
          </div>
          <Show when={!hidden()}>
            <Show when={reciting() || (position().c === 14 && position().i === 59)}>
              <div class="eyelids" data-opening={String(!reciting())} aria-hidden="true" />
            </Show>
            <div class="chapter-cue">
              <button
                onClick={() => open('chapters')}
                aria-label={page().section + '　' + page().title}
              >
                <Icon name="book" /> <small>{page().section}</small>
                <i />
                <span class="cue-title">{page().title}</span>
              </button>
              <div
                class="progress"
                style={{ width: page().progress * 100 + '%' }}
              />
            </div>
            <div
              class="script-lines"
              style={{ '--font-factor': String(prefs().size / 100) }}
              data-answer={line().choices ? 'true' : 'false'}
              data-sheet={line().lab && inset[shot().art] ? line().lab : undefined}
            >
              <Show when={shot().art === 'twostacks' && position().i >= 204 && position().i <= 206 && !fast()}>
                <div role="group" class="tower-tabs" aria-label="对照两张图">
                  <For each={['最初的翻译模型', '我们的 GPT']}>
                    {(title, j) => (
                      <button
                        type="button"
                        aria-pressed={(diagramIndex() === 206) === (j() === 1) ? 'true' : 'false'}
                        onClick={() => {
                          stop()
                          compare(j() === 1 ? 206 : 204)
                        }}
                      >
                        {title}
                      </button>
                    )}
                  </For>
                </div>
              </Show>
              <Show
                when={position().c === 14 && position().i >= 46 && position().i <= 116 && !position().echo}
              >
                <LastLesson i={position().i} />
              </Show>
              <Show
                when={
                  position().c === 2 &&
                  [101, 102, 104, 105].includes(position().i) &&
                  !position().echo &&
                  !fast()
                }
              >
                <TeaChest quiet={stop} />
              </Show>
              <Show when={reciting() && !fast()}>
                <Rehearsal index={position().i} ready={ready()} advance={advance} quiet={stop} />
              </Show>
              <Show when={ready() && !fast() && moment()} keyed>
                {(act) => <Gesture act={act} advance={advance} />}
              </Show>
              <div
                class="dialogue"
                ref={wordsBox}
                style={{ '--font-factor': String(prefs().size / 100) }}
                data-speaker={line().who}
                data-record={transcript()?.kind}
                onClick={turn}
              >
                <Show
                  when={transcript()}
                  fallback={
                    <>
                      <div class="byline">
                        <Flourish />
                        <span>{speaker(position())}</span>
                        <i />
                      </div>
                      <div class="words" aria-label={[line().handset, line().text].filter(Boolean).join('　')}>
                        {line().text.slice(0, typed())}
                        <span class="unspoken">{line().text.slice(typed())}</span>
                      </div>
                    </>
                  }
                >
                  {(page) => <Correspondence value={page()} typed={typed()} label={line().text} />}
                </Show>
                <Show when={ready() && !line().choices && !line().lab && !moment()}>
                  <span class="wait-icon">
                    <Icon name="star" />
                  </span>
                </Show>
                <div
                  class="quick"
                  onMouseDown={(e) => { if (e.button === 0) e.preventDefault() }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button class="dictionary-key" title="术语速查 (D)" onClick={lookup}>
                    <Icon name="book" />
                    术语
                  </button>
                  <button title="对话回看 (B / ↑ / PageUp)" onClick={() => open('log')}>
                    <Icon name="log" />
                    回看
                  </button>
                  <button
                    class={auto() ? 'auto-key active' : 'auto-key'}
                    aria-pressed={auto() ? 'true' : 'false'}
                    title={auto() ? '暂停自动播放 (A)' : '自动播放 (A)'}
                    onClick={toggleAuto}
                  >
                    <Icon name={auto() ? 'pause' : 'auto'} />
                    {auto() ? '暂停' : '自动'}
                    <Show when={countdown()} keyed>
                      {(wait) => <i class="auto-clock" aria-hidden="true" style={{ 'animation-duration': wait.ms + 'ms' }} />}
                    </Show>
                  </button>
                  <button
                    class={fast() ? 'active' : ''}
                    aria-pressed={fast() ? 'true' : 'false'}
                    title="切换快进 (K) · 按住 Ctrl 临时快进"
                    onClick={toggleFast}
                  >
                    <Icon name="forward" />
                    快进
                  </button>
                  <button title="存档 (S) · 快速存档 (Q)" onClick={() => open('save')}>
                    <Icon name="save" />
                    存档
                  </button>
                  <button title="读档 (L) · 快速读档 (W)" onClick={() => open('load')}>
                    <Icon name="load" />
                    读档
                  </button>
                  <button title="隐藏界面 (H)" aria-label="隐藏界面" onClick={hide}>
                    <Icon name="eye" />
                  </button>
                </div>
              </div>
              <Show when={ready() && (line().choices || line().lab)}>
                <div class="decision" data-kind={line().lab ? 'lab' : 'choice'}>
                  <For each={line().choices}>
                    {(answer, i) => (
                      <button
                        onClick={() => choose(i())}
                        aria-keyshortcuts={String(i() + 1)}
                        title={(chosen(i()) ? '选过 · ' : '') + '按 ' + (i() + 1) + ' 选择'}
                        data-chosen={chosen(i()) || undefined}
                      >
                        <span aria-hidden="true" class="choice-key" data-number={i() + 1} />
                        <Show when={position().c === 4 && position().i === 69}>
                          <img class="snap" src={asset('/thumb/' + festivalPhotos[i()] + '.webp')} alt="" />
                        </Show>
                        {answer.text}
                      </button>
                    )}
                  </For>
                  <Show when={line().lab}>
                    {(id) => (
                      <button onClick={advance}>
                        <Icon name="lab" />
                        {storySheet() && !pane() ? '继续实验' : '实验'} · {titles[id()]}
                        <Icon name="next" />
                      </button>
                    )}
                  </Show>
                  <Show when={doneLab()}>
                    <button class="bypass" onClick={progress}>
                      已收录，继续故事
                    </button>
                  </Show>
                </div>
              </Show>
            </div>
          </Show>
        </Show>
        <Show when={!hidden() && !complete()}>
          <div class="tools">
            <Show when={film()} keyed>
              {(clip) => (
                <button class="paper-open film-open" type="button" aria-label="重映特殊 CG" title="重映特殊 CG"
                  onClick={() => setReplay(clip)}><Icon name="play" /><span>特殊 CG</span></button>
              )}
            </Show>
            <Show when={paperCopy()}>
              <button class="paper-open" aria-label="放大纸面" title="放大纸面 (Z)" onClick={()=>open('paper')}>
                <Icon name="search" />放大
              </button>
            </Show>
            <button
              class="round"
              title={prefs().muted ? '恢复全部声音 (M)' : '全部静音 (M)'}
              aria-label={prefs().muted ? '恢复全部声音' : '全部静音'}
              onClick={mute}
            >
              <Icon name={prefs().muted ? 'mute' : 'sound'} />
            </button>
            <button class="round" title="切换全屏 (F)" aria-label="切换全屏" onClick={screen}>
              <Icon name={full() ? 'shrink' : 'expand'} />
            </button>
            <Show when={story()}>
              <button class="round" title="菜单 (Esc)" aria-label="菜单" onClick={() => open('menu')}>
                <Icon name="menu" />
              </button>
            </Show>
          </div>
        </Show>
        <Show when={complete()}>
          <Closing
            mark={position()}
            track={tracks[song()].title}
            model={journal().auto?.model}
            home={home}
            revisit={() => jump(0, 2)}
          />
        </Show>
      </div>
      <Show when={pane() || undefined} keyed>
        {(page) => (
          <Dialog
            paperCopy={paperCopy()}
            currentMark={story() && !complete() ? position() : undefined}
            page={page}
            journal={journal()}
            lab={lab()}
            open={open}
            close={close}
            showLab={showLab}
            clock={clock}
            sheet={sheet()}
            studyDraft={studySheet()?.lab.id}
            resumeStudy={() => { if (studySheet()) resumeLab(studySheet()!) }}
            confirm={ui.confirm}
            answer={answer}
            home={home}
            jump={jump}
            restore={restore}
            record={record}
            query={query()}
            setQuery={setQuery}
            log={log}
            rewind={rewind}
            part={part()}
            setPart={setPart}
            shelf={shelf()}
            setShelf={setShelf}
            favorite={favorite}
            image={image()}
            setImage={setImage}
            watch={setReplay}
            album={album()}
            setAlbum={setAlbum}
            backup={backup}
            damaged={damaged()}
            recover={recover}
            nextVolume={nextVolume}
            pref={pref}
            engine={engine()}
            music={music}
            song={song()}
          />
        )}
      </Show>
      <Show when={replay()} keyed>
        {(clip) => <Screening film={clip} play={motion()} hidden={inactive()} close={() => setReplay(undefined)} />}
      </Show>
      <Show when={toast()}>
        <div class="toast" role="status">
          {toast()}
        </div>
      </Show>
    </div>
  )
}
render(() => <App />, document.getElementById('game')!)
