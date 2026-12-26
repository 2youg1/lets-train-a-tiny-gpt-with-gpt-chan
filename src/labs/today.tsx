// SPDX-License-Identifier: MPL-2.0
import { CodeSheet } from '../CodeSheet'
import { LabPage, LabReply, readFromTop, hintKey, confirmKey } from './LabPage'
import type { Coach } from '../Learning'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { type Lab, Meter, Slider, py, seq, swapAt } from './firstKit'
import './first.css'
import './today.css'

export const todayTitles: Record<string, string> = {
  'today-sft': '监督微调 · 回信的第一笔',
  'today-dpo': '偏好对齐 · 两种晚安',
  'today-rag': '检索增强 · 观星入场券',
  'today-verify': '推理验证 · 失踪的茶杯',
}

type Lesson = Lab & {
  opening: string
  intro: string
  ending: () => string
  papers: [string, string][]
}
const lessons: Record<string, () => Lesson> = {
  'today-sft': sft, 'today-dpo': dpo, 'today-rag': rag, 'today-verify': verify,
}
const pressed = (yes: boolean) => yes ? 'true' : 'false'
const toggle = <T,>(a: T[], x: T) => a.includes(x) ? a.filter(y => y !== x) : [...a, x]

function sft(): Lesson {
  const question = [...'茶凉了。']
  const answer = [...'我重泡。', '停笔']
  const tokens = [...question, ...answer]
  const probability = [0.1, 0.3, 0.6, 0.5, 0.4, 0.5, 0.8, 0.9, 0.6]
  const [marked, setMarked] = createSignal(seq(tokens.length))
  const [target, setTarget] = createSignal(1)
  const kept = seq(answer.length).map(i => i + question.length)
  const average = () => marked().reduce((loss, i) => loss - Math.log(probability[i]), 0) / marked().length
  const context = () => '来信　' + question.slice(0, target()).join('') +
    (target() >= question.length ? '　回信　' + answer.slice(0, target() - question.length).join('') : '')
  return {
    opening: '我看见你写「茶凉了」，知道该去换壶水。可那个小家伙又回了句「茶凉了」。来，教它回信。',
    intro: '给已经会续写的模型看一组问答示范，接着训练，叫监督微调（SFT）。这里让它读来信，只给回信打分。每一格都是一个要猜的目标。',
    task: '点格子切换计分。只点亮回信和「停笔」，再把滑块移到回信的第一个字，看看它读到了什么。',
    hint: '关掉来信的四格。回信五格都亮着，再把「要猜的字」调到第 5 格「我」。',
    view: () => <>
      {[question, answer].map((group, row) => <div class="today-mask">
        <small>{row ? '回信' : '来信'}</small>
        {group.map((ch, j) => {
          const i = j + row * question.length
          return <button type="button" aria-label={`第 ${i + 1} 格 ${ch}`} aria-pressed={pressed(marked().includes(i))}
            data-chosen={pressed(target() === i)} onClick={() => setMarked(a => toggle(a, i))}>
            {ch}<small>{marked().includes(i) ? '计分' : '略过'}</small>
          </button>
        })}
      </div>)}
      <Slider name="要猜的字" n={target() + 1} min={1} max={tokens.length} step={1}
        text={`${target() + 1} · ${tokens[target()]}`} set={v => setTarget(v - 1)} />
      <div>可见前文　<strong>{context()}</strong></div>
      <div class="fl-pair">
        <small>计分 {marked().length} 格　·　示例平均损失</small>
        <em>{marked().length ? average().toFixed(3) : '未计分'}</em>
      </div>
      <small>分数用一组假设的猜中概率计算。保留哪些格子由训练目标决定，数字小也可能漏掉该学的字。</small>
    </>,
    demo: () => { setMarked(kept); setTarget(question.length) },
    check: () => marked().some(i => i < question.length) ? '信要读完。只把来信上的分数关掉，字还会留在前文里。'
      : !marked().includes(tokens.length - 1) ? '别忘了教它在哪里停笔。'
      : marked().length !== answer.length ? '回信里还有漏掉的字。连句号也要学。'
      : target() !== question.length ? '计分的位置对了。再把滑块移到「我」，看看它这时能读到什么。' : '',
    result: () => `来信 0 格，回信 ${answer.length} 格　·　平均损失 ${average().toFixed(3)}`,
    note: '损失掩码决定哪些预测算进练习成绩。猜「我」时，模型仍能读完整封来信。因果掩码另外负责遮住未来。这里把「停笔」当作回复结束的特殊标记。',
    ending: () => '知道换水了？好。那你继续教，我去把刚才那壶重泡。',
    papers: [['InstructGPT', '2203.02155'], ['Llama 2 · 第 3.1 节', '2307.09288']],
    code: () => `from math import log

question = list("茶凉了。")
reply = list("我重泡。") + ["停笔"]
# 每个数是读完前文后，分给目标的示例概率
p = ${py(probability)}
mask = [0] * len(question) + [1] * len(reply)
losses = [-log(x) for x, keep in zip(p, mask) if keep]
print("首个计分目标", reply[0], "前文", "".join(question))
print("平均损失", round(sum(losses) / len(losses), 3))`,
  }
}

