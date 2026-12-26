// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import { createMemo, createSignal, Show } from 'solid-js'
import { buckets, pairOfBuses } from '../content/parallelism'
import { seq, type Trial } from './secondKit'
import './dispatch.css'

const [first, second] = buckets
const baseline = pairOfBuses(second.ready).serial
const goal = second.ready + second.time
const pc = (n: number) => n * 100 / baseline + '%'
const segment = (from: number, duration: number) => ({ left: pc(from), width: pc(duration) })

// The visible ribbon and the native slider represent the same value. Clicking
// the track sets an absolute time. A drag keeps the original grip point.
function Rail(p: { start: number; change: (value: number) => void }) {
  let slider!: HTMLInputElement, rail!: HTMLDivElement
  let drag: { id: number; offset: number } | undefined
  const time = (e: PointerEvent) => {
    const bounds = rail.getBoundingClientRect()
    return (e.clientX - bounds.left) * baseline / bounds.width
  }
  function choose(n: number) {
    const to = Math.max(0, Math.min(second.ready, Math.round(n)))
    if (to === slider.valueAsNumber) return
    slider.value = String(to)
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    const point = time(e)
    const onRibbon = point >= p.start && point < p.start + first.time
    drag = { id: e.pointerId, offset: onRibbon ? point - p.start : 0 }
    rail.setPointerCapture(e.pointerId)
    slider.focus({ preventScroll: true })
    if (!onRibbon) choose(point)
  }
  function move(e: PointerEvent) {
    if (drag?.id === e.pointerId) choose(time(e) - drag.offset)
  }
  const release = () => { drag = undefined }
  const trip = createMemo(() => pairOfBuses(p.start))
  const wait = () => trip().startSecond - second.ready
  const ready = () => trip().possible
  const state = () => {
    if (!ready()) return '第一桶还差 ' + (first.ready - p.start) + ' ms 才算好，无法发送。'
    if (wait()) return '同步 2 等了 ' + wait() + ' ms。总计 ' + trip().done + ' ms。'
    return '同步 2 不用等。共 ' + goal + ' ms，省 ' + trip().saved + ' ms。'
  }
  return (
    <div class="dispatch" data-state={!ready() ? 'early' : wait() ? 'late' : 'timely'}>
      <div class="dispatch-key">
        <span>第 1 桶　<b>{first.ready}</b> ms 就绪 · 传 {first.time} ms</span>
        <span>第 2 桶　<b>{second.ready}</b> ms 就绪 · 传 {second.time} ms</span>
      </div>
      <div class="dispatch-chart">
        <div class="dispatch-scale" aria-hidden="true">
          {seq(baseline + 1).map((i) => (
            <i style={{ left: pc(i) }} data-goal={String(i === goal)}>
              {[0, first.ready, second.ready, goal, baseline].includes(i) && <b>{i}</b>}
            </i>
          ))}
        </div>
        <div class="dispatch-work" aria-hidden="true">
          <span style={segment(0, first.ready)}>计算 1</span>
          <span style={segment(first.ready, second.ready - first.ready)}>计算 2</span>
        </div>
        <div class="dispatch-track" data-touch-control="" ref={rail}
          onPointerDown={down} onPointerMove={move}
          onPointerUp={(e) => { move(e); release() }} onPointerCancel={release} onLostPointerCapture={release}>
          <input type="range" min={0} max={second.ready} step={1} value={p.start} ref={slider}
            aria-label="首桶发出" aria-valuetext={p.start + ' 毫秒'}
            onInput={(e) => p.change(e.currentTarget.valueAsNumber)} />
          <div class="dispatch-first" style={segment(p.start, first.time)} aria-hidden="true">
            <i />{ready() ? '同步 1' : '未就绪'}
          </div>
          <Show when={ready()}>
            <div class="dispatch-second" style={segment(trip().startSecond, second.time)}
              title={'同步 2　' + trip().startSecond + ' ～ ' + trip().done + ' ms'}>
              <span>同步 2</span>
            </div>
          </Show>
          <Show when={ready() && wait() > 0}>
            <div class="dispatch-wait" style={segment(second.ready, wait())} aria-hidden="true" />
          </Show>
        </div>
      </div>
      <div class="dispatch-control">
        <button type="button" aria-label="提前 1 毫秒" disabled={p.start === 0} onClick={() => choose(p.start - 1)}>−</button>
        <span>首桶 <b>{p.start}</b> ms 发出</span>
        <button type="button" aria-label="推后 1 毫秒" disabled={p.start === second.ready}
          onClick={() => choose(p.start + 1)}>+</button>
        <span class="dispatch-state" role="status">{state()}</span>
      </div>
    </div>
  )
}

export function comm(): Trial {
  const [start, setStart] = createSignal(10)
  const [mean, setMean] = createSignal(0)
  const trip = createMemo(() => pairOfBuses(start()))
  return {
    rounds: [{
      task: '共用一条通道。拖动「同步 1」，让两桶到第 12 毫秒刚好传完。',
      hint: '第一桶只能在第 4 毫秒或之后发送。最好在第二桶就绪前传完。两卡梯度 2 和 6 的平均是 4。',
      view: () => (
        <>
          <Rail start={start()} change={setStart} />
          <div class="dispatch-merge">
            <span>两卡等权，梯度均值分别为 <b>2</b> 和 <b>6</b>。</span>
            <label>合并均值
              <input type="range" step={1} {...railProps(0, 8, mean())} aria-label="梯度 2、6 合并"
                onInput={(e) => setMean(e.currentTarget.valueAsNumber)} />
              <strong>{mean()}</strong>
            </label>
          </div>
        </>
      ),
      solve() { setStart(4); setMean(4) },
      check: () => !trip().possible ? '数据还在计算，先等等第一桶。'
        : trip().done !== goal ? '同步 1 挡住了同步 2。试着让它早点出发。'
        : mean() !== 4 ? '这两张卡分到的样本一样多。合计之后还要除以二。' : '',
    }],
    result: () => '首桶在第 ' + start() + ' ms 发出　·　总用时 ' + trip().done + ' ms　·　梯度均值 ' + mean(),
    insight:'先就绪的梯度可以一边传、一边继续算别的层。最后一桶的通信仍露在计算之后。缩小分桶有助于更早发送，也会增加启动次数。',
    log:'2025.05.24 至 05.30　更快的梯度归约、通信计算重叠、改用 reduce-scatter 相继登榜。这里模拟单条通信通道。',
    python:()=>`ready = [4, 10]
duration = [5, 2]
first_start = ${start()}
assert first_start >= ready[0]
first_done = first_start + duration[0]
finish = max(first_done, ready[1]) + duration[1]
print("梯度均值", (2 + 6) / 2)
print("用时", finish, "ms")`
  }
}
