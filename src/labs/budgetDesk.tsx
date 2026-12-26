// SPDX-License-Identifier: MPL-2.0
import { createSignal, onCleanup, Show } from 'solid-js'
import { allocation, arrangement } from '../content/cache'
import { replies } from '../content/reply'
import { activation, perCard, persistent, trayLimit } from '../content/trays'
import { Bar, seq } from './secondKit'
import './budgetDesk.css'

// The grooves have fixed sizes even if the player exceeds the budget.
// The white limit must never jump along with the amount used.
export function TrayBudget(p: { size: number; memory: number; count: number }) {
  const base = persistent / activation
  const slots = base + 16
  const excess = () => p.memory - perCard
  return (
    <div class="batch-desk">
      <div class="batch-load">
        <div class="batch-labels">
          <span>常驻 {persistent} GiB</span>
          <strong>{p.memory} / {perCard} GiB</strong>
          <span data-over={String(excess() > 0)}>
            {excess() > 0 ? '超出 ' + excess() : '余下 ' + Math.abs(excess())} GiB
          </span>
        </div>
        <div class="st-bar batch-rail" role="img"
          aria-label={'常驻 ' + persistent + ' GiB，' + p.size + ' 条各 ' + activation + ' GiB，上限 ' + perCard + ' GiB'}>
          <i style={{width:p.memory / (slots * activation) * 100 + '%'}} />
          {seq(slots).map(n =>
            <span data-fill={n < base ? 'model' : n >= p.size + base ? 'free' : n < base + trayLimit ? 'sample' : 'over'}/>
          )}
          <b style={{left:perCard / (slots * activation) * 100 + '%'}} />
        </div>
        <div class="batch-caption">每格 {activation} GiB，空位能装 {trayLimit} 条。斜纹表示放不下的部分。</div>
      </div>
      <Bar label="全局批量" max={128} scale={2048} value={p.count} text={p.count+' / 128 条'} hot={p.count!==128}/>
    </div>
  )
}

// Query positions stay fixed while the number of K/V owners changes.
// A group can be traced without editing the proposed architecture.
export function HeadLinks(p: { length: number; count: number }) {
  const [inspect, light] = createSignal(-1)
  const layout = () => arrangement(8, p.count)
  const memory = () => allocation(p.length,p.count).mib
  const owner = () => Math.floor(inspect() / layout().each)
  return (
    <div class="group-loom">
      <div class="head-groups" aria-label="点一组，追踪共用的键和值">
        {layout().bundles.map((queries, i) =>
          <button type="button" data-inspect="" class="st-kv" aria-pressed={owner() === i ? 'true' : 'false'}
            aria-label={'查询头 ' + queries.join('、') + ' 共用 K' + (i+1) + '、V' + (i+1)}
            style={{'--group': String(i % 2)}}
            onClick={() => light(owner() === i ? -1 : queries[0] - 1)}>
            <span>{queries.map(q => <strong>Q{q}</strong>)}</span>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
              {queries.map((_, j) => {
                const x = (j + .5) * 100 / queries.length
                return <path d={'M' + x + ' 0 C' + x + ' 14 50 12 50 30'} />
              })}
              <path d="M50 28V40"/>
            </svg>
            <span class="st-pair"><em>K{i+1}</em><em>V{i+1}</em></span>
          </button>
        )}
      </div>
      <div class="group-legend" role="status">
        <Show when={inspect() >= 0} fallback={layout().each + ' 个查询头一组。点按追踪。'}>
          {layout().bundles[owner()]?.map(q=>'Q' + q).join('、')} → 第 {owner() + 1} 对
        </Show>
        <span>每对 {memory() / p.count} MiB</span>
      </div>
      <Bar label={layout().style} value={memory()} max={64} scale={256} text={memory()+' / 64 MiB'} hot={memory()>64}/>
    </div>
  )
}

const span = 600
const position = (ms:number) => ms / span * 100 + '%'
export function FirstWordClock(p: { timing: ReturnType<typeof replies> }) {
  const [at, setAt] = createSignal(0)
  const [playing, run] = createSignal(false)
  let frame = 0, slider!: HTMLInputElement
  const time = () => Math.min(at(), p.timing.total)
  const received = () => p.timing.ms.filter(t => t <= time()).length
  const phase = () => time() < p.timing.wait ? '排队' : time() < p.timing.ttft ? '预填充' :
    received() === 1 ? '收到首词元' : '已收 ' + received() + ' 个词元'
  function pause() {
    cancelAnimationFrame(frame)
    run(false)
  }
  function play() {
    if (playing()) return pause()
    if (slider.closest('.static') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Single-step mode remains useful when animation is unavailable.
      setAt(p.timing.ms.find(t => t > time()) ?? 0)
      return
    }
    const previous = time() === p.timing.total ? 0 : time()
    const start = performance.now()
    run(true)
    function advance(t: number) {
      const elapsed = Math.round(previous + Math.max(0, t-start) / 10)
      setAt(Math.min(elapsed, p.timing.total))
      if (elapsed < p.timing.total) frame = requestAnimationFrame(advance)
      else pause()
    }
    frame = requestAnimationFrame(advance)
  }
  function visibility() { if (document.hidden) pause() }
  document.addEventListener('visibilitychange',visibility)
  onCleanup(() => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange',visibility) })
  return (
    <div class="arrival-clock" data-transport="" ref={el => el.addEventListener('worksheetpause', pause)}>
      <div class="arrival-help">
        <span>排队 {p.timing.wait} ＋ 预填充 {p.timing.first}</span>
        <span>间隔 {p.timing.itl} × {p.timing.intervals}</span>
      </div>
      <div class="arrival-scale">
        <div class="arrival-track" aria-hidden="true">
          <div class="arrival-wait" style={{width:position(p.timing.wait)}}/>
          <div class="arrival-first" style={{width:position(p.timing.first)}}/>
          {seq(9).map(i=><div class="arrival-gap" data-arrived={String(i+2<=received())}
            style={{ width:position(p.timing.itl!) }} />)}
        </div>
        <div class="arrival-axis" aria-hidden="true"><span>0</span><span>150</span><span>300</span><span>450</span><span>600 ms</span></div>
        <input type="range" aria-label="查看第几毫秒" aria-valuetext={time()+' 毫秒，'+phase()}
          ref={slider} min={0} max={p.timing.total} step={1}
          style={{width:'calc((100% - 16px) * ' + (p.timing.total / span) + ' + 16px)'}} value={time()} data-inspect=""
          onInput={e=>{pause();setAt(Math.min(e.currentTarget.valueAsNumber,p.timing.total))}}
          onKeyDown={e=>{
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            pause()
            const ms = p.timing.ms
            setAt(e.key === 'ArrowLeft' ? [...ms].reverse().find(t=>t<time()) ?? 0 : ms.find(t=>t>time()) ?? p.timing.total)
          }}/>
      </div>
      <div class="arrival-check">
        <button type="button" data-inspect="" onClick={play}>
          <span class="clock-step">下一刻</span>
          <span class="clock-run">{playing() ? '暂停' : time() === p.timing.total ? '从头看' : '慢放'}</span>
        </button>
        <output aria-live="off">{time()} ms {phase()}</output>
        <span>共 {p.timing.total} ms</span>
      </div>
    </div>
  )
}
