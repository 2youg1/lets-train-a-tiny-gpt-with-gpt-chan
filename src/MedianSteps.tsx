// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { For, Show, createMemo, createSignal } from 'solid-js'
import { median, walkTimes } from './content/recordBook'
import './median.css'

type Props = { i: number; quiet: () => void }
export function MedianSteps(p: Props) {
  const [picked, collect] = createSignal<number[]>([])
  const [late, delay] = createSignal<number>(walkTimes[3])
  const [fifth, extra] = createSignal(false)
  const [hint, tell] = createSignal('')
  const sorting = () => p.i === 74
  const tryIt = () => p.i >= 76
  const times = createMemo(() => {
    const base: number[] = [...walkTimes]
    if (tryIt()) {
      base[3] = late()
      if (fifth()) base.push(21)
    }
    return base
  })
  const sorted = createMemo(() => [...times()].sort((a, b) => a - b))
  const path = () => (sorting() ? picked() : sorted())
  const complete = () => !sorting() || path().length === times().length
  const pair = () => path().length % 2 === 0
  const middle = (j: number) => complete() && Math.abs(j - (path().length - 1) / 2) <= 0.5
  const mean = () => Number((times().reduce((a, b) => a + b, 0) / times().length).toFixed(2))
  function insert(t: number) {
    p.quiet()
    if (picked().includes(t)) return
    if (t !== sorted()[picked().length]) {
      tell('还有更短的一趟。先找找。')
      return
    }
    collect((s) => [...s, t])
    tell('')
  }
  return (
    <section class="sea-paper first-walk" aria-label="从车站上山的时间">
      <div class="sea-sheet walk-notes">
        <header>车站 → 天文台　·　{times().length} 趟，单位为分</header>
        <Show when={sorting()}>
          <div class="paper-choices">
            <For each={walkTimes}>
              {(t) => (
                <button
                  type="button"
                  onClick={() => insert(t)}
                  aria-label={'排入 ' + t + ' 分钟'}
                  disabled={picked().includes(t)}
                >
                  {t}
                </button>
              )}
            </For>
          </div>
        </Show>
        <div class="clock-pieces">
          <For each={times()}>
            {(_, j) => <span data-mid={String(middle(j()))}>{path()[j()] ?? '　'}</span>}
          </For>
        </div>
        <output aria-live="polite">
          <Show when={complete()} fallback={hint() || '从最短的一趟开始点。'}>
            {pair()
              ? '(' + path()[1] + ' ＋ ' + path()[2] + ') ÷ 2 ＝ ' + median(path())
              : '正中间是 ' + median(path()) + ' 分钟'}
          </Show>
        </output>
        <Show
          when={!sorting()}
          fallback={
            <div class="paper-choices">
              <button
                type="button"
                onClick={() => {
                  p.quiet()
                  collect([])
                  tell('')
                }}
              >
                重排
              </button>
              <button
                type="button"
                onClick={() => {
                  p.quiet()
                  collect(sorted())
                  tell('')
                }}
              >
                帮我排好
              </button>
            </div>
          }
        >
          <div class="walk-results">
            <span>
              平均数　<b>{mean()}</b>
            </span>
            <span>
              中位数　<b>{median(path())}</b>
            </span>
          </div>
          <Show when={tryIt()}>
            <label>
              第 4 趟
              <input
                type="range"
                aria-label="假设第四趟用时"
                step={1}
                {...railProps(22, 90, late())}
                onInput={(e) => {
                  p.quiet()
                  delay(+e.currentTarget.value)
                }}
              />
              <b>{late()} 分</b>
            </label>
            <div class="paper-choices">
              <button
                type="button"
                aria-pressed={fifth() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  extra(!fifth())
                }}
              >
                {fifth() ? '回到四趟' : '再走一趟 · 21 分'}
              </button>
              <button
                type="button"
                onClick={() => {
                  p.quiet()
                  extra(false)
                  delay(walkTimes[3])
                }}
              >
                还原
              </button>
            </div>
            <small>只试算，原始记录一张也不丢。</small>
          </Show>
        </Show>
      </div>
    </section>
  )
}
