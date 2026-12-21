// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { train, val, best } from '../content/learningExamples'
import { attend, exampleValues, prefix, sentence, keys, words, placement } from '../content/attention'
import { type Lab, Meter, Options, Slider, Trace, pct, py, seq, swapAt, vector } from './firstKit'

export function split(): Lab {
  const [cut, setCut] = createSignal(5)
  const [reversed, setReversed] = createSignal(1)
  const isTrain = (i: number) => (i < cut()) !== !!reversed()
  const nights = seq(10)
  const group = (training: boolean) => nights.filter(i => isTrain(i) === training).map(i => i + 1)
  return {
    task: '十晚记录按时间排好了。留最近的两晚做验证，另外八晚给模型练习。选好用途，再移动分界线。',
    hint: '前八晚用作训练，第九、十晚留作验证。把验证集当作没有提前看过的练习题。',
    view: () => <>
      <Options name="较早的记录用来" items={['训练', '验证']} selected={reversed()} set={setReversed} />
      <div class="fl-split">
        {nights.map(i => <div data-val={isTrain(i) ? 'no' : 'yes'}>
          <small>{String(i + 1).padStart(2, '0')}</small>{isTrain(i) ? '训' : '验'}
        </div>)}
      </div>
      <Slider name="分界" n={cut()} min={1} max={9} step={1} set={setCut} text={'第 ' + cut() + ' 晚后'} />
      <div class="fl-pair"><strong>训练 {group(true).length} 晚</strong><em>验证 {group(false).length} 晚</em></div>
    </>,
    demo: () => { setReversed(0); setCut(8) },
    check: () => reversed() ? '我们想用过去练习，看看未来还猜不猜得准。留到最后的两晚应该放在哪边？'
      : cut() !== 8 ? '检查一下，单独留出来的记录是不是恰好两晚？' : '',
    result: () => '训练 01—08　·　验证 09—10',
    note: '只在训练集上更新权重，再用验证集比较方案。先划分原始记录，再各自切窗口，能避免同一段内容跨过分界线。这里按时间切，以模拟预测未来。',
    code: () => `nights = list(range(1, 11))
train, val = nights[:8], nights[8:]
assert set(train).isdisjoint(val)
print(train, val)`,
  }
}

export function loss(): Lab {
  const [prob, setProb] = createSignal(10)
  const loss = () => -Math.log(prob() / 100)
  const curve = seq(99).map(i => -Math.log((i + 1) / 100))
  return {
    task: '「明天还会下＿」的原文是「雨」。调高分给这个字的概率，看看损失怎么走。试着把损失压到 0.224 以下。',
    hint: '损失是正确字概率的负自然对数。把「雨」从 10% 调到 80%，再看看金色读数。',
    view: () => <>
      <div class="fl-pair"><span>雨的概率　1% → 99%</span><em>损失 {loss().toFixed(3)}</em></div>
      <Trace left="1%" middle="50%" right="99%" label="随着目标字概率上升，损失越来越小"
        values={curve} max={5} focus={prob() - 1} />
      <Slider name="雨" n={prob()} min={1} max={99} step={1} text={prob() + '%'} set={setProb} />
      <Meter label="其余字合计" gold value={1 - prob() / 100} />
    </>,
    demo: () => setProb(80),
    check: () => loss() >= 0.224 ? '正确字分到的概率越高，损失越低。再往右一点，我替你看着曲线。' : '',
    result: () => `P(雨) = ${prob()}%　·　损失 ${loss().toFixed(3)}`,
    note: '给定唯一正确的下一个字，交叉熵损失是 −ln p。猜得很有把握却猜错时，惩罚更大。训练时用许多位置的平均损失来调整模型。',
    code: () => `import math

p = ${prob()} / 100
loss = -math.log(p)
print(round(loss, 3))`,
  }
}

