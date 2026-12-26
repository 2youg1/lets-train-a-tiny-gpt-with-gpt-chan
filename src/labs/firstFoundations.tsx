// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { eveningSlips } from '../content/monitor'
import { asset } from '../media'
import { letterIDs, ticketWords } from '../content/seaside'
import { type Lab, Meter, Options, Slider, pct, py, seq, swapAt, vector } from './firstKit'

export function branch(): Lab {
  const amounts = [2.4, 0, 0.1, 0]
  const [plans, setPlans] = createSignal(amounts.map(() => -1))
  const [last, setLast] = createSignal(-1)
  const [issue, setIssue] = createSignal(-1)
  const count = () => plans().filter((n) => n >= 0).length
  const answer = amounts.map(rain => Number(rain <= 0))
  const actions = ['带伞', '不带']
  const cards: HTMLElement[] = []
  function decide(i: number, choice: number) {
    setIssue(-1)
    setLast(i)
    setPlans((a) => swapAt(a, i, choice))
  }
  return {
    task: '「我来敲键盘，你替我看这四张卡。」一小时雨量大于 0 毫米就带伞，否则不带。每张选一次。',
    hint: '「大于」不包括等于。哪怕只有 0.1 毫米，我也会把伞递给你。',
    view: () => <>
      <div class="fl-weather">
        {amounts.map((rain, i) =>
          <section ref={(el) => { cards[i] = el }} data-mark={issue() === i ? 'review' : last() === i ? 'current' : undefined}>
            <small>观测 0{i + 1}</small>
            <svg viewBox="0 0 40 36" aria-hidden="true" class="fl-stamp">
              <Show when={plans()[i] >= 0} fallback={<path d="M20 5Q21 16 32 18Q21 19 20 31Q18 20 8 18Q19 16 20 5Z" />}>
                <Show when={plans()[i] === 0} fallback={
                  <g><circle cx="20" cy="18" r="7" /><path d="M20 3v4m0 22v4M5 18h4m22 0h4M9.4 7.4l3 3m15.2 15.2 3 3m0-21.2-3 3M12.4 25.6l-3 3" /></g>
                }>
                  <g><path d="M4 20a16 14 0 0 1 32 0q-4-4-8 0-8-4-16 0-4-4-8 0ZM12 20q1-11 8-14 7 3 8 14M20 4v2m0 12v10a4 4 0 0 1-8 0" /></g>
                </Show>
              </Show>
            </svg>
            <strong>{rain} <small>mm</small></strong>
            <Options name={`第 ${i + 1} 张，${rain} 毫米`} items={actions} selected={plans()[i]}
              set={choice => decide(i, choice)} />
          </section>)}
      </div>
      <div class="fl-path" role="status">
        <span>已选 {count()} / 4</span>
        <Show when={last() >= 0} fallback={<span>选一张，看看会走哪条分支。</span>}>
          <span>第 {last() + 1} 张　<code>{amounts[last()]} &gt; 0</code> {amounts[last()] > 0 ? '成立，走 if' : '不成立，走 else'}</span>
        </Show>
      </div>
    </>,
    demo: () => { setPlans(answer); setIssue(-1); setLast(2) },
    check() {
      const i = plans().findIndex((choice, j) => choice !== answer[j])
      setIssue(i)
      if (i === -1) return ''
      setLast(plans()[i] < 0 ? -1 : i)
      requestAnimationFrame(() => {
        if (issue() === i && cards[i]?.isConnected)
          cards[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
      if (plans()[i] < 0) return `第 ${i + 1} 张还没选好。带伞，还是不带？`
      return amounts[i] ? `第 ${i + 1} 张，${amounts[i]} 大于零。……伞在左边。`
        : `第 ${i + 1} 张正好是零。再读一遍 if 后面的「大于」？`
    },
    result: () => plans().map(i => actions[i]).join(' · '),
    note: '条件成立，程序执行 if 里的缩进部分。条件不成立就走 else。你刚才写了一条能反复用的规则。',
    code: () => `def plan(rain_mm):
    if rain_mm > 0:
        return "带伞"
    else:
        return "不带"

for rain in ${py(amounts)}:
    print(plan(rain))`,
  }
}

export { loop } from './rainTape'

export function token(): Lab {
  const text = '晚安，明天见。'
  const [cuts, setCuts] = createSignal([1, 2, 5])
  const parts = () => {
    const tokens: string[] = []
    for (const [i, ch] of [...text].entries()) {
      if (!i || cuts().includes(i - 1)) tokens.push(ch)
      else tokens[tokens.length - 1] += ch
    }
    return tokens
  }
  const toggle = (i: number) => setCuts(a => a.includes(i) ? a.filter(j => j !== i) : [...a, i])
  return {
    task: '我们做一个按字符读信的模型。点字与字之间的缝，加上或取下分隔线。每片只放一个字符，标点也要保留。',
    hint: '「晚安」读起来是一声招呼，但这里要给「晚」和「安」各留一格。数一数，最后共有七片。',
    view: () => <>
      <div class="fl-cuts">
        {[...text].map((ch, i) => <>
          <span>{ch}</span>
          {i < text.length - 1 &&
            <button type="button" aria-label={`在「${ch}」后切分`} aria-pressed={cuts().includes(i) ? "true" : "false"}
              onClick={() => toggle(i)}>{cuts().includes(i) ? '│' : '·'}</button>}
        </>)}
      </div>
      <div class="fl-pair"><span>分出的 token</span><strong>{parts().length} 片</strong></div>
      <div class="fl-output">{parts().join('　')}</div>
    </>,
    demo: () => setCuts(seq(text.length - 1)),
    check: () => {
      const long = parts().find(t => t.length > 1)
      return long ? `「${long}」里还有好几个字符在挤一张椅子。给它们分开坐。` : ''
    },
    result: () => parts().join('  /  '),
    note: '模型一次读写的单位叫 token。这里每个汉字或标点各算一个。换一套切分规则，同一句话也可能分出更短或更长的序列。',
    code: () => `text = "${text}"
tokens = list(text)
print(tokens, len(tokens))
assert "".join(tokens) == text`,
  }
}

export function dict(): Lab {
  const text = '雨停了'
  const vocab = ticketWords.slice(0, 3)
  const [ids, setIds] = createSignal([-1, -1, -1])
  const answer = [...text].map(ch => vocab.indexOf(ch))
  const decode = () => ids().map(i => vocab[i] ?? '□').join('')
  return {
    task: '按抽屉上的字表给「雨停了」填上 ID。下方会把数字翻译回汉字，试试能不能原样读回来。',
    hint: '第 0 格写着「停」，所以读到「停」就填 0。给「雨」和「了」也找找抽屉。',
    view: () => <>
      <div class="fl-strip">{vocab.map((v, i) => <span><small>{i}</small>{v}</span>)}</div>
      {[...text].map((ch, i) => <Options name={ch + ' 的 ID'} items={seq(3)} selected={ids()[i]}
        set={v => setIds(a => swapAt(a, i, v))} />)}
      <div class="fl-output">{ids().map(n => n < 0 ? '?' : n).join(' · ')}　→　{decode()}</div>
    </>,
    demo: () => setIds(answer),
    check: () => decode() !== text ? '读回来的句子不一样。看看第一个不同的字，在抽屉上找它的编号。' : '',
    result: () => `${text} → ${vector(ids())} → ${decode()}`,
    note: '编码时，字典从字符查 ID。解码时，列表按 ID 查字符。ID 只是固定编号，彼此的大小不代表意思远近。',
    code: () => `vocab = ${py(vocab)}
to_id = {ch: i for i, ch in enumerate(vocab)}
ids = [to_id[ch] for ch in "${text}"]
print(ids)
print("".join(vocab[i] for i in ids))`,
  }
}

export function bigram(): Lab {
  const data = eveningSlips
  const [counts, setCounts] = createSignal([0, 0])
  const labels = ['安', '风']
  const total = () => counts()[0] + counts()[1]
  const prob = (i: number) => counts()[i] / (total() || 1)
  return {
    task: '四张纸条都以「晚」开头。数一数接在后面的字，拨动计数器，看看下一个字的概率怎么变。',
    hint: '重样的也算一张。「安」占几成，就拿「安」的张数除以已经登记的总张数。四张都记完了吗？',
    view: () => <>
      <div class="fl-evening">
        <img src={asset('/art/revealed.webp')} alt={'摊开的四张纸条，' + data.join('，')} />
      </div>
      {labels.map((ch, i) => <div class="fl-count">
        <Slider name={ch + ' 的次数'} min={0} max={4} step={1} n={counts()[i]}
          set={v => setCounts(a => swapAt(a, i, v))} />
        <Meter label={'晚 → ' + ch} value={prob(i)} text={total() ? pct(prob(i)) : '待计数'} gold={i === 1} />
      </div>)}
      <div class="fl-pair"><span>按已登记的张数算</span><strong>{total()} / 4</strong></div>
    </>,
    demo: () => setCounts([3, 1]),
    check: () => total() > 4 ? '纸条一共四张。你多记了' + (total() - 4) + '张。每张只读一次。'
      : total() < 4 ? '还差 ' + (4 - total()) + ' 张。写着同样的字，也得一张张记。'
      : counts()[0] !== 3 ? '晚风只来了一次。剩下的，都是我说的晚安。' : '',
    result: () => `晚 → 安  ${pct(prob(0))}　·　风  ${pct(prob(1))}`,
    note: '二元模型只看前一个 token，用相邻两字的出现次数估计条件概率。它也会写「晚风」，即便「晚安」更常见。',
    code: () => `from collections import Counter

pairs = ${py(data)}
next_char = Counter(s[1] for s in pairs if s[0] == "晚")
for ch, n in next_char.items():
    print(ch, n / sum(next_char.values()))`,
  }
}

export function list(): Lab {
  const [word, setWord] = createSignal('明天件')
  const [index, setIndex] = createSignal(-1)
  const keys = ['见', '件', '建', '键']
  const replace = (i: number) => {
    const j = index()
    if (j >= 0) setWord(v => v.slice(0, j) + keys[i] + v.slice(j + 1))
  }
  return {
    task: '她在手机上写错了一个字。先点要修改的格子，再从同音字里挑一个换上去。',
    hint: '列表从 0 开始数。第一个字是 0，第二个是 1，第三个就是 2。',
    view: () => <>
      <div class="fl-strip">
        {seq(3).map(i => <button type="button" aria-pressed={index() === i ? "true" : "false"} onClick={() => setIndex(i)}>
          <small>索引 {i}</small>{word()[i]}</button>)}
      </div>
      <Options name="替换为" items={keys} selected={keys.indexOf(word()[index()])} set={replace}
        disabled={index() < 0} />
      <div class="fl-pair">
        <span>留言[{index() < 0 ? '?' : index()}]　·　{word()}</span>
        <button type="button" class="fl-quiet" onClick={() => { setWord('明天件'); setIndex(-1) }}>还原纸条</button>
      </div>
    </>,
    demo: () => { setIndex(2); setWord('明天见') },
    check: () => !word().startsWith('明天') ? '点「还原纸条」。「明天」先别动，错在最后一格。'
      : word() !== '明天见' ? '「明天」抄对了。最后一格的下标是 2，换成「见」试试。' : '',
    result: () => '留言[2] = "见"　→　明天见',
    note: 'Python 的列表是有序的，按下标就能读写其中一格。字符串本身不能按下标修改，所以先把它转成列表。',
    code: () => `留言 = list("明天件")
留言[2] = "见"
print("".join(留言))`,
  }
}

export function queue(): Lab {
  const text = '雨停了就回家'
  const [moves, setMoves] = createSignal<number[]>([])
  const window = () => moves().reduce((s, j, i) => s.slice(0, j) + s.slice(j + 1) + text[3 + i], text.slice(0, 3))
  const next = () => text[3 + moves().length]
  const wrong = () => moves().findIndex(m => m !== 0)
  return {
    task: '窗口只能装三个字。每来一个新字，点掉最早进入的字，空出来的位置就让给新字。一直读到「家」。',
    hint: '读一遍这扇车窗里的字，最左边的来得最早。让它先下车，新字从右边进来。第一次应当从「雨停了」变成「停了就」。',
    view: () => <>
      <div class="fl-pair"><span>原句　{text}</span><strong>{next() ? '下一个　' + next() : '已读完'}</strong></div>
      <div class="fl-strip">
        {seq(3).map(i => <button type="button" disabled={!next()} onClick={() => setMoves(a => [...a, i])}>
          <small>移出</small>{window()[i]}</button>)}
      </div>
      <div class="fl-pair"><span>已移出　{moves().length} / 3</span>
        <button type="button" disabled={!moves().length} onClick={() => setMoves(a => a.slice(0, -1))}>退一格</button>
      </div>
    </>,
    demo: () => setMoves([0, 0, 0]),
    check: () => wrong() >= 0 ? `第 ${wrong() + 1} 步移走了后来才到的字。退回那一步，让排在最前面的先走。`
      : next() ? '还有字在排队呢。' : '',
    result: () => '雨停了 → 停了就 → 了就回 → 就回家',
    note: '这是一个滑动窗口。deque(maxlen=3) 满了以后，右侧每添一个字，左端就自动退出一个。屏幕上的字往前挪一格，底层只需更新两端，不用把留下的字挨个搬一次。',
    code: () => `from collections import deque

window = deque(maxlen=3)
for ch in "${text}":
    window.append(ch)
    if len(window) == 3:
        print("".join(window))`,
  }
}

export function tensor(): Lab {
  const ids = letterIDs
  const [batch, setBatch] = createSignal(1)
  const [time, setTime] = createSignal(6)
  const size = () => batch() * time()
  return {
    task: '六个 ID 要发给两条并排阅读的序列，每条读三个字。调好批量 B 和长度 T，让格子刚好装下它们。',
    hint: 'B 是行数，T 是每行的格数。3 × 2 虽然也能装下六个数，却变成了三条两字的序列。',
    view: () => <>
      <div class="fl-pair"><span>ID　{vector(ids)}</span><strong>{batch()} × {time()} = {size()}</strong></div>
      <div class="fl-matrix" style={{ 'grid-template-columns': `repeat(${time()}, 1fr)` }}>
        {seq(18).map(i => <span hidden={i >= size()} data-missing={String(i >= 6)}>{ids[i] ?? '·'}</span>)}
      </div>
      <Slider name="批量 B" min={1} max={3} step={1} n={batch()} set={setBatch} />
      <Slider name="长度 T" min={1} max={6} step={1} n={time()} set={setTime} />
    </>,
    demo: () => { setBatch(2); setTime(3) },
    check: () => size() !== 6 ? '改形状时，格子总数和 ID 数要相等。现在有 ' + size() + ' 格。'
      : batch() !== 2 ? '数目对了。再把它们排成两行，每行三个。' : '',
    result: () => '形状 (2, 3)　·　[[2, 0, 1], [3, 4, 5]]',
    note: '张量是一组有形状的数。这里用二维张量存一批 ID。reshape 改了它们的排列形状，读取顺序和总数都保留下来。',
    code: () => `import torch

ids = torch.tensor(${py(ids)}, dtype=torch.long)
x = ids.reshape(2, 3)
print(x, x.shape)`,
  }
}

export { embed } from './rainPair'
