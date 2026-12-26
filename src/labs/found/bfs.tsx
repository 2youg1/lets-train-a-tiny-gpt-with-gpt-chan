// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal } from 'solid-js'
import { stops, neighbors, tour, hike, length, cost } from '../../content/whaleroad'
import { whaleMap } from '../../whaleInk'
import { Readout, type Trial } from '../secondKit'

type State = Parameters<typeof whaleMap>[0]
function MapPage(props: { state: () => State; disabled: (i: number) => boolean }) {
  let mount!: HTMLDivElement
  createEffect(
    () => ({ view: props.state(), disabled: stops.map((_, i) => props.disabled(i)) }),
    ({ view, disabled }) => {
      const map = whaleMap(view)
      map.querySelectorAll('[data-stop]').forEach((node, i) => {
        if (!disabled[i]) node.setAttribute('data-touch-control', '')
      })
      const old = mount.querySelector('[data-paper-whale]')
      const whale = map.querySelector('[data-paper-whale]')
      const motion = !mount.closest('.static') && !matchMedia('(prefers-reduced-motion: reduce)').matches
      const waiting = new Set(Array.from(mount.querySelectorAll('[data-queued]'), (node) => node.getAttribute('data-queued')))
      mount.replaceChildren(map)
      if (!motion) return
      if (old && whale && old.getAttribute('data-paper-whale') !== whale.getAttribute('data-paper-whale')) {
        const at = (node: Element) => node.getAttribute('transform')!.replace(/(\d+) (\d+)/, '$1px,$2px')
        whale.animate([{ transform: at(old) }, { transform: at(whale) }], { duration: 330, easing: 'ease-in-out' })
      }
      map.querySelectorAll('[data-queued]').forEach((mark) => {
        if (!waiting.has(mark.getAttribute('data-queued')))
          mark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230 })
      })
    },
  )
  // The illustrated stops mirror the actual, keyboard-operable controls.
  // A tap must use the same disabled state, focus and error feedback.
  return (
    <div
      class="fd-route"
      ref={mount}
      onClick={(e) => {
        const stop = (e.target as Element).closest('[data-stop]')?.getAttribute('data-stop')
        if (stop == null) return
        const target =
          mount.parentElement?.querySelectorAll<HTMLButtonElement>('.fd-places button')[Number(stop)]
        if (target && !target.disabled) target.click()
      }}
    />
  )
}
function names(places: number[]) {
  return places.map((i) => stops[i]).join(' → ') || '空'
}
const departures = tour.rows.map((r) => r.at)
const paths = hike()
const minimum = Math.min(...paths.map(cost))
const quickest = paths.find((p) => cost(p) === minimum)!

