// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { asset } from '../media'
import { py, seq } from './firstKit'
import type { Lesson } from './today'
import './admission.css'

const words = ['入馆', '本周六', '观星', '茶室']
const earliest = 18 * 60 + 45
const latest = 20 * 60 + 15
const records = [
  ['A', '上周六观星，19:00 停止入馆。'],
  ['B', '本周六观星，20:00 开始。'],
  ['C', '茶室本周六 19:00 打烊。'],
  ['D', '观星当晚，开始前 15 分钟停止入馆。'],
  ['E', '本周五观星，18:00 开始。'],
]
const clock = (minute: number) => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0')
const mark = (v: boolean) => v ? 'true' : 'false'
const toggle = (a: string[], x: string) => a.includes(x) ? a.filter(y => y !== x) : [...a, x]

// A full turn is an hour. Relative movement avoids an ambiguous 18:45 /
// 19:45 jump when someone grabs the face near the 9 o'clock mark.
function Clock(props: { minute: number; change: (m: number) => void }) {
  let face!: SVGSVGElement
  let hand: { id: number; angle: number; delta: number; start: number } | undefined
  let input!: HTMLInputElement
  function move(value: number) {
    value = Math.min(latest, Math.max(earliest, value))
    if (value === input.valueAsNumber) return
    input.value = String(value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  function position(e: PointerEvent) {
    const box = face.getBoundingClientRect()
    return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2)
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    face.setPointerCapture(e.pointerId)
    hand = { id: e.pointerId, angle: position(e), delta: 0, start: props.minute }
  }
  function turn(e: PointerEvent) {
    if (!hand || e.pointerId !== hand.id) return
    const angle = position(e)
    const delta = angle - hand.angle
    hand.angle = angle
    hand.delta += Math.atan2(Math.sin(delta), Math.cos(delta))
    move(hand.start + 15 * Math.round(hand.delta * 2 / Math.PI))
  }
  function release(e: PointerEvent) {
    if (hand && hand.id === e.pointerId) hand = undefined
  }
  return (
    <div class="admission-clock">
      <svg class="admission-dial" ref={face} viewBox="-64 -64 128 128" aria-hidden="true"
        data-touch-control="" onPointerDown={down} onPointerMove={turn} onPointerUp={release}
        onPointerCancel={release} onLostPointerCapture={release}>
        <defs>
          <linearGradient id="entry-metal" x1="0" x2="1" y1=".2" y2=".7">
            <stop stop-color="#7e4221"/><stop offset=".14" stop-color="#fcdb94"/>
            <stop offset=".41" stop-color="#9c6335"/><stop offset=".69" stop-color="#f1b75f"/>
            <stop offset=".9" stop-color="#ffedbb"/><stop offset="1" stop-color="#a76641"/>
          </linearGradient>
          <radialGradient id="entry-porcelain">
            <stop stop-color="#fffcee"/><stop offset=".83" stop-color="#f9edcf"/>
            <stop offset="1" stop-color="#c3a581"/>
          </radialGradient>
        </defs>
        <circle r="62" fill="url(#entry-metal)" />
        <circle r="56" fill="url(#entry-porcelain)" stroke="#7c4726" stroke-width="2" />
        {seq(60).map(i => <path d={i % 5 ? 'M0 -54v3' : 'M0 -54v6'}
          transform={'rotate(' + i * 6 + ')'} stroke="#563126" stroke-width={i % 5 ? .8 : 2}/>)}
        {seq(12).map(i => <text x={Math.sin(i * Math.PI / 6) * 39} y={-Math.cos(i * Math.PI / 6) * 39 + 4.5}>
          {i || 12}
        </text>)}
        <circle r="28" fill="none" stroke="#c19560" stroke-width=".7"/>
        <path d="M0 -30L3 -10L2 8H-2L-3 -10Z" fill="#182d43"
          style={{transform:'rotate(' + props.minute / 2 + 'deg)'}} />
        <path d="M0 -49L2 -23L1 10H-1L-2 -23Z" fill="#8c331e"
          style={{transform:'rotate(' + props.minute * 6 + 'deg)'}} />
        <circle r="4" fill="url(#entry-metal)" stroke="#69381c" />
      </svg>
      <div class="admission-set">
        <label for="entry-time">停止入馆　<b>{clock(props.minute)}</b></label>
        <div>
          <button type="button" disabled={props.minute === earliest} aria-label="提前 15 分钟"
            onClick={() => props.change(props.minute - 15)}>−15</button>
          <input type="range" id="entry-time" ref={input}
            aria-valuetext={clock(props.minute)} {...railProps(earliest, latest, props.minute)} step={15}
            onInput={e => props.change(e.currentTarget.valueAsNumber)} />
          <button type="button" disabled={props.minute === latest} aria-label="推迟 15 分钟"
            onClick={() => props.change(props.minute + 15)}>+15</button>
        </div>
      </div>
    </div>
  )
}

export function rag(): Lesson {
  const [keys, setKeys] = createSignal(['入馆'])
  const [selected, setSelected] = createSignal<string[]>([])
  const [previous, remember] = createSignal<{ words: string[]; papers: string[] }>()
  const [minute, setMinute] = createSignal(19 * 60)
  let adjusted = false
  const results = createMemo(() => records
    .map(([id, text]) => ({ id, text, score: keys().filter(k => text.includes(k)).length }))
    .filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 3))
  function query(k: string) {
    remember({ words: keys(), papers: selected() })
    setKeys(a => toggle(a, k))
    setSelected([])
  }
  function undo() {
    const old = previous()
    if (!old) return
    setKeys(old.words)
    setSelected(old.papers)
    remember(undefined)
  }
  function file(id: string) {
    const after = toggle(selected(), id)
    if (after.length > 2) return
    setSelected(after)
    // Put the clock at the announced start time, but never override a time
    // the player has already chosen, even when looking up another notice.
    if (!adjusted && id === 'B' && after.includes('B')) setMinute(1200)
  }
  function change(value: number) {
    adjusted = true
    setMinute(value)
  }
  const details = (id: string) => records.find(([code]) => code === id)?.[1] ?? ''
  const art = (id: string) => 'url("' + asset('/art/' + id + '.webp') + '")'
  return {
    opening: '周六去看星星，可别让铁门把咱们拦在外头。',
    intro: '检索增强生成（RAG）把找来的资料放进模型能读到的前文。命中一词得一分，只列前三张。同分按编号排。',
    task: '本周六观星，几点停止入馆？点词检索，挑两张通知，再拨钟。',
    hint: '一起查「入馆」「本周六」「观星」。一张要找到本周六的开场时间，另一张要找到提前多久停收。20:00 往前数 15 分钟。',
    view: () => (
      <div class="admission">
        <div class="admission-query" role="group" aria-label="关键词，改动会收起上次的资料">
          {words.map(word => <button type="button" aria-pressed={mark(keys().includes(word))}
            onClick={() => query(word)}>{word}</button>)}
          <button type="button" disabled={!previous()} onClick={undo}>撤回换词</button>
        </div>
        <div class="admission-list">
          <div class="today-records">
            <For each={results()} fallback={<small>没找到资料。至少选一个关键词。</small>}>
              {r => (
                <button type="button" aria-pressed={mark(selected().includes(r.id))}
                  aria-label={r.id + '　' + r.text + '　命中 ' + r.score + ' 分'}
                  disabled={selected().length === 2 && !selected().includes(r.id)}
                  onClick={() => file(r.id)}>
                  <em>{r.id}</em>
                  <span>{r.text.split(/(观星|本周六|入馆|茶室)/).map(s =>
                    keys().includes(s) ? <mark>{s}</mark> : s)}</span>
                  <small>{r.score} 分</small>
                </button>
              )}
            </For>
          </div>
          <div class="admission-file">
            <div class="admission-count" role="status">
              {!!previous()?.papers.length && !selected().length ?
                '换词已收起 ' + previous()!.papers.join('、') : '前文 ' + selected().length + '/2'}
            </div>
            {[0, 1].map(i => <span class="admission-slip">
              <Show when={selected()[i]} fallback={<span>待放入</span>}>
                {id => (
                  <button type="button" onClick={() => file(id())} aria-label={'撤下 ' + id()}>
                    <b>{id()}</b><span>{details(id())}</span><i aria-hidden="true">×</i>
                  </button>
                )}
              </Show>
            </span>)}
          </div>
        </div>
        <div class="admission-gate" style={{'--gate':art('gate')}}>
          <Clock minute={minute()} change={change} />
        </div>
      </div>
    ),
    imprint: () => (
      <div class="admission-ticket" style={{'--ticket':art('filedticket')}}>
        <div>
          <span>天文台　·　观星入场券</span>
          <b>本周六　19:45 前入馆</b>
          <small>开场 20:00　提前 15 分钟停收　B / D</small>
        </div>
        <em>验讫</em>
      </div>
    ),
    demo: () => { setKeys(words.slice(0, 3)); setSelected(['B', 'D']); change(1185); remember(undefined) },
    check() {
      const wrong = selected().find(s => s !== 'B' && s !== 'D')
      if (wrong === 'A') return 'A 写的是上周六。上周的星星，我可补看不了。再点一下就能撤掉。'
      if (wrong) return `前文只装得下两张。先撤下 ${wrong}，再看哪张说的是本周六的观星活动。`
      const visible = (id:string) => results().some(r=> r.id === id)
      if (!visible('B') || !visible('D')) {
        if (keys().includes('茶室')) return '先撤掉「茶室」。今晚查的是观星。再一起查「入馆」「本周六」「观星」。'
        if (!keys().includes('观星')) return '加上「观星」再查。换了查法，前文里的两张资料也要重新选。'
        return '一起查「入馆」「本周六」「观星」，再挑同一场活动的通知和入馆规则。'
      }
      if (!selected().includes('B')) return '有张本周六的观星通知。把它放进前文。'
      if (!selected().includes('D')) return '开场时间找到了。再放进一张写着提前多久停收的入馆规则。'
      return minute() > 1185 ? '晚了。看 D，开场前就要停收。' : minute() < 1185 ? '还早。把 B 的开场时间往回拨一刻钟。' : ''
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
