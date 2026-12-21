// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, For, Show } from 'solid-js'
import { ClockPair } from './AttentionPage'
import { timeline } from './content/timings'
import { drawTrace } from './elapsedInk'
import { layoutWord } from './scaleInk'
import { formats } from './content/precision'
import { tableExchange, scales } from './fourSlips'
import { pageMap, perHead, seaPass } from './cacheInk'
import { paging } from './content/cache'
import { ellipse } from './turningInk'
import { queue, timing, draftSheet, bench, pocketWeights, throughput } from './replyInk'
import { coverage, seconds, dispersion, losses } from './pairInk'
import { watchExamples } from './watchInk'
import { menuPairs, corridor, stackTop, gate, scores, removeOne } from './termInk'

type Figure = {
  options: readonly string[]
  initial: number
  draw: (index: number) => SVGSVGElement
  explanation: readonly string[]
  dark?: boolean
}
const words: Figure = {
  options: ['单字', '找相邻', '合为一格'],
  initial: 0,
  draw: menuPairs,
  explanation: [
    '每样茶点单独数，别跨过两行菜名。',
    '看红框。红后面跟茶，一共三处。',
    '「红茶」进了词表。再数一遍，少了三格。',
  ],
}
const windowOfThree: Figure = {
  options: ['雨停了', '添「就」', '添「回」', '添「家」'],
  initial: 0,
  draw: corridor,
  explanation: [
    '三格都满了。再读一个字，谁要走？',
    '最早进来的「雨」离开。',
    '把末尾的三个字顺着读一遍。',
    '「就回家」。前面说的是雨还是雪，这三格里已经看不见了。',
  ],
}
const stack: Figure = {
  options: ['原样', 'append', '再 pop'],
  initial: 0,
  draw: stackTop,
  explanation: ['先把「明」「天」放好。', '添到最后。列表里现在有三项。', '最后进去的「见」又回到了手上。'],
}
const relu: Figure = {
  options: ['负数', '零', '正数'],
  initial: 0,
  draw: gate,
  explanation: [
    '输入小于零，输出都压在横轴上。',
    '在拐角处，输出也是零。',
    '沿着斜线往上。输入多大，输出就多大。',
  ],
}
const score: Figure = {
  options: ['温度 0.5', '温度 1', '温度 2'],
  initial: 1,
  draw: scores,
  explanation: [
    '候选分数没变。除以较小的温度，领先的优势变大。',
    '用各自分数的指数除以指数总和。显示值经过了四舍五入。',
    '温度调高，三项更接近。排在最前的仍是「安」。',
  ],
}
const fastest: Figure = {
  options: ['读 6 毫秒', '读 3 毫秒', '读 1 毫秒'],
  initial: 0,
  draw: (k) => drawTrace(timeline([6, 3, 1][k]), k === 0 ? 46 : 52),
  explanation: [
    '第二批读得慢，显卡空了三毫秒。让它早点读完试试。',
    '两批计算刚好接上。再让 CPU 读快两毫秒，会提前结束吗？',
    '仍是十一毫秒。第一批还在算，第二批到了也得等。',
  ],
}
const layout: Figure = {
  options: formats.map((f) => f.name),
  initial: 0,
  draw: (k) => layoutWord(formats[k], 54),
  explanation: [
    '一共 32 位。看中间的蓝色部分。',
    '同样写下 1.5，占两字节。指数占五位。',
    '仍是两字节。指数占了八位，小数部分就只剩七位。',
  ],
}
const columns: Figure = {
  options: ['数据并行', '张量并行', '流水线'],
  initial: 0,
  draw: (k) => scales(k),
  explanation: [
    '两张卡各拿一整套模型，读不同的样本。',
    '同一层的输出切成两组列，两张卡各算一组。',
    '把前后两段放在两张卡上。第二拍，两张卡处理的是哪两批？',
  ],
}
const exchange: Figure = {
  options: ['各算', '归约分片', '再收集', '直接全员和'],
  initial: 0,
  draw: (k) => tableExchange((['local', 'scatter', 'gather', 'reduce'] as const)[k]),
  explanation: [
    '每行一张卡。先把第一列加起来。',
    '每张卡只收到一列的和。第一张拿到二十。',
    '各自交出那一格，按列拼好。没有再做一次加法。',
    '若中途没有改动，求和分片再收集的结果与全员求和相同。',
  ],
}
const turn: Figure = {
  options: ['起初', '一次', '两次', '三次', '四次', '五次'],
  initial: 0,
  draw: (k) => ellipse(k),
  explanation: [
    '看椭圆的长短轴，先记下它们的差距。',
    '第一轮，短轴变了多长？',
    '每次都对上一轮结果用同一套乘加。',
    '比较两根轴的长度。',
    '长短还可能摆动。',
    '借这五步调整更新矩阵。实际权重没有被强迫变成一个圆。',
  ],
}
const pages: Figure = {
  options: paging,
  initial: 3,
  draw: pageMap,
  explanation: [
    '块可以按需分配。',
    '甲先占第一块。',
    '乙来，用掉第二块。',
    '第一块满了，甲接着写到第三块。中间隔着乙也能读。',
    '乙离开，第二块空出来了。',
    '按页表读第一、第三、第二块，还是「今晚七点见」。',
  ],
}
const bill: Figure = {
  options: ['一层', '十六层', '整段', '八个头', '十二人'],
  initial: 2,
  draw: (k) => perHead(k, 111, true),
  explanation: [
    '键和值分开存，每个数占两字节。',
    '十六层的同一个位置加起来。',
    '1 MiB 是 1,048,576 字节。',
    '每个头都要存一整段。',
    '这里只算缓存里的键和值。',
  ],
}
const prefix: Figure = {
  options: ['读前文', '再写一个', '第三个', '关掉缓存'],
  initial: 0,
  draw: (k) => seaPass(80 + Math.min(k, 2), Math.min(k, 2), k !== 3),
  explanation: [
    '读四个字，预测第五个。',
    '复用前四个位置，新增一个。',
    '写第三个字时，只有第六个位置需要新算键和值。',
    '同样是写第三个字。现在前面六个位置的键和值都重算。',
  ],
}
const delays: Figure = {
  options: ['一样快', '8 人慢', '4 人慢'],
  initial: 1,
  draw: queue,
  explanation: [
    '每点一人。按用时排好，圈出第 95 和第 99 位。',
    '最后八位都慢，两个圈都在慢的那一段。',
    '平均时间一样。第 95 位更快了，第 99 位却等得更久。',
  ],
}
const time: Figure = {
  options: ['一个', '四个', '十个'],
  initial: 0,
  draw: (k) => timing(k),
  explanation: [
    '只写一个词元，能量出首词元延迟，算不出相邻间隔。',
    '收到四个词元，只有三个间隔。',
    '把首尾的时间差除以九。',
  ],
}
const grouped: Figure = {
  options: ['一人', '两人', '四人', '八人'],
  initial: 0,
  draw: throughput,
  explanation: [
    '同一刻开始，每人写十个词元。',
    '整批写出的总数也要翻倍。',
    '四十个词元，共用 332 毫秒。',
    '整批吞吐更高。第一位是不是也更早读到了答复？',
  ],
}
const draft: Figure = {
  options: ['第三个错', '第一个错', '全对'],
  initial: 0,
  draw: draftSheet,
  explanation: [
    '这里逐字取最高分。收下前两个，第三个由大模型改写，后面作废。',
    '第一个就走岔了。这一轮只写出一个字。',
    '草稿全收，再从大模型多取一个结束记号。随机采样还要做概率修正。',
  ],
}
const refill: Figure = {
  options: ['等整批', '空位补人'],
  initial: 0,
  draw: bench,
  explanation: ['每拍每座写一个。乙写完了也得等甲。', '乙写完立刻换丙，空座少了。这里忽略换人的开销。'],
}
const measure: Figure = {
  options: ['四位一组', '四位两组', '八位一组'],
  initial: 0,
  draw: pocketWeights,
  explanation: [
    '八个数共用一把尺，看看第五个数被记成了多少。',
    '多存一把尺，这个数恰好能表示。',
    '整数多占了四字节。看看第五个数的近似值。',
  ],
}
const confidence: Figure = {
  options: ['第一批', '第二批', '第三批', '第四批'],
  initial: 0,
  draw: coverage,
  dark: true,
  explanation: [
    '每条短线用五对独立试跑画出。金线是真值，这批漏了四次。',
    '换一批，漏了五次。',
    '换一批，漏了六次。',
    '这里反复抽一百次。长期覆盖率约 95%，单批结果仍会波动。',
  ],
}
const paired: Figure = {
  options: ['跨过零', '都在右边', '都在左边'],
  initial: 0,
  draw: (k) => seconds(k),
  dark: true,
  explanation: [
    '旧版用时减新版。区间含零，证据不足。',
    '假设换一组数。两端都为正，支持新版平均更快。',
    '两端都为负，支持旧版平均更快。',
  ],
}
const spread: Figure = {
  options: ['减均值', '平方', '除自由度', '开方'],
  initial: 0,
  draw: dispersion,
  explanation: [
    '两组平均都省了两秒。',
    '把离开均值的距离平方。',
    '两次观测，先估过均值，自由度只剩一。',
    '从平方秒回到秒。乙的样本标准差是甲的二十倍。',
  ],
}
const pvalue: Figure = {
  options: ['较散', '收紧', '更集中'],
  initial: 0,
  draw: losses,
  dark: true,
  explanation: [
    '这里的 3.28 是平均验证损失。',
    '同样的均值，单侧检验得到的 p 值更小。',
    '这一组小于 0.01。p 值不表示假设为真的概率。',
  ],
}
const ablation: Figure = {
  options: ['撤掉 BF16', '撤掉分块', '撤掉通信重叠'],
  initial: 0,
  draw: removeOne,
  explanation: [
    '原方案用了 BF16、分块和通信重叠。只撤掉第一项，其他两项照旧。',
    '回到原来的三项，再只撤掉分块。',
    '每次都与同一份原方案比。真实实验要重复跑，各项效果也可能相互影响。',
  ],
}
export const drawings: ReadonlyMap<string, Figure> = new Map<string, Figure>([
  ['字节对编码', words],
  ['分词', words],
  ['队列', windowOfThree],
  ['双端队列', windowOfThree],
  ['在末尾添加', stack],
  ['取出并移除', { ...stack, initial: 1 }],
  ['栈', stack],
  ['线性整流函数', relu],
  ['归一化指数函数', score],
  ['候选分数', score],
  ['温度', score],
  ['关键路径', fastest],
  ['性能剖析', fastest],
  ['中央处理器', fastest],
  ['图形处理器', fastest],
  ['比特与字节', layout],
  ['浮点数', layout],
  ['混合精度', layout],
  ['数据并行', columns],
  ['模型并行', { ...columns, initial: 1 }],
  ['张量并行', { ...columns, initial: 1 }],
  ['流水线并行', { ...columns, initial: 2 }],
  ['分片归约', { ...exchange, initial: 1 }],
  ['全员收集', { ...exchange, initial: 2 }],
  ['全员归约', { ...exchange, initial: 3 }],
  ['矩阵迭代', turn],
  ['矩阵更新的正交化', turn],
  ['分页注意力', pages],
  ['二进制容量单位', bill],
  ['预填充与解码', prefix],
  ['键值缓存', prefix],
  ['第九十五百分位', delays],
  ['第九十九百分位', { ...delays, initial: 2 }],
  ['首词元延迟', time],
  ['词元间隔', { ...time, initial: 2 }],
  ['吞吐量', grouped],
  ['推测解码', draft],
  ['连续批处理', refill],
  ['量化', measure],
  ['置信区间', confidence],
  ['配对实验', paired],
  ['临界值', paired],
  ['标准差与标准误', spread],
  ['显著性检验的 p 值', pvalue],
  ['宏平均', watchExamples(264)],
  ['微平均', watchExamples(265)],
  ['提示格式敏感性', watchExamples(259)],
  ['大模型裁判', watchExamples(253)],
  ['完全匹配', watchExamples(247)],
  ['消融实验', ablation],
])
export const clock = '旋转位置编码'

