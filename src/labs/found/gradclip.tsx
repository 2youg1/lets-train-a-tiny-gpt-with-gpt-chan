// SPDX-License-Identifier: MPL-2.0
import { createSignal, createEffect } from 'solid-js'
import { Select, Slider, replace, type Trial } from '../secondKit'
import {
  ceiling,
  dial,
  pairOfSteps,
  restoredFirst,
  mistaken,
  clippedSteps,
  lengthOf,
  shrink,
} from '../../content/shorten'
import { targetGrid } from '../../spotInk'
import { ambience } from '../../ambience'

const fixed = (x: number) => String(Number(x.toFixed(3))).replace('-', '−')
const show = (xs: number[]) => '(' + xs.map(fixed).join(', ') + ')'
const ordering = ['先裁剪再除以 4', '先除以 4 再裁剪']
const readings = [mistaken, restoredFirst]
const options = [mistaken.weights, [7, 6], restoredFirst.weights]

function Dial(props: { location: number[]; turn: (k: number, n: number) => void }) {
  let graph!: HTMLDivElement
  createEffect(
    () => props.location,
    ([a, b]) => graph.replaceChildren(targetGrid(a, b)),
  )
  const d = () => lengthOf(props.location)
  return (
    <div class="fd-deck fd-short">
      <div ref={graph} class="fd-lamp" />
      <div>
        <p class="st-note">红虚线指向原位置。方框内的点，不一定在圆里。</p>
        {['往右', '往上'].map((label, j) => (
          <Slider label={label} min={0} max={8} value={props.location[j]} set={(v) => props.turn(j, v)} />
        ))}
        <div class="fd-notice" aria-live="polite">
          离中心 {fixed(d())} 格　<b>{d() > ceiling ? '圈外' : d() === ceiling ? '圈上' : '圈内'}</b>
        </div>
      </div>
    </div>
  )
}

function Vector(props: { values: number[]; index: number; portion: number; change: (n: number) => void }) {
  const factor = () => props.portion / 4
  const out = () => shrink(props.values, factor())
  return (
    <div class="fd-vector">
      <div>
        <span>
          {props.index ? '乙' : '甲'}　{show(props.values)}
        </span>
        <strong>长 {fixed(lengthOf(props.values))}</strong>
      </div>
      <Slider
        label={props.index ? '乙乘多少' : '甲乘多少'}
        value={props.portion}
        set={props.change}
        min={0}
        max={6}
        text={'× ' + factor()}
      />
      <div aria-live="polite">
        <span>→ {show(out())}</span>
        <strong>长 {fixed(lengthOf(out()))}</strong>
      </div>
    </div>
  )
}

