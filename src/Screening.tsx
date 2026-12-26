// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, For, Show, onCleanup } from 'solid-js'
import { section, type Journal } from './book'
import { films, screeningSeconds, unlocked, type Film } from './cinema'
import { Icon } from './icons'
import { asset } from './media'
import './cinema.css'

const still = (film: Film) => asset('/cg/' + film.id + '.webp')
const movie = (film: Film) => asset('/cg/' + film.id + '.mp4')
function stop(video: HTMLVideoElement) {
  video.pause()
  video.removeAttribute('src')
  video.load()
}

// This element never owns the click or the reading clock. Keep the painting
// visible until an actual frame is ready, and return to it after the cut.
export function StoryFilm(p: { film: Film; paused: boolean }) {
  let video!: HTMLVideoElement
  const [visible, show] = createSignal(false)
  const [failed, fail] = createSignal(false)
  let active = true
  createEffect(() => p.paused, (pause) => {
    if (pause) video.pause()
    else if (!video.ended && !failed()) {
      video.muted = true
      void video.play().catch((err) => {
        if (active && err.name !== 'AbortError') fail(true)
      })
    }
  })
  onCleanup(() => {
    active = false
    stop(video)
  })
  return (
    <div class="film-cut" aria-hidden="true" data-light={String(visible() || failed())}>
      <video
        ref={video}
        playsinline
        muted
        disablepictureinpicture
        src={movie(p.film)}
        onPlaying={() => show(true)}
        onEnded={() => show(false)}
        onError={() => { if (active) fail(true) }}
      />
      <Show when={failed()}><img src={still(p.film)} alt="" /></Show>
    </div>
  )
}

// Only a common star chart and a numbered dial are loaded for unseen
// scenes. Even inspecting the loaded thumbnails won't reveal a later cut.
function Unlit(p: { index: number }) {
  return (
    <span class="film-sleeve" aria-hidden="true"
      style={{ '--chart': 'url("' + asset('/art/seaofstars.webp') + '")', '--arc': (p.index * 32 - 44) + 'deg' }}>
      <svg viewBox="-140 -100 280 200" fill="none" stroke="currentColor">
        <path d="M-140 0H-60M60 0H140M0 -93V-59M0 59V93" opacity=".35" />
        <circle r="65" stroke-dasharray="1 5" />
        <circle r="58" stroke-width=".75" />
        <circle r="53" opacity=".45" stroke-width=".65" />
        <path d="M0 -50A50 50 0 0 1 50 0" stroke-width="2" transform={'rotate(' + p.index * 90 + ')'} />
        <g opacity=".83">
          {Array.from({ length: 12 }, (_, i) =>
            <path d={i % 3 === 0 ? 'M0 59L3 65L0 70L-3 65Z' : 'M0 55V63'} transform={'rotate(' + i * 30 + ')'} />
          )}
        </g>
        <g transform={'rotate(' + (-38 + p.index * 19) + ')'}>
          <ellipse rx="76" ry="21" stroke-width=".8" opacity=".73" />
          <circle cx="76" r="2.6" fill="currentColor" />
          <circle cx="-55" cy="-14.45" r="1.8" fill="currentColor" />
        </g>
        <circle r="17" fill="#182a4b" />
        <path fill="currentColor" d="M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13Z" />
      </svg>
    </span>
  )
}

export function FilmGallery(p: { journal: Journal; watch: (film: Film) => void }) {
  const seen = (f: Film) => unlocked(f, p.journal)
  return (
    <section class="screenings" aria-label="特殊 CG">
      <div class="film-heading">
        <span>随剧情点亮，点选重映</span>
        <i />
        <span>{films.filter(seen).length} / {films.length}</span>
      </div>
      <div class="film-strip">
        <For each={films}>
          {(film, i) => (
            <button class="film-tile" disabled={!seen(film)} onClick={() => p.watch(film)}>
              <Show when={seen(film)} fallback={<Unlit index={i()} />}>
                <img src={still(film)} alt="" />
                <span class="film-play"><Icon name="play" /></span>
              </Show>
              <span class="film-ordinal">0{i() + 1}</span>
              <div>
                <small>{section(film.c)}</small>
                <strong>{seen(film) ? film.title : '尚未点亮'}</strong>
              </div>
            </button>
          )}
        </For>
      </div>
    </section>
  )
}

