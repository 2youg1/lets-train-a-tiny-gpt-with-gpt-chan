// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createEffect, createSignal, Show } from 'solid-js'
import { pencils, ellipse, timetable, decayInk } from './turningInk'
import { pencilPose, routeMode } from './content/turning'
import './turning.css'

type Props = { i: number; quiet: () => void }
function Twist(p: Props) {
  const [manual, set] = createSignal<[number, number]>()
  const pair = () => manual() ?? pencilPose(p.i)
  const origin = () => pair()[0]
  const gap = () => pair()[1]
  let face!: HTMLDivElement
  createEffect(
    () => [origin(), gap()] as const,
    ([x, y]) => face.replaceChildren(pencils(x, y)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div class="scale-face" ref={face} />
      <div class="rotor paper-choices">
        <button
          onClick={() => {
            p.quiet()
            set([origin() + 1, gap()])
          }}
        >
          一起转
        </button>
        <button
          onClick={() => {
            p.quiet()
            set([origin(), (gap() % 6) + 1])
          }}
        >
          只转蓝笔
        </button>
        <button
          onClick={() => {
            p.quiet()
            set([1, 2])
          }}
        >
          放回
        </button>
      </div>
      <output aria-live="polite">这一对数字，位置相差 {gap()} 格。</output>
    </div>
  )
}
function Stretch(p: Props) {
  const [n, set] = createSignal<{ line: number; a: number }>()
  const input = () =>
    n()?.line === p.i ? n()!.a : p.i === 81 ? -1 : p.i < 87 ? 0 : p.i < 90 ? 6 : p.i === 90 ? 0 : 5
  const move = (a: number) => {
    p.quiet()
    set({ line: p.i, a })
  }
  let face!: HTMLDivElement
  createEffect(
    () => [input(), p.i < 84 ? 0 : 24] as const,
    ([a, rot]) => face.replaceChildren(ellipse(a, rot)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div class="scale-face" ref={face} />
      <div class="smallticks">
        <div class="paper-choices">
          <button aria-pressed={input() === -1 ? 'true' : 'false'} onClick={() => move(-1)}>
            起点
          </button>
          <button aria-pressed={input() === 6 ? 'true' : 'false'} onClick={() => move(6)}>
            目标
          </button>
        </div>
        <label>
          轮次
          <input
            type="range"
            aria-label="近似正交化的轮次"
            aria-valuetext={input() < 0 ? '单位圆' : input() === 6 ? '正交目标' : '第 ' + input() + ' 轮'}
            {...railProps(-1, 6, input())}
            onInput={(e) => move(+e.currentTarget.value)}
          />
        </label>
      </div>
      <output aria-live="polite">
        {input() < 0
          ? '两根箭头一样长，夹角九十度。'
          : input() === 6
            ? '只留下转动，两根轴都长一格。'
            : input() === 0
              ? '一根长，一根短，夹角没变。'
              : '长短会起伏，未必一轮比一轮圆。'}
      </output>
    </div>
  )
}
function Route(p: Props) {
  const [n, set] = createSignal<{ line: number; k: number }>()
  const entry = () => (n()?.line === p.i ? n()!.k : routeMode(p.i))
  let face!: HTMLDivElement
  createEffect(
    () => entry(),
    (k) => face.replaceChildren(timetable(k)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div class="scale-face" ref={face} />
      <div class="rotor paper-choices">
        {['直线', '半条余弦', '降到零'].map((t, k) => (
          <button
            aria-pressed={entry() === k ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              set({ line: p.i, k })
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {entry() === 2 ? '最后一步的学习率为零。' : '末步学习率为峰值的一成。'}
      </output>
    </div>
  )
}
function Decay(p: Props) {
  const [v, choose] = createSignal(0.1)
  let face!: HTMLDivElement
  createEffect(
    () => v(),
    (n) => face.replaceChildren(decayInk(n)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div class="scale-face" ref={face} />
      <div class="rotor paper-choices">
        {[0, 0.1, 0.2].map((k) => (
          <button
            aria-pressed={v() === k ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              choose(k)
            }}
          >
            {k === 0 ? '不衰减' : '系数 ' + k}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {v() ? '权重是 1，罚分给梯度加了 ' + v() + '。' : '系数是零，两边都留在 1。'}
      </output>
    </div>
  )
}
export function Turning(p: Props) {
  return (
    <section class="sea-paper numbers turnings" aria-label="纸上的方向">
      <Show when={p.i <= 30}>
        <Twist {...p} />
      </Show>
      <Show when={p.i >= 66 && p.i <= 68}>
        <Decay {...p} />
      </Show>
      <Show when={p.i >= 81 && p.i <= 94}>
        <Stretch {...p} />
      </Show>
      <Show when={p.i >= 110}>
        <Route {...p} />
      </Show>
    </section>
  )
}