function dpo(): Lesson {
  const replies = ['收到了。晚安。', '今天辛苦了。晚安，明天见。']
  const [favorite, setFavorite] = createSignal(-1)
  const [a, setA] = createSignal(75)
  const odds = (shareA: number) => {
    const preferred = favorite() === 1 ? 100 - shareA : shareA
    return preferred / (100 - preferred)
  }
  const gain = () => odds(a()) / odds(75)
  const loss = () => Math.log1p(Math.exp(-0.5 * Math.log(gain())))
  return {
    opening: '我可没在草稿箱里写两遍晚安。只是想知道……你更想收到哪一封？',
    intro: '同一句「今晚的观测结束了」，有两封回信。直接偏好优化（DPO）用人更喜欢哪一封来训练。先留一份旧模型做参照，看新模型把两封信的概率比改了多少。',
    task: '任意选一封喜欢的回信。调节新模型给 A 的概率，让「喜欢的 ÷ 另一封」至少变成原来的两倍。这里假设只会写这两封。',
    hint: '两封都可以选。喜欢 A，试试给 A 90%。喜欢 B，给 A 60% 就够了，哪怕此时 A 仍更常见。',
    view: () => <>
      <div class="today-replies">
        {replies.map((s, i) => <button type="button" aria-pressed={pressed(favorite() === i)}
          onClick={() => setFavorite(i)}><em>{i ? 'B' : 'A'}</em>{s}</button>)}
      </div>
      <Meter label="旧模型 A" value={0.75} text="75%" />
      <Slider name="新模型 A" min={5} max={95} step={5} n={a()} text={a() + '%'} set={setA} />
      <Meter label="新模型 B" value={1 - a() / 100} gold />
      <Show when={favorite() >= 0} fallback={<small>点一封信，看看自己选的那封和另一封的概率比。</small>}>
        <div class="fl-pair">
          <span>{favorite() === 0 ? 'A ÷ B' : 'B ÷ A'}　{odds(75).toFixed(2)} → {odds(a()).toFixed(2)}</span>
          <strong>原来的 {gain().toFixed(2)} 倍</strong>
        </div>
        <small>这对回复的 DPO 损失　0.693 → {loss().toFixed(3)}　·　只演示计分，模型权重不会改变。</small>
      </Show>
    </>,
    demo: () => { setFavorite(1); setA(60) },
    check: () => favorite() < 0 ? '先挑一封。这里听你的，两封都能过关。'
      : gain() < 2 ? `你选了 ${favorite() ? 'B' : 'A'}。把 A 的滑块往${favorite() ? '左' : '右'}推一点，再看概率比。` : '',
    result: () => `你选择了 ${favorite() ? 'B' : 'A'}　·　概率比变为 ${gain().toFixed(2)} 倍`,
    note: 'DPO 比较同一问题下两段完整回复的相对偏好，旧模型保持固定。这里用 0.5 作为公式里的系数 β。人更喜欢一封回信，也可能只是更喜欢它的语气，事实仍要单独核查。',
    ending: () => favorite() === 1 ? '今天辛苦了。晚安，明天见。……我现在就发。' : '收到了。晚安。剩下的几句，明天当面告诉你。',
    papers: [['DPO · 式 7 与附录 B', '2305.18290']],
    code: () => `from math import exp, log, log1p

chosen = "${favorite() === 0 ? 'A' : 'B'}"
def ratio(p_a):
    p = p_a if chosen == "A" else 1 - p_a
    return p / (1 - p)

old = ratio(0.75)
new = ratio(${a()} / 100)
beta = 0.5
loss = log1p(exp(-beta * (log(new) - log(old))))
print("概率比的倍数", round(new / old, 2))
print("偏好损失", round(loss, 3))`,
  }
}

