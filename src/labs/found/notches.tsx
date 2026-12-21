// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { picks, replace, Select, Slider, type Trial } from '../secondKit'
import {
  beforeCut,
  halves,
  bits,
  snapped,
  block,
  scales,
  edges,
  smallest,
  tailor,
} from '../../content/notches'

const choices = [
  [-3, -2, -1],
  [-2, -1, 0],
  [4, 5, 6],
  [7, 8, 9],
]
const display = (n: number) => String(n).replace('-', '−')
const costs = [32, 48, 64, 128]
const ties = tailor.map((v) => snapped(v, 2))
const marked = smallest(beforeCut)!
const pair = halves.map((x) => smallest(x)!)
const center = beforeCut.map((x, i) => (snapped(x, marked).q === 0 ? i : -1)).filter((i) => i >= 0)

function Rule(props: { label: string; number: number; turn: (n: number) => void }) {
  const s = () => scales[props.number]
  return (
    <div class="fd-rule">
      <Slider
        label={props.label}
        min={0}
        max={scales.length - 1}
        value={props.number}
        set={props.turn}
        text={'× ' + s()}
      />
      <div class="fd-holes" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <span data-zero={String(i === 8)} />
        ))}
      </div>
      <div class="fd-ends">
        <b>{display(edges(s())[0])}</b>
        <span>0</span>
        <b>{edges(s())[1]}</b>
      </div>
    </div>
  )
}

