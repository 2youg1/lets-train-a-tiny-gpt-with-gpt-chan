// SPDX-License-Identifier: MPL-2.0
import { For, Show } from 'solid-js'
import type { EntryBook } from './content/messages'
import { Icon } from './icons'
import './correspondence.css'

function Statement(p: { text: string; cutoff: number }) {
  const split = () => p.text.indexOf(' print(')
  const at = () => Math.min(p.cutoff, split())
  const n = () => Math.max(0, p.cutoff - split())
  return (
    <>
      {p.text.slice(0, at())}
      <span class="unspoken">{p.text.slice(at(), split())}</span>
      <span class="indent">
        {p.text.slice(split(), split() + n())}
        <span class="unspoken">{p.text.slice(split() + n())}</span>
      </span>
    </>
  )
}
function Whale() {
  return (
    <svg viewBox="0 0 48 36" class="whale" aria-hidden="true">
      <path
        fill="currentColor"
        d="M30 19c5 .7 7-1 9-5-3-1-6-4-6-8 4 0 7 2 8 6 1-3 3-5 7-5-.5 4-3 7-6 8-1 9-9 16-23 16C7 31 1 25 1 19 1 12 8 8 16 8c7 0 12 4 14 11Z"
      />
      <path
        d="M4 24q7 6 20 4M16 4q3-5 6-3M13 5Q11 1 8 3"
        fill="none"
        stroke="#fff"
        stroke-width="1.8"
        stroke-linecap="round"
      />
      <circle cx="9" cy="18" r="1.6" fill="#112d48" />
    </svg>
  )
}
export function Correspondence(p: { value: EntryBook; typed: number; label: string }) {
  const current = () => p.value.last
  const split = () => Math.max(0, p.typed - current().prefix)
  return (
    <div class="message-frame" data-kind={p.value.kind}>
      <div class="byline">
        <Show when={!p.value.local} fallback={<Icon name={p.value.kind === 'source' ? 'book' : 'star'} />}>
          <Whale />
        </Show>
        <span>{p.value.name}</span>
        <i />
        <Show when={p.value.low}>
          <small class="low-charge">
            6% <b />
          </small>
        </Show>
      </div>
      <div class="messages">
        <For each={p.value.history}>
          {(row) => (
            <div class="bubble" data-mine={String(row.mine)}>
              <Show when={p.value.kind === 'source'} fallback={row.text}>
                <Statement text={row.text} cutoff={row.text.length} />
              </Show>
            </div>
          )}
        </For>
        <div class="bubble words" data-mine={String(current().mine)} aria-label={p.label}>
          <Show
            when={p.value.kind === 'source'}
            fallback={
              <>
                {current().text.slice(0, split())}
                <span class="unspoken">{current().text.slice(split())}</span>
              </>
            }
          >
            <Statement text={current().text} cutoff={split()} />
          </Show>
        </div>
      </div>
    </div>
  )
}