const records = [
  ['A', '上周六观星，19:00 停止入馆。'],
  ['B', '本周六观星，20:00 开始。'],
  ['C', '茶室本周六 19:00 打烊。'],
  ['D', '观星当晚，开始前 15 分钟停止入馆。'],
  ['E', '本周五观星，18:00 开始。'],
]
const clock = (minute: number) => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0')

function rag(): Lesson {
  const words = ['入馆', '本周六', '观星', '茶室']
  const [keys, setKeys] = createSignal(['入馆'])
  const [selected, setSelected] = createSignal<string[]>([])
  const [minute, setMinute] = createSignal(19 * 60)
  const results = createMemo(() => records
    .map(([id, text]) => ({ id, text, score: keys().filter(k => text.includes(k)).length }))
    .filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 3))
  function query(k: string) {
    setKeys(a => toggle(a, k))
    setSelected([])
  }
  return {
    opening: '一张写七点，一张写八点。咱们可说好了，周六要进穹顶看星星。隔着铁门看不算。',
    intro: '检索增强生成（RAG）先到资料库找线索，再把有用的内容放进模型能读到的前文。今天你来替模型回答「本周六的观星活动，几点停止入馆？」',
    task: '点关键词查档案，点两张资料放进前文，再调出截止时间。每次换词都会重新选资料。每命中一词得一分，只列得分最高的三张。',
    hint: '一起查「入馆」「本周六」「观星」。一张要找到本周六的开场时间，另一张要找到提前多久停收。20:00 往前数 15 分钟。',
    view: () => <>
      <div class="fl-row">{words.map(word => <button type="button" aria-pressed={pressed(keys().includes(word))}
        onClick={() => query(word)}>{word}</button>)}</div>
      <div class="today-records">
        <For each={results()} fallback={<small>没找到资料。至少选一个关键词。</small>}>
          {r => <button type="button" aria-pressed={pressed(selected().includes(r.id))}
            disabled={selected().length === 2 && !selected().includes(r.id)}
            onClick={() => setSelected(a => toggle(a, r.id))}>
            <em>{r.id}</em><span>{r.text}</span><small>{r.score} 分</small>
          </button>}
        </For>
      </div>
      <div class="fl-pair"><span>前文　<strong>{selected().join(' ＋ ') || '待选择'}</strong></span>
        <small>{selected().length} / 2 张　·　再点可撤下</small></div>
      <Slider name="停止入馆" min={18 * 60 + 45} max={20 * 60 + 15} n={minute()} step={15} set={setMinute} text={clock(minute())} />
    </>,
    demo: () => { setKeys(words.slice(0, 3)); setSelected(['B', 'D']); setMinute(1185) },
    check() {
      const wrong = selected().find(s => s !== 'B' && s !== 'D')
      if (wrong === 'A') return 'A 的确提到了观星和入馆。可那是上周六。再点一下就能撤掉。'
      if (wrong) return `前文只装得下两张。先撤下 ${wrong}，再看哪张说的是本周六的观星活动。`
      const visible = (id:string) => results().some(r=> r.id === id)
      if (!visible('B') || !visible('D')) {
        if (keys().includes('茶室')) return '先撤掉「茶室」。今晚查的是观星。再一起查「入馆」「本周六」「观星」。'
        if (!keys().includes('观星')) return '加上「观星」再查。换了查法，前文里的两张资料也要重新选。'
        return '一起查「入馆」「本周六」「观星」，再挑同一场活动的通知和入馆规则。'
      }
      if (!selected().includes('B')) return '有张本周六的观星通知。把它放进前文。'
      if (!selected().includes('D')) return '开场时间找到了。再放进一张写着提前多久停收的入馆规则。'
      return minute() !== 1185 ? '开始以前就要停收。把大钟从 20:00 往回拨一刻钟。' : ''
    },
    result: () => '根据 B、D，本周六 19:45 停止入馆。',
    note: '检索得分高的旧公告也可能过期。只有两张纸的篇幅，就把开场时间和入馆规则一起交给回答者。这里用关键词检索，你来读证据并作答，整个过程都无需改动模型参数。',
    ending: () => '票收好。我会在门外多站一会儿。万一你路上碰见想拍的晚霞呢。',
    papers: [['RAG', '2005.11401'], ['REPLUG', '2301.12652']],
    code: () => `import re

records = {
${records.map(([id, s]) => `    "${id}": "${s}",`).join('\n')}
}
words = ${py(keys())}
def score(key):
    return sum(word in records[key] for word in words)

hits = [k for k in records if score(k)]
top = sorted(hits, key=score, reverse=True)[:3]
print("检索结果", top)
picked = ${py(selected())}
context = {k: records[k] for k in picked if k in top}
# 按游戏中选好的两份证据做一次简单的时间换算
hour, minute = re.search(r"(\\d+):(\\d+)", context["B"]).groups()
early = int(re.search(r"(\\d+) 分钟", context["D"]).group(1))
end = int(hour) * 60 + int(minute) - early
print(f"根据 B、D，{end // 60}:{end % 60:02d} 停止入馆")`,
  }
}

