// SPDX-License-Identifier: MPL-2.0
import { For, createEffect, createMemo, createSignal } from 'solid-js'
import { watchExamples } from './watchInk'
import { route } from './direction'
import { egretExample } from './egretInk'
import { egretSteps } from './content/egretMath'
import { intervalExample } from './pairInk'
import { challenge, origins, snapshot } from './examInk'
import { validationWindow } from './mistInk'
import { cutoffs } from './content/alerts'
import { coverage, dispersion, losses, precisionOfMean, seconds, initialReport } from './pairInk'
import './exam.css'

export type Example = {
  options: string[]
  initial: number
  draw: (index: number) => SVGSVGElement
  explanation: string[]
  prompt?: string
}

const offset = (i: number) => route.extra({ c: 13, i, lap: 1 })?.offset ?? -1
const worksheet = (i: number) => egretSteps(offset(i))
const protocol = (i: number) => i >= 247 && i <= 266
export function hasExam(i: number) {
  if (worksheet(i)) return true
  return [
    [60, 61],
    [74, 81],
    [86, 93],
    [133, 136],
    [183, 187],
    [189, 191],
    [194, 197],
    [199, 202],
    [210, 213],
    [247, 249],
    [251, 255],
    [259, 260],
    [263, 266],
  ].some(([a, b]) => i >= a && i <= b)
}

function example(i: number): Example {
  if (worksheet(i)) return egretExample(offset(i))
  if (i >= 189 && i <= 191) return intervalExample(i)
  if (protocol(i)) return watchExamples(i)
  if (i >= 210)
    return {
      options: ['较散', '收紧', '更集中'],
      initial: initialReport(i),
      draw: losses,
      explanation: ['t =（这组平均 − 3.28）÷ 标准误。', 'p 还大于 0.01。', '同样的平均，这组过关。'],
    }
  if (i >= 199)
    return {
      options: ['试跑', '都在右边', '都在左边'],
      initial: initialReport(i),
      draw: (k) => seconds(k),
      explanation: ['跨零。证据还不足。', 'A 用时多，支持 B 更快。', 'B 用时多，支持 A 更快。'],
    }
  if (i >= 194)
    return {
      options: ['第一批', '第二批', '第三批', '第四批'],
      initial: initialReport(i),
      draw: coverage,
      explanation: [
        '每条线是一次。金线是真值。',
        '圈出没罩住真值的区间。',
        '每次都重新抽五对。',
        '再抽一批，漏的又有不同。',
      ],
    }
  if (i === 187)
    return {
      options: ['2 对', '4 对', '8 对', '16 对'],
      initial: 1,
      draw: precisionOfMean,
      explanation: [
        '假设每次的标准差都一样。',
        '四对时，标准误是一秒。',
        '均值两侧各量一个标准误。',
        '配对数变四倍，标准误减半。',
      ],
    }
  if (i >= 183)
    return {
      options: ['减均值', '平方', '和 ÷ 1', '开方'],
      initial: i - 183,
      draw: dispersion,
      explanation: [
        '两组都正负抵消。',
        '负一乘负一，也得一。',
        '两数与均值之差相加为零，只有一个能自由变。',
        '乙的标准差是甲的二十倍。',
      ],
    }
  if (i < 74)
    return {
      options: ['平日表', '暑期表', '换了城市'],
      initial: i === 60 ? 0 : 1,
      draw: challenge,
      explanation: ['同一道题，换一百种问法。', '还记得那张暑期表吗？', '另一座城。照表查的那位还是满分。'],
    }
  if (i <= 81)
    return {
      options: ['打散题目', '留白鹭', '留舟山'],
      initial: i <= 76 || i === 78 ? 0 : i === 81 ? 2 : 1,
      draw: origins,
      explanation: [
        '白鹭两头都有。测试题换了问法。',
        '白鹭的原表、改写和新问题一起留。',
        '舟山的译文也跟原表走。',
      ],
    }
  if (i >= 133)
    return {
      options: cutoffs.map((n) => n + ' 分'),
      initial: i === 133 ? 0 : i <= 135 ? 1 : 2,
      draw: validationWindow,
      explanation: [
        '两次提醒，刚好都晚了。',
        '多了一趟七十四分，白喊一声。',
        '六十六分的那趟，喊对了。',
        '四趟全报到了。多打扰了几次？',
      ],
    }
  return {
    options: ['分月份', '六点交卷', '事后核对'],
    initial: i <= 87 || i === 93 ? 0 : i < 90 ? 1 : 2,
    draw: snapshot,
    explanation: [
      '前四个月练。五月、六月只考试。',
      '问号处的消息现在还没有。',
      '右边两样到得太迟，预报时不能用。',
    ],
  }
}

export function ExamPage(p: { i: number; quiet: () => void }) {
  const [memo, pick] = createSignal<{ i: number; k: number }>()
  const current = createMemo(() => example(p.i))
  const index = () => (memo()?.i === p.i ? memo()!.k : current().initial)
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, index()] as const,
    ([i, k]) => face.replaceChildren(example(i).draw(k)),
  )
  return (
    <section
      class="sea-paper numbers exam-paper"
      aria-label={protocol(p.i) ? '值班室里的评测协议' : p.i >= 183 ? '配对计时与主榜规则' : '给末班车出题'}
      data-mist={String(p.i >= 133 && p.i < 183)}
      data-screen={String(p.i >= 189 && p.i <= 213)}
      data-protocol={String(protocol(p.i))}
      data-egret={String(worksheet(p.i))}
      data-steps={String(p.i >= 183)}
    >
      <div class="sea-sheet scale-sheet">
        <div class="scale-face" ref={face} />
        <div class="paper-choices" data-count={current().options.length}>
          <For each={current().options}>
            {(option, n) => (
              <button
                aria-pressed={index() === n() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  pick({ i: p.i, k: n() })
                }}
              >
                {option}
              </button>
            )}
          </For>
        </div>
        <output aria-live="polite">{index() < 0 ? current().prompt : current().explanation[index()]}</output>
      </div>
    </section>
  )
}
