// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, For, Show } from 'solid-js'
import './seawindow.css'

// A moving cut through six fixed posts. They are painted as separate pieces
// so the count still works when the sides of the background crop on a phone.
function Posts() {
  return (
    <svg viewBox="0 0 300 520" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M-2 131Q76 131 150 98Q224 131 302 131M-2 67Q75 67 151 32Q225 67 302 67"
        fill="none"
        stroke="#18325c"
        stroke-width="2.4"
      />
      <path d="M-2 69Q75 69 151 34Q225 69 302 69" fill="none" stroke="#ddceba" stroke-width="0.85" />
    </svg>
  )
}

const words = Array.from('雨停了就回家')
export function SeaWindow(p: { i: number; typed: number; quiet: () => void; motion: boolean }) {
  const [manual, choose] = createSignal<{ line: number; first: number }>()
  const [ticked, tick] = createSignal(0)
  const byWord = () => p.i >= 66
  const last = () => (byWord() ? 3 : 2)
  // When typing is off or the whole line was revealed at once, keep the
  // rhythm of the passing train. Stepping by hand cancels it immediately.
  createEffect(
    () => p.i === 58 && p.motion,
    (enabled) => {
      if (!enabled) {
        tick(0)
        return
      }
      const a = setTimeout(() => tick(1), 820)
      const b = setTimeout(() => tick(2), 1650)
      return () => {
        clearTimeout(a)
        clearTimeout(b)
      }
    },
  )
  const first = () => {
    const m = manual()
    if (m?.line === p.i) return m.first
    if (p.i === 57 || p.i === 66 || p.i === 67) return 0
    if (p.i === 58 && p.motion) return Math.min(ticked(), Math.max(0, Math.floor((p.typed - 1) / 6)))
    return last()
  }
  function move(d: number) {
    p.quiet()
    choose({ line: p.i, first: Math.min(last(), Math.max(0, first() + d)) })
  }
  const triple = () => (byWord() ? words : ['1', '2', '3', '4', '5']).slice(first(), first() + 3)
  return (
    <>
      <div class="carriage-pane" aria-hidden="true">
        <div class="copper-track" style={{ transform: 'translateX(' + (-first() * 100) / 3 + '%)' }}>
          <For each={words}>
            {(c, j) => (
              <div class="catenary">
                <Posts />
                <span class="post">
                  <i />
                  <b />
                </span>
                <span class="insulator" />
                <Show when={p.i !== 57}>
                  <span class="enamel">{byWord() ? c : j() + 1}</span>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
      <Show when={p.i >= 58 && p.i !== 67}>
        <div class="ride-handle" aria-label="车窗" role="group">
          <button type="button" disabled={first() === 0} onClick={() => move(-1)} aria-label="向前回看一格">
            ‹
          </button>
          <span role="status" aria-live="polite">
            {triple().join('　')}
          </span>
          <button type="button" disabled={first() === last()} onClick={() => move(1)} aria-label="向后读一格">
            ›
          </button>
        </div>
      </Show>
    </>
  )
}