function verify(): Lesson {
  const sets = [[18, 13, 18, 11, 18], [18, 11, 18, 23, 18]]
  const [book, setBook] = createSignal(0)
  const [count, setCount] = createSignal([1, 1])
  const [chosen, setChosen] = createSignal([-1, -1])
  const [served, setServed] = createSignal(0)
  const n = () => count()[book()]
  const samples = () => sets[book()].slice(0, n())
  const votes = (value: number) => samples().filter(x => x === value).length
  const hold = (value: number) => setChosen(a => swapAt(a, book(), value))
  const label = (x: number) => x === -1 ? '待判' : x === 0 ? '退回' : x + ' 只'
  return {
    opening: '三层茶盘，每层六只杯。端去给客人五只。小家伙算了五遍，三遍都说还剩十八只。……要不你去数数？',
    intro: '让模型答同一道题多次，叫多次采样。可以选票数最多的答案，也可以用独立规则检查。这里固定两组模拟样本，方便你对照。',
    task: '把送出去的杯数加回每个答案，看看能否凑齐 18 只。看完甲乙两组，每组选一个通过验算的答案。都不通过就全部退回。',
    hint: '把送出去的数调到 5。甲组只有 13 加 5 能回到 18。乙组没有 13，别勉强交卷。',
    view: () => <>
      <Slider name="加回杯数" min={0} max={8} step={1} n={served()} set={v => { setServed(v); setChosen([-1, -1]) }} />
      <div class="fl-row">
        {['甲', '乙'].map((s, i) =>
          <button type="button" aria-pressed={pressed(book() === i)} onClick={() => setBook(i)}>
            {s}组 · {label(chosen()[i])}
          </button>)}
      </div>
      <div class="fl-strip">
        {seq(5).map(i => <span>{samples()[i] ?? '·'}</span>)}
      </div>
      <Show when={n() < 5} fallback={<small>多数票选 18 只。再从下方挑一份能通过验算的结果。</small>}>
        <div class="fl-row">
          <button type="button" onClick={() => setCount(a => swapAt(a, book(), n() + 1))}>再看一份</button>
          <button type="button" onClick={() => setCount(a => swapAt(a, book(), 5))}>看完本组</button>
        </div>
      </Show>
      <div class="today-votes">
        <For each={[...new Set(samples())]}>
          {x => <button type="button" disabled={n() !== 5} aria-pressed={pressed(chosen()[book()] === x)} onClick={() => hold(x)}>
            <span>{x} 只　·　{votes(x)} 票</span>
            <small>{x} ＋ {served()} {x + served() === 18 ? '＝' : '≠'} 18</small>
          </button>}
        </For>
        <button type="button" disabled={n() !== 5} aria-pressed={pressed(chosen()[book()] === 0)} onClick={() => hold(0)}>全部退回</button>
      </div>
    </>,
    demo: () => { setServed(5); setCount([5, 5]); setChosen([13, 0]); setBook(1) },
    check: () => {
      if (served() !== 5) return '客人端走的是五只。先把这五只加回来，再判两组。'
      for (const i of [0, 1]) {
        if (chosen()[i] === (i ? 0 : 13)) continue
        setBook(i)
        if (chosen()[i] === -1) return `${i ? '乙' : '甲'}组还没决定。读完五份，再给它批一笔。`
        return i ? '乙组每个答案加五，都凑不成十八。可以一份也不收。' : '甲组有一份恰好能对上。哪怕只有它一票，也值得留下。'
      }
      return ''
    },
    result: () => '两组多数票都是 18　·　验算后甲组 13，乙组退回',
    note: '多个答案可能一起犯同一个错。这里的验算器只核对库存等式，能发现甲组的少数正确答案。乙组没抽到正确答案，只能退回重试。多次生成和验证都要消耗计算，也要先有可信的检查规则。',
    ending: () => '还有十三只。明明倒着数也对。……你刚刚拿走那只，是打算给我泡茶吗？',
    papers: [['自洽投票', '2203.11171'], ['验证器选优', '2110.14168']],
    code: () => `from collections import Counter

groups = ${py(sets)}
for answers in groups:
    most, votes = Counter(answers).most_common(1)[0]
    passed = {x for x in answers if x + 5 == 3 * 6}
    print("票数最多", most, votes, "票")
    print("验算结果", sorted(passed) or "全部退回")`,
  }
}

