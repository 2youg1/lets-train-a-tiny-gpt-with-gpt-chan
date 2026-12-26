// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createEffect, createSignal, For, Show } from 'solid-js'
import { grainPlans, placeBuses } from './content/parallelism'
import {
  allotment,
  plan,
  weighted,
  busInk,
  busPlan,
  runSizes,
  tableExchange,
  exchangeAt,
  scales,
  splitAt,
} from './fourSlips'
const groups = ['even', 'repeat', 'pile'] as const
const modes = ['local', 'scatter', 'gather', 'reduce'] as const
type Stage = [readonly string[], number, string[]]
function stage(i: number): Stage {
  if (i <= 73)
    return [
      ['分头读', '从头读', '堆给 A'],
      groups.indexOf(plan(i)),
      ['八个人，各读一页。', '八个人，读的是同一页。', 'G 和 H 在等，A 得读三页。'],
    ]
  if (i <= 89)
    return [
      ['甲 1 乙 3', '各两条', '甲 3 乙 1'],
      0,
      ['乙占四条里的三条。', '条数一样，两种算法才凑巧相同。', '甲的分量是乙的三倍。'],
    ]
  if (i <= 104)
    return [
      grainPlans,
      busPlan(i),
      runSizes.map((size, k) => {
        const d = placeBuses(size)
        return d.free + ' 毫秒。' + ['等齐了，才发车。', '边算边发，少等两毫秒。', '发四趟，车钱贵了。'][k]
      }),
    ]
  if (i <= 117)
    return [
      ['各算', '分片', '拼回', '全员和'],
      modes.indexOf(exchangeAt(i)),
      [
        '一人一行，四行各不相同。',
        i === 117 ? '分到的是梯度。更新后，拼参数。' : '四个人，每人拿到一列的和。',
        '原样收齐，没再做加法。',
        '每个人都拿到了四列的和。',
      ],
    ]
  return [
    ['数据并行', '张量并行', '流水线'],
    splitAt(i),
    ['分的是样本。', '这里分的是输出的列。', '一小批跑完整条线，要两拍。'],
  ]
}
function draw(i: number, index: number, count: number, chosen: boolean) {
  if (i <= 73) return allotment(i, groups[index])
  if (i <= 89) return weighted(index + 1, 3 - index, chosen || i !== 86)
  if (i <= 104) return busInk(index)
  if (i <= 117) return tableExchange(modes[index])
  return scales(index, count)
}
export function Cooperation(p: { i: number; quiet: () => void }) {
  const [state, select] = createSignal<{ at: number; k: number; count: number }>()
  const s = () => stage(p.i)
  const chosen = () => state()?.at === p.i
  const index = () => (chosen() ? state()!.k : s()[1])
  const count = () => (chosen() ? state()!.count : 3)
  function act(k: number, n = count()) {
    p.quiet()
    select({ at: p.i, k, count: n })
  }
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, index(), count(), chosen()] as const,
    ([i, k, n, c]) => face.replaceChildren(draw(i, k, n, c)),
  )
  return (
    <section class="sea-paper numbers cooperation" aria-label="机房里传来的字条">
      <div class="sea-sheet scale-sheet">
        <div class="scale-face" ref={face} />
        <div class="paper-choices">
          <For each={s()[0]}>
            {(label, k) => (
              <button aria-pressed={index() === k() ? 'true' : 'false'} onClick={() => act(k())}>
                {label}
              </button>
            )}
          </For>
        </div>
        <Show
          when={p.i >= 124 && index() === 2}
          fallback={<output aria-live="polite">{s()[2][index()]}</output>}
        >
          <label>
            小批数
            <input
              type="range"
              {...railProps(1, 5, count())}
              onInput={(e) => act(2, +e.currentTarget.value)}
            />
            <output aria-live="polite">
              {count()} 批 · {count() + 1} 拍
            </output>
          </label>
        </Show>
      </div>
    </section>
  )
}