// Retain clicks so the first broken rule is visible. No click positions
// or keys in the DOM carry the correct answer.
export function bfs(): Trial {
  const [chosen, setChosen] = createSignal<number[]>([])
  const [asked, setAsked] = createSignal<number[]>([])
  const [route, setRoute] = createSignal([0])
  const [blocked, setBlocked] = createSignal('')
  const prefixError = () => asked().findIndex((n, i) => departures[i] !== n)
  const correct = () => (prefixError() >= 0 ? prefixError() : asked().length)
  const reached = () => (correct() ? tour.rows[correct() - 1].known : [0])
  const waiting = () => (correct() ? tour.rows[correct() - 1].waiting : [0])
  const unavailable = (i: number) => asked().includes(i)
  const last = () => route().at(-1)!
  const pick = (i: number) => {
    if (last() === 5) return setBlocked('已经到海里了。想换条路，先退一步。')
    if (!neighbors[last()].includes(i))
      return setBlocked(stops[last()] + '和' + stops[i] + '之间没画线。换一条。')
    setBlocked('')
    setRoute((a) => [...a, i])
  }
  return {
    rounds: [
      {
        task: '先替樟树填好邻接表。点图案或下方地名，选出和它直接相连的地方，来路也算。再点一次可以擦掉。',
        hint: '沿樟树伸出的每一条线，停在碰到的第一个图案上。除了风车、沙滩，别忘了山顶。',
        view: () => (
          <>
            <MapPage state={() => ({ first: 1, next: chosen(), links: chosen() })} disabled={(i) => i === 1} />
            <div class="fd-places" role="group" aria-label="樟树的邻居">
              {stops.map((s, i) => (
                <button
                  type="button"
                  disabled={i === 1}
                  aria-pressed={chosen().includes(i) ? 'true' : 'false'}
                  onClick={() => setChosen((a) => (a.includes(i) ? a.filter((k) => k !== i) : [...a, i]))}
                >
                  {s}
                </button>
              ))}
            </div>
            <p class="st-note" aria-live="polite">
              樟树旁边有　
              {chosen()
                .map((n) => stops[n])
                .join('、') || '？'}
            </p>
          </>
        ),
        solve: () => setChosen([...neighbors[1]]),
        check: () => {
          const extra = chosen().find((n) => !neighbors[1].includes(n))
          if (extra != null) return '樟树和' + stops[extra] + '中间还得经过别处。只拿一步能到的。'
          if (!chosen().includes(0)) return '我在山顶看着你走下去的。这条线可以走回来。'
          return chosen().length === neighbors[1].length
            ? ''
            : '数数樟树旁边的线。还空着 ' + (neighbors[1].length - chosen().length) + ' 条。'
        },
      },
      {
        task: '依次点队头出队。新邻居从上到下排进队尾，每站只来一次。',
        hint: '先点山顶，再点樟树。风车和沙滩后来才排上，不能抢在茶棚前。谁等得最久，下一回就轮到谁。',
        view: () => (
          <>
            <MapPage
              state={() => ({ seen: reached(), first: asked()[correct() - 1], next: waiting(), steps: true })}
              disabled={unavailable}
            />
            <p class="st-note">绿勾在排队，红点是最少的夜数。</p>
            <div class="fd-queue" aria-live="polite">
              <span>队头</span> <strong>{names(waiting())}</strong> <span>队尾</span>
            </div>
            <div class="fd-places" role="group" aria-label="叫下一个地方出队">
              {stops.map((s, i) => (
                <button
                  type="button"
                  disabled={unavailable(i)}
                  onClick={() => setAsked([...asked().slice(0, correct()), i])}
                >
                  {s}
                </button>
              ))}
            </div>
            <div class="fd-inline" data-wrong={String(prefixError() !== -1)}>
              <span aria-live="polite">
                {prefixError() === -1
                  ? '已出队　' + names(asked())
                  : stops[asked().at(-1)!] + '还得等。改叫' + stops[waiting()[0]] + '。'}
              </span>
              <button
                type="button"
                disabled={asked().length === 0}
                onClick={() => setAsked((a) => a.slice(0, -1))}
              >
                撤回点名
              </button>
            </div>
          </>
        ),
        solve: () => setAsked([...departures]),
        check: () => {
          if (prefixError() >= 0)
            return (
              '先问队头的' +
              stops[waiting()[0]] +
              '。' + stops[asked().at(-1)!] +
              (waiting().includes(asked().at(-1)!) ? '还在排队。' : '还没进队。')
            )
          return asked().length === stops.length
            ? ''
            : '队头是' + stops[waiting()[0]] + '。先问它，新的邻居才好排到后头。'
        },
      },
      {
        task: '线上的数字是分钟。沿线点出下一站，四分钟内送小红回到大海。',
        hint: '直接从樟树去沙滩要六分钟。经风车绕一圈，两段相加倒只要两分钟。',
        view: () => (
          <>
            <MapPage state={() => ({ weights: true, path: route(), whale: last() })} disabled={(i) => last() === i} />
            <div class="st-metrics">
              <Readout label="已走" value={route().length - 1 + ' 步'} />
              <Readout label="用时" value={cost(route()) + ' 分钟'} good={cost(route()) <= 4} />
            </div>
            <div class="fd-places" role="group" aria-label="下一站">
              {stops.map((s, i) => (
                <button
                  type="button"
                  aria-pressed={last() === i ? 'true' : 'false'}
                  disabled={last() === i}
                  onClick={() => pick(i)}
                >
                  {s}
                  {length(last(), i) != null && last() !== 5 ? ' · ' + length(last(), i) : ''}
                </button>
              ))}
            </div>
            <div class="fd-inline">
              <span aria-live="polite">{blocked() || names(route())}</span>
              <button
                type="button"
                disabled={route().length === 1}
                onClick={() => {
                  setBlocked('')
                  setRoute((a) => a.slice(0, -1))
                }}
              >
                退一步
              </button>
              <button
                type="button"
                onClick={() => {
                  setBlocked('')
                  setRoute([0])
                }}
              >
                回山顶
              </button>
            </div>
          </>
        ),
        solve: () => {
          setBlocked('')
          setRoute([...quickest])
        },
        check: () => {
          if (cost(route()) > minimum)
            return (
              '已经走了 ' + cost(route()) + ' 分钟，赶不上了。少走一步，有时反而更慢。看看风车旁边的两段。'
            )
          if (last() !== 5 && cost(route()) === minimum)
            return '四分钟用完了，小红还在' + stops[last()] + '。到海里还得走。'
          if (last() !== 5) return '小红还在' + stops[last()] + '。从这里走到海里，还得花多少分钟？'
          return ''
        },
      },
    ],
    result: () => '最少走三步。改按分钟算，最快的一条路需要四步，刚好四分钟。',
    insight:
      '广度优先搜索先看一步能到的，再看两步能到的。每条边都算一步时，第一次发现一个点就知道最少要走几步。路上耗时不一，步数少未必用时短。',
    log: '小满的地图　·　第一段程序用队列逐层找。第二段只查玩家走过的那条路有多少分钟。',
    python: () => `from collections import deque
地点 = ${JSON.stringify(stops)}
# 地点在列表里的位置，从零起
# 邻居[1] 是樟树能一步到的地点编号
邻居 = ${JSON.stringify(neighbors)}
队 = deque([0])
步数 = {0: 0}
while 队:
    当前 = 队.popleft()
    for 新站 in 邻居[当前]:
        if 新站 not in 步数:
            步数[新站] = 步数[当前] + 1
            队.append(新站)
print(地点[5], 步数[5], "步")

分钟 = {(0,1):1, (0,2):1, (1,3):1,
        (1,4):6, (2,4):3, (3,4):1, (4,5):1}
路线 = ${JSON.stringify(route())}
用时 = 0
for a,b in zip(路线, 路线[1:]):
    用时 += 分钟[min(a,b), max(a,b)]
print(用时, "分钟")`,
  }
}