export function notches(): Trial {
  const [holes, write] = createSignal([-1, -1, -1, -1])
  const q = (j: number) => choices[j][holes()[j]]
  const [single, size] = createSignal(0)
  const data = () => block(beforeCut, scales[single()])
  const tap = picks()
  const [cut, bisect] = createSignal([3, 0])
  const trial = (j: number) => block(halves[j], scales[cut()[j]])
  const [cost, pay] = createSignal(-1)
  const total = bits(beforeCut.length, 2)
  return {
    rounds: [
      {
        task: '每格长 2。为每个权重选一个格号。读回来的数会显示在旁边。离两个格号一样近，选偶数格号。',
        hint: '先除以二，越过 −8 到 7 就停在端点。负二点五在负三和负二正中间，哪个是偶数？',
        view: () => (
          <div class="fd-sew">
            <p class="st-note">可用的格号为 −8 到 7。读回时用格号乘 2。</p>
            {tailor.map((v, i) => (
              <div class="fd-set">
                <Select
                  label={display(v) + ' 的格号'}
                  value={holes()[i]}
                  choices={choices[i].map(display)}
                  set={(n) => write((a) => replace(a, i, n))}
                />
                <span>{q(i) == null ? '→ ？' : q(i) > 7 ? '格外' : '→ ' + display(q(i) * 2)}</span>
              </div>
            ))}
          </div>
        ),
        solve: () => write(ties.map((v, i) => choices[i].indexOf(v.q))),
        check: () => {
          for (let j = 0; j < tailor.length; j++) {
            if (q(j) == null) return '还有没挑格号的。先看看 ' + display(tailor[j]) + '。'
            if (q(j) === ties[j].q) continue
            if (j < 2)
              return (
                display(tailor[j]) + ' 除以二是 ' + display(ties[j].raw) + '。正中间，别忘了挑最近的偶数。'
              )
            if (j === 2) return '四点七。在四和五中间，偏哪边？'
            return '走到头啦。零号往右，数到第几格就到头了？'
          }
          return ''
        },
      },
      {
        task: '八个数共用一把尺。把刻度调到刚好全装得下，再点出所有读回时变成 0 的数。',
        hint: '一格长 8，最右边才能装下 56。靠近零的数里，4 正好卡在第 0 格和第 1 格中间。',
        view: () => (
          <div class="fd-sew">
            <Rule
              label="每格长"
              number={single()}
              turn={(n) => {
                size(n)
                tap.set([])
              }}
            />
            <div class="fd-dial" role="group" aria-label="点出读回时变成零的原数">
              {beforeCut.map((v, i) => (
                <button
                  type="button"
                  aria-label={'选中原数 ' + v}
                  aria-pressed={tap.has(i) ? 'true' : 'false'}
                  onClick={() => tap.toggle(i)}
                  data-lost={String(data().row[i].cut)}
                >
                  <b>{display(v)}</b>
                  <span>{data().row[i].cut ? '越界' : '格 ' + display(data().row[i].q)}</span>
                  <strong>↓ {display(data().row[i].back)}</strong>
                </button>
              ))}
            </div>
            <p class="st-note" aria-live="polite">
              {data().clipped ? '还有 ' + data().clipped + ' 个越界，停在两端。' : '没有越界。'}
              绝对误差合计 {data().loss}。下行是读回的数。已选 {tap.items().length} 个。调尺会清空勾选。
            </p>
          </div>
        ),
        solve: () => {
          size(scales.indexOf(marked))
          tap.set(center)
        },
        check: () => {
          if (scales[single()] !== marked) return '还有数被截短了。最右边的格子得够到五十六。'
          if (!tap.items().length) return '看最下面一排。哪几个数读回来成了零？'
          const picked = tap.items().find((i) => !center.includes(i))
          if (picked !== undefined) {
            const x = beforeCut[picked],
              { q, back } = data().row[picked]
            if (x === 7) return '第 0 格才读回零。比如 7，除以 8，离第 1 格更近。'
            return (
              '你点的 ' +
              display(x) +
              '，记在第 ' +
              display(q) +
              ' 格。乘回八，还是 ' +
              display(back) +
              '。找读回是零的。'
            )
          }
          if (!tap.has(2)) return '四除以八，刚好一半。偶数那格可别落下。'
          return tap.items().length !== center.length ? '还有读回后变成零的。看下面一行。' : ''
        },
      },
      {
        task: '分成两组，分别调到不越界的最细刻度。每个格号占 4 位，每把尺占 16 位。请结账。',
        hint: '前四个数用一格长 1 的尺就够了。后四个里有 56。别漏了两把尺的价钱。',
        view: () => (
          <div class="fd-deck">
            {halves.map((row, j) => (
              <div class="fd-sew">
                <Rule
                  label={(j ? '后' : '前') + '四个 · 每格'}
                  number={cut()[j]}
                  turn={(k) => bisect((a) => replace(a, j, k))}
                />
                <div class="fd-dial" aria-label={j ? '后四个数' : '前四个数'}>
                  {row.map((x, i) => (
                    <div data-lost={String(trial(j).row[i].cut)}>
                      <b>{display(x)}</b>
                      <span>{trial(j).row[i].cut ? '越界' : '格 ' + display(trial(j).row[i].q)}</span>
                      <strong>↓ {display(trial(j).row[i].back)}</strong>
                    </div>
                  ))}
                </div>
                <p class="st-note" aria-live="polite">
                  {trial(j).clipped ? '越界 ' + trial(j).clipped + ' 个' : '没有越界'}　绝对误差合计{' '}
                  {trial(j).loss}
                </p>
              </div>
            ))}
            <div class="fd-bill">
              <Select label="格号和尺子一共" choices={costs.map((c) => c + ' 位')} value={cost()} set={pay} />
              <p class="st-note">八个格号。每把尺另存一个十六位浮点数。不计其他开销。</p>
            </div>
          </div>
        ),
        solve: () => {
          bisect(pair.map((v) => scales.indexOf(v)))
          pay(costs.indexOf(total))
        },
        check: () => {
          if (scales[cut()[1]] !== pair[1]) return '后边的数还在外头。接住正五十六，也别忘了负五十六。'
          if (scales[cut()[0]] !== pair[0]) return '前边的数只走到七。试试一格短一点，还能不能装得下？'
          if (cost() < 0) return '还差最后一笔。格号和尺子，合在一起结账。'
          if (costs[cost()] === 48) return '一把尺，四十八位。现在桌上有几把？'
          if (costs[cost()] === 128) return '那是八个十六位的数原来的价钱。现在，格号各占几位？'
          if (costs[cost()] !== total) return '八个格号，一共三十二位。再把两把尺子的钱都添上去。'
          return ''
        },
      },
    ],
    result: () =>
      '原先八个十六位浮点数占 128 位。四位量化后，共用一把尺要 48 位，换成两把要 64 位。这回刚好能把八个数都还原。',
    insight:
      '分组有时能省下不少误差，不过每组还得多记一把尺。这里用四个数做一组，好拿在手里算。实际分组大小要看实现。省了空间，还得测模型的答案、延迟与能耗。',
    log: '请进　·　有符号 INT4。除以缩放因子，截到范围内，舍入到最近整数，正好一半取偶数。用时乘回每格长度。这里仅算格号和缩放因子的存储位数。',
    url: 'https://docs.nvidia.com/deeplearning/tensorrt/latest/inference-library/quantized-types-schemes.html',
    python: () => `# 这里只是模拟格号。Python 的列表不会因此压成四位
def 装盒(原数, 尺):
    格号 = []
    读回 = []
    for 数 in 原数:
        位置 = 数 / 尺
        位置 = min(7, max(-8, 位置))
        q = round(位置)  # 正好一半，选偶数
        格号.append(q)
        读回.append(q * 尺)
    print("格号", 格号, "读回", 读回)

装盒([-5, -3, 9.4, 17], 2)
权重 = [-3, 1, 4, 7, -56, 8, 32, 56]
装盒(权重, 8)
装盒(权重[:4], 1)
装盒(权重[4:], 8)
for 组数 in [1, 2]:
    print(组数, "组，需要", len(权重)*4 + 组数*16, "位")`,
  }
}
