// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal } from 'solid-js'
import { values, tickets, turn, lift, signs, collect, project } from '../../content/windmill'
import { stageMechanism } from '../../windTheatre'
import { Select, Slider, type Trial } from '../secondKit'

const original = collect(tickets)
const target = project(original)
const backwards = [...original].reverse()
const next = project(backwards)
const weight = ['0', '1/4', '1/2', '3/4', '1']
const pairs = [
  [2, 2],
  [3, 2],
  [2, 3],
  [1, 2],
]
const vector = (x: number[]) => '[' + x.join(', ') + ']'
const option = (x: number[]) => x.map((k) => (k < 0 ? '−1' : '1')).join('，')
const signed = (x: number) => (x < 0 ? '−' + Math.abs(x) : '+' + x)

function TwoLines(props: { pair: number[]; left?: number[]; right?: number[] }) {
  let box!: HTMLDivElement
  const d = () => project(props.pair, props.left, props.right)
  createEffect(d, ({ spin, wave }) => box.replaceChildren(stageMechanism(spin, wave)))
  return (
    <>
      <div class="fd-props" ref={box} />
      <div class="fd-sums" aria-live="polite">
        <strong>风车　{d().spin} 格</strong>
        <strong>浪高　{signed(d().wave)} 格</strong>
        <span>甲乙　{vector(props.pair)}</span>
        <span>平均　{d().mean}</span>
      </div>
    </>
  )
}
export function headmix(): Trial {
  const [saved, setSaved] = createSignal(-1)
  const [first, setFirst] = createSignal(1),
    [second, setSecond] = createSignal(0)
  const [p, setP] = createSignal(tickets[0]),
    [q, setQ] = createSignal(tickets[1])
  const [real, setReal] = createSignal(-1)
  const pair = () => collect([p(), q()])
  return {
    rounds: [
      {
        task: '你站在「海浪」这里，两个头各取一份。看清每行的权重和 V，算完照甲、乙的顺序留在纸上。',
        hint: '先算甲。四的四分之三，加上零的四分之一。乙这一行，哪一格的 V 有东西可拿？',
        view: () => (
          <>
            {['甲', '乙'].map((name, i) => (
              <div class="fd-half">
                <div>{name}　·　风车在左，海浪在右</div>
                <div class="fd-sums">
                  <span>权重 {weight[tickets[i]]}</span>
                  <span>权重 {weight[4 - tickets[i]]}</span>
                  <b>V = {values[i][0]}</b>
                  <b>V = {values[i][1]}</b>
                </div>
              </div>
            ))}
            <Select label="拼在一起" choices={pairs.map(vector)} value={saved()} set={setSaved} />
          </>
        ),
        solve: () => setSaved(pairs.findIndex((x) => x.every((v, i) => v === original[i]))),
        check: () => {
          const guess = pairs[saved()]
          if (!guess) return '先算两排数，各把左右两份加起来。甲写在前面。'
          if (guess[1] === 3) return '甲乙排反了？甲拿到四的四分之三，先把它写在左边。'
          if (guess[0] === 1) return '四分之一倒进了右边那只。甲的四，压在哪只碟子底下？'
          if (guess[0] !== original[0]) return '乙可以对半分。甲在风车那儿多分到了一点，重新算算。'
          return ''
        },
      },
      {
        task: '给输出矩阵选两列。每列第一个数乘甲，第二个数乘乙，再相加。要让风车向前转五格，海浪升一格。',
        hint: '甲是三，乙是二。风车要两份力气都往前使。海浪往上三格，得再压回去两格。每列的两个数依次乘甲和乙。',
        view: () => (
          <div class="fd-mixing">
            <div>
              <TwoLines pair={original} left={signs[first()]} right={signs[second()]} />
            </div>
            <div>
              <p class="st-note">每列按甲、乙的次序写。譬如「−1，1」是 −3 + 2。</p>
              <Select label="第一列 · 风车" choices={signs.map(option)} value={first()} set={setFirst} />
              <Select label="第二列 · 海浪" choices={signs.map(option)} value={second()} set={setSecond} />
            </div>
          </div>
        ),
        solve: () => {
          setFirst(signs.indexOf(turn))
          setSecond(signs.indexOf(lift))
        },
        check: () => {
          const { spin, wave } = project(original, signs[first()], signs[second()])
          if (spin !== target.spin) return '第一列先看风车。两个头交来三和二，哪两种力道加起来是五？'
          if (wave !== target.wave)
            return wave === next.wave
              ? '这回退潮了。海浪这列，谁前面该放负号？'
              : '浪跑得太远了。海浪这列，留一个负号试试。'
          return ''
        },
      },
      {
        task: '这次只改两个头给风车的权重，余下的自动给海浪。让风车留在第五格，把浪降到 −1 格。如果只留下两头的平均数，分得出涨落吗？',
        hint: '想让三和二交换。甲的四在风车那儿，分一半给它。乙的四在海浪那儿，这回要分给海浪四分之三。两边的平均数有变吗？',
        view: () => (
          <div class="fd-mixing">
            <div>
              <TwoLines pair={pair()} />
            </div>
            <div>
              <p class="st-note">原来 [3, 2]，平均 2.5。现在也用甲 + 乙转风车，甲 − 乙升海浪。</p>
              <Slider label="甲给风车" min={1} max={3} value={p()} set={setP} text={weight[p()]} />
              <Slider label="乙给风车" min={1} max={3} value={q()} set={setQ} text={weight[q()]} />
              <div class="fd-sums">
                <span>甲 = 4 × {weight[p()]}</span>
                <span>乙 = 4 × {weight[4 - q()]}</span>
              </div>
              <Select label="只看平均" choices={['能分', '不能分']} value={real()} set={setReal} />
            </div>
          </div>
        ),
        solve: () => {
          setP(backwards[0])
          setQ(4 - backwards[1])
          setReal(1)
        },
        check: () => {
          const m = project(pair())
          if (m.spin !== target.spin)
            return '风车偏了。两份合起来还要有五。乙的四在海浪下面，你的手按着风车那一份。'
          if (m.wave !== next.wave) return '浪还在上头。两份加起来是五，甲比乙少一，甲该拿几？'
          if (real() < 0)
            return '风车又回到了第五格。你只告诉我一个平均数，我猜得出是刚才那片海，还是现在这片吗？'
          return real() === 1 ? '' : '两次都是二点五。就算把这个数告诉我一百遍，我也猜不出浪头在哪一边。'
        },
      },
    ],
    result: () => '风车转到第五格。把 [3, 2] 换成 [2, 3]，平均还是 2.5，浪从 +1 退到了 −1。',
    insight:
      '每个头各算一行加权和。先按固定顺序拼接，输出矩阵就可以分别取用不同头的信息。这两组数如果先平均，第二列要的差就找不回来了。',
    log: '两只纸偶　·　一个查询位置，两个注意力头。改变每个头给风车的份额，观察两列输出。',
    python: () => `# 每个头按「风车、海浪」顺序取值
V = [[4, 0], [0, 4]]
# 每行对应一个头，每列对应一根线
W = [[1, 1], [1, -1]]

def 演一次(风车份额):
    两个头 = []
    for i in range(2):
        a = 风车份额[i]
        两个头.append(a * V[i][0] + (1 - a) * V[i][1])
    动作 = []
    for j in range(2):
        动作.append(两个头[0] * W[0][j] + 两个头[1] * W[1][j])
    print("甲乙", 两个头, "平均", sum(两个头) / 2, "风车和海浪", 动作)

演一次([3/4, 2/4])
演一次([${p()}/4, ${q()}/4])`,
  }
}
