// SPDX-License-Identifier: MPL-2.0
import { For, createEffect, createSignal } from 'solid-js'
import { timing, bench, throughput, queue, draftSheet, pocketWeights, firstQueue } from './replyInk'
import './reply.css'
export const replyLessonAt = (i: number) =>
  [
    [170, 177],
    [181, 183],
    [189, 193],
    [203, 204],
  ].some(([a, b]) => i >= a && i <= b)
type Scene = [string[], number, (k: number) => SVGSVGElement, string[]]

function topics(i: number): Scene {
  if (i <= 173)
    return [
      ['1 个', '4 个', '10 个'],
      i === 170 ? 0 : i === 171 ? 1 : 2,
      timing,
      ['第一遍就送出了这一个。', '第一个之后，再等三段。', '九个间隔，除以九。'],
    ]
  if (i === 174 || i === 177)
    return [
      ['1 人', '2 人', '4 人', '8 人'],
      i === 174 ? 1 : 2,
      throughput,
      [
        '这里按整批同时开始算。',
        '记得把毫秒换成秒。',
        '四个人，每人十个，一共四十个。',
        '总吞吐更高。第一个却来得更晚。',
      ],
    ]
  if (i <= 176)
    return [
      ['等齐再换', '有空就补'],
      i === 175 ? 0 : 1,
      bench,
      ['每拍每座写一个。乙走后，等甲。', '下一拍丙就能入座。这里略去换人耗时。'],
    ]
  if (i <= 183)
    return [
      ['一样快', '8 人慢', '4 人慢'],
      firstQueue(i),
      queue,
      ['从短到长，圈出第 95 和第 99 位。', '第 95 位等了 1.1 秒。', 'P95 更小。第 99 位却等了 2.1 秒。'],
    ]
  if (i <= 193)
    return [
      ['第三字错', '头一个错', '全对'],
      i === 193 ? 1 : 0,
      draftSheet,
      ['绿字照收，蓝字由大模型改。', '第一步就分岔，后面的字作废。', '「终」代表结束记号。'],
    ]
  return [
    ['4 位一组', '4 位两组', '8 位一组'],
    i === 203 ? 0 : 1,
    pocketWeights,
    [
      '共用一把尺，0.12 只能写成 0.2。',
      '拆成两组，多存一把尺，这个数正好。',
      '同一组，档位更多，整数也占得多。',
    ],
  ]
}

export function ReplyLesson(p: { i: number; quiet: () => void }) {
  const [picked, pick] = createSignal<{ at: number; k: number }>()
  const slide = () => topics(p.i)
  const k = () => (picked()?.at === p.i ? picked()!.k : slide()[1])
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, k()] as const,
    ([i, id]) => face.replaceChildren(topics(i)[2](id)),
  )
  return (
    <section class="sea-paper numbers reply-paper" aria-label="等回复的时间">
      <div class="sea-sheet scale-sheet">
        <div class="scale-face" ref={face} />
        <div class="paper-choices">
          <For each={slide()[0]}>
            {(label, n) => (
              <button
                aria-pressed={k() === n() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  pick({ at: p.i, k: n() })
                }}
              >
                {label}
              </button>
            )}
          </For>
        </div>
        <output aria-live="polite">{slide()[3][k()]}</output>
      </div>
    </section>
  )
}
