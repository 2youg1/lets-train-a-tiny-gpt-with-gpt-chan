// SPDX-License-Identifier: MPL-2.0
import { For, Show } from 'solid-js'
import { asset } from '../media'
import { pct } from './firstKit'
import { candidates, onTheTable, type sampleLetter } from './firstSampling'
import './samplingDesk.css'

type Line = ReturnType<typeof sampleLetter>
// The coloured strips use the same order and probabilities as the sampler.
// Keep the previous distribution under the needle until the next draw.
export function SamplingDesk(p: {
  text: string; outcome: Line; temp: number; count: number; locked: boolean
  draw: () => void; reset: () => void
}) {
  const complete = () => p.text.endsWith('。')
  const last = () => p.outcome.trace[p.count - 1]
  const remaining = () => onTheTable.filter(s => s.startsWith(p.text))
  const next = () => candidates(p.text, p.temp)
  const then = () => last() ? candidates(p.text.slice(0, -1), p.temp) : []
  function spectrum(list: typeof next) {
    return <div class="sampling-bar" aria-hidden="true">
      <For each={list()}>{item =>
        <i style={{width: item.prob * 100 + '%'}} />
      }</For>
    </div>
  }
  function draw(e: MouseEvent) {
    const lastStep = p.count + 1 === p.outcome.trace.length
    const root = e.currentTarget instanceof Element ? e.currentTarget.closest('.fl-lab') : null
    p.draw()
    // A completed draw disables this button. Leave keyboard focus inside
    // the exercise without submitting or drawing again on key repeat.
    if (!e.detail && lastStep) requestAnimationFrame(() => {
      root?.querySelector<HTMLElement>('.sampling-paper')?.focus({ preventScroll: true })
    })
  }
  return (
    <section class="sampling-desk" aria-label="续写纸条">
      <div class="sampling-paper" tabindex={-1} style={{ '--paper': 'url("' + asset('/art/hushletter.webp') + '")' }}>
        <div class="fl-output" role="status">{p.text}</div>
        <div class="sampling-copies" aria-label={'前文相同的纸条还有 ' + remaining().length + ' 张'}>
          {onTheTable.map(s => <i aria-hidden="true" data-retained={String(s.startsWith(p.text))} />)}
          <span>{remaining().length} / 8</span>
        </div>
      </div>
      <div class="sampling-machine">
        <div class="sampling-wheel">
          <Show when={!complete()} fallback={<span>句号落下来了。重写会换一组抽签用的数。</span>}>
            <div class="sampling-legend" aria-label="下一个字的概率">
              <For each={next()}>{v => <span><b>{v.ch}</b> {pct(v.prob)}</span>}</For>
            </div>
            {spectrum(next)}
          </Show>
        </div>
        <div class="sampling-buttons">
          <button type="button" disabled={complete() || p.locked} onClick={draw}>抽下一个字</button>
          <button type="button" class="fl-quiet" onClick={p.reset}>重写一封</button>
        </div>
        <Show when={last()} keyed fallback={<small>八张纸条都以「晚安」开头。抽一个字，看看还剩几张对得上。</small>}>
          {v => (
            <div class="sampling-proof" aria-live="polite">
              <div class="sampling-needle">
                {spectrum(then)}
                <i aria-hidden="true" style={{left:v.draw * 100 + '%'}}/>
              </div>
              <small class="fl-draws">第 {p.count} 抽　落在「{v.ch}」　当时占 {pct(v.prob)}</small>
            </div>
          )}
        </Show>
      </div>
      <details class="sampling-review">
        <summary>核对八张纸条与抽签记录</summary>
        <div>
          {onTheTable.map(s => <span data-matched={String(s.startsWith(p.text))}>
            {s.startsWith(p.text) ? '✓' : '×'} {s}
          </span>)}
        </div>
        <Show when={p.count > 0}>
          <div>
            <For each={p.outcome.trace.slice(0, p.count)}>{(v, i) =>
              <span>第 {i() + 1} 抽　「{v.ch}」 {pct(v.prob)}</span>
            }</For>
          </div>
        </Show>
      </details>
    </section>
  )
}
