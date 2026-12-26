// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import { createSignal, Show } from 'solid-js'
import { type Lab, py, seq } from './firstKit'
import { asset } from '../media'
import './gradient.css'

const round = (n: number) => +n.toFixed(4)
const gap = (w: number) => Math.abs(w - 3)
const cost = (w: number) => (w - 3) ** 2
const slope = (w: number) => 2 * (w - 3)
const x = (w: number) => (w + 9) * 25
const y = (w: number) => 180 - cost(w) * 1.25
const at = (w: number) => ({ left: x(w) / 6 + '%', top: y(w) / 1.8 + '%' })
const line = (w: number) => {
  const d = 3.2, dy = d * 1.25 * slope(w)
  return 'M' + (x(w)-d*25) + ' ' + (y(w)+dy) + 'l160 ' + (-2*dy)
}
// Move horizontally by Δw, then read the loss at the new w. Following
// the parabola itself would suggest a continuous roll through the minimum.
const guide = (from: number, to: number) =>
  'M' + x(from) + ' ' + y(from) + 'H' + x(to) + 'V' + y(to)
const trail = (points: number[]) => points.slice(1).map((w, i) => guide(points[i], w)).join(' ')
const route = (points: number[]) => points.map(round).join(' → ')
const clampRate = (lr: number) => Math.min(1.1, Math.max(.05, Math.round(lr*20)/20))

type Move = { from: number; to: number; rate: number }

