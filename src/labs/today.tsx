// SPDX-License-Identifier: MPL-2.0
import { CodeSheet } from '../CodeSheet'
import { LabPage, LabReply, readFromTop, hintKey, confirmKey } from './LabPage'
import type { Coach } from '../Learning'
import { createSignal, For, Show } from 'solid-js'
import { type Lab, Slider, py, seq, swapAt } from './firstKit'
import './first.css'
import './today.css'
import { rag } from './admission'
import { asset } from '../media'
import { TeaTray } from './TeaTray'

const art = (name: string) => ({ '--writing': 'url("' + asset('/art/' + name + '.webp') + '")' })

export const todayTitles: Record<string, string> = {
  'today-sft': '监督微调 · 回信的第一笔',
  'today-dpo': '偏好对齐 · 两种晚安',
  'today-rag': '检索增强 · 观星入场券',
  'today-verify': '推理验证 · 失踪的茶杯',
}

export type Lesson = Lab & {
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
  const context = () => '来信「' + question.slice(0, target()).join('') + '」' +
    (target() > question.length ? '　回信「' + answer.slice(0, target() - question.length).join('') + '」' : '')
  return {
    opening: '我倒了杯新茶，它却把「茶凉了」又念了一遍。来，教它回封信。',
    intro: '给已经会续写的模型看一组问答示范，接着训练，叫监督微调（SFT）。这里让它读来信，只给回信打分。每格是一个要猜的目标。示例概率是假设的，分数低也可能只是漏掉了该学的字。',
    task: '只给回信和「停笔」计分。把滑块移到回信的第一个字，看看它能读到什么。',
    hint: '关掉来信的四格。回信五格都亮着，再把「要猜的字」调到第 5 格「我」。',
    view: () => <>
      <div class="today-page" style={art('saucerpage')}>
        {[question, answer].map((group, row) => <div class="today-mask">
          <span>{row ? '回信' : '来信'}</span>
          {group.map((ch, j) => {
            const i = j + row * question.length
            return <button type="button" aria-label={`第 ${i + 1} 格 ${ch}`} aria-pressed={pressed(marked().includes(i))}
              aria-description={marked().includes(i) ? '计分' : '略过'}
              data-chosen={pressed(target() === i)} onClick={() => setMarked(a => toggle(a, i))}>
              {ch}<small>{marked().includes(i) ? '计分' : '略过'}</small>
            </button>
          })}
        </div>)}
        <div class="today-context" aria-live="polite">
          <span>读到这里</span>　{target() ? context() : '还没有前文'}
        </div>
      </div>
      <Slider name="要猜的字" n={target() + 1} min={1} max={tokens.length} step={1}
        text={`${target() + 1} · ${tokens[target()]}`} set={v => setTarget(v - 1)} />
      <div class="today-amount">
        <span>计分 {marked().length} / {tokens.length} 格</span>
        <span>平均损失　<em>{marked().length ? average().toFixed(3) : '未计分'}</em></span>
      </div>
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
    intro: '直接偏好优化（DPO）用人更喜欢哪一封来训练。旧模型做参照，比较新旧模型的概率比。这里假定只写这两封，只模拟计分，不改变实际权重。',
    task: '挑一封喜欢的回信。调节新模型给 A 的概率，让「喜欢的 ÷ 另一封」至少变成原来的两倍。',
    hint: '两封都可以选。喜欢 A，试试给 A 90%。喜欢 B，给 A 60% 就够了，哪怕此时 A 仍更常见。',
    view: () => <>
      <div class="today-pair" style={art('writetop')}>
        <p>来信　「今晚的观测结束了。」</p>
        <div class="today-replies">
          {replies.map((s, i) => <button type="button" aria-pressed={pressed(favorite() === i)}
            onClick={() => setFavorite(i)}>
            <span>{i ? 'B' : 'A'}<small>{favorite() === i ? '我想收到这封' : '回信'}</small></span>
            <b>{s}</b>
          </button>)}
        </div>
      </div>
      <div class="today-odds">
        {[() => 75, a].map((v,i) => (
          <div>
            <span>{i ? '新模型' : '旧模型'}</span>
            <b data-picked={pressed(favorite() === 0)}>A {v()}%</b>
            <div class="today-shares" aria-hidden="true"><i style={{width:v()+'%'}}/></div>
            <b data-picked={pressed(favorite() === 1)}>B {100-v()}%</b>
          </div>
        ))}
      </div>
      <Slider name="新模型 A" min={5} max={95} step={5} n={a()} text={a() + '%'} set={setA} />
      <div class="today-amount" role="status">
        <Show when={favorite() >= 0} fallback={<span>先选一封，看看概率比变了多少。</span>}>
          <span>喜欢 {favorite() === 0 ? 'A　A ÷ B' : 'B　B ÷ A'}　{odds(75).toFixed(2)} → {odds(a()).toFixed(2)}</span>
          <strong>原来的 {gain().toFixed(2)} 倍</strong>
          <small>偏好损失　0.693 → {loss().toFixed(3)}</small>
        </Show>
      </div>
    </>,
    demo: () => {
      if (favorite() < 0) setFavorite(1)
      setA(favorite() === 0 ? 90 : 60)
    },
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
  const [looking, look] = createSignal([0, 0])
  const proposal = () => samples()[looking()[book()]] ?? samples()[0]
  const compare = (i: number) => look(values => swapAt(values, book(), i))
  function read(next: number) {
    setCount(values => swapAt(values, book(), next))
    compare(next - 1)
  }
  function decide(x: number) {
    if (x !== 0) compare(samples().indexOf(x))
    hold(x)
  }
  return {
    opening: '三层茶盘，每层六只杯。送出去五只，它算了五遍，三遍说还剩十八只。……你帮我数数？',
    intro: '让模型答同一道题多次，叫多次采样。可以选票数最多的答案，也可以用独立规则检查。这里固定两组模拟样本，方便你对照。蓝杯是答案里剩下的，金杯是你加回来的。',
    task: '加回送走的 5 只杯。甲乙两组各选能凑齐 18 只的答案，没有就退回。',
    hint: '把送出去的数调到 5。甲组只有 13 加 5 能回到 18。乙组没有 13，别勉强交卷。',
    view: () => (
      <div class="tea-audit">
        <TeaTray left={proposal()} returned={served()} />
        <div class="tea-judge">
          <Slider name="加回杯数" min={0} max={8} step={1} n={served()} set={v => { setServed(v); setChosen([-1, -1]) }} />
          <div class="tea-books">
            {['甲', '乙'].map((s, i) =>
              <button type="button" aria-pressed={pressed(book() === i)} onClick={() => setBook(i)}>
                {s}组 · {label(chosen()[i])}
              </button>)}
          </div>
          <div class="tea-samples" role="group" aria-label="五份答卷，点一份看茶盘">
            {seq(5).map(i => (
              <button type="button" disabled={i >= n()} data-inspect=""
                aria-pressed={pressed(looking()[book()] === i)}
                aria-label={'第 ' + (i + 1) + ' 份，' + (samples()[i] ?? '未拆')}
                onClick={() => compare(i)}>{samples()[i] ?? '·'}</button>
            ))}
          </div>
          <Show when={n() < 5} fallback={<small>多数票选了 18 只。能对上吗？</small>}>
            <div class="tea-books">
              <button type="button" onClick={() => read(n() + 1)}>再看一份</button>
              <button type="button" onClick={() => read(5)}>看完本组</button>
            </div>
          </Show>
        </div>
        <Show when={n() === 5}>
          <div class="today-votes">
            <For each={[...new Set(samples())]}>
              {x => <button type="button" aria-pressed={pressed(chosen()[book()] === x)} onClick={() => decide(x)}>
                <span>{x} 只<i>　·　</i><span>{votes(x)} 票</span></span>
                <small>{x} ＋ {served()} {x + served() === 18 ? '＝' : '≠'} 18</small>
              </button>}
            </For>
            <button type="button" aria-pressed={pressed(chosen()[book()] === 0)} onClick={() => decide(0)}>全部退回</button>
          </div>
        </Show>
      </div>
    ),
    demo: () => { setServed(5); setCount([5, 5]); look([1, 0]); setChosen([13, 0]); setBook(1) },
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
              <p class="fl-task">{task.task}</p>
              <div class="fl-board" onInput={() => setFeedback('')} onClick={e => {
                if ((e.target as Element).closest('button:not([data-inspect])')) setFeedback('')
              }}>
                {task.view()}
              </div>
              <details class="today-method">
                <summary>为什么这样做</summary>
                <p class="today-intro">{task.intro}</p>
              </details>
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
          {task.imprint?.(false)}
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
