// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createEffect, createSignal, Show } from 'solid-js'
import { formats, near, tiny } from './content/precision'
import { layoutWord, movingPoint, nearOne, lossScale } from './scaleInk'
import './scale.css'

type Props = { i: number; quiet: () => void }
function selector(p: Props) {
  const [choice, keep] = createSignal<{ n: number; at: number }>()
  const read = (base: number) => {
    const c = choice()
    return c?.at === p.i ? c.n : base
  }
  const choose = (n: number) => {
    p.quiet()
    keep({ n, at: p.i })
  }
  return { read, choose }
}
function Boxes(p: Props) {
  const { read, choose } = selector(p)
  const format = () => read(p.i < 47 ? 0 : p.i <= 55 ? 1 : 2)
  let face!: HTMLDivElement
  createEffect(
    () => [format(), p.i] as const,
    ([f, i]) => face.replaceChildren(layoutWord(formats[f], i)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div ref={face} class="scale-face" />
      <div class="paper-choices">
        {formats.map((f, k) => (
          <button aria-pressed={format() === k ? 'true' : 'false'} onClick={() => choose(k)}>
            {f.name}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {p.i >= 55
          ? '指数管范围，小数位管细节。'
          : p.i >= 49
            ? format() === 0
              ? '32 位共有 2³² 种不同的排列。'
              : '16 位共有 2¹⁶ 种不同的排列。'
            : '每行两组，每组八位。'}
      </output>
    </div>
  )
}
function Point(p: Props) {
  const { read, choose } = selector(p)
  let face!: HTMLDivElement
  createEffect(
    () => read(9),
    (n) => face.replaceChildren(movingPoint(n)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div ref={face} class="scale-face" />
      <label>
        左移
        <input
          type="range"
          {...railProps(0, 9, read(9))}
          aria-label="小数点向左移动的位数"
          onInput={(e) => choose(+e.currentTarget.value)}
        />
        {read(9)} 位
      </label>
      <output>往左一位，数就缩小到原来的十分之一。</output>
    </div>
  )
}
function Detail(p: Props) {
  const { read, choose } = selector(p)
  const many = () => p.i >= 66
  const values = [tiny, near, 1.001, 100000]
  const n = () => read(p.i >= 67 ? 1000 : p.i >= 66 ? 1 : p.i >= 63 ? 1 : 0)
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, n()] as const,
    ([i, m]) => face.replaceChildren(nearOne(i, m, values[m])),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div ref={face} class="scale-face" />
      <div class="paper-choices">
        <Show
          when={many()}
          fallback={['10⁻⁹', '1.0001', '1.001', '十万'].map((label, k) => (
            <button aria-pressed={n() === k ? 'true' : 'false'} onClick={() => choose(k)}>
              {label}
            </button>
          ))}
        >
          {[1, 10, 100, 1000].map((k) => (
            <button aria-pressed={n() === k ? 'true' : 'false'} onClick={() => choose(k)}>
              {k} 次
            </button>
          ))}
        </Show>
      </div>
      <output aria-live="polite">
        {many()
          ? '每次都从刚存下来的数出发。'
          : [
              'e−10 表示还要乘 10⁻¹⁰。',
              '写回 1 的地方，把变化丢掉了。',
              '在 1 附近，FP16 分得比 BF16 细。',
              '十万超出了 FP16 最大有限值 65504。',
            ][n()]}
      </output>
    </div>
  )
}
function Protect(p: Props) {
  const { read, choose } = selector(p)
  const mode = () => read(p.i <= 81 ? 1 : 2)
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, mode()] as const,
    ([i, k]) => face.replaceChildren(lossScale(i, k === 0 ? 1 : 1024, k === 2)),
  )
  return (
    <div class="sea-sheet scale-sheet">
      <div ref={face} class="scale-face" />
      <div class="paper-choices">
        {['不放大', '先放大', '先存小数'].map((s, k) => (
          <button aria-pressed={mode() === k ? 'true' : 'false'} onClick={() => choose(k)}>
            {s}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {['原样存进 FP16，变成零。', '先放大损失，更新前把梯度缩回来。', '零乘多大的数，还是零。'][mode()]}
      </output>
    </div>
  )
}
export function ScaleLesson(p: Props) {
  return (
    <section class="sea-paper numbers" aria-label="温度计和刻度">
      <Show when={p.i < 51 || p.i === 55 || p.i === 56}>
        <Boxes {...p} />
      </Show>
      <Show when={p.i >= 51 && p.i <= 54}>
        <Point {...p} />
      </Show>
      <Show when={p.i >= 59 && p.i < 80}>
        <Detail {...p} />
      </Show>
      <Show when={p.i >= 80}>
        <Protect {...p} />
      </Show>
    </section>
  )
}
