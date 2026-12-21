// SPDX-License-Identifier: MPL-2.0
// Factual data from the GPT-2 small track. Narrative order is intentionally
// thematic. Never infer the causal effect of a single change by subtraction.
export const raceHistory = 'https://github.com/KellerJordan/modded-nanogpt#world-record-history'
export const raceRules = 'https://github.com/KellerJordan/modded-nanogpt#rules'
type Page = [key: string, day: string, minutes: string, topic: string, lab: string, detail: string]
const pages: Page[] = [
  [
    '1',
    '2024-05-28',
    '45',
    'llm.c　复现起点',
    'baseline',
    '让小型 GPT-2 在约定的材料上练到同一道线。有了起点，才能问下一次省下了多少时间。',
  ],
  [
    '2',
    '2024-06-06',
    '31.4',
    '学习率与旋转位置编码',
    'schedule',
    '步子多大和怎样表示相对位置一起变了。要知道各自有多大影响，还得各试一次。',
  ],
  [
    '3',
    '2024-10-04',
    '24.9',
    '用 Muon 更新矩阵',
    'muon',
    '把部分矩阵交给一种新优化器，先积累动量，再调整更新的方向。多做计算也有可能更早学会。',
  ],
  [
    '6',
    '2024-10-18',
    '13.1',
    '分摊 Muon 的开销',
    'comm',
    '让不同设备各负责一些矩阵。分配任务时要留意哪些运算需要整张矩阵。',
  ],
  [
    '8',
    '2024-11-03',
    '10.8',
    '分开输入嵌入和读出',
    'embed',
    '读一个词元和为下一个词元打分，分别用一套权重。和第 51、53 页放在一起读。',
  ],
  [
    '10',
    '2024-11-08',
    '7.8',
    '激活值用 BF16',
    'precision',
    '中间结果可以少占空间。要留意数的范围和能分清多细的差别，还得看具体硬件。',
  ],
  [
    '13',
    '2024-11-24',
    '4.66',
    '逐渐扩大注意力窗口',
    'flash',
    '先只看近处，训练中逐渐放宽。改窗口会改变能看见的内容，和分块计算同一个答案要分清。',
  ],
  [
    '19',
    '2025-01-13',
    '3.142',
    '输出层 FP8 与学习率',
    'precision',
    '输出端试用更低精度，也调整了打分方式。学习率在末尾保留峰值的一成。',
  ],
  [
    '21',
    '2025-01-26',
    '2.933',
    '减小批量',
    'batch',
    '每次更新少拿一些样本。一次读多少和达到目标总共要读多少，记在两张表上。',
  ],
  [
    '21a',
    '2025-02-01',
    '2.997',
    '计时规则变更后复测',
    'rules',
    '仍是第 21 号。换过计时方式，先把同一份程序放回起跑线。',
  ],
  [
    '21b',
    '2025-05-24',
    '3.014',
    '更换 PyTorch 后复测',
    'rules',
    '仍是第 21 号。软件版本也会改变用时。读第 22 页时，先看这一次的参照。',
  ],
  [
    '22',
    '2025-05-24',
    '2.990',
    '加快梯度全归约',
    'comm',
    '每张卡都算了一份梯度。先把对应位置加起来，让所有卡都能拿到合计。',
  ],
  [
    '23',
    '2025-05-25',
    '2.979',
    '把通信藏进计算时间',
    'comm',
    '一部分梯度先算好，就先送出去。其余梯度继续算，看看能重叠多久。',
  ],
  [
    '24',
    '2025-05-30',
    '2.966',
    '求和后分片交付',
    'comm',
    '用 Reduce-Scatter 分段交付，每张卡拿到自己负责的那一段。之后还有哪些结果要拼回来？',
  ],
  [
    '26',
    '2025-07-13',
    '2.863',
    '冷却占比提高到 45%',
    'schedule',
    '学习率的下降阶段占了近一半。批次的开头还与文档边界对齐。',
  ],
  [
    '29',
    '2025-09-03',
    '2.731',
    'FlashAttention-3 等',
    'flash',
    '分块、减少来回搬运、把工作排得更紧。这一页还调了文档长度和窗口计划。',
  ],
  [
    '46',
    '2025-11-29',
    '2.203',
    '按训练进度调整批量',
    'batch',
    '一次更新看多少数据，开始和结束时可以不同。也得一起考虑学习率。',
  ],
  [
    '51',
    '2025-12-19',
    '2.075',
    '重新共享读写权重',
    'embed',
    '两端重新共用一张表，也重新调了 FP8 的缩放。共用时，两端的梯度都会传回来。',
  ],
  [
    '53',
    '2025-12-22',
    '1.988',
    '训练中途分开读写权重',
    'embed',
    '到约三分之二的进度再分开，还加入多词元预测，调整了学习率等。',
  ],
  [
    '62',
    '2026-01-19',
    '1.655',
    '哈希二元组嵌入',
    'embed',
    '把相邻两个词元的编号映射到有限的表格里。两个不同的组合也可能查到同一行。',
  ],
  [
    '72',
    '2026-02-10',
    '1.496',
    '学习率与序列长度',
    'schedule',
    '提高学习率下限，并安排最大序列长度。把分钟乘六十，这一页用时 89.76 秒。',
  ],
  [
    '84',
    '2026-05-21',
    '1.320',
    '前馈升维用 FP8',
    'precision',
    '在前馈网络把向量变宽的那一次前向计算中试用 FP8。只说用了几位，还看不出用在了哪里。',
  ],
  [
    '92',
    '2026-08-30',
    '0.665',
    '多项改动一起复测',
    'speedrun',
    '训练早期用采样 softmax，还改了哈希表、优化器、低精度计算、注意力结构和执行安排。要区分贡献，得单独测。',
  ],
]
export const records = pages.map(([key, day, minutes, topic, lab, detail]) => ({
  key,
  day,
  minutes,
  topic,
  lab,
  detail,
  no: parseInt(key, 10),
  rerun: key.endsWith('a') || key.endsWith('b'),
  seconds: Number((Number(minutes) * 60).toFixed(3)),
}))
export type RecordPage = (typeof records)[number]
export const entry = (key: string) => records.find((r) => r.key === key)!

