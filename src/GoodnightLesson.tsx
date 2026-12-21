// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, For, Show } from 'solid-js'
import { RainModel, vocab, width } from './labs/firstModel'
import { onTheTable, candidates } from './labs/firstSampling'
import './goodnight.css'

type Props = { i: number; quiet: () => void }
const pct = (x: number) => (100 * x).toFixed(1) + '%'
const inputs = ['晚安', '明天', '我想']
const openers = ['晚安', '晚安，', '晚安啦']

function Untrained(p: Props) {
  const fresh = new RainModel()
  const [which, choose] = createSignal(0)
  const [cursor, move] = createSignal(3)
  const view = createMemo(() => fresh.readout(inputs[which()]))
  const peak = createMemo(() => Math.max(...view().scores.map(Math.abs)))
  const token = () => (cursor() ? vocab[cursor()] : '换行')
  return (
    <section class="insert" data-prop="output">
      <div class="crt raw-scores">
        <div class="raw-openings">
          <For each={inputs}>
            {(prefix, index) => (
              <button
                type="button"
                aria-pressed={which() === index() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  choose(index())
                }}
              >
                {prefix}
              </button>
            )}
          </For>
        </div>
        <div class="raw-header">
          未训练　·　{width} 个数 → {vocab.length} 个分数
        </div>
        <div class="raw-scan">
          <div class="score-glyphs" aria-hidden="true">
            <For each={vocab}>
              {(ch, j) => (
                <span data-current={String(j() === cursor())}>
                  <i
                    data-low={String(view().scores[j()] < 0)}
                    style={{ height: (Math.abs(view().scores[j()]) / peak()) * 47 + '%' }}
                  />
                </span>
              )}
            </For>
          </div>
          <input
            type="range"
            min="0"
            max={vocab.length - 1}
            step="1"
            aria-label="查看字表中的分数"
            aria-valuetext={token() + '，分数 ' + view().scores[cursor()].toFixed(3)}
            value={cursor()}
            onInput={(e) => {
              p.quiet()
              move(e.currentTarget.valueAsNumber)
            }}
          />
        </div>
        <output aria-live="polite">
          {cursor()}「{token()}」 {view().scores[cursor()].toFixed(3)}
          <Show when={p.i >= 240}> → {pct(view().probabilities[cursor()])}</Show>
        </output>
      </div>
    </section>
  )
}

function Notes(p: Props) {
  const [prefix, pick] = createSignal(p.i === 269 ? 2 : 0)
  const [tenths, adjust] = createSignal(10)
  const start = () => openers[prefix()]
  const temp = () => tenths() / 10
  const heating = () => p.i >= 253
  const valid = createMemo(() => onTheTable.filter((text) => text.startsWith(start())))
  const parts = createMemo(() =>
    candidates(start(), temp()).map(({ ch, prob }) => {
      const count = valid().filter((text) => text[start().length] === ch).length
      return { ch, prob, count }
    }),
  )
  return (
    <section class="sea-paper kettle-lesson" data-study="prefix">
      <div class="sea-sheet more-letters">
        <header>纸条计数器　·　选一个开头</header>
        <div class="paper-choices">
          <For each={openers}>
            {(label, k) => (
              <button
                type="button"
                aria-pressed={k() === prefix() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  pick(k())
                }}
              >
                {label}
              </button>
            )}
          </For>
        </div>
        <Show
          when={heating()}
          fallback={
            <div class="small-eight">
              <For each={onTheTable}>
                {(text) => (
                  <span data-match={String(text.startsWith(start()))}>
                    {text.startsWith(start()) ? start() : ''}
                    <b>{text.startsWith(start()) ? text[start().length] : ''}</b>
                    {text.startsWith(start()) ? text.slice(start().length + 1) : text}
                  </span>
                )}
              </For>
            </div>
          }
        >
          <div class="walk-x">
            <label for="counter-temp">温度 {temp().toFixed(1)}</label>
            <input
              type="range"
              min="3"
              max="20"
              id="counter-temp"
              step="1"
              value={tenths()}
              aria-valuetext={temp().toFixed(1)}
              onInput={(e) => {
                p.quiet()
                adjust(e.currentTarget.valueAsNumber)
              }}
            />
          </div>
        </Show>
        <div class="next-letters">
          <For each={parts()}>
            {(v) => (
              <div>
                <span>「{v.ch}」</span>
                <span>
                  {v.count} / {valid().length}
                </span>
                <span>
                  <i style={{ width: 100 * v.prob + '%' }} />
                </span>
                <span>{pct(v.prob)}</span>
              </div>
            )}
          </For>
        </div>
        <Show when={heating()}>
          <output>
            {parts().length === 1
              ? '只有一种接法，怎么调都是 100%。'
              : '取次数的自然对数作分数，除以温度再做 softmax。'}
          </output>
        </Show>
      </div>
    </section>
  )
}

export function GoodnightLesson(p: Props) {
  return (
    <>
      <Show when={p.i >= 238 && p.i <= 241}>
        <Untrained {...p} />
      </Show>
      <Show when={(p.i >= 247 && p.i <= 251) || (p.i >= 253 && p.i <= 255) || p.i === 269}>
        <Notes {...p} />
      </Show>
    </>
  )
}
