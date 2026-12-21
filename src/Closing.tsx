// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, onCleanup, Show } from 'solid-js'
import { chapter, type Mark } from './book'
import { Credits } from './Credits'
import { Icon } from './icons'
import { trainingInfo } from './labs/keepsake'
import { download } from './media'
import './closing.css'

type ClosingProps = {
  mark: Mark
  track: string
  model?: string
  home: () => void
  revisit: () => void
}

// In the first ending the route continues out of sight. In the second
// the two tracks dissolve into a little sunset reflected on the sea.
function Linework(p: { first: boolean }) {
  return (
    <svg viewBox="0 0 204 42" fill="none" stroke="currentColor" aria-hidden="true" class="end-mark">
      <Show
        when={p.first}
        fallback={
          <>
            <path d="M4 25h196M53 30h50m6 0h36m-67 5h44m-28 5h12M82 25a20 20 0 0 1 40 0" />
            <path
              fill="currentColor"
              stroke="none"
              d="M91 25a11 11 0 0 1 22 0M48 10q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M157 6q0 5 4 6-4 1-4 6 0-5-4-6 4-1 4-6"
            />
          </>
        }
      >
        <path d="M2 25h61c23 0 24-17 42-17h97M2 30h61c23 0 24-17 42-17h97" />
        <circle cx="39" cy="27.5" r="5" fill="currentColor" />
        <circle cx="150" cy="10.5" r="5" fill="currentColor" />
        <path d="m98 32 16 0m5 0h4m6 0h2" stroke-linecap="round" />
      </Show>
    </svg>
  )
}
export function Closing(p: ClosingProps) {
  const first = () => p.mark.lap === 1
  const [bare, setBare] = createSignal(false)
  const [leaf, setLeaf] = createSignal<'credit' | 'letter'>('credit')
  const note = createMemo(() => trainingInfo(p.model))
  let book!: HTMLDialogElement
  let eye!: HTMLButtonElement
  function page(leaf: 'credit' | 'letter') {
    setLeaf(leaf)
    book.showModal()
    book.scrollTop = 0
  }
  function reveal() {
    setBare(false)
    requestAnimationFrame(() => eye?.focus({ preventScroll: true }))
  }
  function keys(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing || e.repeat || book.open) return
    if (e.key.toLowerCase() === 'h' || (bare() && ['Enter', ' ', 'Escape'].includes(e.key))) {
      e.preventDefault()
      bare() ? reveal() : setBare(true)
    }
  }
  window.addEventListener('keydown', keys)
  onCleanup(() => window.removeEventListener('keydown', keys))
  return (
    <section
      class="closing"
      data-tide={first() ? 'rain' : 'sunset'}
      data-bare={bare() ? 'true' : 'false'}
      aria-label={chapter(p.mark).subtitle}
    >
      <div class="end-card" inert={bare()}>
        <small>{chapter(p.mark).subtitle}</small>
        <h2>{chapter(p.mark).title}</h2>
        <Linework first={first()} />
        <p>{first() ? '这一次，去牵她的手。' : '星期三，连插座也下班了。'}</p>
        <div class="end-actions">
          <Show when={first()}>
            <button class="depart" onClick={p.revisit}>
              重逢之夜
              <Icon name="next" />
            </button>
          </Show>
          <button class={first() ? '' : 'depart'} onClick={p.home}>
            返回标题
            <Show when={!first()}>
              <Icon name="next" />
            </Show>
          </button>
        </div>
        <div class="end-links">
          <button ref={eye} onClick={() => setBare(true)} title="隐藏界面 (H)">
            <Icon name="eye" />
            看尾图
          </button>
          <Show when={note()}>
            <button onClick={() => page('letter')}>
              <Icon name="save" />
              那行字
            </button>
          </Show>
          <button onClick={() => page('credit')}>
            <Icon name="book" />
            制作与许可
          </button>
        </div>
        <span class="end-song">
          <Icon name="note" />
          {p.track}
        </span>
      </div>
      <Show when={bare()}>
        <button class="bare-end" aria-label="返回结局画面" onClick={reveal} />
      </Show>
      <dialog class="end-book" ref={book} aria-label={leaf() === 'credit' ? '制作与许可' : '她念过的那一行'}>
        <form method="dialog">
          <button aria-label="合上">
            <Icon name="close" />
          </button>
        </form>
        <Show when={leaf() === 'letter'} fallback={<Credits />}>
          <Show when={note()}>
            {(v) => (
              <article class="saved-slip">
                <div>星见天文台　／　第 {v().steps} 步</div>
                <h3>她念过的那一行</h3>
                <p class="pencil">「{v().sample}」</p>
                <p>我写了「{v().prompt}」，把后面留给它。</p>
                <p>
                  那天，她从第一个字读起。
                  <br />
                  手指一直划到最右边。
                </p>
                <button
                  onClick={() => {
                    if (p.model && note()) download('raintrain.py', p.model)
                  }}
                >
                  <Icon name="export" />
                  带走这晚的模型 · .py
                </button>
              </article>
            )}
          </Show>
        </Show>
      </dialog>
    </section>
  )
}
