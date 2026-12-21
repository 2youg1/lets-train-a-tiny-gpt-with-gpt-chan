// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, Show } from 'solid-js'
import { entry } from '../content/recordBook'
import { raceScore, raceAdvice } from './racePlan'
import { Bar, Readout, Slider, Tiles, picks, seq, type Trial } from './secondKit'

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
  const next = () => rows().indexOf(-1)
  function file(id: number) {
    write((old) => {
      const pages = old.slice()
      const found = pages.indexOf(id)
      if (found >= 0) pages[found] = -1
      else if (pages.includes(-1)) pages[pages.indexOf(-1)] = id
      return pages
    })
  }
  return {
    task: '蓝皮夹里的五张标签掉了。读每页的线索，选一张贴回去。再点同一张就能揭下。',
    hint: '先看它在改什么。是数的写法、参数的更新、梯度的运输，还是注意力的算法？用时是那一整次的成绩。',
    view: () => (
      <div class="st-history">
        <div class="st-riddle" aria-live="polite">
          <Show when={next() >= 0} fallback={<strong>五页都齐了。核对一下，哪一页还想换？</strong>}>
            <span>
              第 {next() + 1} 页　·　{milestones[order[next()]]?.[0]}　／　{milestones[order[next()]]?.[2]}
            </span>
            <strong>{milestones[order[next()]]?.[3]}</strong>
          </Show>
        </div>
        <div class="st-stickers">
          {milestones.map(([, title], id) => (
            <button
              type="button"
              aria-pressed={rows().includes(id) ? 'true' : 'false'}
              onClick={() => file(id)}
            >
              <b>{rows().includes(id) ? rows().indexOf(id) + 1 : '＋'}</b>
              {title}
            </button>
          ))}
        </div>
        <ol class="st-binder">
          {order.map((row, i) => (
            <li data-now={i === next() ? 'yes' : 'no'}>
              <span>
                {i + 1}　{milestones[row][0]}
              </span>
              <strong>{milestones[rows()[i]]?.[1] ?? (i === next() ? '贴在这里' : '—')}</strong>
              <span>{milestones[row][2]}</span>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => write(blank())}>
          全部揭下
        </button>
      </div>
    ),
    solve: () => write(order.slice()),
    check: () => {
      if (next() >= 0)
        return (
          '还有 ' +
          rows().filter((v) => v < 0).length +
          ' 张没贴完。看看第 ' +
          (next() + 1) +
          ' 页留下了什么线索。'
        )
      const bad = order.findIndex((n, i) => n !== rows()[i])
      return bad < 0
        ? ''
        : '第 ' +
            (bad + 1) +
            ' 页。' +
            milestones[order[bad]][4] +
            ' 先把「' +
            milestones[rows()[bad]][1] +
            '」揭下来吧。'
    },
  }
}
const patches = [
  'BF16 激活　−14 ms',
  '分块注意力　−10 ms',
  '通信重叠　−8 ms',
  'Muon　+4 ms / −160 步',
  '调度优化　−40 步',
]

// These coefficients are invented for the observatory. They never predict real H100 performance.
export function speedrun(): Trial {
  const plan = picks()
  const [steps, setSteps] = createSignal(1000)
  const [runs, setRuns] = createSignal<string[]>([])
  const score = createMemo(() => raceScore(plan.items(), steps()))
  const stepMs = () => score().stepMs
  const goal = () => score().goal
  const seconds = () => score().seconds
  const loss = () => score().loss
  const enough = () => steps() >= goal()
  const legal = () => plan.items().length <= 4
  const record = () => {
    const summary = `${
      plan
        .items()
        .map((i) => patches[i].split('　')[0])
        .join('、') || '基线'
    } / ${steps()} 步 / ${seconds().toFixed(2)} s / ${loss().toFixed(3)}`
    setRuns((old) => [summary, ...old.filter((t) => t !== summary)].slice(0, 3))
  }
  return {
    rounds: [
      historyPages(),
      {
        task: '选最多四项改动，让模拟用时 ≤ 90 秒，平均验证损失 ≤ 3.28。八卡和数据只是假设。只计模拟训练时间，想多久都行。',
        hint: '先算刚好学够要几秒。若超时，看这四个名额里，能不能匀一个给减少步数的改动。多跑几步前，先看水壶还留了几秒。',
        view: () => (
          <>
            <Tiles labels={patches} selected={plan.has} toggle={plan.toggle} />
            <Slider label="训练步数" min={700} max={1000} step={20} value={steps()} set={setSteps} />
            <p class="st-note">
              已用 {plan.items().length}/4 项　每步 {stepMs()} ms　预计达标需 {goal()}{' '}
              步。「−步数」减少达标所需步数。白线是 90 秒时限。
            </p>
            <Bar
              label="用时预估"
              max={90}
              scale={150}
              value={seconds()}
              text={seconds().toFixed(2) + ' s / 90 s'}
              hot={seconds() > 90}
            />
            <div class="st-metrics">
              <Readout label="平均验证损失" value={loss().toFixed(3)} good={enough()} />
              <Readout
                label="天文台模拟赛"
                value={
                  !legal()
                    ? '改动超限'
                    : !enough() && seconds() > 90
                      ? '两项都没过'
                      : !enough()
                        ? '尚未学够'
                        : seconds() > 90
                          ? '预计超时 ' + (seconds() - 90).toFixed(2) + ' s'
                          : '赶上了'
                }
                good={legal() && enough() && seconds() <= 90}
              />
              <button type="button" disabled={!legal()} onClick={record}>
                记录试跑
              </button>
            </div>
            <details class="st-runs">
              <summary>最近三次　·　已记录 {runs().length} 条</summary>
              {runs().map((r) => (
                <p>{r}</p>
              ))}
            </details>
          </>
        ),
        solve() {
          plan.set([0, 1, 2, 3])
          setSteps(840)
        },
        check: () => raceAdvice(plan.items(), steps()),
      },
    ],
    result: () => `${steps()} 步　·　${seconds().toFixed(2)} 秒　·　验证损失 ${loss().toFixed(3)}`,
    insight:
      '每步算得快和更少步学会都能缩短总用时。现实里各项改动会相互影响，需要逐项消融、复跑，再验证组合。这里的线性估算仅用于解题，无法用于真实赛道提交。',
    log: '蓝皮夹选自公开主榜。计时方式和软件栈曾经变化，两项纪录的差不能直接当成某个技术的独立收益。90 秒目标由天文台自定。',
    python: () => `# 天文台教学模型，所有增益系数均为虚构
bf16, flash, overlap, muon, tune = ${JSON.stringify(seq(5).map((i) => Number(plan.has(i))))}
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
