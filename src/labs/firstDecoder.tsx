// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, For, Show } from 'solid-js'
import { type Lab, Meter, Options, Slider, pct, py, seq, swapAt, vector } from './firstKit'
import {candidates,sampleLetter} from './firstSampling'
export { train } from './letterpress'

export function residual(): Lab {
  const x = [3, -2]
  const [shortcut, setShortcut] = createSignal(0)
  const [delta, setDelta] = createSignal([0, 0])
  const output = () => delta().map((v, i) => v + x[i] * shortcut())
  return {
    task: '旧信的向量是 [3, −2]，目标是 [4, −1]。改动最多两格。接好原文的旁路，调两处改动，把新信拼出来。',
    hint: '把原文也接进来。第一维从 3 到 4，第二维从 −2 到 −1，两处都只需加 1。',
    view: () => <>
      <Options name="输出" items={['只留改动', '原文 + 改动']} selected={shortcut()} set={setShortcut} />
      <div class="fl-output">{shortcut() ? vector(x) + ' + ' : ''}{vector(delta())} → {vector(output())}</div>
      {['第一维', '第二维'].map((name, i) => <Slider name={name} n={delta()[i]} min={-2} max={2} step={1}
        set={v => setDelta(a => swapAt(a, i, v))} />)}
    </>,
    demo: () => { setShortcut(1); setDelta([1, 1]) },
    check: () => !shortcut() ? '原文还在信封里。先让它和改动在出口会合。'
      : output().join() !== '4,-1' ? '从目标里分别减去原来的数，剩下的就是两处改动。' : '',
    result: () => `${vector(x)} + ${vector(delta())} = ${vector(output())}`,
    note: '残差连接把输入直接加到子层的输出上。子层可以学一份修正，反向传播也多了一条直接通过加法的路径。相加时要对齐形状。',
    code: () => `x = ${py(x)}
delta = ${py(delta())}
y = [a + b for a, b in zip(x, delta)]
print(y)`,
  }
}

export function transformer(): Lab {
  const layers = ['加回中间状态 h，得到 y', '归一化 → 前馈网络', '归一化 → 因果注意力', '加回输入 x，得到 h']
  const answer = [2, 3, 1, 0]
  const [order, setOrder] = createSignal<number[]>([])
  return {
    task: '从输入 x 开始，按运行顺序点四张卡，接好一个 Transformer 块。先让字之间交流，再让每个位置各自加工。',
    hint: '归一化后做因果注意力，加回 x 得到 h。再归一化，经过前馈网络，加回 h 得到 y。',
    view: () => <>
      <div class="fl-deck">
        {layers.map((name, i) => <button type="button" disabled={order().includes(i)}
          onClick={() => setOrder(a => [...a, i])}>{name}</button>)}
      </div>
      <div class="fl-order">
        {seq(4).map(i => <div><span>{i + 1}</span>{layers[order()[i]] ?? '待接入'}</div>)}
      </div>
      <div class="fl-row">
        <button type="button" class="fl-quiet" disabled={!order().length} onClick={() => setOrder(a => a.slice(0, -1))}>撤下末张</button>
        <button type="button" class="fl-quiet" disabled={!order().length} onClick={() => setOrder([])}>重新排列</button>
      </div>
    </>,
    demo: () => setOrder(answer),
    check: () => {
      const i = order().findIndex((n, j) => n !== answer[j])
      if (i >= 0) return `第 ${i + 1} 步先接「${layers[answer[i]]}」。从末尾撤到这里试试。`
      return order().length !== 4 ? '还有卡片没就位。每段加工之后，都要把它收到的原文接回来。' : ''
    },
    result: () => 'h = x + 注意力(归一化(x))　y = h + 前馈(归一化(h))',
    note: '这个块在每个子层前归一化。因果注意力汇总当前位置和过去的信息，前馈网络分别处理各位置，两段都保留残差。这里用 PyTorch 单头注意力、LayerNorm 和默认偏置演示一次前向计算。明晚数参数时，按实际开练的那一版算。',
    code: () => `import torch
from torch import nn

x = torch.randn(1, 4, 12)  # 批量、长度、通道
norm1, norm2 = nn.LayerNorm(12), nn.LayerNorm(12)
attn = nn.MultiheadAttention(12, 1, batch_first=True)
ff = nn.Sequential(nn.Linear(12, 24), nn.ReLU(), nn.Linear(24, 12))
future = torch.ones(4, 4, dtype=torch.bool).triu(1)
z = norm1(x)
h = x + attn(z, z, z, attn_mask=future)[0]
y = h + ff(norm2(h))
print(y.shape)`,
  }
}