export function gradclip(): Trial {
  const [location, turn] = createSignal([5, 5])
  const [portions, change] = createSignal([4, 2])
  const [sequence, order] = createSignal(-1)
  const [result, read] = createSignal(-1)
  const row = () => readings[sequence()]
  const choose = (i: number) => {
    order(i)
    read(-1)
  }
  return {
    rounds: [
      {
        task: '这回看红虚线。往右 8、往上 6。把珠子移到这条虚线与半径为 5 的圆相交的地方。',
        hint: '原来的长度为 10。要缩到 5，右、上都减半。注意这次往右多，往上少。',
        view: () => (
          <Dial
            location={location()}
            turn={(k, n) => {
              const xy = replace(location(), k, n)
              if (lengthOf(xy) === ceiling) ambience.touch('lampStop', 0.4)
              turn(xy)
            }}
          />
        ),
        solve: () => turn(dial.step),
        check: () => {
          const d = lengthOf(location())
          if (d > ceiling)
            return location().every((n) => n === 5)
              ? '珠子还在圈外。横竖各五格，隔着对角线就有七格多。'
              : '珠子还在圈外。看看「离中心」，几格该停？'
          if (d < ceiling) return '退得有点多了。红虚线跟圆周交在哪儿？'
          if (location().some((v, j) => v !== dial.step[j]))
            return '长度对了，方向变了。原来向右和向上的格数比是八比六。'
          return ''
        },
      },
      {
        task: '甲、乙是两个独立的训练步。各选一个乘数。长度超过 3.5 的，刚好缩到 3.5。没超的原样留着。',
        hint: '甲长 7，三个数一起减半。乙长 1，原样保留。乘 1 就是不动。',
        view: () => (
          <div>
            <div class="fd-deck fd-vectors">
              {pairOfSteps.map((v, i) => (
                <Vector
                  values={v}
                  index={i}
                  portion={portions()[i]}
                  change={(n) => change((a) => replace(a, i, n))}
                />
              ))}
            </div>
            <p class="st-note">每支箭头都只用一个乘数。下行显示调整后的分量与总长度。</p>
          </div>
        ),
        solve: () => change(clippedSteps.map((s) => s.factor * 4)),
        check: () => {
          if (portions()[0] !== clippedSteps[0].factor * 4)
            return '甲的长度是 7。把 3.5 除以 7，拿这个比例去乘那三个数。'
          if (portions()[1] !== 4) return '乙没碰到圈。不打折，也不用把它拉长。'
          return ''
        },
      },
      {
        task: '损失放大了 4 倍，得到梯度 (24, 32)。排好还原和裁剪的次序，上限 5。用最简单的梯度下降更新一次。',
        hint: '先除回四，得到 (6, 8)。裁成 (3, 4)。学习率是 0.5，两个参数各从 10 减掉对应分量的一半。',
        view: () => (
          <div class="fd-deck">
            <div>
              <Select label="先后次序" choices={ordering} value={sequence()} set={choose} />
              <div class="fd-convert" aria-live="polite">
                <span>起初</span>
                <b>(24, 32)</b>
                <span>{sequence() === 0 ? '裁剪' : sequence() === 1 ? '除以 4' : '第一步'}</span>
                <b>{row() ? show(row().first) : '？'}</b>
                <span>{sequence() === 0 ? '除以 4' : sequence() === 1 ? '裁剪' : '第二步'}</span>
                <b>{row() ? show(row().last) : '？'}</b>
              </div>
            </div>
            <div>
              <p class="st-note">初始参数 (10, 10)。学习率 0.5。每个参数减去对应梯度的一半。这里不用动量。</p>
              <Select label="参数变成" choices={options.map(show)} value={result()} set={read} />
            </div>
          </div>
        ),
        solve: () => {
          order(1)
          read(2)
        },
        check: () => {
          if (sequence() === -1) return '刚才把损失乘了四。这个四，在裁剪之前除掉，还是之后？'
          if (sequence() === 0) return '先裁到五再除以四，整支箭头只剩 1.25 格。拦早了。'
          if (result() === 1) return '最后那一步还有学习率。要从参数里减掉的，是裁剪后的梯度乘 0.5。'
          if (result() === 0) return '那是先裁再除的结果。现在最后一行是哪两个数？'
          if (result() !== 2) return '两边都从十起步。这回各减多少？'
          return ''
        },
      },
    ],
    result: () =>
      '八和六一起减半，得到四和三。第二轮只缩甲。最后一轮先还原梯度，裁成 (3, 4)，参数从 (10, 10) 走到 (8.5, 8)。',
    insight:
      '把这一整步的梯度拼成一支箭头，只在超过上限时按比例缩短。顺序很要紧。混合精度训练若放大过损失，通常等梯度累积完毕，先还原，再裁剪，再交给优化器。',
    log: '第五片叶子　·　每个数先平方，全部相加，再开平方，得到全局二范数。约束的是送给优化器的梯度长度。用 Adam 时，还要考虑先前的记录。',
    url: 'https://docs.pytorch.org/docs/stable/notes/amp_examples.html#gradient-clipping',
    python: () => `from math import sqrt

def 缩短(梯度, 上限):
    平方和 = 0
    for 分量 in 梯度:
        平方和 += 分量 * 分量
    长度 = sqrt(平方和)
    比例 = 1
    if 长度 > 上限:
        比例 = 上限 / 长度
    结果 = []
    for 分量 in 梯度:
        结果.append(分量 * 比例)
    return 结果

print(缩短([8, 6], 5))
for 一步 in [[2, -3, 6], [0.6, -0.8, 0]]:
    print(缩短(一步, 3.5))

# 损失放大 4 倍，裁剪前还原
梯度 = [24 / 4, 32 / 4]
裁好 = 缩短(梯度, 5)
参数 = [10, 10]
for i in range(2):
    参数[i] -= 0.5 * 裁好[i]
print(参数)`,
  }
}
