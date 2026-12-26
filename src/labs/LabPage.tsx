// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal } from 'solid-js'
import type { JSX } from '@solidjs/web'
import './labPage.css'

// Only mark actions that review the player's own work. In a bonus story the
// highlighted button may run a demonstration, which must remain opt-in.
export const hintKey = { 'aria-keyshortcuts': 'H', title: '提示 (H)' }
export const confirmKey = { 'aria-keyshortcuts': 'Control+Enter Meta+Enter', title: '确认这一步 (Ctrl / ⌘ + Enter)' }

// A worksheet, feedback and a row of actions share the height of the dialog.
// Only the first two are scrollports. No floating button can cover an answer.
export function LabPage(props: { children: JSX.Element }) {
  let page!: HTMLDivElement, view!: HTMLDivElement, leaf!: HTMLDivElement, bar!: HTMLSpanElement
  const [bottom, atEnd] = createSignal(false)
  function sync() {
    if (!view?.isConnected) return
    const fullHeight = page.clientHeight
    // Compare with the space we'd have WITHOUT the page-turn button. Otherwise
    // the button can keep itself visible when the last few lines disappear.
    const overflow = view.scrollHeight - fullHeight > 1
    const state = String(overflow)
    if (page.dataset.turn !== state) page.dataset.turn = state
    if (!overflow) return
    const top = Math.max(0, view.scrollTop)
    const height = view.clientHeight
    const total = view.scrollHeight
    atEnd(top + height >= total - 2)
    bar.style.width = Math.min(100, ((top + height) / total) * 100) + '%'
  }
  createEffect(
    () => true,
    () => {
      const watch = new ResizeObserver(sync)
      watch.observe(page)
      watch.observe(view)
      watch.observe(leaf)
      sync()
      return () => watch.disconnect()
    },
  )
  function turn() {
    view.scrollTo({
      top: bottom() ? 0 : view.scrollTop + Math.max(32, view.clientHeight * 0.78),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <div class="lab-page" ref={page} data-turn="false">
      <div class="lab-viewport" ref={view} onScroll={sync} tabindex={0} role="region" aria-label="实验内容">
        <div class="lab-leaf" ref={leaf}>
          {props.children}
        </div>
      </div>
      <button type="button" class="lab-turn" onClick={turn}>
        <i aria-hidden="true">
          <span ref={bar} />
        </i>
        {bottom() ? '回到开头 ↑' : '往下看 ↓'}
      </button>
    </div>
  )
}

// A second hint expands in place. A fresh reply should always begin at the
// top even if a player just scrolled to the end of a long, expanded hint.
export function LabReply(props: { class: string; children: JSX.Element; message: string }) {
  let reply!: HTMLDivElement
  createEffect(
    () => props.message,
    () => {
      if (reply) reply.scrollTop = 0
    },
  )
  const reveal = (e: Event) => {
    const note = e.target
    if (note instanceof HTMLDetailsElement && note.open)
      reply.scrollTop = note.getBoundingClientRect().top - reply.getBoundingClientRect().top + reply.scrollTop
  }
  createEffect(
    () => true,
    () => {
      reply.addEventListener('toggle', reveal, true)
      return () => reply.removeEventListener('toggle', reveal, true)
    },
  )
  return (
    <div class={props.class + ' lab-reply'} ref={reply} aria-live="polite" aria-atomic="true">
      {props.children}
    </div>
  )
}

export function readFromTop(root: HTMLElement) {
  requestAnimationFrame(() => {
    if (!root?.isConnected) return
    const page = root.querySelector<HTMLElement>('.lab-viewport')
    if (page) page.scrollTop = 0
    const start = page ?? root
    start.focus({ preventScroll: true })
  })
}
