// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { episodes } from '../src/content/lost'
import { chapters, endings } from '../src/book'
import { lexicon, searchTerms, byName, mentions, closeTo, topicsOf } from '../src/content/glossary'

test('every spoken technical spelling can be searched, including the alternative replies', () => {
  const words = new Set<string>()
  for (const ch of chapters.concat(endings))
    for (const l of ch.lines) {
      const text = [l.text, l.echo, ...(l.choices || []).flatMap((c) => [c.text, c.reply])].join(' ')
      for (const w of text.match(/[a-zA-Z][a-zA-Z0-9-]{2,}/g) || []) words.add(w)
    }
  expect(Array.from(words).filter((w) => !searchTerms(w).length)).toEqual([])
  expect(words.size).toBeGreaterThan(40)
  expect(byName.size).toBe(lexicon.length)
})
test('topic names and full English tokens outrank incidental mentions', () => {
  for (const [key, name] of [
    ['print', '输出'],
    ['elif', '再试一个条件'],
    ['BPE', '字节对编码'],
    ['deque', '双端队列'],
    ['append', '在末尾添加'],
    ['pop', '取出并移除'],
    ['ReLU', '线性整流函数'],
    ['logits', '候选分数'],
    ['NVIDIA', '比赛用的显卡'],
    ['H100', '比赛用的显卡'],
    ['FineWeb', '网页语料'],
    ['GPU', '图形处理器'],
    ['GPT-2', 'GPT-2'],
    ['CPU', '中央处理器'],
    ['bit', '比特与字节'],
    ['FP8', '八位浮点数'],
    ['FlashAttention-3', '第三代分块注意力'],
    ['Newton', '矩阵迭代'],
    ['Schulz', '矩阵迭代'],
    ['PyTorch', '深度学习框架'],
    ['Reduce-Scatter', '分片归约'],
    ['Scatter', '分片归约'],
    ['All-Gather', '全员收集'],
    ['MiB', '二进制容量单位'],
    ['Shift', '上档键'],
    ['anvil', '双路动量优化'],
    ['CUDA Graph', '执行图重放'],
    ['kV', '键值缓存'],
    ['ＦＰ１６', '浮点数'],
    ['  Newton – SCHULZ  ', '矩阵迭代'],
    ['all_gather', '全员收集'],
    ['Flash attention 3', '第三代分块注意力'],
    ['p 值', '显著性检验的 p 值'],
    ['P95', '第九十五百分位'],
    ['P99', '第九十九百分位'],
    ['召回率', '召回率'],
    ['答案改变', '量化'],
  ])
    expect(searchTerms(key)[0]?.[0], key).toBe(name)
  expect(searchTerms('[(.+?*').length).toBe(0)
  expect(mentions('左边那枚 Shift。').map((t) => t[0])).toEqual(['上档键'])
  expect(mentions('if X else Y').map((t) => t[0])).toEqual(['条件分支'])
})
test('dictionary picks the subject of the live sentence or its visible example', () => {
  const scenes: [number, number, string][] = [
    [0, 52, '输出'],
    [0, 56, '再试一个条件'],
    [1, 84, '字节对编码'],
    [2, 64, '双端队列'],
    [2, 106, '取出并移除'],
    [4, 260, '旋转位置编码'],
    [4, 261, '旋转位置编码'],
    [5, 170, '线性整流函数'],
    [5, 241, '候选分数'],
    [7, 91, '网页语料'],
    [8, 52, '关键路径'],
    [9, 85, '八位浮点数'],
    [10, 91, '矩阵迭代'],
    [11, 109, '分片归约'],
    [11, 114, '全员收集'],
    [11, 124, '张量并行'],
    [11, 126, '流水线并行'],
    [12, 111, '二进制容量单位'],
    [12, 118, '分页注意力'],
    [12, 183, '第九十九百分位'],
    [12, 192, '推测解码'],
    [13, 227, '上档键'],
    [14, 106, '双路动量优化'],
    [14, 107, '执行图重放'],
    [14, 114, '消融实验'],
  ]
  for (const [c, i, name] of scenes)
    expect(
      closeTo({ c, i, lap: 1 }).items.map((t) => t[0]),
      c + '.' + i,
    ).toContain(name)
  expect(closeTo(undefined, 'kv', '能直接复用 K、V 的字。模型与位置编码不变。').items[0][0]).toBe('键值缓存')
  const labs = new Set(lexicon.map((e) => e[3]).filter(Boolean))
  expect(labs.size).toBe(48 + episodes.length)
  for (const id of labs) {
    expect(topicsOf(id).every((e) => e[3] === id)).toBe(true)
    expect(closeTo(undefined, id).items[0][3]).toBe(id)
  }
})