export function generate(): Lab {
  const opening='晚安'
  const fresh=()=>Math.floor(Math.random()*(2**32))
  const [seed,reseed]=createSignal(fresh())
  const [temp, setTemp] = createSignal(1)
  const [answer, setAnswer] = createSignal(-1)
  const [chars, deal] = createSignal(0)
  const outcome=createMemo(()=>sampleLetter(seed(),temp()))
  const text = () => outcome().text.slice(0, opening.length+chars())
  const choices = () => candidates(text(), temp())
  const done = () => text().endsWith('。')
  const initial = () => candidates(opening,temp())[0].prob
  const neutral = candidates(opening,1)[0].prob
  const pick = () => initial()>neutral?0:1
  function reset(){
    deal(0)
    reseed(fresh())
    setAnswer(-1)
  }
  return {
    task: '从「晚安」开始。把温度从 1 调到别处，比一比第一抽遇到逗号的机会。选好后，逐字抽到句号。',
    hint: '八张纸里，五张在「晚安」后接逗号。温度低时，常见的接法机会更大。就算这一回没抽中，它也可能是概率最高的。',
    view: () => <>
      <Slider name="温度" n={temp()} min={0.3} max={2} step={0.1} text={temp().toFixed(1)}
        set={t=>{setTemp(t);setAnswer(-1)}} disabled={chars()!==0}/>
      <p class="fl-opening">第一抽遇到逗号　{pct(neutral)} → {pct(initial())}</p>
      <Options name="逗号的机会" items={['更大了','更小了']} selected={answer()} set={setAnswer} disabled={temp()===1} />
      <div class="fl-output" aria-live="polite">{text()}</div>
      <For each={choices()} fallback={<small>句号落下来了。重写会换一组抽签用的数。</small>}>
        {v => <Meter label={'下一个「'+v.ch+'」'} value={v.prob} />}
      </For>
      <Show when={chars()>0}>
        <small class="fl-draws">这一封　{outcome().trace.slice(0,chars()).map(v=>'「'+v.ch+'」'+pct(v.prob)).join('　')}</small>
      </Show>
      <div class="fl-row">
        <button type="button" disabled={done()||answer()<0} onClick={()=>deal(n=>n+1)}>抽下一个字</button>
        <button type="button" class="fl-quiet" onClick={reset}>重写一封</button>
      </div>
    </>,
    demo: () => {
      const next=fresh(), t=.5
      setTemp(t)
      setAnswer(0)
      reseed(next)
      deal(sampleLetter(next,t).trace.length)
    },
    check: () => temp()===1?'把温度推到 1 的左边或右边，留心第一抽的逗号。'
      : answer()<0?'看看逗号的两个百分数。和原来相比，机会变大了还是变小了？'
      : answer()!==pick()?'这一封抽到什么，和第一抽的机会大小是两回事。再看看 '+pct(neutral)+' 和 '+pct(initial())+'，可以直接改选。'
      : !done()?'纸条还没写完。再抽一次，我在这里等你。':'',
    result: () => '温度 '+temp().toFixed(1)+'　·　'+text(),
    note: '每抽一个字就接回前文，再预测下一个，叫自回归。纸条按前缀计数，神经网络常用分数除以温度再做 softmax。下面的种子记下这次抽签，改动它再试试。',
    code: () => `from collections import Counter

data = ["晚安，明天见。"] * 4 + ["晚安啦。"] * 2
data += ["晚安，别熬夜。", "晚安。"]
seed = ${seed()}
temperature = ${temp().toFixed(1)}
s = "晚安"
while not s.endswith("。"):
    count = Counter()
    for line in data:
        if line.startswith(s):
            count[line[len(s)]] += 1
    weights = [n ** (1 / temperature)
               for n in count.values()]
    # 从同一个种子取数，重现这一封
    seed = (1664525 * seed + 1013904223) % (2**32)
    r = seed / (2**32)
    for ch, w in zip(count, weights):
        r -= w / sum(weights)
        if r < 0:
            break
    s += ch
print(s)`,
  }
}
