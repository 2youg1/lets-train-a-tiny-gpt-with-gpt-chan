// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, For, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { asset } from './media'
import { chapters, experiments, number, section, split, type Journal } from './book'
import { lessons } from './content/review'
import {
  helpLabel,
  itinerary,
  keyOf,
  orderOf,
  question,
  recallLabel,
  stars,
  type Answer,
  type Help,
  type Progress,
  type Turn,
} from './study'
import { Icon } from './icons'
import './learning.css'

export type Coach = {
  help: (path: Help) => void
  recap: () => JSX.Element
  prompt: string
}
type Reader = { progress: Progress; answer: Answer }
type CardProps = Reader & { turn: Turn }
const cardTitle = (t: Turn) => (t.side === 0 ? '换一道题' : '举一反三')
const summary = (t: Turn) => lessons[t.id][0]

function Question(p: CardProps) {
  // Freeze option positions through corrections. A fresh attempt will rotate
  // them, even when returning to this card from a saved game.
  const t = untrack(() => p.turn)
  const q = question(t)
  const order = orderOf(
    t,
    untrack(() => p.progress[t.id]?.sides[t.side]?.attempts ?? 0),
  )
  const [picked, setPicked] = createSignal<number>()
  const [wrong, setWrong] = createSignal<number[]>([])
  const choose = (n: number) => {
    if (picked() === 0 || wrong().includes(n)) return
    const first = picked() === undefined
    if (n !== 0) setWrong((last) => [...last, n])
    setPicked(n)
    if (first) p.answer(t, n === 0)
  }
  return (
    <div class="review-question" data-question={keyOf(t)}>
      <h4>{q[0]}</h4>
      <div class="review-choices">
        <For each={order}>
          {(n, k) => (
            <button
              type="button"
              data-state={picked() === 0 && n === 0 ? 'right' : wrong().includes(n) ? 'wrong' : 'ready'}
              disabled={picked() === 0 || wrong().includes(n)}
              onClick={() => choose(n)}
            >
              <i>{String.fromCharCode(65 + k())}</i>
              <span>{q[n * 2 + 1]}</span>
            </button>
          )}
        </For>
      </div>
      <div aria-live="polite">
        <Show when={picked() !== undefined}>
          <div class="review-reply" data-resolved={String(picked() === 0)}>
            <small>
              {picked() === 0 ? (wrong().length ? '订正了　·　以后再试一次' : '答对了') : '再选一次'}
            </small>
            <p>
              <b>GPT酱</b>　{q[(picked() ?? 0) * 2 + 2]}
            </p>
          </div>
        </Show>
      </div>
    </div>
  )
}
export function Recap(p: Reader & { id: string; path: Help }) {
  const [card, setCard] = createSignal(false)
  const [other, setOther] = createSignal(false)
  return (
    <div class="review-after" data-path={p.path}>
      <div>
        <span>
          {helpLabel[p.path]}　·　{lessons[p.id][0]}
        </span>
        <button
          type="button"
          aria-expanded={String(card()) as 'false' | 'true'}
          onClick={() => setCard((v) => !v)}
        >
          <Icon name="star" />
          {card() ? '收起来' : '再问我一道'}
        </button>
      </div>
      <Show when={card()}>
        <p class="review-rule">选错可以订正。星图只记下每次打开题目后的第一次选择，随时可以收进手账。</p>
        <Show keyed when={other() ? 2 : 1}>
          {(index) => (
            <Question
              progress={p.progress}
              answer={p.answer}
              turn={{ id: p.id, side: index === 2 ? 1 : 0 }}
            />
          )}
        </Show>
        <button class="another" type="button" onClick={() => setOther((o) => !o)}>
          {other() ? '回到第一题' : '换个情境试试'} <Icon name="next" />
        </button>
      </Show>
    </div>
  )
}

