// SPDX-License-Identifier: MPL-2.0
import { createSignal, createMemo, For, Show } from 'solid-js'
import { RainModel, vocab, contextLength, width } from './labs/firstModel'
import { answer } from './content/recollections'
import type { Mark } from './book'
import './receipt.css'

export function ParameterSheet(p: { mark: Mark; quiet: () => void }) {
  const clue = answer(p.mark.trail, 'parts')
  const focus = [0, 2, 1][clue] ?? 0
  const [chosen, choose] = createSignal<number>()
  const model = new RainModel()
  const costs = model.inventory()
  const entries = [
    ['字的嵌入', vocab.length + ' × ' + width, '给每个字一行数。先查字，取出那一行。'],
    ['位置', contextLength + ' × ' + width, '每个位置一行数，跟字的那一行相加。'],
    ['注意力', '4 × 12 × 12', '查询、键、值，再算上最后的输出投影。'],
    ['前馈', '12 × 24 ＋ 24 × 12', '扩到二十四个数，再收回十二个。'],
    ['读出', width + ' × ' + vocab.length, '十二个数，算出四十一个分数。'],
  ]
  const seen = createMemo(() =>
    entries.map((_, j) => j === focus || p.mark.i >= (j < 2 ? 182 : j === 2 ? 183 : 184)),
  )
  const total = createMemo(() => costs.reduce((n, c, j) => n + (seen()[j] ? c : 0), 0))
  const row = () => chosen() ?? (p.mark.i === 183 ? 2 : p.mark.i === 184 ? 3 : focus)
  const done = () => total() === model.count
  return (
    <section class="sea-paper" aria-label="参数清单">
      <div class="sea-sheet parts-list">
        <header>雨夜　001　·　点一行，看看它管什么</header>
        <div class="bill">
          <For each={entries}>
            {(item, k) => (
              <button
                type="button"
                disabled={!seen()[k()]}
                aria-pressed={row() === k() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  choose(k())
                }}
              >
                <span>{item[0]}</span>
                <span>{seen()[k()] ? item[1] : '· · ·'}</span>
                <span>{seen()[k()] ? costs[k()] : '—'}</span>
              </button>
            )}
          </For>
        </div>
        <div class="bill-strip" aria-hidden="true">
          <For each={costs}>
            {(cost, k) => (
              <span
                style={{ flex: String(cost) }}
                data-seen={String(seen()[k()])}
                data-chosen={String(row() === k())}
              />
            )}
          </For>
        </div>
        <strong>
          {done() ? '合计' : '已核对'}　{total().toLocaleString('en-US')}
          <Show when={!done()}> ／ {model.count.toLocaleString('en-US')}</Show>
        </strong>
        <output aria-live="polite">{entries[row()][2]}</output>
      </div>
    </section>
  )
}