function Plate(p: { figure: Figure }) {
  const [chosen, pick] = createSignal(p.figure.initial)
  let paper!: HTMLDivElement
  createEffect(
    () => chosen(),
    (k) => {
      // Leave room for CJK ascenders and descenders around the printed area.
      const plate = p.figure.draw(k)
      const { width, height } = plate.viewBox.baseVal
      plate.setAttribute('viewBox', '-4 -14 ' + (width + 8) + ' ' + (height + 23))
      paper.replaceChildren(plate)
    },
  )
  return (
    <>
      <div ref={paper} class="word-paper" data-dark={String(!!p.figure.dark)} />
      <div class="term-keys">
        <For each={p.figure.options}>
          {(label, j) => (
            <button
              type="button"
              aria-pressed={chosen() === j() ? 'true' : 'false'}
              onClick={() => pick(j())}
            >
              {label}
            </button>
          )}
        </For>
      </div>
      <p class="term-reading" aria-live="polite">
        {p.figure.explanation[chosen()]}
      </p>
    </>
  )
}
export function TermFigure(p: { name: string }) {
  return (
    <div class="term-figure">
      <Show
        when={drawings.get(p.name)}
        keyed
        fallback={
          <>
            <ClockPair quiet={() => {}} />
            <p class="term-reading">
              把两根针一起拨两格，再只拨蓝针。哪一次会改变夹角？这里每格转三十度，只演示一对数字。
            </p>
          </>
        }
      >
        {(figure) => <Plate figure={figure} />}
      </Show>
    </div>
  )
}