export function gradient(): Lab {
  const [lr, setLr] = createSignal(0.1)
  const [path, setPath] = createSignal([-3])
  const [rates, setRates] = createSignal<number[]>([])
  const w = () => path()[path().length - 1]
  const grad = () => 2 * (w() - 3)
  const step = () => {
    setRates(a => [...a, lr()])
    setPath(a => [...a, w() - lr() * grad()])
  }
  const values = seq(241).map(i => ((i - 120) / 10) ** 2)
  const focus = () => Math.round((w() + 9) * 10)
  const rounded = (n: number) => +n.toFixed(4)
  return {
    task: '把参数 w 从 −3 移到谷底 3 附近，误差小于 0.1。调学习率，点「沿坡下一步」。三步内没到就从头试。',
    hint: '梯度是 2 × (w − 3)。起点的梯度等于 −12，向右要走 6 格。试试学习率 0.5。',
    view: () => <>
      <div class="fl-pair"><span>损失 (w − 3)²</span><em>{rounded((w() - 3) ** 2)}</em></div>
      <Trace left="−9" middle="3" right="15" values={values} max={144} label="谷底位于 w 等于 3" focus={focus()} />
      <div class="fl-pair"><strong>w = {rounded(w())}</strong><span>梯度 {rounded(grad())}</span></div>
      <Slider name="学习率" min={0.05} max={1.1} step={0.05} n={lr()} set={setLr} text={lr().toFixed(2)} />
      <div class="fl-row">
        <button type="button" disabled={path().length > 3} onClick={step}>沿坡下一步　{path().length - 1} / 3</button>
        <button type="button" class="fl-quiet" onClick={() => { setPath([-3]); setRates([]) }}>回到起点</button>
      </div>
    </>,
    demo: () => { setLr(0.5); setPath([-3, 3]); setRates([0.5]) },
    check() {
      const gap = Math.abs(w() - 3)
      if (gap < 0.1) return ''
      if (path().length === 1) return '试着走一步。光调学习率，位置还不会变。'
      if (path().length > 3) return '三步走完了。点「回到起点」。我还给你留着这只碗。'
      const change = gap - Math.abs(path().at(-2)! - 3)
      if (change > 1e-8) return '刚才那一步越过了碗底，还比原来更高。把步子收小一点。'
      if (Math.abs(change) < 1e-8) return '看，两边一样高。照刚才的 1.0 走，只会来回摆。试试 0.5。'
      return `走近了。现在离 3 还有 ${rounded(gap)} 格。把学习率拨到 0.5，看看这一回落在哪儿。`
    },
    result: () => path().map(rounded).join(' → '),
    note: '每一步用旧参数减去学习率乘以梯度。方向来自斜率，步长受学习率控制。0.5 在这个小例子里很合适，换个损失函数就要重新斟酌。',
    code: () => `w = -3.0
for lr in ${py(rates())}:
    grad = 2 * (w - 3)
    w = w - lr * grad
    print(w, (w - 3) ** 2)`,
  }
}

export function overfit(): Lab {
  const [selected, setSelected] = createSignal(7)
  return {
    task: '八份存档，只带一份去读明晚的新信。拖动标记，保留验证损失最低的那一次。',
    hint: '看浅金色的验证曲线。往后虽然旧信背得更熟，读新信却开始吃力。把标记停在上扬之前的最低点。',
    view: () => <>
      <div class="fl-pair">
        <strong>训练 {train[selected()].toFixed(2)}</strong>
        <em>验证 {val[selected()].toFixed(2)}</em>
      </div>
      <Trace left="第 1 次" right="第 8 次" values={train} max={3}
        label="八份检查点的训练与验证损失" second={val} focus={selected()} />
      <Slider name="检查点" min={0} max={7} step={1} n={selected()} set={setSelected}
        text={`第 ${selected() + 1} 次`} />
    </>,
    demo: () => setSelected(best),
    check: () => selected() < best ? '你选的这份还在进步。再往后翻一两页看看。'
      : selected() > best ? '训练损失还在降。可浅金色的那条线，已经拐过弯了。' : '',
    result: () => `第 ${best + 1} 次检查　·　验证损失 ${val[best]}`,
    note: '模型可能把旧数据记得很熟，却越来越难应对新内容。这叫过拟合。可用验证集挑选检查点，最后再用独立测试集评估一次。',
    code: () => `val_loss = ${py(val)}
best = min(range(len(val_loss)), key=val_loss.__getitem__)
print("第", best + 1, "份", val_loss[best])`,
  }
}

export function mask(): Lab {
  const text = prefix
  const [hidden, setHidden] = createSignal<number[]>([])
  const future = seq(16).filter(i => i % 4 > Math.floor(i / 4))
  const toggle = (i: number) => setHidden(a => a.includes(i) ? a.filter(j => j !== i) : [...a, i])
  return {
    task: '每行代表刚读到一个字，每列是它能看到的字。点格子遮住未来，自己和过去都要保留。再点一次可打开。',
    hint: '读到「天」时，只能看「明」「天」。把对角线右上方的六个格子全遮住，对角线本身留着。',
    view: () => <>
      <div class="fl-pair"><span>行 ↓ 读到　·　列 → 看见</span><strong>已遮 {hidden().length} 格</strong></div>
      <div class="fl-mask">
        <span />
        {text.map(c => <span>{c}</span>)}
        {text.map((ch, i) => <>
          <span>{ch}</span>
          {text.map((col, j) => {
            const cell = 4 * i + j
            return <button type="button" aria-pressed={hidden().includes(cell) ? 'true' : 'false'}
              aria-label={`读到${ch}时遮住${col}`} onClick={() => toggle(cell)}>
              {hidden().includes(cell) ? '×' : col}
            </button>
          })}
        </>)}
      </div>
    </>,
    demo: () => setHidden(future),
    check: () => {
      const error = seq(16).find(i => hidden().includes(i) !== future.includes(i))
      if (error == null) return ''
      return `读到「${text[Math.floor(error / 4)]}」时，${future.includes(error) ? '还不能偷看' : '应该能看见'}「${text[error % 4]}」。`
    },
    result: () => '明 → 明天 → 明天见 → 明天见。',
    note: '训练时整句同时送入。因果掩码把未来位置的分数设为负无穷，经过 softmax 后权重为零。这样每个位置都得凭已有的字预测下一个字。',
    code: () => `import torch

T = 4
visible = torch.ones(T, T, dtype=torch.bool).tril()
scores = torch.zeros(T, T)
scores = scores.masked_fill(~visible, float("-inf"))
print(scores.softmax(dim=-1))`,
  }
}

