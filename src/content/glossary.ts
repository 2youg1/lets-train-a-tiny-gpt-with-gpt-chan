// SPDX-License-Identifier: MPL-2.0
import { foundTerms } from './lost/cards'
import { termsFirst } from './termsFirst'
import { termsSecond } from './termsSecond'
import { termsExtra } from './termsExtra'
import { chapter, say, route, type Mark } from '../book'

export type Entry = [name: string, alias: string, note: string, lab: string]
export const lexicon: Entry[] = [...termsFirst, ...termsSecond, ...termsExtra, ...foundTerms]
const synonyms: Record<string, string[]> = {
  变量: ['赋值', 'message', 'ch'],
  索引与切片: ['索引', '切片', '第几格', '下标'],
  词元: ['token', 'tokens'],
  语言模型: ['大语言模型'],
  交叉熵损失: ['交叉熵', '验证损失', '训练损失', 'loss'],
  模型参数: ['参数', '权重'],
  梯度下降与学习率: ['学习率', '梯度下降'],
  因果掩码: ['遮住未来', '因果遮罩', 'mask'],
  '查询、键和值': ['QKV', 'Q、K、V', '查询', '键和值', '查询向量', '键向量', '值向量'],
  位置编码: ['位置向量'],
  残差连接: ['残差', '旁路'],
  前馈网络: ['前馈'],
  归一化: ['层归一化', 'RMS Norm', 'Layer Norm'],
  优化器: ['优化器'],
  哈希表: ['哈希', '散列表'],
  '最小堆与前 k 项': ['最小堆', '堆顶', 'top k'],
  计算图: ['有向无环图'],
  训练竞速: ['Speedrun', 'nanoGPT'],
  性能剖析: ['性能分析', '耗时图', '时间线'],
  微批量: ['微批'],
  混合精度: ['混合精度训练'],
  分块注意力: ['分块计算', 'Flash Attention'],
  自适应优化与权重衰减: ['AdamW'],
  矩阵更新的正交化: ['正交化'],
  旋转位置编码: ['旋转编码', '旋转位置'],
  学习率计划: ['热身', '冷却', '预热', '学习率曲线'],
  通信与计算重叠: ['通信重叠', '梯度桶', '梯度传输'],
  全员归约: ['全员求和', '集体通信'],
  预填充与解码: ['预填充', '解码'],
  键值缓存: ['KV', 'K、V', 'K 和 V', 'KV缓存', '键值头', '前缀复用'],
  分页注意力: ['页表', '缓存分页'],
  分组查询注意力: ['多查询注意力'],
  多头注意力: ['多头注意力机制', 'MHA'],
  输出投影: ['拼接'],
  首词元延迟: ['首字延迟'],
  推测解码: ['投机解码', '投机采样'],
  判定阈值: ['阈值'],
  混淆矩阵: ['命中', '漏报', '误报', '正确静默', 'TP', 'FP', 'FN', 'TN'],
  标准差与标准误: ['标准差', '标准误', '样本标准差'],
  置信区间: ['置信水平', '跨零', '罩住'],
  '显著性检验的 p 值': ['p 值', 'p值', '单侧', '显著性检验'],
  基准测试: ['盲测', '评分标准', '评测协议'],
  消融实验: ['消融'],
  大模型裁判: ['裁判顺序', '偏爱长答案'],
  执行图重放: ['CUDA Graph', '重放'],
  损失缩放: ['梯度缩放'],
  网页语料: ['语料', '语料库'],
  训练集与验证集: ['训练集', '验证集', '训练数据', '验证数据', '验证卷', '开发集', '开发卷'],
  解码器: ['decoder only', 'GPT'],
  完全匹配: ['判分', '精确匹配'],
  字节对编码: ['字节对'],
  独立样本: ['独立来源', '独立的题'],
  临界值: ['t 分布', 't 检验'],
  比特与字节: ['比特', '字节', 'bits', 'bytes'],
  输出头: ['输出层'],
  候选分数: ['logit', '原始分数', '词表分数'],
  矩阵迭代: ['牛顿–舒尔茨', '正交化迭代'],
}
const chapterThemes = [
  '条件分支',
  '词元',
  '列表',
  '交叉熵损失',
  '注意力',
  '变换器',
  '前向计算',
  '训练竞速',
  '吞吐量',
  '混合精度',
  '优化器',
  '数据并行',
  '键值缓存',
  '评测',
  '训练竞速',
  '自回归生成',
]
const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[–—−‑‐_]/g, '-')
const flat = (text: string) => normalize(text).replace(/[-\s.()·、/]+/g, '')
const index = lexicon.map((row) => {
  const [name, en, definition] = row
  const names = Array.from(new Set([name, ...en.split(' / '), ...(synonyms[name] || [])].map(normalize)))
  const keys = Array.from(new Set(names.map(flat)))
  const labels = names.flatMap((s) => s.split(/[ /]+/g)).map(flat)
  return { row, names, keys, labels, note: flat(definition) }
})
export const byName = new Map(lexicon.map((row) => [row[0], row]))
// An explicit query ranks the name ahead of an incidental mention in
// another definition. Never interpret punctuation in user input as a regexp.
export function searchTerms(text: string) {
  const q = flat(text.trim())
  if (!q) return lexicon
  return index
    .flatMap(({ row, keys, labels, note }) => {
      const score = keys.includes(q)
        ? 0
        : labels.includes(q)
          ? 1
          : keys.some((k) => k.startsWith(q))
            ? 2
            : keys.some((k) => k.includes(q))
              ? 3
              : note.includes(q)
                ? 4
                : 5
      return score === 5 ? [] : [{ row, score }]
    })
    .sort((a, b) => a.score - b.score)
    .map((x) => x.row)
}
function occurs(text: string, needle: string) {
  const at = text.indexOf(needle)
  if (at < 0) return false
  if (!/[a-z]/.test(needle)) return needle.length > 1
  // "if" should never be a hit inside "Shift", nor "SE" inside "else".
  for (let n = at; n >= 0; n = text.indexOf(needle, n + 1)) {
    if (!/[a-z0-9]/.test(text[n - 1] || '') && !/[a-z0-9]/.test(text[n + needle.length] || '')) return true
  }
  return false
}
export function mentions(line: string): Entry[] {
  // Her nickname is not a reference to the decoder architecture.
  const text = normalize(line).replace(/gpt\s*酱/g, ' ')
  return index
    .flatMap(({ row, names }) => {
      const weight = names.reduce((top, key) => {
        if (!occurs(text, key)) return top
        return Math.max(top, Math.min(key.length, 8) + (/[a-z]/.test(key) ? 10 : 0))
      }, 0)
      return weight ? [{ row, weight }] : []
    })
    .sort((a, b) => b.weight - a.weight)
    .map((x) => x.row)
}
// Keep the open diagram in reach during its follow-up lines, even when
// the next line says "that one" or only asks the player to move a pointer.
const blackboard: readonly [chapter: number, start: number, end: number, name: string][] = [
  [1, 84, 86, '字节对编码'],
  [1, 133, 140, '二元模型'],
  [1, 141, 145, '采样'],
  [1, 146, 147, '二元模型'],
  [1, 148, 148, '结束标记'],
  [1, 149, 151, '加法平滑'],
  [1, 241, 257, '频数表'],
  [2, 64, 67, '双端队列'],
  [2, 164, 174, '词嵌入'],
  [2, 290, 290, '广度优先搜索'],
  [2, 291, 297, '图与邻接表'],
  [2, 298, 302, '队列'],
  [2, 303, 307, '广度优先搜索'],
  [4, 260, 263, '旋转位置编码'],
  [5, 170, 172, '线性整流函数'],
  [5, 204, 204, '交叉注意力'],
  [5, 205, 206, '解码器'],
  [5, 208, 210, '预训练'],
  [7, 221, 224, '比特与字节'],
  [8, 52, 53, '关键路径'],
  [8, 149, 152, '树'],
  [8, 164, 166, '拓扑排序'],
  [10, 28, 32, '旋转位置编码'],
  [10, 91, 93, '矩阵迭代'],
  [11, 109, 113, '分片归约'],
  [11, 114, 114, '全员收集'],
  [11, 124, 124, '张量并行'],
  [11, 126, 127, '流水线并行'],
  [12, 118, 120, '分页注意力'],
  [12, 192, 193, '推测解码'],
  [13, 189, 189, '标准差与标准误'],
  [13, 190, 191, '临界值'],
  [13, 309, 313, '配对实验'],
  [13, 314, 318, '标准差与标准误'],
  [13, 319, 323, '自由度'],
  [13, 324, 326, '标准差与标准误'],
  [13, 341, 342, '临界值'],
  [13, 343, 347, '正态分布'],
  [13, 194, 197, '置信区间'],
  [13, 199, 202, '配对实验'],
  [13, 212, 213, '显著性检验的 p 值'],
  [13, 247, 249, '完全匹配'],
  [13, 250, 252, '评分标准'],
  [13, 253, 255, '大模型裁判'],
  [13, 259, 260, '提示格式敏感性'],
  [14, 114, 115, '消融实验'],
]
// A concept mentioned to rule it out (e.g. fixed position encoding in the
// KV experiment) is still useful, but the experiment itself comes first.
const experiments: Record<string, string> = {
  bfs: '广度优先搜索',
  branch: '条件分支',
  loop: '循环',
  token: '分词',
  bigram: '二元模型',
  embed: '词嵌入',
  gradient: '梯度下降与学习率',
  transformer: '变换器',
  generate: '采样',
  adam: '自适应优化与权重衰减',
  comm: '通信与计算重叠',
  kv: '键值缓存',
  decode: '首词元延迟',
  metric: '混淆矩阵',
  benchmark: '基准测试',
}
export const topicsOf = (id: string) => {
  if (!id) return []
  const rows = lexicon.filter((row) => row[3] === id)
  const primary = byName.get(experiments[id])
  return primary ? [primary, ...rows.filter((row) => row !== primary)] : rows
}
const only = (rows: Entry[]) => [...new Set(rows)].slice(0, 3)
export function closeTo(m?: Mark, lab = '', visible = '') {
  if (lab) {
    const related = topicsOf(lab)
    return { label: '这次实验', items: only([...related.slice(0, 1), ...mentions(visible), ...related]) }
  }
  if (m) {
    const line = say(m)
    // Context looks backward only. Future dialogue and alternate replies
    // mustn't be exposed by a dictionary shortcut.
    const open = blackboard.find(([c, l, r]) => m.c === c && m.i >= l && m.i <= r)
    const pin = open && byName.get(open[3])
    const here = only([...(pin ? [pin] : []), ...mentions(line.text), ...topicsOf(line.lab || '')])
    if (here.length) return { label: '这一句', items: here }
    const order = route.itinerary(m)
    const at = route.ordinal(m)
    for (let i = at - 1; i >= Math.max(0, at - 8); i--) {
      const seen = chapter(m).lines[order[i]]
      const nearby = only(mentions(seen.text).concat(topicsOf(seen.lab || '')))
      if (nearby.length) return { label: '刚才说到', items: nearby }
    }
    const fallback = byName.get(chapterThemes[m.c])
    if (fallback) return { label: '本章', items: [fallback] }
  }
  return { label: '常用', items: ['词元', '梯度', '注意力'].map((t) => byName.get(t)!) }
}