type Props = { coach?: Coach; id: string; complete: (code: string) => void }

function TodayScene(props: Props) {
  const task = lessons[props.id]()
  const [done, setDone] = createSignal(false)
  const [showHint, setHint] = createSignal(false)
  const [feedback, setFeedback] = createSignal('')
  let root!: HTMLDivElement
  function showResult(value: boolean) {
    setDone(value)
    readFromTop(root)
  }
  function check() {
    const mistake = task.check()
    setFeedback(mistake)
    if (!mistake) showResult(true)
  }
  return (
    <div class="fl-lab today-lab" data-lab={props.id} ref={root} tabindex={-1}>
      <Show
        when={done()}
        fallback={
          <>
            <LabPage>
              <p class="today-line">
                <em>GPT酱</em>　{task.opening}
              </p>
              <p class="today-intro">{task.intro}</p>
              <p class="fl-task">{task.task}</p>
              <div class="fl-board" onInput={() => setFeedback('')} onClick={() => setFeedback('')}>
                {task.view()}
              </div>
            </LabPage>
            <LabReply class="fl-feedback" message={feedback() || (showHint() ? 'hint' : '')}>
              <Show when={showHint() || feedback()}>
                <p>
                  <strong>GPT酱</strong>　{feedback() || props.coach?.prompt || task.hint}
                </p>
              </Show>
              <Show when={showHint() && !!props.coach}>
                <details class="review-hint">
                  <summary>再说一点</summary>
                  {task.hint}
                </details>
              </Show>
            </LabReply>
            <div class="fl-footer">
              <button
                type="button"
                class="fl-quiet"
                aria-expanded={pressed(showHint())}
                {...hintKey}
                onClick={() => {
                  if (!showHint()) props.coach?.help('hint')
                  setHint((v) => !v)
                  setFeedback('')
                }}
              >
                {showHint() ? '收起提示' : '看提示'}
              </button>
              <button
                type="button"
                onClick={() => {
                  props.coach?.help('demo')
                  task.demo()
                  setFeedback('')
                  setHint(true)
                }}
              >
                请她示范
              </button>
              <button type="button" class="fl-confirm" {...confirmKey} onClick={check}>
                检查结果
              </button>
            </div>
          </>
        }
      >
        <LabPage>
          <div class="fl-result" role="status">
            <small>实验完成</small>
            <strong>{task.result()}</strong>
          </div>
          <p class="fl-task">{task.note}</p>
          <p class="today-line">
            <em>GPT酱</em>　{task.ending()}
          </p>
          {props.coach?.recap()}
          <div class="fl-script">
            <small>实验手账　·　可在 Python 练习本运行</small>
            <CodeSheet source={task.code()} />
          </div>
          <small class="fl-row">
            原论文
            {task.papers.map(([title, id]) => (
              <a target="_blank" rel="noopener noreferrer" href={'https://arxiv.org/abs/' + id}>
                {title} ↗
              </a>
            ))}
          </small>
        </LabPage>
        <div class="fl-footer">
          <button type="button" class="fl-quiet" onClick={() => showResult(false)}>
            再试一试
          </button>
          <button
            type="button"
            class="fl-confirm"
            {...confirmKey}
            onClick={() => props.complete(`# ${todayTitles[props.id]}\n# ${task.note}\n${task.code()}`)}
          >
            收进手账
          </button>
        </div>
      </Show>
    </div>
  )
}

export function TodayLab(props: Props) {
  return (
    <Show when={props.id} keyed>
      {(id) => <TodayScene id={id} coach={props.coach} complete={props.complete} />}
    </Show>
  )
}
