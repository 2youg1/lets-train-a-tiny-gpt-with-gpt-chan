// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show } from 'solid-js'
import type { Feedback, SideStory } from './bonus'

const scores = [
  { word: '衣', score: 2 }, { word: '夜', score: 7 }, { word: '点', score: 5 },
  { word: '中', score: 4 }, { word: '线', score: 1 }, { word: '声', score: 9 },
  { word: '滴', score: 8 }, { word: '伞', score: 3 },
]
const places = [{ x: 50, y: 22 }, { x: 24, y: 74 }, { x: 76, y: 74 }]
export function heap(say: Feedback): SideStory {
  const [pool, setPool] = createSignal(scores.slice(0, 3))
  const [cursor, setCursor] = createSignal(3)
  const [repair, setRepair] = createSignal(false)
  const smallestChild = () => pool()[1].score < pool()[2].score ? 1 : 2
  const keep = () => scores[cursor()]?.score > pool()[0].score
  function next() {
    setRepair(false)
    setCursor(n => n + 1)
  }
  function skip() {
    if (repair()) return say('根比孩子还大。先整理好这三格。')
    if (keep()) return say('新分数比根大，可以挤进前三名。别漏掉它。')
    say('新分数连当前第三名都没超过。可以放心跳过。')
    next()
  }
  function choose(i: number) {
    const slots = [...pool()]
    if (repair()) {
      if (i !== smallestChild()) return say('两个孩子中，分数更低的那一个要上移。这样根才能守住最低分。')
      const root = slots[0]
      slots[0] = slots[i]
      slots[i] = root
      setPool(slots)
      say('交换完成，最低分又回到根上了。')
      next()
      return
    }
    if (!keep()) return say('换掉任何一格都会丢掉更高的分数。看看能否直接跳过。')
    if (i !== 0) return say('我们要保住尽可能高的分数。先找出这三格中最小的一个。')
    slots[0] = scores[cursor()]
    setPool(slots)
    if (slots[0].score > slots[smallestChild()].score) {
      setRepair(true)
      say('新来的分数太高，根不再最小。点分数较小的孩子，让它和根交换。')
    } else {
      say('替换后根还是最小的，准备下一张。')
      next()
    }
  }
  return {
    opening: '如果是「雨」的下一个字，你想留住哪一个？……只能留下分数最高的三个。没收你的橡皮。',
    purpose: '用最小堆维护 Top-3。上方的根要小于等于两个孩子。新分数更高时点根替换，否则跳过。若根太大，再点较小的孩子与它交换。',
    board: () => <>
      <div class="bonus-stream" aria-label="所有候选字与分数">
        {scores.map((s, i) => <span data-current={String(i === cursor())} data-past={String(i < cursor())}>
          {s.word} {s.score}
        </span>)}
      </div>
      <div class="bonus-pair">
        <div class="bonus-heap" role="group" aria-label="三个候选字的最小堆">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="50" y1="22" x2="24" y2="74"/>
            <line x1="50" y1="22" x2="76" y2="74"/>
          </svg>
          {places.map((p, i) => <button type="button" data-spot={i} onClick={() => choose(i)}
            style={{ left: p.x + '%', top: p.y + '%' }}>
            <small>{i === 0 ? '根' : i === 1 ? '左' : '右'}</small>
            {pool()[i].word} <strong>{pool()[i].score}</strong>
          </button>)}
        </div>
        <div class="bonus-side">
          <Show when={cursor() < scores.length} fallback={<em>八张卡片都看过了。</em>}>
            <Show when={!repair()} fallback={<em>重新整理　·　点较小的孩子</em>}>
              <p>新候选　<em>雨{scores[cursor()]?.word}　{scores[cursor()]?.score} 分</em></p>
              <p>当前最低分　<strong>{pool()[0].score}</strong></p>
              <div><button type="button" onClick={skip}>跳过这个字</button></div>
            </Show>
          </Show>
        </div>
      </div>
    </>,
    hint: () => repair() ? '点' + (smallestChild() === 1 ? '左' : '右') + '边的孩子。' : keep()
      ? '新卡比根的分数高，用它替换最上面的一格。' : '这一张牌进不了前三名，跳过吧。',
    demo: () => repair() ? choose(smallestChild()) : keep() ? choose(0) : skip(),
    solved: () => cursor() === scores.length,
    answer: '留下「声」9 分、「滴」8 分和「夜」7 分。根上的 7 是入围门槛。',
    lesson: '堆只约束父子之间的顺序，左右两边不必排好。处理很长的候选流时，可以只保存 k 项。每次更换堆顶最多沿树高调整，代价随 log k 增长。选出 Top-k 以后，还可以在入围词之间重新归一化概率并采样。这里手演一种方法，实际加速库也可用别的算法。',
    ending: '雨夜、雨滴、雨声。倒过来念一遍，正好够我写一首小诗。',
    code: `from heapq import heappush, heapreplace

cards = zip("衣夜点中线声滴伞", [2, 7, 5, 4, 1, 9, 8, 3])
heap = []
for word, score in cards:
    if len(heap) < 3:
        heappush(heap, (score, word))
    elif score > heap[0][0]:
        heapreplace(heap, (score, word))
    print("当前堆", heap)
print("前三名", sorted(heap, reverse=True))`,
  }
}

