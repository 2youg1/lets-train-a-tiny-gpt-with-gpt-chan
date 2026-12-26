// SPDX-License-Identifier: MPL-2.0
import { createSignal, onCleanup, Show } from 'solid-js'
import { asset } from '../media'
import { message as recording } from '../content/monitor'
import { type Lab, seq } from './firstKit'
import './rainTape.css'

const before = recording.slice(0, 2),
  current = recording[before.length]
const alternatives = [current, before + current, before]
const answer = alternatives.indexOf(before)
const replies = [
  '「还」在 ch 里。前两轮接好的字放在哪儿？',
  '「明天还」得等这一行跑完。第三个字还没接上呢。',
  '嗯。右边要用的 message，就是上一轮交给你的「明天」。',
]

// One entry for the empty message and one after each assignment.
// Rewind and playback share this history, including a deliberately wrong join.
export function loop(): Lab {
  const [history, write] = createSignal([''])
  const [choice, choose] = createSignal(-1)
  const [playing, play] = createSignal(false)
  const cursor = () => history().length - 1
  const output = () => history()[cursor()]
  const end = () => cursor() === recording.length
  const third = () => cursor() === before.length
  const waiting = () => third() && choice() !== answer
  const letter = () => recording[cursor()]
  let timer: ReturnType<typeof setTimeout> | undefined
  let deck!: HTMLDivElement, forward!: HTMLButtonElement
  const reduced = () => deck.closest('#stage.static') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const misplaced = () => history().findIndex((s, i) => s !== recording.slice(0, i))
  const joined = () => cursor() > 0 && output() !== history()[cursor() - 1] + recording[cursor() - 1]
  const locked = () => playing() || end() || waiting()
  const direct = () => !playing() && cursor() > 0
  const ready = () => cursor() >= 3 && !end()
  const [announcement, announce] = createSignal('')
  const turn = () => playing() ? '暂停播放' : '播完剩下的'
  function pause() {
    clearTimeout(timer)
    if (playing()) {
      play(false)
      announce('已暂停，抄到「' + output() + '」。')
    }
  }
  const hidden = () => { if (document.hidden) pause() }
  document.addEventListener('visibilitychange', hidden)
  onCleanup(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', hidden)
  })
  function focusNext() {
    requestAnimationFrame(() => {
      if (!deck?.isConnected || deck.closest('[data-peek=true]')) return
      const action = end() ? deck.closest('.fl-lab')?.querySelector<HTMLButtonElement>('.fl-confirm')
        : waiting() ? deck.querySelector<HTMLButtonElement>('.tape-ask button') : forward
      action?.focus()
    })
  }
  function report(text: string) {
    const n = text.length
    announce(n === recording.length ? '读完了，抄本是「' + text + '」。' :
      n === before.length ? '进入第三轮，先想一想「还」接上以前，message 里有哪些字。'
        : (n ? '已接「' + text + '」' : '空串') + '，当前「' + recording[n] + '」。')
  }
  function next(left = false, keyboard = false, automatic = false) {
    if (waiting() || end()) return
    const ch = letter(), old = output()
    const text = left ? ch + old : old + ch
    write((h) => [...h, text])
    if (!automatic || text.length === recording.length) report(text)
    if (keyboard && (text.length === before.length || text.length === recording.length)) focusNext()
  }
  function run(keyboard: boolean) {
    if (playing()) return pause()
    if (!ready()) return
    if (reduced()) {
      const offset = cursor(), old = output()
      const rest = seq(recording.length - offset).map((i) => old + recording.slice(offset, offset + i + 1))
      write((h) => [...h, ...rest])
      report(old + recording.slice(offset))
      if (keyboard) focusNext()
      return
    }
    play(true)
    announce('正在把剩下的字接在末尾。')
    const tick = () => {
      if (document.hidden || !deck.isConnected || deck.closest('[data-peek=true]')) return pause()
      const last = cursor() + 1 === recording.length
      const stay = keyboard && document.activeElement === deck.querySelector('[data-action=run]')
      next(false, stay, true)
      if (last) {
        play(false)
      } else timer = setTimeout(tick, 515)
    }
    tick()
  }
  function rewind(until: number, keyboard: boolean) {
    if (!direct() || until < 0) return
    if (until <= before.length) choose(-1)
    const target = history()[until]
    write((h) => h.slice(0, until + 1))
    report(target)
    if (keyboard && (until === before.length || !until || !deck.querySelector('[data-action=rewind]:focus'))) focusNext()
  }
  function check() {
    if (waiting())
      return choice() < 0 ? '停在第三轮。接上「还」以前，message 里已经有哪几个字？' : replies[choice()]
    const step = misplaced()
    if (step > 0)
      return (
        '「' + recording[step - 1] + '」跑到前面去了。退回「' +
        recording.slice(0, step - 1) + '」，再往末尾接。'
      )
    return end() ? '' : '录音还在响。把后面的字也读完吧。'
  }
  const deckKeys = [
    { action: 'left', label: () => '接在开头', disabled: () => cursor() < 3 || locked(),
      press: (e: MouseEvent) => next(true, !e.detail), x: 172 },
    { action: 'rewind', label: () => '退一格', disabled: () => !direct(),
      press: (e: MouseEvent) => rewind(cursor() - 1, !e.detail), x: 211 },
    { action: 'right', label: () => '接在末尾', disabled: locked,
      press: (e: MouseEvent) => next(false, !e.detail), x: 254 },
    { action: 'stop', label: () => '暂停播放', disabled: () => !playing(), press: pause, x: 297 },
    { action: 'run', label: turn, disabled: () => !ready(), press: (e: MouseEvent) => run(!e.detail), x: 339 },
  ]
  const board = [deckKeys[2], deckKeys[0], deckKeys[4], deckKeys[1]]

  return {
    task: '把录音逐字接到抄本末尾。到第三轮，先停一下。',
    hint: '每轮先取一个字放进 ch。等号右边先拼好两个字符串，才轮到左边的 message 换成新结果。',
    busy: playing,
    view: () => (
      <div class="tape-lab" data-transport="" data-rolling={String(playing())}
        ref={(el) => { deck = el; deck.addEventListener('worksheetpause', pause) }}>
        <div class="tape-console">
          <div class="tape-cut">
            <div class="tape-photo">
              <img src={asset('/art/tape.webp')} draggable={false} alt="贴着蓝胶带的录音机" />
              {[[249,113],[326,126]].map(([x,y],i) => (
                <span class="tape-hub" aria-hidden="true" style={{ left: x/5.12+'%', top: y/2.88+'%' }}>
                  <svg viewBox="-16 -16 32 32" style={{ rotate: (cursor() * (i ? 97 : 113)) + 'deg' }}>
                    <circle r="11.5" fill="#4b302b" stroke="#fbe2bb" stroke-width="2.4" />
                    {seq(6).map((n) => (
                      <path d="M-2-12H2L1.7-6.5H-1.7Z" fill="#ffe7c0" transform={'rotate(' + n*60 + ')'} />
                    ))}
                    <circle r="3.6" fill="#170e13" stroke="#a78270" stroke-width="1.5" />
                  </svg>
                </span>
              ))}
              {deckKeys.map((key, n) => (
                <button type="button" tabindex={-1} disabled={key.disabled() || (n === 4 && playing())}
                  class="tape-pad" data-pad={key.action} data-contact={n === 3 ? 'stop' : key.action}
                  aria-label={'机身键 · ' + key.label()} title={key.label()} onClick={key.press}
                  style={{ left: key.x/5.12+'%', top: (159 + (key.x - 172)*.16)/2.88+'%' }} />
              ))}
            </div>
          </div>
          <div class="tape-record">
            <div class="tape-count">
              <span>录音带　{end() ? '读完了' : '第 ' + (cursor() + 1) + ' 轮'}</span>
              <span>{cursor()} / {recording.length}</span>
            </div>
            <div class="tape-strip" aria-label="原带">
              {[...recording].map((ch, i) => (
                <span data-now={String(cursor() === i)}>{i <= cursor() ? ch : '·'}</span>
              ))}
            </div>
            <div class="tape-registers">
              <span data-wrong={String(joined())}>
                message <b>{waiting() ? '？' : '"' + output() + '"'}</b>
              </span>
              <Show when={!end()}>
                <span>ch <em>"{letter()}"</em></span>
              </Show>
            </div>
            <p class="tape-reader" aria-live="polite" aria-atomic="true">{announcement()}</p>
          </div>
        </div>
        <div class="tape-keys" role="group" aria-label="录音机">
          {board.map((key, i) => (
            <button type="button" data-action={key.action} data-contact={playing() && i===2 ? 'stop' : key.action}
              ref={(el) => { if (i===0) forward=el }} disabled={key.disabled()} onClick={key.press}>
              <i aria-hidden="true" />
              {key.label()}
            </button>
          ))}
        </div>
        <div class="tape-bench">
          <Show when={!third()} fallback={
            <div class="tape-ask">
              <p>接上「还」以前，message 里有什么？</p>
              <div class="fl-row" role="group" aria-label="执行前的 message">
                {alternatives.map((v, i) => (
                  <button type="button" aria-pressed={choice() === i ? 'true' : 'false'}
                    onClick={(e) => { choose(i); if (!e.detail && i === answer) focusNext() }}>{v}</button>
                ))}
              </div>
              <output aria-live="polite">{choice() >= 0 ? replies[choice()] : '先想想前两轮抄好了什么。'}</output>
            </div>
          }>
            <Show when={misplaced() > 0} fallback={
              <div class="tape-sum">
                <code>message = <strong>message</strong> + <em>ch</em></code>
                <div class={'tape-example' + (end() ? ' tape-past' : '')}>
                  {end() ? '第三轮　「明天」 + 「还」 → 「明天还」' :
                    (cursor() ? '「' + output() + '」' : '空串') + '　+　「' + letter() + '」'}
                </div>
              </div>
            }>
              <div class={'tape-wrong' + (end() ? ' tape-past' : '')}>
                <p>第 {misplaced()} 轮，你试了 <b>ch + message</b></p>
                <span>
                  「{recording[misplaced() - 1]}」+「{history()[misplaced() - 1]}」→「{history()[misplaced()]}」
                </span>
                <button type="button" data-contact="rewind" disabled={playing()}
                  onClick={(e) => rewind(misplaced() - 1, !e.detail)}>回到接错前</button>
              </div>
            </Show>
          </Show>
        </div>
      </div>
    ),
    demo: () => {
      clearTimeout(timer)
      play(false)
      choose(answer)
      write(seq(recording.length + 1).map((i) => recording.slice(0, i)))
    },
    check,
    result: output,
    note: 'for 每轮取一个字符放进 ch。第三轮开始时，message 还是「明天」。拼好并赋值后，它才变成「明天还」，留给下一轮用。',
    code: () => `message = ""
for ch in "${recording}":
    message = message + ch
    print(message)`,
  }
}