const keys = Object.keys(lessons)
const groups = [
  ...chapters.map((_, c) => experiments(c)),
  keys.filter((k) => k.startsWith('bonus-')),
  keys.filter((k) => k.startsWith('today-')),
]
const rows = [groups.slice(0, split), groups.slice(split, chapters.length)]
const short = (c: number) => number(c).replace('第', '').replace('章', '')
const shortTitles = [
  '从分支到循环',
  '切字与计数',
  '容器与张量',
  '学习与泛化',
  '注意力',
  '搭一座解码器',
  '第一次训练',
  '比较的起点',
  '性能与批量',
  '数字与显存',
  '更新与调度',
  '并行与通信',
  '推理与缓存',
  '评测设计',
  '模拟赛',
]
const patterns = [
  [44, 64, 24, 48, 74, 42, 26],
  [56, 32, 68, 41, 24, 67, 52, 25],
]
const heights = patterns.map((ns) => ns.map((y, i) => [(100 * (i + 0.5)) / ns.length, y]))
function selectNode(id: string) {
  return groups.findIndex((ids) => ids.includes(id))
}
function Series(p: Reader & { turns: Turn[]; close: () => void; start: (id: string) => void }) {
  const [index, setIndex] = createSignal(0)
  const [tries, setTries] = createSignal<boolean[]>([])
  const [done, setDone] = createSignal(false)
  const active = () => p.turns[index()]
  let head!: HTMLDivElement
  const focus = () =>
    requestAnimationFrame(() => {
      if (head.isConnected) {
        head.focus({ preventScroll: true })
        head.closest('.panel-body')?.scrollTo({ top: 0 })
      }
    })
  const record: Answer = (t, right) => {
    setTries((xs) => [...xs, right])
    p.answer(t, right)
  }
  function next() {
    if (index() + 1 === p.turns.length) setDone(true)
    else setIndex(index() + 1)
    focus()
  }
  return (
    <div class="atlas-session" ref={head} tabindex={-1}>
      <div class="review-route">
        <button onClick={p.close}>
          <Icon name="prev" /> 回星图
        </button>
        <span>{done() ? '本轮结束' : '第 ' + (index() + 1) + ' / ' + p.turns.length + ' 题'}</span>
      </div>
      <Show
        when={done()}
        fallback={
          <Show when={active()} keyed>
            {(turn) => (
              <article>
                <header>
                  <Icon name="star" /> {summary(turn)} <small>{cardTitle(turn)}</small>
                </header>
                <Question progress={p.progress} answer={record} turn={turn} />
                <p class="review-rule">每次练习只记录第一次选择。选错了可以当场订正。</p>
                <div class="review-route">
                  <button onClick={() => p.start(turn.id)}>
                    <Icon name="lab" /> 去做实验
                  </button>
                  <button class="action" disabled={tries().length <= index()} onClick={next}>
                    {index() + 1 < p.turns.length ? '下一题' : '看结果'}
                    <Icon name="next" />
                  </button>
                </div>
              </article>
            )}
          </Show>
        }
      >
        <article>
          <header>
            <Icon name="star" /> 第一次就答对了 {tries().filter(Boolean).length} / {tries().length} 题
          </header>
          <For each={p.turns}>
            {(turn, i) => (
              <div class="session-result">
                <b>
                  {summary(turn)} · {cardTitle(turn)}
                </b>
                <em>{tries()[i()] ? '答对了' : '待复习'}</em>
                <p>{lessons[turn.id][1]}</p>
              </div>
            )}
          </For>
          <button class="action" onClick={p.close}>
            回星图
          </button>
        </article>
      </Show>
    </div>
  )
}

