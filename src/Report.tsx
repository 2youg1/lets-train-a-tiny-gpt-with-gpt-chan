// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createEffect, createMemo, createSignal, Show } from 'solid-js'
import { timeline, traceFor, pace, samples } from './content/timings'
import { drawTrace } from './elapsedInk'
import './report.css'

type Props = { i: number; quiet: () => void }
function Rows(p: Props) {
  const [read, setRead] = createSignal<{ at: number; ms: number }>()
  const [edited, pin] = createSignal<{ at: number; serial: boolean }>()
  const waiting = () => {
    const v = edited()
    return v && v.at === p.i ? v.serial : traceFor(p.i).serial
  }
  const speed = () => {
    const edit = read()
    return edit?.at === p.i ? edit.ms : traceFor(p.i).secondRead
  }
  const data = createMemo(() => timeline(speed(), waiting()))
  let plot!: HTMLDivElement
  createEffect(
    () => [data(), p.i] as const,
    ([t, i]) => {
      plot.replaceChildren(drawTrace(t, i))
    },
  )
  const change = (serial: boolean) => {
    p.quiet()
    pin({ at: p.i, serial })
  }
  const tip = () => {
    const t = data()
    if (p.i === 41 || p.i === 42) return '只看发令，GPU 还没算完。'
    if (t.serial) return p.i >= 49 ? '等完甲才读乙。读乙省多久，收工早多久。' : 'CPU 等完甲，才动手读乙。'
    if (p.i >= 49) {
      if (t.gap === 0 && t.secondRead === 3) return '刚好接上。试着再缩短两毫秒。'
      if (t.gap === 0) return '两批已经接上了。早读完，还得等甲。'
      return '把读乙时间缩短到 3 毫秒，试试看。'
    }
    return p.i <= 40 ? '甲、乙是两批数据。「发」代表发令。' : '红线处，两批都算完了。'
  }
  return (
    <div class="sea-sheet report-tape">
      <header>两批训练任务　·　模拟计时</header>
      <div class="time-ink" ref={plot} />
      <Show when={p.i >= 39}>
        <div class="paper-choices">
          <button aria-pressed={waiting() ? 'false' : 'true'} onClick={() => change(false)}>
            发完就读乙
          </button>
          <button aria-pressed={waiting() ? 'true' : 'false'} onClick={() => change(true)}>
            等甲算完再读
          </button>
        </div>
      </Show>
      <Show when={p.i >= 49}>
        <label>
          读乙
          <input
            type="range"
            step="1"
            {...railProps(1, 10, speed())}
            aria-label="读取第二批的毫秒数"
            onInput={(e) => {
              p.quiet()
              setRead({ at: p.i, ms: Number(e.currentTarget.value) })
            }}
          />
          {speed()} 毫秒
        </label>
      </Show>
      <output aria-live="polite">{tip()}</output>
    </div>
  )
}

function Rate(p: Props) {
  const [mode, choose] = createSignal<{ at: number; kind: number }>()
  const kind = () => {
    const edit = mode()
    return edit?.at === p.i ? edit.kind : p.i >= 83 ? 2 : p.i >= 82 ? 1 : 0
  }
  return (
    <div class="sea-sheet report-tape pace-tape">
      <header>等长样本　·　同一台机器</header>
      {samples.map((r, i) => {
        const steps = () => [1, 30 / r.size, 1000 / r.time][kind()]
        const rate = () => pace(r, steps())
        return (
          <div class="pace-row">
            <div>
              <strong>{r.name}</strong>　每步 {r.time} 毫秒，读 {r.size} 条
            </div>
            <div class="pace-track">
              <span
                style={{ width: (kind() === 2 ? rate().perSecond / 20 : (rate().elapsed * 100) / 30) + '%' }}
                data-alt={String(i === 1)}
              ></span>
            </div>
            <span>
              {kind() === 2
                ? '每秒约 ' + rate().perSecond + ' 条'
                : steps() + ' 步　共 ' + rate().amount + ' 条，用 ' + rate().elapsed + ' 毫秒'}
            </span>
          </div>
        )
      })}
      <div class="paper-choices">
        {['各走一步', '都读 30 条', '折合每秒'].map((s, i) => (
          <button
            aria-pressed={kind() === i ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              choose({ at: p.i, kind: i })
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <output>
        {['色条越短，一步用时越少。', '色条越短，越早读完三十条。', '色条越长，每秒处理的样本越多。'][kind()]}
      </output>
    </div>
  )
}

export function Report(p: Props) {
  return (
    <section class="sea-paper afternoon" aria-label="打印机上的性能报告">
      <Show when={p.i < 70} fallback={<Rate {...p} />}>
        <Rows {...p} />
      </Show>
    </section>
  )
}
