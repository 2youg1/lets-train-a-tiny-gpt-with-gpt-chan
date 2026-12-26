// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import { createMemo, createSignal, Show } from 'solid-js'
import { entry } from '../content/recordBook'
import { raceScore, raceAdvice, takePatch, runTicket, compareRuns, type Selection, type Ticket } from './racePlan'
import { Bar, seq, type Trial } from './secondKit'
import { asset } from '../media'
import { paperDrag } from './paperDrag'
import './secondRace.css'

// The dates are the spine of the album. To replace the labels, recognise
// what changed inside each of these runs, not which year comes first.
const milestones = [
  [
    entry('23').day.slice(0, 7).replace('-', '.'),
    '通信与计算重叠',
    entry('23').minutes + ' 分钟',
    '先把算好的那桶梯度送出去。车在路上时，下一桶还在算。',
    '这一页改的是两种工作的先后。往外送梯度时，还能做什么？',
  ],
  [
    entry('3').day.slice(0, 7).replace('-', '.'),
    '引入 Muon',
    entry('3').minutes + ' 分钟',
    '轮到中间层的矩阵。先攒动量，再做几轮迭代，调整更新的方向。',
    '动量、矩阵、更新方向。找一找专管参数怎么走的那张。',
  ],
  [
    entry('29').day.slice(0, 7).replace('-', '.'),
    'FlashAttention 3 等改动',
    entry('29').minutes + ' 分钟',
    '分块算注意力，边算边合并小计，不在显存里铺一整张分数表。文档长度也有调整。',
    '这次省下的是注意力大表的搬运。想想小桌子和那张收据。',
  ],
  [
    entry('1').day.slice(0, 7).replace('-', '.'),
    'llm.c 起点',
    entry('1').minutes + ' 分钟',
    '把已有的 GPT-2 复现实验跑通。先留一份能拿来比较的成绩。',
    '这一页还没开始追赶。得先定一条基线。',
  ],
  [
    entry('10').day.slice(0, 7).replace('-', '.'),
    'BF16 激活值',
    entry('10').minutes + ' 分钟',
    '给中间结果换了写法。每个数只用十六位，指数仍占八位。',
    '十六位里有八位给了指数。哪张标签说的是数字的存法？',
  ],
] as const
const order = [3, 1, 4, 0, 2]
const blank = () => order.map(() => -1)
function historyPages() {
  const [rows, write] = createSignal(blank())
  const [page, turn] = createSignal(0)
  const [lifted, remember] = createSignal<number[]>()
  const next = () => rows().indexOf(-1)
  const count = () => rows().filter((v) => v >= 0).length
  const drag = paperDrag(place)
  // A loose label can replace the one on this page. Dragging an attached
  // one over another date exchanges the labels without losing either.
  function place(id: number, destination: number) {
    const pages = rows().slice()
    const found = pages.indexOf(id)
    if (found >= 0) pages[found] = pages[destination]
    pages[destination] = id
    write(pages)
    remember(undefined)
    const empty = pages.indexOf(-1)
    turn(empty < 0 ? destination : empty)
  }
  function file(id: number) {
    const found = rows().indexOf(id)
    if (found < 0) return place(id, page())
    const pages = rows().slice()
    pages[found] = -1
    write(pages)
    turn(found)
    remember(undefined)
  }
  function clear() {
    const previous = lifted()
    remember(previous ? undefined : rows())
    write(previous ?? blank())
    turn(0)
  }
  return {
    task: '蓝皮夹的标签掉了。点日期翻页，读线索，选一张贴上。再点就能揭下。',
    hint: '先看它在改什么。是数的写法、参数的更新、梯度的运输，还是注意力的算法？用时是那一整次的成绩。',
    view: () => (
      <div class="st-history" data-paper-desk="">
        <div class="race-album" style={{ '--album': 'url("' + asset('/art/tabbook.webp') + '")' }}>
          <div class="race-dates" role="group" aria-label="蓝皮夹的日期页签">
            {order.map((row, i) => (
              <button
                type="button" data-inspect="" data-destination={i}
                aria-current={page() === i ? 'page' : undefined}
                aria-label={'第 ' + (i + 1) + ' 页，' + milestones[row][0] + '，' +
                  (milestones[rows()[i]]?.[1] ?? '还没贴签')}
                data-attached={String(rows()[i] >= 0)}
                data-drop={String(drag.over() === i)}
                onClick={() => turn(i)}
              >
                {milestones[row][0].slice(2)}
                <i aria-hidden="true">{rows()[i] >= 0 ? '✓' : ''}</i>
              </button>
            ))}
          </div>
          <div class="race-folio" aria-live="polite" aria-atomic="true">
            <Show when={page() + 1} keyed>
              {(leaf) => {
                const row = milestones[order[leaf - 1]]
                return (
                  <div class="race-clue">
                    <div>
                      <span>第 {leaf} 页　{row[0]}</span>
                      <b>{row[2]}</b>
                    </div>
                    <p>{row[3]}</p>
                  </div>
                )
              }}
            </Show>
            <button
              type="button" class="race-fixed" data-destination={page()}
              data-drop={String(drag.over() === page())}
              aria-disabled={rows()[page()] < 0 ? 'true' : undefined}
              tabindex={rows()[page()] < 0 ? -1 : 0}
              data-inspect={rows()[page()] < 0 ? '' : undefined}
              aria-label={rows()[page()] < 0 ? '待贴签' : '揭下' + milestones[rows()[page()]]?.[1]}
              onClick={() => { if (rows()[page()] >= 0) file(rows()[page()]) }}
            >
              <span>{milestones[rows()[page()]]?.[1] ?? '贴在这里'}</span>
              <em>{count()} / 5</em>
            </button>
          </div>
        </div>
        <div class="st-stickers">
          {milestones.map(([, title], id) => (
            <button type="button"
              aria-pressed={rows().includes(id) ? 'true' : 'false'}
              data-here={String(rows()[page()] === id)}
              {...drag.source(id, () => file(id))}
            >
              <b>{rows().includes(id) ? rows().indexOf(id) + 1 : '＋'}</b>
              <span>{title}</span>
            </button>
          ))}
          <button type="button" class="race-clear" disabled={!count() && !lifted()} onClick={clear}>
            {lifted() ? '恢复标签' : '全部揭下'}
          </button>
        </div>
        <Show when={drag.item() >= 0}>
          <div aria-hidden="true" class="race-paper">{milestones[drag.item()]?.[1]}</div>
        </Show>
      </div>
    ),
    solve: () => {
      write(order.slice())
      remember(undefined)
    },
    check: () => {
      if (next() >= 0) {
        turn(next())
        return (
          '还有 ' +
          rows().filter((v) => v < 0).length +
          ' 张没贴完。看看第 ' +
          (next() + 1) +
          ' 页留下了什么线索。'
        )
      }
      const bad = order.findIndex((n, i) => n !== rows()[i])
      if (bad < 0) return ''
      turn(bad)
      return '第 ' + (bad + 1) + ' 页。' + milestones[order[bad]][4] +
        ' 先把「' + milestones[rows()[bad]][1] + '」揭下来吧。'
    },
  }
}
const patches = [
  ['BF16 激活', '−14 ms'],
  ['分块注意力', '−10 ms'],
  ['通信重叠', '−8 ms'],
  ['Muon', '+4 ms / −160 步'],
  ['调度优化', '−40 步'],
]

