// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, For, Show } from 'solid-js'
import { RainModel } from './labs/firstModel'
import './receipt.css'

const signed = (g: number, digits = 4) => (g < 0 ? '−' : '+') + Math.abs(g).toFixed(digits)

export function FirstReceipt(p: { i: number; quiet: () => void }) {
  const first = RainModel.firstReceipt()
  const second = RainModel.firstReceipt(2)
  const next = () => p.i >= 143
  const rows = () => (next() ? second : first)
  const [read, setRead] = createSignal<{ i: number; count: number }>()
  const [clean, clear] = createSignal(false)
  const end = () => (read()?.i === p.i ? read()!.count : p.i === 140 ? 2 : 4)
  const current = createMemo(() => rows()[end() - 1])
  const stale = () => next() && !clean()
  const previous = first[3].sum
  const sum = () => current().sum + (stale() ? previous : 0)
  return (
    <section class="sea-paper ledger-slip" aria-label="训练小票">
      <div class="sea-sheet first-receipt" data-stale={String(stale())}>
        <header>第{next() ? '二' : '一'}步　·　给句号打分的第一个权重</header>
        <span class="receipt-row">
          <span>点一句，算到这里</span>
          <span>位置数</span>
          <span>梯度贡献</span>
        </span>
        <div class="sum-slip">
          <For each={rows()}>
            {(entry, k) => (
              <button
                type="button"
                class="receipt-row"
                aria-pressed={end() === k() + 1 ? 'true' : 'false'}
                data-counted={String(k() < end())}
                onClick={() => {
                  p.quiet()
                  setRead({ i: p.i, count: k() + 1 })
                }}
              >
                <span>{entry.line}</span>
                <span>{entry.count}</span>
                <span>{signed(entry.part)}</span>
              </button>
            )}
          </For>
        </div>
        <output aria-live="polite">
          <Show when={stale()}>含旧账 {signed(previous)}　</Show>
          {signed(sum())} ÷ {current().positions} ≈ {signed(sum() / current().positions, 5)}
        </output>
        <Show when={next()} fallback={<small>末尾的换行也占一格。数值取近似。</small>}>
          <div class="paper-choices">
            <button
              type="button"
              aria-pressed={clean() ? 'true' : 'false'}
              onClick={() => {
                p.quiet()
                clear(!clean())
              }}
            >
              {clean() ? '试试不清零' : '清掉上一步的梯度'}
            </button>
            <small>{stale() ? '上一步的梯度还在。' : '只算这一步。'}</small>
          </div>
        </Show>
      </div>
    </section>
  )
}
