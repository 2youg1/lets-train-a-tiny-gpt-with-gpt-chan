// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show } from 'solid-js'
import './receipt.css'

// Two ways to annotate the same request. These are paper examples,
// never submitted to a server or fed into the little RainModel.
const examples = [
  ['再帮我订两张票。', '这句接得顺。开口的还是托人写信的那位。'],
  ['写给谁？', '这句可以留下来。先问清收信人。'],
  ['信已经寄出了。', '人家只托你写信。……寄出去这一步，谁答应了？'],
]
const replies = ['写给谁？', '好啊。你想写给谁呢？']

export function Addressed(p: { i: number; quiet: () => void }) {
  const [line, pickLine] = createSignal<number>()
  const [choice, pickChoice] = createSignal<number>()
  const comparing = () => p.i >= 266
  const focus = () => line() ?? (p.i === 265 ? 1 : undefined)
  const thought = () => {
    const j = focus()
    return j === undefined ? '点一句，听她怎么说。' : examples[j][1]
  }
  const compare = () =>
    choice() == null
      ? '两句都能用。你会把哪句圈出来？'
      : choice() === 0
        ? '甲。省下客套，正好问到要紧处。'
        : '乙。先答应一声。……知道有人听着，心里是会安稳些。'
  return (
    <section class="sea-paper" aria-label="写信的人">
      <div class="sea-sheet addressed">
        <header>{comparing() ? '记下偏好　·　两句里更喜欢哪句？' : '挑一句　·　给助手当示范'}</header>
        <div class="enquiry">「帮我写一封信。」</div>
        <Show
          when={comparing()}
          fallback={
            <For each={examples}>
              {([text], index) => (
                <button
                  type="button"
                  aria-pressed={focus() === index() ? 'true' : 'false'}
                  onClick={() => {
                    p.quiet()
                    pickLine(index())
                  }}
                >
                  <span>{'甲乙丙'[index()]}</span>
                  {text}
                </button>
              )}
            </For>
          }
        >
          <For each={replies}>
            {(text, index) => (
              <button
                type="button"
                aria-pressed={choice() === index() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  pickChoice(index())
                }}
              >
                <span>{'甲乙'[index()]}</span>
                {text}
              </button>
            )}
          </For>
        </Show>
        <output aria-live="polite">{comparing() ? compare() : thought()}</output>
        <Show when={comparing()}>
          <small>
            {choice() == null
              ? '同一个请求，保留两种回答。'
              : choice() === 0
                ? '这一次，你更喜欢甲。'
                : '这一次，你更喜欢乙。'}
          </small>
        </Show>
      </div>
    </section>
  )
}
