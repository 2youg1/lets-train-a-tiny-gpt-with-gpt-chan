// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createEffect, createSignal, For } from 'solid-js'
import { blockInk, firstBlock, phases, phrases } from './blockInk'
import { width } from './labs/firstModel'
import './fourPlaces.css'

export function FourPlaces(p: { i: number; quiet: () => void }) {
  const [spot, store] = createSignal<{ i: number; phrase: number; phase: number }>()
  const [column, move] = createSignal(0)
  const phrase = () => (spot()?.i === p.i ? spot()!.phrase : firstBlock(p.i)[0])
  const phase = () => (spot()?.i === p.i ? spot()!.phase : firstBlock(p.i)[1])
  let target!: HTMLDivElement
  createEffect(
    () => [phrase(), phase(), column()] as const,
    ([q, s, c]) => target.replaceChildren(blockInk(q, s, c)),
  )
  function pick(q: number, s: number) {
    p.quiet()
    store({ i: p.i, phrase: q, phase: s })
  }
  return (
    <div class="sea-sheet four-places">
      <div class="matrix-switch">
        <For each={phrases}>
          {(text, j) => (
            <button
              type="button"
              aria-pressed={phrase() === j() ? 'true' : 'false'}
              onClick={() => pick(j(), phase())}
            >
              {text}
            </button>
          )}
        </For>
      </div>
      <div class="block-values" ref={target} />
      <label>
        <span>查数值</span>
        <input
          aria-label="查第几列"
          type="range"
          step="1"
          {...railProps(1, width, column() + 1)}
          onInput={(e) => {
            p.quiet()
            move(e.currentTarget.valueAsNumber - 1)
          }}
        />
        <span>蓝正　橙负</span>
      </label>
      <div class="matrix-switch">
        <For each={phases}>
          {(item, j) => (
            <button
              type="button"
              aria-pressed={phase() === j() ? 'true' : 'false'}
              onClick={() => pick(phrase(), j())}
            >
              {item}
            </button>
          )}
        </For>
      </div>
    </div>
  )
}