// Every insert follows the sealed paper at its particular cue. Only the
// archive contains the complete selection. Keep the timing reveal for № 72.
export const bookScenes: [chapter: number, first: number, last: number, page: string][] = [
  [7, 42, 42, 'index'],
  [7, 43, 48, '1'],
  [8, 109, 109, 'index'],
  [8, 110, 112, '21'],
  [8, 117, 117, '46'],
  [8, 119, 124, 'repeat'],
  [9, 84, 84, '10'],
  [9, 85, 85, '19'],
  [9, 86, 87, '84'],
  [9, 129, 130, '13'],
  [9, 131, 132, '29'],
  [10, 20, 21, '2'],
  [10, 22, 24, '3'],
  [10, 122, 122, '19'],
  [10, 123, 125, '26'],
  [11, 107, 107, '22'],
  [11, 108, 108, '23'],
  [11, 109, 109, '24'],
  [11, 110, 110, 'may'],
  [11, 118, 121, '6'],
]
export function bookAt(c: number, i: number) {
  return bookScenes.find(([chapter, a, b]) => c === chapter && a <= i && i <= b)?.[3]
}
export const walkTimes = [20, 19, 18, 47] as const
export const practiceTimes = [132, 160, 130, 135, 131] as const
export function median(values: readonly number[]) {
  if (!values.length) throw new RangeError('至少要有一次记录')
  const v = [...values].sort((a, b) => a - b)
  return (v[Math.floor(v.length / 2)] + v[Math.floor((v.length - 1) / 2)]) / 2
}
export const startingTime = median(practiceTimes)
export const threshold = 3.28

export function comparePages(a: RecordPage, b: RecordPage) {
  const delta = Number((b.seconds - a.seconds).toFixed(3))
  const ratio = (a.seconds / b.seconds).toFixed(3)
  const label =
    delta === 0 ? '两页用时相同' : '乙比甲' + (delta < 0 ? '少用' : '多用') + Math.abs(delta) + ' 秒'
  const pair = [a.key, b.key].sort().join('/')
  const context =
    a.key === b.key
      ? '两边翻到了同一页。换一边看看。'
      : a.no === b.no
        ? '同一份程序。二月改了计时方式，五月换了 PyTorch 版本。读到用时变长，还不能说算法退步了。'
        : pair === '21b/22'
          ? '五月二十四日有两条计时。比较第 22 号，先找同一天按新环境复测的第 21 号。'
          : pair === '51/53'
            ? '读写权重的共享方式变了，同时还改了预测任务等。这段差额里，有多少能算在共享方式头上？'
            : a.rerun || b.rerun
              ? '其中一页是复测。先核对软件版本和计时规则，再决定两页能不能直接比较。'
              : '两次计时相差多少，和某一项改动省了多少，是两个问题。要量出单项贡献，得固定其余条件再跑。'
  return { delta, label, ratio, context }
}