const angle = (t: number) => 1.8 * t - 135
function Watch(props: { time: number }) {
  return (
    <svg viewBox="-68 -68 136 136" class="race-watch" aria-hidden="true">
      <defs>
        <linearGradient id="race-brass" x1=".1" x2=".8" y1=".1" y2="1">
          <stop stop-color="#905943" />
          <stop offset=".19" stop-color="#ffdf9e" />
          <stop offset=".27" stop-color="#c68c54" />
          <stop offset=".62" stop-color="#744538" />
          <stop offset=".89" stop-color="#fdd392" />
          <stop offset="1" stop-color="#865443" />
        </linearGradient>
        <radialGradient id="race-glass" cx=".35" cy=".33" r=".7">
          <stop stop-color="#375577" />
          <stop offset=".88" stop-color="#12243d" />
          <stop offset="1" stop-color="#0b152e" />
        </radialGradient>
      </defs>
      <circle r="65" fill="url(#race-brass)" />
      <circle r="59" fill="url(#race-glass)" stroke="#ffdba0" />
      <circle r="38" fill="none" stroke="#f5d299" stroke-opacity=".25" />
      <path d="M-36 36A51 51 0 0 1 23 -45" fill="none" stroke="#85dddd" stroke-width="3" />
      <path d="M23 -45A51 51 0 0 1 36 36" fill="none" stroke="#dc9d71" stroke-width="3" />
      {seq(31).map((i) => (
        <path d={i % 3 ? 'M0 -54v4' : 'M0 -55v9'}
          transform={'rotate(' + angle(i * 5) + ')'} stroke="#ffe3bf" stroke-width={i % 3 ? 1 : 2} />
      ))}
      {[0, 30, 60, 90, 120, 150].map((t) => {
        const rad = angle(t) * Math.PI / 180
        return <text x={Math.sin(rad) * 35} y={-Math.cos(rad) * 35 + 4}
          fill={t === 90 ? '#ffdd8c' : '#eae9da'}>{t}</text>
      })}
      <path d="M-3 -57h6L0 -41Z" transform={'rotate(' + angle(90) + ')'} fill="#ffcd65" />
      <g class="race-hand" style={{ transform: 'rotate(' + angle(props.time) + 'deg)' }}>
        <path d="M0 -53L3 10L0 17L-3 10Z" fill="#fff4ca" stroke="#322647" stroke-width=".8" />
      </g>
      <circle r="5" fill="url(#race-brass)" stroke="#522e24" />
      <circle r="2" fill="#562c2d" />
      <text y="50" fill="#ebc486">SEC</text>
    </svg>
  )
}