// A native modal preserves the gallery scroll position and returns focus to
// the inviting button. Its silent reel is independent of the music room.
export function Screening(p: { film: Film; play: boolean; hidden: boolean; close: () => void }) {
  let box!: HTMLDialogElement, screen!: HTMLDivElement, video!: HTMLVideoElement
  const [revealed, reveal] = createSignal(false)
  const [playing, setPlaying] = createSignal(false)
  const [clean, setClean] = createSignal(false)
  const [error, setError] = createSignal(false)
  const [time, setTime] = createSignal(0)
  let live = true, frame = 0, resume = false
  function tick() {
    setTime(video.currentTime)
    if (live && !video.paused) frame = requestAnimationFrame(tick)
  }
  function play() {
    if (!live || error()) return
    video.muted = true
    if (!video.hasAttribute('src')) video.src = movie(p.film)
    if (video.ended || video.currentTime >= screeningSeconds - 0.02) video.currentTime = 0
    void video.play().catch((e) => {
      if (live && e.name !== 'AbortError' && e.name !== 'NotAllowedError') setError(true)
    })
  }
  function toggle() {
    if (video.paused) play()
    else video.pause()
  }
  function seek(t: number) {
    if (!video.hasAttribute('src')) video.src = movie(p.film)
    video.pause()
    video.currentTime = Math.min(screeningSeconds, Math.max(0, t))
    setTime(video.currentTime)
  }
  function keys(e: KeyboardEvent) {
    e.stopPropagation()
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const key = e.key.toLowerCase()
    if (key === 'escape') {
      e.preventDefault()
      p.close()
    } else if (key === 'h' || key === ' ') {
      e.preventDefault()
      if (!e.repeat) {
        if (key === 'h') setClean(!clean())
        else toggle()
      }
    } else if (!error() && ['arrowleft', 'arrowright', 'home', 'end'].includes(key)) {
      e.preventDefault()
      seek(key === 'home' ? 0 : key === 'end' ? screeningSeconds : time() + (key === 'arrowleft' ? -0.25 : 0.25))
    } else if (key === 'tab') setClean(false)
  }
  createEffect(() => true, () => {
    box.showModal()
    if (p.play && !p.hidden) play()
  })
  // Hidden toolbars are inert. Keep keyboard commands inside the dialog
  // even when the control that initiated clean view loses focus.
  createEffect(clean, (hidden) => {
    if (hidden) screen.focus({ preventScroll: true })
  })
  createEffect(() => p.hidden, (hidden) => {
    if (hidden) {
      resume = !video.paused && !video.ended
      video.pause()
    } else if (resume) {
      resume = false
      play()
    }
  })
  onCleanup(() => {
    live = false
    cancelAnimationFrame(frame)
    box.close()
    stop(video)
  })
  const atEnd = () => time() >= screeningSeconds - .02
  const label = () => playing() ? '暂停' : atEnd() ? '重新放映' : '播放'
  return (
    <dialog
      ref={box}
      class="projection"
      aria-label={'特殊 CG　' + p.film.title}
      data-clean={String(clean())}
      onKeyDown={keys}
      onCancel={(e) => { e.preventDefault(); p.close() }}
      onContextMenu={(e) => { e.preventDefault(); setClean(!clean()) }}
    >
      <div class="film-screen" ref={screen} tabindex={-1} onClick={() => clean() ? setClean(false) : toggle()}>
        <img src={still(p.film)} alt={p.film.alt} />
        <video
          ref={video}
          playsinline
          muted
          disablepictureinpicture
          preload="none"
          data-ready={String(revealed() && !error())}
          onPlaying={() => {
            reveal(true)
            setPlaying(true)
            cancelAnimationFrame(frame)
            tick()
          }}
          onSeeked={() => { if (live) { reveal(true); setTime(video.currentTime) } }}
          onPause={() => { if (live) { setPlaying(false); setTime(video.currentTime) } }}
          onEnded={() => { setTime(screeningSeconds); setPlaying(false); setClean(false); reveal(false) }}
          onError={() => { if (live) setError(true) }}
        />
      </div>
      <header inert={clean()}>
        <div><small>{section(p.film.c)}</small><strong>{p.film.title}</strong></div>
        <button class="round" type="button" aria-label="关闭放映" title="关闭 (Esc)" onClick={p.close}>
          <Icon name="close" />
        </button>
      </header>
      <footer inert={clean()}>
        <Show when={!error()} fallback={<span role="status">短片未能播放，已展示静帧。</span>}>
          <button type="button" aria-label={label()} title={label() + ' (空格)'} onClick={toggle}>
            <Icon name={playing() ? 'pause' : atEnd() ? 'auto' : 'play'} />
          </button>
          <input type="range" min={0} max={screeningSeconds} step={0.01}
            value={time()} aria-label="放映进度" aria-valuetext={time().toFixed(1) + ' 秒'}
            onInput={(e) => seek(e.currentTarget.valueAsNumber)}
            style={{ '--position': time() / screeningSeconds * 100 + '%' }}
          />
          <output aria-live="off">{time().toFixed(1)} / {screeningSeconds} 秒</output>
        </Show>
        <button type="button" aria-label="隐藏放映控制栏" title="隐藏控制栏 (H)，轻点画面恢复" onClick={() => setClean(true)}>
          <Icon name="eye" />
        </button>
      </footer>
    </dialog>
  )
}