export function gradient(): Lab {
  const [lr, setLr] = createSignal(.1)
  const [steps, change] = createSignal<Move[]>([])
  const [last, remember] = createSignal<number[]>([])
  const path = () => [-3, ...steps().map(({ to }) => to)]
  const w = () => steps().at(-1)?.to ?? -3
  const reached = () => gap(w()) < .1
  const full = () => steps().length >= 3
  const next = () => w() - lr() * slope(w())
  const preview = () => !full() && !reached()
  const sign = () => next() > w() ? '右' : '左'
  let stepButton!: HTMLButtonElement, backButton!: HTMLButtonElement
  function step(e: MouseEvent) {
    if (!preview()) return
    const move = { from: w(), to: next(), rate: lr() }
    change((a) => [...a, move])
    if (!e.detail) requestAnimationFrame(() => {
      if (stepButton?.isConnected && stepButton.disabled) {
        const submit = stepButton.closest('.fl-lab')?.querySelector<HTMLButtonElement>('.fl-confirm')
        const target = reached() && submit ? submit : backButton
        target.focus()
      }
    })
  }
  function restore(e: MouseEvent, restart: boolean) {
    if (restart) remember(path())
    else setLr(steps().at(-1)?.rate ?? lr())
    change((a) => restart ? [] : a.slice(0, -1))
    if (!e.detail) requestAnimationFrame(() => stepButton?.focus())
  }
  const result = () => {
    if (reached()) return '到了。离谷底 ' + round(gap(w())) + ' 格。'
    const n = steps().length
    if (!n) return '起点 −3，谷底在 3。'
    const diff = gap(w()) - gap(steps()[n-1].from)
    if (Math.abs(diff)<1e-8) return '换了边，一样远。'
    return (diff>0 ? '跨过头，远了 ' : '近了 ') + round(Math.abs(diff)) + ' 格。'
  }
  return {
    task: '从 −3 出发。三步内走到离 3 不足 0.1 格的地方。',
    hint: '梯度是 2 × (w − 3)。起点的梯度等于 −12，向右要走 6 格。试试学习率 0.5。',
    view: () => (
      <div class="valley" data-arrived={String(reached())}>
        <div class="valley-reads">
          <span><i>位置 </i>w <strong>{round(w())}</strong></span>
          <span>梯度 <b>{round(slope(w()))}</b></span>
          <span title="损失 (w − 3)²">损失<i> (w − 3)²</i> <b>{round(cost(w()))}</b></span>
        </div>
        <div class="valley-chart" style={{'--hill': 'url("' + asset('/art/hill.webp') + '")'}} role="img" aria-label={
          '损失 (w − 3)²，谷底 3。走过 ' + route(path()) +
          (preview() ? '。下一步向' + sign() + '到 ' + round(next()) : '')}>
          <div class="valley-plot">
            <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="valley-wash" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#79c9cf" stop-opacity=".04" />
                  <stop offset="100%" stop-color="#6a9ec8" stop-opacity=".10" />
                </linearGradient>
              </defs>
              <path class="valley-grid" d="M0 45H600M0 90H600M0 135H600M150 0V180M450 0V180" />
              <path class="valley-floor" d="M300 0V180" />
              <path class="valley-water" d="M0 0Q300 360 600 0V180H0Z" fill="url(#valley-wash)" />
              <path class="valley-curve" d="M0 0Q300 360 600 0" />
              <path class="valley-old" d={trail(last())} />
              <path class="valley-route" d={trail(path())} />
              <path class="valley-slope" d={line(w())} />
              <Show when={preview()}>
                <path class="valley-projection" d={guide(w(),next())} />
              </Show>
            </svg>
            {seq(3).map((i) => (
              <>
                <Show when={last()[i+1] !== undefined}><i class="valley-ghost" style={at(last()[i+1])} /></Show>
                <Show when={steps()[i]}>{(move) => <i class="valley-foot" style={at(move().from)} />}</Show>
              </>
            ))}
            <Show when={preview()}>
              <i class="valley-dot" style={at(next())} />
              <Show when={Math.abs(x(w())-x(next())) > 44}>
                <i class="valley-arrow" data-left={String(next()<w())}
                  style={{left:(x(w())+x(next()))/12+'%',top:y(w())/1.8+'%'}} />
              </Show>
            </Show>
            <Show when={steps().length + 1} keyed>
              {(index) => <i class="valley-light" data-step={index-1} style={at(w())} />}
            </Show>
          </div>
          <div class="valley-labels"><span>−9</span><span>−3</span><em>3</em><span>9</span><span>15</span></div>
        </div>
        <div class="valley-rate">
          <label for="valley-rate">学习率 <b>{lr().toFixed(2)}</b></label>
          <button type="button" aria-label="学习率减少 0.05" disabled={lr() <= .05 || !preview()}
            onClick={() => setLr(clampRate(lr()-.05))}>−</button>
          <input id="valley-rate" type="range" step=".05" {...railProps(.05, 1.1, lr())}
            aria-valuetext={lr().toFixed(2)} disabled={!preview()} onInput={(e) => setLr(clampRate(e.currentTarget.valueAsNumber))} />
          <button type="button" aria-label="学习率增加 0.05" disabled={lr() >= 1.1 || !preview()}
            onClick={() => setLr(clampRate(lr()+.05))}>+</button>
        </div>
        <div class="valley-readback" aria-live="polite">
          <span>{result()}</span>
          <Show when={preview()} fallback={<em>{reached() ? '可以检查了' : '三步走完'}</em>}>
            <span>下步向{sign()} <em>{round(next())}</em></span>
          </Show>
        </div>
        <div class="valley-actions">
          <button type="button" ref={stepButton} class="valley-step" disabled={!preview()}
            onClick={step}>沿坡下一步 <span>{steps().length}/3</span></button>
          <button type="button" ref={backButton} disabled={!steps().length} onClick={(e) => restore(e,false)}>退这一步</button>
          <button type="button" disabled={!steps().length} onClick={(e) => restore(e,true)}>回到起点</button>
        </div>
        <ol class="valley-log" aria-label="每步的学习率和新位置">
          {seq(3).map((i) => (
            <li data-filled={String(!!steps()[i])}>
              <span>0{i+1}</span>
              <Show when={steps()[i]} fallback={<small>未走</small>}>
                {(move) => <div title={'离 3 还有 ' + round(gap(move().to)) + ' 格'}>
                  <small>学习率 {move().rate.toFixed(2)}</small>
                  <b>{round(move().from)} → {round(move().to)}</b>
                </div>}
              </Show>
            </li>
          ))}
        </ol>
        <Show when={last().length}>
          <div class="valley-compare">上次　{route(last())}</div>
        </Show>
      </div>
    ),
    demo: () => { setLr(.5); if (steps().length) remember(path()); change([{ from: -3, rate: .5, to: 3 }]) },
    check() {
      const distance = gap(w())
      if (reached()) return ''
      if (!steps().length) return '试着走一步。光调学习率，位置还不会变。'
      if (full()) return '三步走完了。可以退一步，也可以点「回到起点」。这回走过的路会留在图上。'
      const diff = distance - gap(steps().at(-1)!.from)
      if (diff > 1e-8) return '刚才那一步越过了碗底，还比原来更高。把步子收小一点。'
      if (Math.abs(diff) < 1e-8) return '看，两边一样高。照刚才的 1.0 走，只会来回摆。试试 0.5。'
      return '走近了。现在离 3 还有 ' + round(distance) + ' 格。把学习率拨到 0.5，看看这一回落在哪儿。'
    },
    result: () => route(path()),
    note: '每一步用旧参数减去学习率乘以梯度。方向来自斜率，步长受学习率控制。0.5 在这个小例子里很合适，换个损失函数就要重新斟酌。',
    code: () => `w = -3.0
for lr in ${py(steps().map((s) => s.rate))}:
    grad = 2 * (w - 3)
    w = w - lr * grad
    print(w, (w - 3) ** 2)`,
  }
}
