// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { Select, Slider, Readout, replace, type Trial } from '../secondKit'

const names = ['手套', '伞', '帽子']
const record = [0, 1, 0, 2, 1, 0]
const totals = (rows: number[]) => names.map((_, i) => rows.filter((v) => v === i).length)

function ObjectSketch(p: { kind: number }) {
  return (
    <svg
      width="62"
      height="53"
      viewBox="0 0 68 60"
      aria-hidden="true"
      stroke-width="1.4"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      {p.kind === 0 ? (
        <g transform="rotate(14,34,30)" stroke="#87352e" fill="#bf4d43">
          <path d="M18 44C19 38 14 25 17 17C20 5 30 2 38 6Q49 10 47 26C55 15 62 24 53 33Q50 37 43 41L42 45Z" />
          <path d="M16 43H44V54H16Z" fill="#bc5144" />
          <path
            stroke="#fde5b9"
            stroke-width="2.1"
            d="M31 15V37M21 20L41 32M21 32L41 20M27 17L31 21 35 17M27 35L31 31 35 35M17 47H43"
          />
        </g>
      ) : p.kind === 1 ? (
        <g transform="rotate(20,34,30)" stroke="#323749">
          <path stroke="#99643c" fill="none" stroke-width="3.6" d="M33 24V10C33 2 44 3 44 10" />
          <path fill="#4b5e7b" d="M22 14Q34 21 43 14L33 52Z" />
          <path stroke="#b4c4d2" fill="none" d="M28 17L33 50 37 17M24 23Q34 28 42 23" />
          <path d="M33 52V57" />
        </g>
      ) : (
        <g transform="rotate(-14,34,30)" stroke="#a57a4f" fill="#edc98c">
          <ellipse cx="34" cy="37" rx="31" ry="12" />
          <path d="M15 33Q19 10 23 12Q35 9 46 13Q50 15 53 33C54 41 16 41 15 33Z" />
          <path
            d="M17 27Q37 33 51 27L53 33Q36 39 15 33Z M45 32Q34 20 35 32L46 33Q62 43 58 29Z"
            stroke="#795b7a"
            fill="#9875a0"
          />
          <path d="M21 19Q38 22 47 19" fill="none" stroke="#dab278" />
        </g>
      )}
    </svg>
  )
}

