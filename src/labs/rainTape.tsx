// SPDX-License-Identifier: MPL-2.0
import { createSignal, onCleanup, Show } from 'solid-js'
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
  onCleanup(() => clearTimeout(timer))

  function next(left = false) {
    if (waiting() || end()) return
    const ch = letter(),
      old = output()
    write((h) => [...h, left ? ch + old : old + ch])
  }
  function run() {
    if (playing() || waiting() || end()) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const offset = cursor(),
        old = output()
      const rest = seq(recording.length - offset).map((i) => old + recording.slice(offset, offset + i + 1))
      write((h) => [...h, ...rest])
      return
    }
    play(true)
    const tick = () => {
      const last = cursor() + 1 === recording.length
      next()
      if (last) play(false)
      else timer = setTimeout(tick, 515)
    }
    tick()
  }
  function rewind() {
    if (playing() || !cursor()) return
    if (cursor() <= before.length + 1) choose(-1)
    write((h) => h.slice(0, -1))
  }
  const misplaced = () => history().findIndex((s, i) => s !== recording.slice(0, i))
  function check() {
    if (waiting())
      return choice() < 0 ? '停在第三轮。接上「还」以前，message 里已经有哪几个字？' : replies[choice()]
    const step = misplaced()
    if (step > 0)
      return (
        '「' +
        recording[step - 1] +
        '」跑到前面去了。按「退一格」，退到「' +
        recording.slice(0, step - 1) +
        '」，再往末尾接。'
      )
    return end() ? '' : '录音还在响。把后面的字也读完吧。'
  }

  return {
    task: '从空串开始，跟着录音读。第三轮先停一下，想想上一轮把什么留给了你。',
    hint: '每轮先取一个字放进 ch。等号右边先拼好两个字符串，才轮到左边的 message 换成新结果。',
    busy: playing,
    view: () => (
      <div class="tape-lab">
        <div class="fl-pair">
          <span>录音带　{end() ? '读完了' : '第 ' + (cursor() + 1) + ' 轮'}</span>
          <strong>
            已接好 {cursor()} / {recording.length}
          </strong>
        </div>
        <div class="fl-strip" aria-label="录音里的字">
          {[...recording].map((ch, i) => (
            <span data-now={String(cursor() === i)} data-old={String(cursor() > i)}>
              {i <= cursor() ? ch : '·'}
            </span>
          ))}
        </div>
        <div class="tape-registers" aria-live="polite">
          <span>
            message <b>{waiting() ? '？' : '"' + output() + '"'}</b>
          </span>
          <Show when={!end()}>
            <span>
              ch <em>"{letter()}"</em>
            </span>
          </Show>
        </div>
        <Show
          when={!end() || misplaced() > 0}
          fallback={<div class="tape-past">第三轮　「明天」 + 「还」 → 「明天还」</div>}
        >
          <code>
            目标　message = <strong>message</strong> + <em>ch</em>
          </code>
        </Show>
        <Show when={misplaced() > 0}>
          <div class="tape-past tape-wrong" role="status">
            第 {misplaced()} 轮，你试了 <b>ch + message</b>
            <div>
              「{recording[misplaced() - 1]}」 + 「{history()[misplaced() - 1]}」 → 「{history()[misplaced()]}
              」
            </div>
          </div>
        </Show>
        <Show when={third()}>
          <div class="tape-ask">
            <p>刚取到「还」。执行这一行之前，message 里是哪几个字？</p>
            <div class="fl-row" role="group" aria-label="执行前的 message">
              {alternatives.map((v, i) => (
                <button
                  type="button"
                  aria-pressed={choice() === i ? 'true' : 'false'}
                  onClick={() => choose(i)}
                >
                  {v}
                </button>
              ))}
            </div>
            <output aria-live="polite">{choice() >= 0 ? replies[choice()] : ''}</output>
          </div>
        </Show>
        <div class="fl-row tape-keys">
          <Show when={cursor() > 2 && !end()}>
            <button type="button" disabled={playing()} onClick={() => next(true)}>
              接在开头
            </button>
          </Show>
          <Show when={!end()}>
            <button type="button" disabled={waiting() || playing()} onClick={() => next()}>
              接在末尾
            </button>
          </Show>
          <Show when={cursor() >= 3 && !end()}>
            <button type="button" disabled={playing()} onClick={run}>
              {playing() ? '播放中…' : '播完剩下的'}
            </button>
          </Show>
          <button type="button" class="fl-quiet" disabled={!cursor() || playing()} onClick={rewind}>
            退一格
          </button>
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
