// SPDX-License-Identifier: MPL-2.0
import { For, Show, createSignal } from 'solid-js'
import './forecast.css'

// The paper underneath the problem is turned over at 62. Let the player
// switch between two possible answers. The next experiment starts on rain.
type Lesson = { i: number; quiet: () => void }
const weather = ['雨', '雪']
export function Forecast(p: Lesson) {
  const [other, flip] = createSignal(1)
  const open = () => p.i === 62
  const target = () => (open() ? other() : Number(p.i > 62))
  const mark = (k: number) => {
    p.quiet()
    flip(k)
  }
  return (
    <div class="first-slate">
      <div class="blackboard">
        <Show when={p.i < 58}>
          <svg class="chalk-lines" viewBox="0 0 360 100" aria-hidden="true" fill="none" stroke="currentColor">
            <path d="M20 31Q156 28 340 31M20 85Q139 84 339 86" />
          </svg>
        </Show>
        <Show when={p.i >= 57}>
          <div class="tomorrow">
            明天还会下
            <Show when={open()} fallback={<b>{weather[target()]}</b>}>
              <For each={weather}>
                {(ch, k) => (
                  <button
                    type="button"
                    aria-pressed={target() === k() ? 'true' : 'false'}
                    aria-label={'原文是' + ch}
                    onClick={() => mark(k())}
                  >
                    {ch}
                  </button>
                )}
              </For>
            </Show>
          </div>
        </Show>
        <Show when={p.i >= 58}>
          <table aria-label="两份预报">
            <thead>
              <tr>
                <th></th>
                <th>雨</th>
                <th>雪</th>
              </tr>
            </thead>
            <tbody>
              <For
                each={[
                  [51, 49],
                  [99, 1],
                ]}
              >
                {(row, j) => (
                  <Show when={p.i >= 59 + j()}>
                    <tr>
                      <th>{j() === 0 ? '甲' : '乙'}</th>
                      <For each={row}>{(v, k) => <td data-lit={String(k() === target())}>{v}%</td>}</For>
                    </tr>
                  </Show>
                )}
              </For>
            </tbody>
          </table>
        </Show>
      </div>
    </div>
  )
}
const sentence = [...'雨停了就回家。']
export function Offset(p: Lesson) {
  const [index, point] = createSignal(0)
  const pair = () => p.i >= 78
  return (
    <div class="first-slate">
      <div class="blackboard double-row">
        <div class="example-prefix" role="status">
          <Show when={p.i >= 78} fallback={'雨停了就回家。'}>
            {sentence.slice(0, index() + 1).join('')}　→　<b>{sentence[index() + 1]}</b>
          </Show>
        </div>
        <Show when={p.i >= 77}>
          <div class="tracks">
            <span>输入</span>
            <For each={sentence.slice(0, -1)}>
              {(ch, j) => (
                <button
                  type="button"
                  aria-label={'读到第' + (j() + 1) + '个字，' + ch}
                  aria-pressed={pair() && j() === index() ? 'true' : 'false'}
                  disabled={!pair()}
                  onClick={() => {
                    p.quiet()
                    point(j())
                  }}
                >
                  {ch}
                </button>
              )}
            </For>
            <Show when={pair()}>
              <span>目标</span>
              <For each={sentence.slice(1)}>
                {(ch, j) => <span data-lit={String(j() === index())}>{ch}</span>}
              </For>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  )
}
