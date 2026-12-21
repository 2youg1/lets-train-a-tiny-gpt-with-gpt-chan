// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal } from 'solid-js'
import { projected, beakSlope, moonSlope, gapSlope } from '../../content/projected'
import { paperFlight } from '../../shadowPlay'
import { Readout, Select, Slider, type Trial } from '../secondKit'

const start = projected(0)
const step = [1 / 16, 1 / 64, 1 / 32]
const viaWing = [-8, -48, 48],
  viaMoon = [-16, 16, -8],
  combined = [-32, -64, 32]
const signed = (n: number) => (n > 0 ? '+' + n : String(n).replace('-', '−'))
function ShowStage(props: { w: number }) {
  let slot!: HTMLDivElement
  createEffect(
    () => props.w,
    (w) => slot.replaceChildren(paperFlight(w)),
  )
  const read = () => projected(props.w)
  return (
    <>
      <div class="fd-flight" ref={slot} />
      <div class="st-metrics" aria-live="polite">
        <Readout label="推到（毫米）" value={props.w} />
        <Readout label="高差" value={signed(read().gap)} good={!read().gap} />
        <Readout label="损失" value={read().loss} good={!read().loss} />
      </div>
    </>
  )
}

export function chain(): Trial {
  const [button, setButton] = createSignal(0)
  const [gap, setGap] = createSignal(-1)
  const [left, setLeft] = createSignal(-1)
  const [right, setRight] = createSignal(-1)
  const [sum, setSum] = createSignal(-1)
  const [rate, setRate] = createSignal(-1)
  const w = () => -start.gradient * (step[rate()] ?? 0)
  const choose = [2, 8, 4]
  return {
    rounds: [
      {
        task: '从零开始，拖动白扣，直到燕子吃到月亮。看看幕上两边的高度。每往右推一毫米，高差增加几毫米？',
        hint: '嘴尖从 66 升到 72，月亮从 70 升到 72。高差是嘴尖减月亮，从 −4 变成了几？',
        view: () => (
          <>
            <ShowStage w={button()} />
            <Slider
              label="白扣"
              min={0}
              max={2}
              step={0.25}
              value={button()}
              set={setButton}
              text={button() + ' 毫米'}
            />
            <p class="st-note">嘴尖高度 − 月亮最左端的高度 = 高差。扣子在零时，两边是 66 和 70 毫米。</p>
            <Select label="高差增加" choices={choose} value={gap()} set={setGap} />
          </>
        ),
        solve: () => {
          setButton(1)
          setGap(choose.indexOf(gapSlope))
        },
        check: () => {
          const n = projected(button()).gap
          if (n)
            return n < 0 ? '月亮还在上头。往右推，别推到头。' : '这回高了 ' + n + ' 毫米。慢一点，往回收。'
          if (gap() < 0) return '吃到了。别急着松手，从开始到现在，高差变了多少？'
          return choose[gap()] === gapSlope
            ? ''
            : choose[gap()] === 8
              ? '嘴尖往上六，月亮也往上躲了两。它俩真能一下靠近八毫米？'
              : '两毫米是月亮自己走的。再看看燕子追上来多少。'
        },
      },
      {
        task: '扣子已退回零。损失对高差的坡度是 2 × 高差，也就是 −8。沿两条路往回乘，算出损失对扣子位置的坡度。',
        hint: '燕子这路是 −8 × 1 × 3 × 2。月亮那路是 −8 × (−1) × 2 × 1。升高月亮会把高差往小了推，所以有个负号。',
        view: () => (
          <>
            <div class="fd-origin">高差 −4　·　损失 16　·　传到高差 −8</div>
            <div class="fd-branches">
              <div>
                <p>嘴尖这条路　× (+1)　× 3　× 2</p>
                <Select label="燕子传回" choices={viaWing.map(signed)} value={left()} set={setLeft} />
              </div>
              <div>
                <p>月亮这条路　× (−1)　× 2　× 1</p>
                <Select label="月亮传回" choices={viaMoon.map(signed)} value={right()} set={setRight} />
              </div>
            </div>
            <Select label="扣子的梯度" choices={combined.map(signed)} value={sum()} set={setSum} />
          </>
        ),
        solve: () => {
          setLeft(viaWing.indexOf(start.viaBird))
          setRight(viaMoon.indexOf(start.viaMoon))
          setSum(combined.indexOf(start.gradient))
        },
        check: () => {
          if (left() < 0 || right() < 0) return '还少一路。一个扣子牵了两根线，两边都算。'
          if (viaWing[left()] !== start.viaBird)
            return '燕子这边，嘴尖升得越高，高差越大。先保留 −8 的负号，再乘三和二。'
          if (viaMoon[right()] !== start.viaMoon)
            return '月亮这边，高度前有减号。−8 还要乘一个 −1，再算上两倍。'
          if (sum() < 0) return '两边都传到了。把你选的两个数加起来。'
          return combined[sum()] === start.gradient ? '' : '−48 和 +16，加起来还有多少？正负方向别弄反了。'
        },
      },
      {
        task: '让程序从零只推一次。用刚才的梯度 −32 试几个学习率，留下能让燕嘴碰到月亮的那个。',
        hint: '从零减去一个负数，往右走。要一步走到 1，学习率乘 32 就得是 1。',
        view: () => (
          <>
            <ShowStage w={w()} />
            <Select label="学习率" choices={step.map((t) => '1 / ' + 1 / t)} value={rate()} set={setRate} />
            <p class="fd-equation">
              新位置 = 0 − {rate() < 0 ? '？' : '(1 / ' + 1 / step[rate()] + ')'} × (−32)
              {rate() >= 0 ? ' = ' + w() : ''}
            </p>
          </>
        ),
        solve: () => setRate(step.findIndex((t) => projected(-start.gradient * t).loss === 0)),
        check: () => {
          if (rate() < 0) return '选个学习率，看看这次走几格。'
          const g = projected(w()).gap
          return g > 0
            ? '飞过头了。高差从负四变成正四，平方以后还是十六。'
            : g < 0
              ? '方向对了。扣子还差半毫米，嘴尖还低两毫米。'
              : ''
        },
      },
    ],
    result: () => '白扣往右一毫米，燕子追上了月亮。两条路传回 −48 和 +16，加在一起，梯度是 −32。',
    insight:
      '同一个参数用在两处，每一处都要算。沿一条路，乘上每段的局部坡度。在分岔处往回汇合，各路带着正负号相加。这里正好一步把损失降到零，换个机关就得重新看步幅。',
    log: '戏台的两根线　·　两路共用一个参数。试着改动初始值或学习率，看看高差和损失怎样变。',
    python: () => `def 排演(w):
    嘴尖 = (22 + 2 * w) * 3
    月亮 = (35 + w) * 2
    高差 = 嘴尖 - 月亮
    损失 = 高差 ** 2
    传回 = 2 * 高差
    燕子这路 = 传回 * 1 * 3 * 2
    月亮这路 = 传回 * (-1) * 2 * 1
    梯度 = 燕子这路 + 月亮这路
    return 高差, 损失, 梯度

w = 0
学习率 = 1 / ${1 / step[rate()]}
高差, 损失, 梯度 = 排演(w)
print("高差、损失、梯度", 高差, 损失, 梯度)
w = w - 学习率 * 梯度
print("新位置", w, "再算", 排演(w))`,
  }
}