const graph = [
  { name: 'w', expr: '2', x: 12.5, y: 50, children: ['a', 'b'], slope: 20 },
  { name: 'a', expr: '2w = 4', x: 37.5, y: 18, children: ['s'] },
  { name: 'b', expr: '3w = 6', x: 37.5, y: 82, children: ['s'] },
  { name: 's', expr: 'a+b = 10', x: 62.5, y: 50, children: ['L'] },
  { name: 'L', expr: '(s−8)² = 4', x: 87.5, y: 50, children: [] },
]
const point = (name: string) => graph.find(node => node.name === name)!
const paths = graph.flatMap(from => from.children.map(name => ({ from, to: point(name) })))

export function dag(say: Feedback): SideStory {
  const [done, setDone] = createSignal<string[]>([])
  const [input, setInput] = createSignal('')
  const [solved, setSolved] = createSignal(false)
  const seen = (name: string) => done().includes(name)
  const ready = (name: string) => point(name).children.every(seen)
  const next = () => graph.find(node => !seen(node.name) && ready(node.name))?.name
  function choose(name: string) {
    if (seen(name)) return say('这个节点的回信已经送过了，不用再送一次。')
    if (!ready(name)) return say(name === 'w'
      ? '两条路的贡献都要收到才轮到 w。看一看 a 和 b 有没有亮起来。'
      : '还没轮到它。沿箭头找到用过这个结果的节点，先把那里的回信送出。')
    setDone(old => [...old, name])
    const feedback: Record<string, string> = {
      L: '起点是损失 L。它对自身的变化率是 1。平方的变化率给 s 的回信是 2 × (10 − 8) = 4。',
      s: '加法把 4 原样传给 a 和 b。先走哪一条路都行。',
      a: 'a 这条路把 w 乘了 2，所以送回 4 × 2 = 8。',
      b: 'b 这条路把 w 乘了 3，所以送回 4 × 3 = 12。',
      w: '两个分支都受到 w 影响。把两封回信相加，算出它的总梯度。',
    }
    say(feedback[name])
  }
  function check(value: string) {
    if (!value.trim() || Number(value) !== point('w').slope) return say('把来自 a 的 8 和来自 b 的 12 加起来。这里不能取平均，也不能只留下最后一条。')
    setSolved(true)
  }
  return {
    opening: '我在两条路上各寄了一封信给你。沿线走回来，别只收到一封就急着回答。',
    purpose: '箭头从参数 w 指向损失 L。反向传播要从 L 倒着点回 w。每个点都要等所有用到它的节点亮起，才能把梯度继续传回去。',
    board: () => <>
      <div class="bonus-dag" role="group" aria-label="从 w 到损失 L 的计算图">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {paths.map(({from, to}) => <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
            class={seen(to.name) ? 'bonus-lit' : ''}/>)}
        </svg>
        {paths.map(({from, to}) => <span class="bonus-arrow" aria-hidden="true"
          style={{left: (from.x + to.x) / 2 + '%', top: (from.y + to.y) / 2 + '%',
            rotate: 'atan2(' + (to.y - from.y) * 1.94 + 'px, 25cqw)'}} />)}
        {graph.map(node => <button type="button" aria-label={node.name} data-lit={String(seen(node.name))}
          style={{left: node.x + '%', top: node.y + '%'}} onClick={() => choose(node.name)}>
          <strong>{node.name}</strong><small>{node.expr}</small>
        </button>)}
      </div>
      <div class="bonus-stream" aria-label="逆向顺序">
        <small>反向路线</small>
        <For each={done()} fallback={<small>等待第一封信</small>}>{name => <span>{name}</span>}</For>
      </div>
      <div class="fl-row">
        <span>送往 w</span>
        <strong>a　{seen('a') ? '4 × 2 = 8' : '待送达'}</strong>
        <strong>b　{seen('b') ? '4 × 3 = 12' : '待送达'}</strong>
      </div>
      <Show when={seen('w')}>
        <div class="fl-row">
          <label>总梯度　<input type="number" inputmode="numeric" aria-label="总梯度" value={input()}
            onInput={e => setInput(e.currentTarget.value)} /></label>
          <button type="button" onClick={() => check(input())}>交给白龙</button>
        </div>
      </Show>
    </>,
    hint: () => seen('w') ? '8 加 12，两路一共是 20。' : '现在可以点 ' + next() + '，它已经收齐来自下游的回信。',
    demo: () => {
      const node = next()
      if (node) choose(node)
      else {
        setInput('20')
        check('20')
      }
    },
    solved, answer: 'w 的总梯度是 8 + 12 = 20。两条路都算进来了。',
    lesson: '一次前向运算可以画成有向无环图。反向自动微分按依赖关系倒过来处理。这里的梯度描述 w 轻微变化时损失的变化率。沿一条路径，把各段变化率连乘。多条路径汇到同一参数时，贡献要相加。下面还用两侧很近的点验证了斜率。',
    ending: '两封都拆开了？……内容一样也得读两次。我可是认真写了两次的。',
    code: `def loss(w):
    a = 2 * w
    b = 3 * w
    return (a + b - 8) ** 2

w = 2
s = 2 * w + 3 * w
grad_s = 2 * (s - 8)
via_a = grad_s * 2
via_b = grad_s * 3
print("两条路径", via_a, via_b)
print("合计", via_a + via_b)

h = 0.0001
slope = (loss(w + h) - loss(w - h)) / (2 * h)
print("数值检查", round(slope, 3))`,
  }
}