type AtlasProps = { journal: Journal; answer: Answer; open: (id: string) => void; last: string }
export function Atlas(p: AtlasProps) {
  const progress = () => p.journal.study
  const nextSet = createMemo(() => itinerary(progress(), p.journal.codes).slice(0, 5))
  const [group, setGroup] = createSignal(
    untrack(() => {
      const initial = p.last || nextSet()[0]?.id
      return Math.max(0, selectNode(initial))
    }),
  )
  const [session, setSession] = createSignal<Turn[]>()
  const entries = () => groups[group()]
  const status = (id: string) => progress()[id]
  const done = (ids: string[]) => ids.filter((id) => p.journal.codes[id]).length
  const total = () => keys.reduce((a, id) => a + stars(status(id)), 0)
  const blurb = (id: string) => {
    const path = status(id)?.path
    return path ? helpLabel[path] : p.journal.codes[id] ? '已收录' : '未做实验'
  }
  let top!: HTMLDivElement
  function queue(turns: Turn[]) {
    if (!turns.length) return
    setSession(turns)
    requestAnimationFrame(() => {
      const pane = top?.closest('.panel-body')
      pane?.scrollTo({ top: 0 })
      pane?.querySelector<HTMLElement>('.atlas-session')?.focus({ preventScroll: true })
    })
  }
  const transfer = (id: string) => {
    setGroup(selectNode(id))
    p.open(id)
  }
  return (
    <div class="atlas" ref={top}>
      <Show
        when={session()}
        fallback={
          <>
            <div class="atlas-head">
              <div>
                <strong>观测手账</strong>
                <span>
                  实验 {done(keys)} / {keys.length}　·　答对 {total()} / {keys.length * 2} 题
                </span>
              </div>
              <Show
                when={nextSet().length}
                fallback={
                  <span>
                    {total() === keys.length * 2 ? '所有题都已复习过。' : '选一颗星，从你想弄懂的地方开始。'}
                  </span>
                }
              >
                <button class="action" onClick={() => queue(nextSet())}>
                  <Icon name="star" />
                  复习 {nextSet().length} 题
                </button>
              </Show>
            </div>
            <div class="atlas-sky" style={{ '--atlas-bg': 'url(' + asset('/thumb/projector.webp') + ')' }}>
              <For each={rows}>
                {(row, r) => (
                  <div class="atlas-row">
                    <label>{r() ? '下篇' : '上篇'}</label>
                    <div>
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <polyline
                          vector-effect="non-scaling-stroke"
                          points={heights[r()].map((a) => a.join(',')).join(' ')}
                        />
                      </svg>
                      <For each={row}>
                        {(ids, i) => {
                          const c = () => i() + (r() ? split : 0)
                          return (
                            <button
                              style={{ left: heights[r()][i()][0] + '%', top: heights[r()][i()][1] + '%' }}
                              data-group={c()}
                              aria-label={section(c()) + ' · ' + shortTitles[c()]}
                              aria-pressed={c() === group() ? 'true' : 'false'}
                              data-seen={done(ids) === ids.length ? 'all' : done(ids) ? 'some' : 'none'}
                              onClick={() => setGroup(c())}
                            >
                              <Icon name="star" />
                              <span>{short(c())}</span>
                            </button>
                          )
                        }}
                      </For>
                    </div>
                  </div>
                )}
              </For>
            </div>
            <div class="atlas-more">
              <label>番外</label>
              <For each={['数据结构', '今天的语言模型']}>
                {(title, i) => (
                  <button
                    data-group={15 + i()}
                    aria-pressed={15 + i() === group() ? 'true' : 'false'}
                    onClick={() => setGroup(15 + i())}
                  >
                    {title}
                  </button>
                )}
              </For>
            </div>
            <h3>
              {group() < chapters.length
                ? section(group()) + '　' + shortTitles[group()]
                : group() === 15
                  ? '番外　数据结构小剧场'
                  : '番外　今天的语言模型'}
            </h3>
            <For each={entries()}>
              {(id) => (
                <article class="atlas-lesson" data-concept={id}>
                  <div>
                    <h4>
                      {lessons[id][0]} <small>{blurb(id)}</small>
                    </h4>
                    <p>{lessons[id][1]}</p>
                  </div>
                  <div class="atlas-actions">
                    <button onClick={() => transfer(id)}>
                      <Icon name="lab" />
                      {p.journal.codes[id] ? '重做' : '实验'}
                    </button>
                    <For each={[0, 1] as const}>
                      {(side) => (
                        <button data-side={side} onClick={() => queue([{ id, side }])}>
                          <span>{cardTitle({ id, side })}</span>
                          <small data-level={Math.min(2, status(id)?.sides[side]?.streak ?? 0)}>
                            {recallLabel(status(id)?.sides[side])}
                          </small>
                        </button>
                      )}
                    </For>
                  </div>
                </article>
              )}
            </For>
            <p class="review-rule">
              每颗星代表一章，每个实验有两道练习。答错的题通常隔几道再来。连续两次都在第一次选择时答对，这题就先收好。
            </p>
          </>
        }
      >
        {(ts) => (
          <Series
            turns={ts()}
            progress={progress()}
            answer={p.answer}
            close={() => setSession(undefined)}
            start={transfer}
          />
        )}
      </Show>
    </div>
  )
}