export function tally(): Trial {
  const [entered, set] = createSignal<number[]>([])
  const [base, setBase] = createSignal(-1)
  const [update, setUpdate] = createSignal(-1)
  const [carry, setCarry] = createSignal([0, 0, 0])
  const old = [2, 0, 1]
  const combined = totals(record).map((x, i) => x + old[i])
  const firstError = () => entered().findIndex((n, i) => n !== record[i])
  const trace = () => {
    const counts: number[] = []
    return record.map((k) => {
      const before = counts[k] ?? [1, 0, 2][base()]
      const after = [before, before + 1, 1][update()]
      counts[k] = after
      return { before, after }
    })
  }
  return {
    rounds: [
      {
        task: '按编号从 1 读到 6。每看一张，点一次下方相应的名字，给这一栏加一笔。三栏合起来要和簿子一模一样。',
        hint: '先点手套，再点伞。第三张又是手套，要把第一栏从一改到二。按错了可以往回撤。',
        view: () => (
          <>
            <ol class="fd-pictures" aria-label="登记的顺序">
              {record.map((n, i) => (
                <li
                  data-now={String(i === entered().length)}
                  data-state={i >= entered().length ? 'open' : entered()[i] === n ? 'ink' : 'error'}
                >
                  <ObjectSketch kind={n} />
                  <span class="fd-kind">
                    {i + 1} · {names[n]}
                  </span>
                  <b>
                    {i === entered().length
                      ? '轮到这张'
                      : i > entered().length
                        ? '　'
                        : entered()[i] === n
                          ? '✓'
                          : '记成' + names[entered()[i]]}
                  </b>
                </li>
              ))}
            </ol>
            <div class="fd-counters">
              {names.map((name, n) => (
                <button
                  type="button"
                  aria-label={name + '加一笔'}
                  disabled={entered().length === record.length}
                  onClick={() => set((a) => [...a, n])}
                >
                  <span>{name}</span>
                  <b>{totals(entered())[n]}</b>
                  <small>＋</small>
                </button>
              ))}
            </div>
            <div class="fd-inline">
              <span aria-live="polite">
                {entered().length < 6
                  ? '第 ' + (entered().length + 1) + ' 笔　' + names[record[entered().length]]
                  : firstError() < 0
                    ? '六笔，三个名字。'
                    : '咦，第 ' + (firstError() + 1) + ' 张的名字对不上。'}
              </span>
              <button type="button" disabled={!entered().length} onClick={() => set((a) => a.slice(0, -1))}>
                撤回一笔
              </button>
            </div>
          </>
        ),
        solve: () => set([...record]),
        check: () =>
          firstError() >= 0
            ? '第 ' +
              (firstError() + 1) +
              ' 笔是' +
              names[record[firstError()]] +
              '。往回撤，别把它记到' +
              names[entered()[firstError()]] +
              '下面。'
            : entered().length !== record.length
              ? '下面还空着 ' + (6 - entered().length) + ' 笔。逐张来。'
              : '',
      },
      {
        task: '让程序照着记一遍。选好「查不到」时的数和「写回」的办法。每次改动，六次查表都会重新演给你看。',
        hint: '没见过时，先报 0。写回时，每次都用刚查到的数加一，不能只写一个 1。',
        view: () => (
          <>
            <Select label="查不到就报" choices={['1', '0', '2']} value={base()} set={setBase} />
            <Select label="写回" choices={['原数', '原数 + 1', '总写 1']} value={update()} set={setUpdate} />
            <div class="fd-inline fd-python">
              <code>笔数 = {'{}'}</code>
              <code>原数 = 笔数.get(物件, {['1', '0', '2'][base()] ?? '？'})</code>
              <code>笔数[物件] = {['原数', '原数 + 1', '1'][update()] ?? '？'}</code>
            </div>
            <div class="fd-trace">
              {record.map((n, i) => (
                <div>
                  <span>
                    {i + 1} · {names[n]}
                  </span>
                  <Show when={base() >= 0 && update() >= 0} fallback={<strong>？ → ？</strong>}>
                    <strong>
                      {trace()[i].before} → {trace()[i].after}
                    </strong>
                  </Show>
                </div>
              ))}
            </div>
          </>
        ),
        solve: () => {
          setBase(1)
          setUpdate(1)
        },
        check: () =>
          base() === -1 || update() === -1
            ? '两行都配好，才知道这一笔最后添了多少。'
            : base() !== 1
              ? '第一只手套还没记，怎么就有 ' + [1, 0, 2][base()] + ' 笔了？看看「查不到」那一栏。'
              : update() === 0
                ? '查到零，写回的还是零。那我下一次来查呢？'
                : update() === 2
                  ? '看第三笔。又写了一个 1，头一回就白记了。'
                  : '',
      },
      {
        task: '另给三笔旧账做试算。把簿子里这六笔接在后面。拨动每一行，报出新旧合计各有几笔。',
        hint: '假设旧账有两笔手套和一笔帽子。伞在原簿才出现，第一回查到的照旧是零。',
        view: () => (
          <>
            <div class="fd-additions">
              {names.map((s, i) => (
                <div>
                  <span>假设 · {old[i] === 0 ? '没记过' : old[i] + ' 笔'}</span>
                  <span>原簿 · {totals(record)[i]} 笔</span>
                  <Slider
                    label={s}
                    min={0}
                    max={7}
                    value={carry()[i]}
                    set={(v) => setCarry((x) => replace(x, i, v))}
                  />
                </div>
              ))}
            </div>
            <div class="st-metrics">
              <Readout label="记录合计" value={carry().reduce((a, b) => a + b, 0) + ' 笔'} />
              <Readout label="物件种类" value="3 种" />
            </div>
          </>
        ),
        solve: () => setCarry([...combined]),
        check: () => {
          const i = combined.findIndex((v, j) => v !== carry()[j])
          if (i < 0) return ''
          if (carry()[i] === totals(record)[i])
            return '你从新的一页开始数了。上回记过的' + names[i] + '还在呢。'
          return (
            names[i] +
            '这一行，再算一遍。' +
            (old[i] ? '前头的 ' + old[i] + ' 笔也要带上。' : '旧账没有，查一次得零。')
          )
        },
      },
    ],
    result: () => '试算共九笔，手套五笔，伞和帽子各两笔。回到原簿，最后两页共六笔。',
    insight:
      '字典存的是每种物件出现的次数。第一次遇见某个名字，get 按约定报零。把加一的结果写回去，下一次才能接着数。',
    log: '失物簿抄本　·　别去翻柜子。多出来的三笔，是我临时出的题。',
    python: () => `原簿 = ["手套", "伞", "手套", "帽子", "伞", "手套"]
# 先抄原簿，再另做一遍试算
for 笔数 in [{}, {"手套": 2, "帽子": 1}]:
    for 物件 in 原簿:
        原数 = 笔数.get(物件, 0)
        笔数[物件] = 原数 + 1
    print(笔数)`,
  }
}
