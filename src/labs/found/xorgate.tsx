// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { toggles, circuit, oneLayer } from '../../content/switchboard'
import { ambience } from '../../ambience'
import { asset } from '../../media'
import { Select, type Trial } from '../secondKit'

const values = [-1, 0, 1]
const show = (v: number) => String(v).replace('-', '−')
const lamps = ['灭', '亮']
const flip = (n: number) => (n ? '↑' : '↓')
const readings = (n: number) =>
  '左' + flip(toggles[n].l) + '　右' + flip(toggles[n].r) + '　灯' + lamps[toggles[n].goal]

export function xorgate(): Trial {
  const [pose, setPose] = createSignal(0),
    [seen, setSeen] = createSignal([0])
  const [prediction, setPrediction] = createSignal(-1)
  function click(n: number) {
    const i = pose() ^ (1 << n)
    if (!seen().includes(i)) setSeen([...seen(), i])
    setPose(i)
    ambience.touch(n === 0 ? 'myClick' : 'herClick')
  }
  const [a, setA] = createSignal(0),
    [b, setB] = createSignal(1),
    [c, setC] = createSignal(2)
  const [last, setLast] = createSignal(-1)
  const sum = () => oneLayer(values[a()], values[b()], values[c()])
  const [back, setBack] = createSignal(0),
    [active, setActive] = createSignal(1),
    [merge, setMerge] = createSignal(1)
  const run = () => circuit(back() === 1, active() === 0, merge() === 0)
  const dialog = ['拨左边', '拨右边']
  return {
    rounds: [
      {
        task: '拨动两只白开关，把四种摆法都试一遍。停在灯亮的地方。要是我俩再同时各拨一下，灯会怎样？',
        hint: '从两边都朝下开始，左，右，左，就走过四种了。亮的时候，哪边向上？两边一起换个方向呢？',
        view: () => (
          <div class="fd-mixing">
            <div>
              <div class="fd-box" role="group" aria-label="两只白开关">
                {toggles.map((row, i) => (
                  <img src={asset('/art/' + row.picture + '.webp')} alt="" data-on={String(i === pose())} />
                ))}
                {dialog.map((title, n) => (
                  <button
                    type="button"
                    onClick={() => click(n)}
                    aria-label={title}
                    aria-pressed={pose() & (1 << n) ? 'true' : 'false'}
                  >
                    <span>{title}</span>
                  </button>
                ))}
              </div>
              <div class="fd-inline" role="status">
                <b>{readings(pose())}</b>
                <span>试过 {seen().length} / 4</span>
              </div>
            </div>
            <div>
              <p class="st-note">上是 1，下是 0。每一格先记左，再记右。</p>
              <div class="fd-toggles">
                {toggles.map(({ pattern, goal }, i) => (
                  <div data-at={String(i === pose())}>
                    <span>{pattern}</span>
                    <strong data-lit={String(seen().includes(i) && goal === 1)}>
                      {seen().includes(i) ? lamps[goal] : '？'}
                    </strong>
                  </div>
                ))}
              </div>
              <Select
                label="同时拨完"
                choices={['灭了', '还亮着']}
                value={prediction()}
                set={setPrediction}
              />
            </div>
          </div>
        ),
        solve: () => {
          setPose(2)
          setSeen([0, 1, 3, 2])
          setPrediction(1)
        },
        check: () => {
          if (seen().length !== 4) return '还有地方没去。看小格子，哪个问号还没填上？'
          if (!toggles[pose()].goal) return '黑漆漆的，看不清台词了。你挑一边拨一下。'
          if (prediction() < 0) return '先停在这儿。要是我俩又赶在一起动，灯还会亮吗？'
          return prediction() === 1 ? '' : '再看那两格亮着的。左高右低换成左低右高，灯灭了吗？'
        },
      },
      {
        task: '先让一层算准前三行。左、右各乘一个数，合起来再加偏置。亮要得 1，灭要得 0。锁住这三个数，最后一行会算出几？',
        hint: '第一行只剩偏置，得填 0。接下来两行，每次只有一边往上拨。要让它们各得 1，就各乘几？',
        view: () => (
          <div class="fd-mixing">
            <div>
              <div class="fd-truth">
                <div>
                  <span>左</span>
                  <span>右</span>
                  <span>算出</span>
                  <span>要得</span>
                </div>
                {toggles.map(({ l, r, goal }, i) => (
                  <div data-result={i === 3 ? 'unknown' : String(sum()[i] === goal)}>
                    <span>{l}</span>
                    <span>{r}</span>
                    <strong>{i === 3 ? '？' : show(sum()[i])}</strong>
                    <span>{goal}</span>
                  </div>
                ))}
              </div>
              <p class="fd-equation">
                左 × ({show(values[a()])}) ＋ 右 × ({show(values[b()])}) ＋ ({show(values[c()])})
              </p>
            </div>
            <div>
              <Select label="偏置" choices={values.map(show)} value={c()} set={setC} />
              <Select label="左边乘" choices={values.map(show)} value={a()} set={setA} />
              <Select label="右边乘" choices={values.map(show)} value={b()} set={setB} />
              <Select label="两边都向上" choices={[0, 1, 2]} value={last()} set={setLast} />
            </div>
          </div>
        ),
        solve: () => {
          setC(1)
          setA(2)
          setB(2)
          setLast(2)
        },
        check: () => {
          const [off, l, r, both] = sum()
          if (off !== 0) return '第一行，左和右都是零。单剩最后加的那个数，该让它是多少？'
          if (l !== 1) return '第二行。右边没动，偏置也是零。左边乘完，得让灯亮。'
          if (r !== 1) return '第三行，换边了。只靠右边，也得算出一。'
          if (last() < 0) return '这就动不了了。前三行把每个数都定死了。你替我把第四行算出来。'
          return last() === both ? '' : '灯该得零。这层却把左边的一、右边的一放到了一起。它实际上算出几？'
        },
      },
      {
        task: '换两层。第一路算左减右，另一路交给你。选好中间那道门，再让第二层收下两路的结果。四行都要对。',
        hint: '两路各管一种亮法。第二路反过来减，两边都用 ReLU 把负数变成零。最后加起来。',
        view: () => (
          <div class="fd-mixing">
            <div>
              <div class="fd-truth fd-net">
                <div>
                  <span>左右</span>
                  <span>两路</span>
                  <span>过门后</span>
                  <span>算出</span>
                  <span>要得</span>
                </div>
                {toggles.map(({ pattern, goal }, i) => {
                  const row = () => run()[i]
                  return (
                    <div data-result={String(row().correct)}>
                      <span>{pattern}</span>
                      <span>
                        {show(row().a)}，{show(row().b)}
                      </span>
                      <span>
                        {show(row().x)}，{show(row().y)}
                      </span>
                      <strong>{show(row().value)}</strong>
                      <span>{goal}</span>
                    </div>
                  )
                })}
              </div>
              <p class="st-note" role="status">
                算对 {run().filter((x) => x.correct).length} / 4　·　每对数先写第一路。
              </p>
            </div>
            <div>
              <p class="st-note">第一路　左 − 右</p>
              <Select label="另一路" choices={['左 − 右', '右 − 左']} value={back()} set={setBack} />
              <Select label="中间" choices={['ReLU', '原样通过']} value={active()} set={setActive} />
              <Select label="第二层" choices={['相加', '前减后']} value={merge()} set={setMerge} />
            </div>
          </div>
        ),
        solve: () => {
          setBack(1)
          setActive(0)
          setMerge(0)
        },
        check: () => {
          if (run().every((x) => x.correct)) return ''
          if (!back()) return '两路做了一模一样的减法。右边独自拨上去时，谁给我留下一个正数呢？'
          if (active()) return '现在一正一负。想让正的留下，负的变成零，给它们各安一道什么门？'
          return '只拨右边。过门后拿到零和一。想要一，就别再把后面那个减掉了。'
        },
      },
    ],
    result: () =>
      '四种摆法，依次得到 ' +
      run()
        .map((t) => t.value)
        .join('、') +
      '。灯光师，可以开场了。',
    insight:
      '前三行把单层的两个权重和偏置定成了 1、1 和 0，第四行只会得 2。加上 ReLU，两路各留下朝一个方向的差，再相加就得到绝对差。对 0 和 1 来说，这恰好是异或。',
    log: '幕布背后　·　上拨为一。试试把 ReLU 换成原样返回，再看第四列。',
    python: () => `def ReLU(x):
    return max(0, x)

print("左 右 单层 两层 要得")
for 左, 右 in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    单层 = 左 * ${values[a()]} + 右 * ${values[b()]} + ${values[c()]}
    两层 = ReLU(左 - 右) + ReLU(右 - 左)
    目标 = int(左 != 右)
    print(左, 右, 单层, 两层, 目标)`,
  }
}