// These coefficients are invented for the observatory. They never predict real H100 performance.
export function speedrun(): Trial {
  const [plan, setPlan] = createSignal<Selection>({ items: [], pending: -1 })
  const [peek, show] = createSignal(-1)
  const [steps, setSteps] = createSignal(1000)
  const [runs, setRuns] = createSignal<Ticket[]>([])
  const items = () => plan().items
  const has = (id: number) => items().includes(id)
  const holding = () => plan().pending >= 0
  const score = createMemo(() => runTicket(items(), steps()))
  const goal = () => score().goal
  const seconds = () => score().seconds
  const loss = () => score().loss
  const enough = () => steps() >= goal()
  const status = () =>
    !enough() && seconds() > 90 ? '两项都没过' :
      !enough() ? '还差 ' + (goal() - steps()) + ' 步' :
      seconds() > 90 ? '超时 ' + (seconds() - 90).toFixed(2) + ' s' : '赶上了'
  const preview = () => {
    if (!holding()) return ''
    if (!has(peek())) return '点亮着的一项换下，或再点新卡取消。'
    const v = raceScore(takePatch(plan(), peek()).items, steps())
    return '换下后 ' + v.seconds.toFixed(2) + ' 秒，损失 ' + v.loss.toFixed(3)
  }
  function record() {
    const now = score()
    setRuns((old) => [now, ...old.filter((r) => r.id !== now.id)].slice(0, 3))
  }
  function restore(r: Ticket) {
    setPlan({ items: r.items, pending: -1 })
    setSteps(r.steps)
  }
  const reference = () => runs().findIndex((r) => r.id !== score().id)
  const delta = () => reference() < 0 ? '记下这次，改完再比。' :
    '比第 ' + (reference() + 1) + ' 张，' + compareRuns(runs()[reference()], score())
  return {
    rounds: [
      historyPages(),
      {
        task: '最多选四项。模拟训练用时 ≤ 90 秒，平均验证损失 ≤ 3.28。',
        hint: '先算刚好学够要几秒。若超时，看这四个名额里，能不能匀一个给减少步数的改动。多跑几步前，先看水壶还留了几秒。',
        view: () => (
          <>
            <div class="race-meter" style={{ '--kettle': 'url("' + asset('/art/kettle.webp') + '")' }}
              data-made={String(enough() && seconds() <= 90)}>
              <Watch time={seconds()} />
              <div class="race-reading">
                <div class="race-rate">
                  <span>每步 <b>{score().stepMs} ms</b> × {steps()} 步</span>
                  <span>平均验证损失 <b data-ok={String(enough())}>{loss().toFixed(3)}</b></span>
                </div>
                <Bar label="预估用时" max={90} scale={150} value={seconds()}
                  text={seconds().toFixed(2) + ' s / 90 s'} hot={seconds() > 90} />
                <div class="race-status" role="status" aria-atomic="true">
                  <span>{items().length} / 4 项　{status()}</span>
                  <span>达标需 {goal()} 步</span>
                </div>
              </div>
            </div>
            <div class="race-patches" role="group" aria-label="模拟改动，最多选四项">
              {patches.map(([name, effect], id) => (
                <button type="button" aria-pressed={has(id) ? 'true' : 'false'}
                  data-pending={String(plan().pending === id)}
                  data-exchange={String(holding() && has(id))}
                  onFocus={() => show(id)} onBlur={() => show(-1)}
                  onPointerEnter={() => show(id)} onPointerLeave={() => show(-1)}
                  onClick={() => setPlan(takePatch(plan(), id))}>
                  <strong>
                    <i aria-hidden="true">{has(id) ? (holding() ? '↔' : '✓') : plan().pending === id ? '…' : '＋'}</i>
                    {name}
                  </strong>
                  <span>{effect}</span>
                </button>
              ))}
            </div>
            <div class="race-tune">
              <label class="st-slider">
                <span>训练步数</span>
                <div class="race-track">
                  <input type="range" step="20" {...railProps(700, 1000, steps())}
                    onInput={(e) => setSteps(e.currentTarget.valueAsNumber)} />
                  <i aria-hidden="true" style={{ left: 'calc(8px + (100% - 16px) * ' + (goal() - 700) / 300 + ')' }} />
                </div>
                <strong>{steps()}</strong>
              </label>
              <button type="button" class="race-goal" disabled={steps() === goal()} onClick={() => setSteps(goal())}>
                试算 {goal()} 步
              </button>
            </div>
            <div class="race-decide" data-holding={String(holding())}>
              <span role="status" aria-atomic="true">{holding() ? preview() : delta()}</span>
              <Show when={holding()} fallback={
                <button type="button" data-inspect="" class="race-record" onClick={record}>记录试跑</button>
              }>
                <button type="button" onClick={() => setPlan({ items: items(), pending: -1 })}>取消换卡</button>
              </Show>
            </div>
            <Show when={runs().length > 0}>
              <div class="race-ledger" role="group" aria-label="最近三次试跑，点按恢复整套参数">
                {runs().map((r, i) => (
                  <button type="button" aria-pressed={r.id === score().id ? 'true' : 'false'} onClick={() => restore(r)}>
                    <b>{i + 1}</b>
                    <span>{r.items.map((id) => patches[id][0]).join('、') || '基线'}</span>
                    <span>{r.stepMs} ms × {r.steps}</span>
                    <strong>{r.seconds.toFixed(2)} s</strong>
                    <span>损失 {r.loss.toFixed(3)}</span>
                    <em>{r.id === score().id ? '当前' : '恢复'}</em>
                  </button>
                ))}
              </div>
            </Show>
            <p class="race-rule">想多久都行。金针和白线标出 90 秒，三角标出刚好达标的步数。八卡、数据和收益均为模拟。</p>
          </>
        ),
        solve() {
          setPlan({ items: [0, 1, 2, 3], pending: -1 })
          setSteps(840)
        },
        check: () => holding() ? '只够四项。选一项换下，或先取消换卡。' : raceAdvice(items(), steps()),
      },
    ],
    result: () => `${steps()} 步　·　${seconds().toFixed(2)} 秒　·　验证损失 ${loss().toFixed(3)}`,
    insight:
      '每步算得快和更少步学会都能缩短总用时。现实里各项改动会相互影响，需要逐项消融、复跑，再验证组合。这里的线性估算仅用于解题，无法用于真实赛道提交。',
    log: '蓝皮夹选自公开主榜。计时方式和软件栈曾经变化，两项纪录的差不能直接当成某个技术的独立收益。90 秒目标由天文台自定。',
    python: () => `# 天文台教学模型，所有增益系数均为虚构
bf16, flash, overlap, muon, tune = ${JSON.stringify(seq(5).map((i) => Number(has(i))))}
steps = ${steps()}
step_ms = 132 - 14*bf16 - 10*flash - 8*overlap + 4*muon
goal = 1000 - 160*muon - 40*tune
seconds = steps * step_ms / 1000
mean_loss = 3.28 + (goal - steps) * .00015
assert bf16 + flash + overlap + muon + tune <= 4
print(round(seconds, 2), round(mean_loss, 3))
print(seconds <= 90 and mean_loss <= 3.28)`,
  }
}
