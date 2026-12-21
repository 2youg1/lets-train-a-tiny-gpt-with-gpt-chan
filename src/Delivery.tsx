// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, Show } from 'solid-js'
import { jobs, missing, type Rule, rules, mailing, tags } from './content/deliveries'
import { listInk, planInk } from './deliveryInk'
import './delivery.css'

type Props = { i: number; quiet: () => void }
function Lists(p: Props) {
  const [n, read] = createSignal(7)
  const [edit, choose] = createSignal<{ at: number; method: Rule }>()
  const rule = () => {
    const a = edit()
    return a?.at === p.i ? a.method : p.i < 140 ? '照抄整行' : p.i < 142 ? '只比门牌' : '核对住户'
  }
  const tip = () => {
    if (p.i < 139) {
      const k = n() - 1
      const result = tags(rule(), n())
      if (!result.length) return '集合是空的。下一行从头开始。'
      return result[k].keep ? '第 ' + n() + ' 行第一次出现，写一张标签。' : '第七行和第二行一样，跳过去。'
    }
    if (rule() === '照抄整行') return '第一行和第四行，花店会收到两盒。'
    if (rule() === '只比门牌') return '二楼也跳过了。楼上的人没有饼干。'
    return '同一个门牌，两户人家。各送一盒。'
  }
  let list!: HTMLDivElement
  createEffect(
    () => [p.i, rule(), n()] as const,
    ([i, m, c]) => list.replaceChildren(listInk(i, m, c)),
  )
  return (
    <div class="sea-sheet mail-list">
      <div class="dish-face" ref={list} />
      <div class="paper-choices">
        <Show
          when={p.i < 139}
          fallback={rules.map((method) => (
            <button
              aria-pressed={method === rule() ? 'true' : 'false'}
              onClick={() => {
                p.quiet()
                choose({ at: p.i, method })
              }}
            >
              {method}
            </button>
          ))}
        >
          <button
            onClick={() => {
              p.quiet()
              read(0)
            }}
          >
            清空集合
          </button>
          <button
            onClick={() => {
              p.quiet()
              read(n() === mailing.length ? 1 : n() + 1)
            }}
          >
            {n() === 7 ? '从头读' : '读一行'}
          </button>
          <button
            onClick={() => {
              p.quiet()
              read(7)
            }}
          >
            读到末尾
          </button>
        </Show>
      </div>
      <output aria-live="polite">{tip()}</output>
    </div>
  )
}

function Tasks(p: Props) {
  const [edit, set] = createSignal<{ at: number; cycle: boolean }>()
  const ring = () => {
    const a = edit()
    return a?.at === p.i ? a.cycle : p.i === 159 || p.i === 160
  }
  const [done, save] = createSignal<number[]>([])
  const [blocked, warn] = createSignal(-1)
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, ring(), done(), blocked()] as const,
    ([i, loop, d, b]) => face.replaceChildren(planInk(i, loop, d, b)),
  )
  const complete = (n: number) => {
    p.quiet()
    if (missing(n, done()).length) {
      warn(n)
      return
    }
    warn(-1)
    save([...done(), n])
  }
  const tip = () => {
    if (p.i < 162) return ring() ? '有环。等送到才开烤，谁也吃不上。' : '两件准备工作都做完，才能装盒。'
    if (blocked() >= 0)
      return (
        '先完成「' +
        missing(blocked(), done())
          .map((v) => jobs[v].name)
          .join('」「') +
        '」，才能「' +
        jobs[blocked()].name +
        '」。'
      )
    if (!done().length) return '挑一件能做的事，试着排个先后。'
    return (
      done()
        .map((v) => jobs[v].name)
        .join(' → ') + (done().length === 4 ? '　✓' : '')
    )
  }
  return (
    <div class="sea-sheet mail-plan">
      <div ref={face} class="dish-face" />
      <div class="paper-choices">
        <Show
          when={p.i < 162}
          fallback={
            <>
              {jobs.map((v, j) => (
                <button disabled={done().includes(j)} onClick={() => complete(j)}>
                  {v.name}
                </button>
              ))}
              <button
                onClick={() => {
                  p.quiet()
                  save([])
                  warn(-1)
                }}
              >
                重来
              </button>
            </>
          }
        >
          {['出炉后送', '先试吃再烤'].map((text, j) => (
            <button
              aria-pressed={ring() === !!j ? 'true' : 'false'}
              onClick={() => {
                p.quiet()
                set({ at: p.i, cycle: !!j })
              }}
            >
              {text}
            </button>
          ))}
        </Show>
      </div>
      <output aria-live="polite">{tip()}</output>
    </div>
  )
}

export function Delivery(p: Props) {
  return (
    <section class="sea-paper delivery" aria-label="送点心">
      <Show when={p.i < 144} fallback={<Tasks {...p} />}>
        <Lists {...p} />
      </Show>
    </section>
  )
}
