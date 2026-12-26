// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, createMemo, For, Show, onCleanup } from 'solid-js'
import {
  split,
  route,
  plates,
  section,
  chapter,
  chapters,
  type Journal,
  type Mark,
  say,
} from './book'
import { portraitScreen, verticals } from './content/frames'
import { edition } from './content/memoryArt'
import { Lens } from './Lens'
import { visibleSender } from './content/messages'
import { catalogue, leaves, prints as slots } from './content/catalogue'
import { contactSheet, printMark } from './galleryPrint'
import { Icon } from './icons'
import './gallery.css'

const pad = (n: number) => String(n).padStart(2, '0')
const label = (m?: Mark) =>
  !m ? '标题' : m.c < chapters.length ? section(m.c) : m.lap === 1 ? '尾声 · 初见' : '尾声 · 重逢'
function groups(part: number) {
  const includes = (c: number) =>
    part === 0 || part === 4 || (part === 1 && c < split) || (part === 2 && c >= split)
  return {
    chapters: chapters.flatMap((ch, c) =>
      includes(c) ? [{ key: 'c' + c, text: section(c) + '　' + ch.title }] : [],
    ),
    endings: [0, 3, 4].includes(part),
    leaves: leaves.filter((e) => includes(e.chapter)),
  }
}
type Props = {
  journal: Journal
  favorite: (key: string) => void
  image: string
  setImage: (key: string) => void
}
export function Gallery(p: Props) {
  const [part, setPart] = createSignal(0)
  const [chrome, setChrome] = createSignal(true)
  const [preview, setPreview] = createSignal(false)
  const [playing, setPlaying] = createSignal(false)
  const screen = window.matchMedia(portraitScreen)
  const [portrait, setPortrait] = createSignal(screen.matches)
  const rotate = () => setPortrait(screen.matches)
  screen.addEventListener('change', rotate)
  onCleanup(() => screen.removeEventListener('change', rotate))
  function reframe() {
    screen.removeEventListener('change', rotate)
    setPortrait((v) => !v)
  }
  const [zoom, setZoom] = createSignal(1)
  const [quotes, setQuotes] = createSignal(false)
  const [shelf, setShelf] = createSignal('')
  const [query, setQuery] = createSignal('')
  const active = () => !!(shelf() || query().trim())
  const choices = createMemo(() => groups(part()))
  const list = createMemo(() => catalogue(p.journal, part(), shelf()))
  const hits = createMemo(() => list().matches(query()))
  const [selected, setCut] = createSignal<number | undefined>(undefined)
  const firstCut = (id: string) => hits().focus.get(id)
  const cut = () => selected() ?? firstCut(p.image) ?? 0
  const reset = () => {
    setShelf('')
    setQuery('')
  }
  const switchPart = (n: number) => {
    if (n === part()) return
    setShelf('')
    setPart(n)
  }
  const [raised, setRaised] = createSignal(false)
  const page = (id: string) => list().shots(id)
  const scenes = createMemo(() => list().seen(p.image))
  const still = () => scenes()[cut()] ?? scenes()[0]
  const cue = () => still() ?? page(p.image)[0]
  const inscription = createMemo(() =>
    quotes() || firstCut(p.image) != null ? still() : printMark(p.image, scenes(), page(p.image)[0], still()),
  )
  const sheet = contactSheet((id) => {
    const seen = list().seen(id)
    const match = firstCut(id)
    return match == null ? printMark(id, seen, page(id)[0]) : seen[match]
  })
  onCleanup(sheet.dispose)
  createEffect(
    () => hits(),
    () => sheet.refresh(),
  )
  function Postcard(props: { id: string; alt?: string }) {
    let photo!: HTMLImageElement
    onCleanup(() => sheet.remove(photo))
    return (
      <div class="print-card" aria-hidden="true">
        <img
          ref={(el) => {
            photo = el
            sheet.add(el, props.id)
          }}
          onLoad={(e) => sheet.place(e.currentTarget)}
          alt={props.alt ?? ''}
          decoding="async"
        />
      </div>
    )
  }
  const scale = (n: number) => {
    setZoom(n)
    if (n > 1) {
      setPlaying(false)
      setQuotes(false)
    }
  }
  const starred = (id: string) => list().stars.has(id)
  const open = (id: string) => list().unlocked.has(id)
  const visible = () => hits().rows
  const roll = createMemo(() => visible().filter((s) => open(s.id)))
  const index = () => roll().findIndex((s) => s.id === p.image)
  const description = () => {
    const m = cue()
    const leaf = m && route.extra(m)
    if (leaf) return '失物簿　·　' + leaf.episode.title
    return m ? label(m) + '　·　' + chapter(m).title : '星见天文台'
  }

  let grid!: HTMLDivElement, field!: HTMLInputElement
  let origin: HTMLElement | undefined
  let recent = ''

  let viewer!: HTMLDivElement
  function move(step: number) {
    const all = roll()
    if (all.length) p.setImage(all[(index() + step + all.length) % all.length].id)
  }
  function show(id: string, el?: HTMLElement) {
    origin = el
    setPlaying(false)
    setChrome(true)
    setQuotes(firstCut(id) != null)
    p.setImage(id)
    requestAnimationFrame(() => viewer?.focus({ preventScroll: true }))
  }
  function toggle() {
    const old = p.image
    if (!old) return
    if (part() === 4 && starred(old)) {
      if (roll().length > 1) move(1)
      else p.setImage('')
    }
    p.favorite(old)
  }
  function arrow(e: KeyboardEvent) {
    if (e.target instanceof HTMLSelectElement) return
    if (!p.image || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    } else if (e.key.toLowerCase() === 'h') setChrome((v) => !v)
    else if (e.key.toLowerCase() === 'z') {
      scale(zoom() === 1 ? 2.35 : 1)
      setChrome(true)
    } else if (e.key.toLowerCase() === 's' && !e.repeat) toggle()
    else if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault()
      scale(1)
      setPlaying((v) => !v)
    }
  }
  window.addEventListener('keydown', arrow)
  onCleanup(() => window.removeEventListener('keydown', arrow))
  createEffect(
    () => [p.image, playing()] as const,
    ([image, auto]) => {
      if (!image) {
        if (!recent) return
        const button = grid.querySelector<HTMLElement>('button[data-art="' + recent + '"]:not(:disabled)')
        const target = button ?? (origin?.isConnected ? origin : field)
        target.focus({ preventScroll: true })
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        origin = undefined
        recent = ''
        return
      }
      recent = image
      if (!auto) return
      const timer = window.setInterval(() => {
        if (!document.hidden) move(1)
      }, 6800)
      return () => window.clearInterval(timer)
    },
  )
  createEffect(
    () => p.image,
    () => {
      scale(1)
      setCut(undefined)
    },
  )
  function trackFilm(film: HTMLDivElement) {
    function center() {
      if (!film.clientWidth) return
      const frame = film.querySelector<HTMLElement>('[aria-pressed=true]')
      if (frame) film.scrollLeft = frame.offsetLeft - (film.clientWidth - frame.offsetWidth) / 2
    }
    const watch = new ResizeObserver(center)
    watch.observe(film)
    onCleanup(() => watch.disconnect())
    createEffect(
      () => p.image,
      () => {
        const id = requestAnimationFrame(center)
        return () => cancelAnimationFrame(id)
      },
    )
  }
  function nextTake(n: number) {
    if (scenes().length) setCut((cut() + n + scenes().length) % scenes().length)
  }
  return (
    <>
      <div inert={!!p.image} class="gallery-page">
        <div class="gallery-filter">
          <div>
            <For each={['全部', '上篇', '下篇', '尾声', '星标']}>
              {(name, i) => (
                <button aria-pressed={part() === i() ? 'true' : 'false'} onClick={() => switchPart(i())}>
                  <Show when={i() === 4}>
                    <Icon name="star" />
                  </Show>
                  {name}
                </button>
              )}
            </For>
          </div>
          <button
            class="missing"
            aria-pressed={preview() ? 'true' : 'false'}
            onClick={() => setPreview((v) => !v)}
          >
            <Icon name={preview() ? 'check' : 'lock'} />
            显示空位
          </button>
          <small aria-live="polite">
            已收集　<b>{pad(roll().length)}</b> / {pad(visible().length)}
          </small>
        </div>
        <div class="gallery-find" role="search" aria-label="查找回忆">
          <select
            aria-label="按章节或失物簿查找"
            value={shelf()}
            onChange={(e) => setShelf(e.currentTarget.value)}
          >
            <option value="">所有章节</option>
            <Show when={choices().leaves.length}>
              <optgroup label="失物簿">
                <option value="lost">失物簿 · 全部</option>
                <For each={choices().leaves}>
                  {(e) => <option value={'lost' + e.chapter}>{e.title}</option>}
                </For>
              </optgroup>
            </Show>
            <Show when={choices().chapters.length}>
              <optgroup label="按章节（含失物簿）">
                <For each={choices().chapters}>{(ch) => <option value={ch.key}>{ch.text}</option>}</For>
              </optgroup>
            </Show>
            <Show when={choices().endings}>
              <optgroup label="尾声">
                <option value="end1">尾声 · 初见</option>
                <option value="end2">尾声 · 重逢</option>
              </optgroup>
            </Show>
          </select>
          <div>
            <Icon name="search" />
            <input
              ref={field}
              type="search"
              value={query()}
              autocomplete="off"
              aria-label="查找图名、编号或读过的对白"
              placeholder="图名、编号、对白"
              maxlength={80}
              onInput={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.isComposing || p.image) return
                if (e.key === 'Escape' && query()) {
                  e.stopPropagation()
                  e.preventDefault()
                  setQuery('')
                } else if (e.key === 'Enter' && roll().length) {
                  e.preventDefault()
                  const first = grid.querySelector<HTMLButtonElement>('button:not(:disabled)')
                  if (first) {
                    field.blur()
                    first.click()
                  }
                }
              }}
            />
            <Show when={query()}>
              <button
                aria-label="清空搜索词"
                onClick={() => {
                  setQuery('')
                  field.focus()
                }}
              >
                <Icon name="close" />
              </button>
            </Show>
          </div>
        </div>
        <Show when={!part() && !active() && roll().length < slots.length}>
          <p class="gallery-about">
            封面和六张风景明信片随手账附赠。编号按故事顺序排列，打开空位可以查找章节。
          </p>
        </Show>
        <Show when={active()}>
          <div class="gallery-found">
            <span role="status">
              {roll().length ? '找到 ' + roll().length + ' 幅已收集的插画' : '没有匹配的已收集插画'}
            </span>
            <button onClick={reset}>清除筛选</button>
          </div>
        </Show>
        <div class="gallery" ref={grid}>
          <For
            each={preview() ? visible() : roll()}
            fallback={
              <p>
                {active()
                  ? '换个词试试。图名和对白只查找你已经读过的部分。'
                  : part() === 4
                    ? '点开一幅插画，轻触星星，把它留在这里。'
                    : '这段旅程的相纸还是空的。读过的场景会留在这里。'}
              </p>
            }
          >
            {(s) => (
              <button
                disabled={!open(s.id)}
                data-art={s.id}
                aria-label={open(s.id) ? plates[s.id] : label(page(s.id)[0]) + ' 尚未收集'}
                onClick={(e) => show(s.id, e.currentTarget)}
              >
                <Show
                  when={open(s.id)}
                  fallback={
                    <div class="fogged">
                      <Icon name="lock" />
                      <small>{label(page(s.id)[0])}</small>
                    </div>
                  }
                >
                  <Postcard id={s.id} alt={plates[s.id]} />
                  <span>
                    {plates[s.id]}
                    <Show when={starred(s.id)}>
                      <Icon name="star" />
                    </Show>
                  </span>
                </Show>
                <i>{s.ordinal}</i>
              </button>
            )}
          </For>
        </div>
      </div>
      <Show when={p.image}>
        <div
          class={chrome() ? 'viewer' : 'viewer bare'}
          ref={viewer}
          tabindex={-1}
          role="group"
          aria-label="大图　左右键翻页，Z 放大，H 隐藏按钮，S 切换星标"
        >
          <Show keyed when={edition(p.image, portrait(), inscription())}>
            {(file) => (
              <Lens
                id={p.image}
                file={file}
                mark={inscription()}
                zoom={zoom()}
                setZoom={scale}
                hide={() => setChrome((v) => !v)}
                move={move}
              />
            )}
          </Show>
          <div class="viewer-help">
            <button onClick={() => scale(zoom() === 1 ? 2.35 : 1)}>
              {zoom() > 1 ? '还原 · ' + Math.round(zoom() * 100) + '%' : '放大'}
            </button>
            <Show when={still()}>
              <button
                aria-pressed={quotes() ? 'true' : 'false'}
                onClick={() => {
                  scale(1)
                  setPlaying(false)
                  setQuotes((v) => !v)
                }}
              >
                当时的对白
              </button>
            </Show>
            <Show when={verticals.has(p.image)}>
              <button
                class="composition"
                onClick={() => {
                  setPlaying(false)
                  scale(1)
                  reframe()
                }}
              >
                {portrait() ? '看横版' : '看竖版'}
              </button>
            </Show>
            <span>{zoom() > 1 ? '拖动看细节' : '轻触藏起按钮'}</span>
          </div>
          <Show when={quotes() && still()}>
            {(m) => (
              <div class="viewer-caption" data-raised={raised() ? 'yes' : 'no'}>
                <button onClick={() => nextTake(-1)} aria-label="上一处" disabled={scenes().length < 2}>
                  <Icon name="prev" />
                </button>
                <div>
                  <div class="quote-place">
                    <small>
                      {label(m())} · 第 {route.ordinal(m()) + 1} 句　{visibleSender(m())}
                    </small>
                    <Show
                      when={scenes().length > 4}
                      fallback={
                        <small>
                          {cut() + 1}/{scenes().length}
                        </small>
                      }
                    >
                      <label class="quote-jump">
                        <span aria-hidden="true">
                          {cut() + 1}/{scenes().length} ▾
                        </span>
                        <select
                          aria-label="跳到已读对白"
                          value={cut()}
                          onChange={(e) => setCut(Number(e.currentTarget.value))}
                        >
                          <For each={scenes()}>
                            {(row, n) => (
                              <option value={n()}>
                                {n() + 1}　{label(row)} · 第 {route.ordinal(row) + 1} 句　
                                {say(row).text.slice(0, 16)}
                              </option>
                            )}
                          </For>
                        </select>
                      </label>
                    </Show>
                    <button
                      type="button"
                      class="place-caption"
                      aria-label={raised() ? '下移对白' : '上移对白'}
                      onClick={() => setRaised((v) => !v)}
                    >
                      {raised() ? '↓' : '↑'}
                    </button>
                  </div>
                  <p>{say(m()).text}</p>
                </div>
                <button onClick={() => nextTake(1)} aria-label="下一处" disabled={scenes().length < 2}>
                  <Icon name="next" />
                </button>
              </div>
            )}
          </Show>
          <div class="photobar">
            <div aria-live="polite">
              <strong>{plates[p.image]}</strong>
              <small>{description()}</small>
            </div>
            <button
              class="round"
              aria-label="星标"
              aria-pressed={starred(p.image) ? 'true' : 'false'}
              onClick={toggle}
            >
              <Icon name="star" />
            </button>
            <button
              class="round"
              aria-label={playing() ? '暂停轮播' : '自动轮播'}
              disabled={roll().length <= 1}
              onClick={() => {
                scale(1)
                setPlaying((v) => !v)
              }}
            >
              <Icon name={playing() ? 'pause' : 'play'} />
            </button>
            <button class="round" aria-label="关闭大图" onClick={() => p.setImage('')}>
              <Icon name="close" />
            </button>
          </div>
          <Show when={roll().length > 1}>
            <button class="round previous-photo" aria-label="上一张" onClick={() => move(-1)}>
              <Icon name="prev" />
            </button>
            <button class="round next-photo" aria-label="下一张" onClick={() => move(1)}>
              <Icon name="next" />
            </button>
          </Show>
          <div class="filmstrip" ref={trackFilm}>
            <For each={roll()}>
              {(s) => (
                <button
                  data-frame={s.id}
                  aria-label={plates[s.id]}
                  aria-pressed={s.id === p.image ? 'true' : 'false'}
                  onClick={() => p.setImage(s.id)}
                >
                  <Postcard id={s.id} />
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
    </>
  )
}
