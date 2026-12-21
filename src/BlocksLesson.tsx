// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, For } from 'solid-js'
import { streamInk } from './streamInk'
import './blocks.css'

type Stage = [choices: number[], picked: number, labels: string[], description: string[]]
function stage(i: number): Stage {
  if (i <= 108)
    return [
      [4, 8],
      i === 108 ? 8 : 4,
      ['4 个位置', '8 个位置'],
      ['第 1 行看 1 项，第 4 行看 4 项。', '边长变两倍，整张方表变四倍。'],
    ]
  if (i <= 113)
    return [
      [0, 1, 2, 3],
      Math.max(0, i - 110),
      ['①', '②', '③', '④'],
      ['朱色是这一块。', '青色的项已计入小计。', '小桌上始终只放两项。', '分成四块，一项也没漏。'],
    ]
  if (i <= 118)
    return [
      [1, 2, 4],
      2,
      ['一滴', '两滴', '四滴'],
      ['试算一滴。她点的是两滴。', '右边分量是左边的两倍。', '试算四滴。她点的是两滴。'],
    ]
  if (i === 119)
    return [
      [0, 1],
      1,
      ['原来的分量', '先减最高分'],
      ['一滴、两滴，共三滴。', '最大的算一份。比例依然是一比二。'],
    ]
  if (i <= 121)
    return [
      [0, 1, 2],
      i === 121 ? 1 : 0,
      ['先读', '改账', '再加'],
      ['第一次的最高分就在这里。', '旧账减半，先别加新的一片。', '加上新的一份，再做除法。'],
    ]
  return [
    [8, 4, 2],
    i === 128 ? 4 : 8,
    ['全看', '近四项', '近两项'],
    ['分块可保留所有允许的位置。', '每行最多看四项，包含自己。', '只看自己和紧挨着的上一项。'],
  ]
}
export function BlocksLesson(p: { i: number; quiet: () => void }) {
  const [state, select] = createSignal<{ at: number; value: number }>()
  const s = () => stage(p.i)
  const current = () => (state()?.at === p.i ? state()!.value : s()[1])
  const idx = () => s()[0].indexOf(current())
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, current()] as const,
    ([i, k]) => face.replaceChildren(streamInk(i, k)),
  )
  return (
    <section class="sea-paper numbers stream" aria-label="小桌上的分块计算">
      <div class="sea-sheet scale-sheet">
        <div class="scale-face" ref={face} />
        <div class="paper-choices">
          <For each={s()[0]}>
            {(n, k) => (
              <button
                aria-pressed={current() === n ? 'true' : 'false'}
                aria-label={p.i >= 109 && p.i <= 113 ? '第' + (n + 1) + '块' : undefined}
                onClick={() => {
                  p.quiet()
                  select({ at: p.i, value: n })
                }}
              >
                {s()[2][k()]}
              </button>
            )}
          </For>
        </div>
        <output aria-live="polite">{s()[3][idx()]}</output>
      </div>
    </section>
  )
}
