// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, Show } from 'solid-js'
import { tray, trayLimit, portions } from './content/trays'
import { trayInk, averages, batchPicture } from './dishInk'
import './batch.css'

type Props = { i: number; quiet: () => void }

function Place(p: Props) {
  // A fresh start on each new line keeps the prop in sync with the story.
  const [tryIt, adjust] = createSignal<{ at: number; count: number }>()
  const count = () => {
    const seen = tryIt()
    return seen?.at === p.i ? seen.count : p.i === 88 ? 6 : p.i === 91 ? 4 : 7
  }
  const change = (n: number) => {
    p.quiet()
    adjust({ at: p.i, count: n })
  }
  let trayFace!: HTMLDivElement
  createEffect(
    () => [p.i, count()] as const,
    ([i, n]) => trayFace.replaceChildren(trayInk(i, n)),
  )
  return (
    <div class="sea-sheet place-dishes">
      <div class="dish-face" ref={trayFace} />
      <div class="paper-choices">
        <button onClick={() => change(0)}>收起</button>
        <button disabled={count() === 0} onClick={() => change(Math.min(trayLimit, count()) - 1)}>
          取下一只
        </button>
        <button disabled={count() > trayLimit} onClick={() => change(count() + 1)}>
          再摆一只
        </button>
      </div>
      <output aria-live="polite">
        {count() > trayLimit
          ? '第七只要再占两格。换个摆法吧。'
          : '摆好 ' + count() + ' 只　·　还剩 ' + (8 - count()) + ' 只'}
      </output>
    </div>
  )
}

function Share(p: Props) {
  const [method, choose] = createSignal<{ at: number; weighted: boolean }>()
  const mode = () => {
    const a = method()
    return a?.at === p.i ? (a.weighted ? 'weighted' : 'simple') : p.i === 98 ? 'both' : 'weighted'
  }
  let face!: HTMLDivElement
  createEffect(mode, (kind) => face.replaceChildren(averages(kind)))
  const note = () =>
    mode() === 'both'
      ? '三份和一份，你会怎么算？'
      : mode() === 'simple'
        ? '右边那一份，独占了一半分量。'
        : '把四个有效 token 摊开，每个占四分之一。'
  return (
    <div class="sea-sheet batch-hands">
      <div class="dish-face" ref={face} />
      <div class="paper-choices">
        {['各算一半', '按个数加权'].map((s, i) => (
          <button
            aria-pressed={mode() === (i ? 'weighted' : 'simple') ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              choose({ at: p.i, weighted: !!i })
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <output aria-live="polite">{note()}</output>
    </div>
  )
}
function Windows(p: Props) {
  const [size, set] = createSignal(4)
  const [rounds, repeat] = createSignal(2)
  const cards = () => (p.i >= 106 ? 8 : 1)
  const t = () => tray(size(), rounds(), cards())
  const change = (micro: boolean, n: number) => {
    p.quiet()
    if (micro) set(n)
    else repeat(n)
  }
  const note = () =>
    !t().fits
      ? '每卡超了 ' + -t().free + ' GiB。试着把微批调小。'
      : '每卡剩 ' + t().free + ' GiB　·　合计 ' + t().global + ' 条才更新一次'
  let face!: HTMLDivElement
  createEffect(
    () => [size(), rounds(), cards()] as const,
    ([s, r, c]) => face.replaceChildren(batchPicture(s, r, c, 'answer')),
  )
  return (
    <div class="sea-sheet batch-hands">
      <div class="dish-face" ref={face} />
      {['微批大小', '累积轮数'].map((s, i) => (
        <div role="group" aria-label={s} class="paper-choices">
          <span>{s}</span>
          {portions.slice(0, 4).map((n) => (
            <button
              aria-pressed={(i ? rounds() : size()) === n ? 'true' : 'false'}
              onClick={() => change(i === 0, n)}
            >
              {n}
            </button>
          ))}
        </div>
      ))}
      <output aria-live="polite">{note()}</output>
    </div>
  )
}
export function BatchLesson(p: Props) {
  return (
    <section class="sea-paper saucers" aria-label="一张卡上的小碟子">
      <Show
        when={p.i <= 91}
        fallback={
          <Show when={p.i <= 99} fallback={<Windows {...p} />}>
            <Share {...p} />
          </Show>
        }
      >
        <Place {...p} />
      </Show>
    </section>
  )
}