export function attention(): Lab {
  const chars = sentence
  const [query, setQuery] = createSignal([0, 0])
  const weights = () => attend(query()).weights
  return {
    task: '读到「我带伞了」的最后一个字。调两维查询向量，让「伞」分到至少 70% 的注意力。每个字旁边是它的键。',
    hint: '「伞」的键是 [1, 0]。把查询的第一维往正方向推，第二维先保持为 0。对比一下每行的长短。',
    view: () => <>
      <div class="fl-pair"><span>键 K</span><strong>注意力权重</strong></div>
      {chars.map((ch, i) => <Meter label={ch + '  ' + vector(keys[i])} value={weights()[i]} gold={i === 2} />)}
      {['查询 Q₁', '查询 Q₂'].map((label, i) =>
        <Slider name={label} min={-4} max={4} step={0.5} n={query()[i]}
          set={v => setQuery(a => swapAt(a, i, v))} />)}
    </>,
    demo: () => setQuery([3, 0]),
    check: () => weights()[2] >= 0.7 ? '' : query()[0] < 3
      ? '「伞」的键是 [1, 0]。先把第一格推到 3，看看「伞」分到多少。'
      : `第一格够了。把第二格慢慢往 0 收，看看「${query()[1] > 0 ? '带' : '了'}」还分走多少。`,
    result: () => `查询 ${vector(query())}　·　伞 ${pct(weights()[2])}　·　取回 ${vector(attend(query()).result)}`,
    note: '查询 Q 与各个键 K 做点积，除以维度的平方根，再用 softmax 转成和为 1 的权重。把每个 V 乘上它的权重，逐列相加，就是这次取回的信息。真实模型会自己学出 Q、K、V。',
    code: () => `import torch

q = torch.tensor(${py(query())}, dtype=torch.float)
k = torch.tensor(${py(keys)}, dtype=torch.float)
v = torch.tensor(${py(exampleValues)}, dtype=torch.float)
weights = (k @ q / q.numel() ** 0.5).softmax(dim=0)
print(weights)
print(weights @ v)`,
  }
}

export function position(): Lab {
  const [positions, setPositions] = createSignal([-1, -1, -1])
  const display = (ch: string, i: number) => placement(ch, positions()[i])
  return {
    task: '两句话用了一样的字。给三个位置各接一张位置卡，两行共用。卡号从 0 起，按从左到右的顺序放。',
    hint: '这里每个字的向量是 [字的编号, 0]，位置卡提供 [0, 卡号 + 1]。第一列选 0，第二列选 1，第三列选 2。',
    view: () => <>
      <div class="fl-position">
        {seq(3).map(i => <div>
          {[words[i], words[2 - i]].map(ch =>
            <div>{ch}<small>{display(ch, i)}</small></div>)}
          <Options name={`第 ${i + 1} 列`} items={seq(3)} selected={positions()[i]}
            set={n => setPositions(a => swapAt(a, i, n))} />
        </div>)}
      </div>
      <small>位置卡 0 → [0, 1]　·　1 → [0, 2]　·　2 → [0, 3]</small>
    </>,
    demo: () => setPositions(seq(3)),
    check: () => positions().every((x, i) => x === i) ? '' : '同一列共用一个位置。再检查一下三列是不是依次对应 0、1、2。',
    result: () => '「我」在开头 [1, 1]　·　在末尾 [1, 3]',
    note: '同一个字的嵌入相同，加上不同的位置向量以后，模型可以利用位置信息。练习把两类信息分在两维里便于观察，真实向量通常有更多维度。',
    code: () => `import torch

word = torch.tensor([[1, 0], [2, 0], [3, 0]])
pos = torch.tensor([[0, 1], [0, 2], [0, 3]])
print(word + pos)          # 我等你
print(word.flip(0) + pos)  # 你等我`,
  }
}
