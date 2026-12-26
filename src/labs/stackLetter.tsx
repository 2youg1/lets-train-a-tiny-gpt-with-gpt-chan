// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show } from 'solid-js'
import { asset } from '../media'
import type { SideStory, Feedback } from './bonus'
import './letterfont.css'
import './stackLetter.css'

const before = '明天别过来。'
const goal = '明天再来吧。'
const keys = ['来', '明', '再', '。', '吧', '天']
const edges = Array.from({ length: before.length + 1 }, (_, i) => i)

export function stack(say: Feedback): SideStory {
  const [letters, setLetters] = createSignal(before)
  const [steps, setSteps] = createSignal(0)
  const [done, setDone] = createSignal(false)
  const [blocked, nudge] = createSignal(-1)
  const [edge, clip] = createSignal(0)
  const finished = () => letters() === goal
  const shouldPop = () => !goal.startsWith(letters())
  let desk: HTMLDivElement | undefined
  const gaps: HTMLButtonElement[] = []

  function focusNext(selector: string) {
    requestAnimationFrame(() => {
      if (desk?.isConnected && !desk.closest('[inert]')) desk.querySelector<HTMLButtonElement>(selector)?.focus()
    })
  }
  function apply(next: string) {
    setLetters(next)
    nudge(-1)
    setSteps(v => v + 1)
    if (next === goal) {
      say('两稿叠在一起看。在哪个字后夹住，就能把原来的开头留得最长？')
      focusNext('.stack-seams button')
    } else if (!goal.startsWith(next)) say('还有字要改。先从最右边退。')
    else say(next ? '开头对上了。现在可以往右加字。' : '纸条空了。「明」和「天」还在下面。')
  }
  function pop(i: number, fromCell = false) {
    if (i !== letters().length - 1) {
      nudge(i)
      return say('「' + letters()[i] + '」右边还有「' + letters().slice(i + 1) + '」。先撤最右一个字。')
    }
    if (i < 0) return
    apply(letters().slice(0, -1))
    if (i === 0) focusNext('.stack-keys [data-letter=明]')
    else if (fromCell) focusNext('.bonus-letters button:last-child')
  }
  function push(c: string) {
    if (letters().length >= 9) return say('九格纸条写满了。先撤回几格吧。')
    apply(letters() + c)
  }
  function prefix(n: number) {
    clip(n)
    if (before.slice(0, n) !== goal.slice(0, n)) return say('夹到「别」了。这个字得改，得让它留在夹子右边。')
    if (before[n] === goal[n]) return say('右边的「' + goal[n] + '」也一样。它也可以留下。')
    setDone(true)
    requestAnimationFrame(() => {
      if (desk?.isConnected && !desk.closest('[inert]')) desk.closest('.bonus-lab')?.querySelector<HTMLButtonElement>('.fl-confirm')?.focus()
    })
  }
  function onKey(e: KeyboardEvent) {
    if (done() || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    if (e.key === 'Backspace' && !finished()) {
      e.preventDefault()
      pop(letters().length - 1, !!(e.target as Element).closest('.bonus-cell'))
      return
    }
    if (!finished() || !(e.target as Element).closest('.stack-seams')) return
    const next = e.key === 'ArrowLeft' ? edge() - 1 : e.key === 'ArrowRight' ? edge() + 1 :
      e.key === 'Home' ? 0 : e.key === 'End' ? before.length : undefined
    if (next === undefined) return
    e.preventDefault()
    gaps[Math.max(0, Math.min(before.length, next))]?.focus()
  }
  function copy(draft: string, name: string) {
    return (
      <div class="stack-copy" aria-label={name + '，' + draft} role="img">
        <i>{name}</i>
        {[...draft].map((c,i) =>
          <span data-kept={String(i < edge())} data-mismatch={String(i < edge() && before[i] !== goal[i])}>{c}</span>
        )}
      </div>
    )
  }
  return {
    opening: '「明天别过来。」……等一下！这封信是模型替我续的。我只写了开头两个字。',
    get purpose() {
      return finished() ? '两张纸条从左读起。把夹子别在能原样留下的最后一个字后面。' :
        '栈里最后放的字最先拿走。从右边撤回，或点字添在末尾。把纸条改成「明天再来吧。」'
    },
    board: () => (
      <div class="stack-desk" ref={desk} onKeyDown={onKey}
        style={{ '--fold': 'url("' + asset('/art/foldednote.webp') + '")' }}>
        <div class="stack-paper">
          <div class="stack-stats">
            <span>{finished() ? '寄出之前　·　校稿' : '栈底　→　栈顶'}</span>
            <span>操作 {steps()} 次</span>
          </div>
          <Show when={finished()} fallback={
            <div class="bonus-letters" role="group" aria-label="纸条，最右为栈顶">
              <For each={letters().split('')} fallback={<span>纸条空了，从「明」开始写。</span>}>
                {(c, i) => (
                  <button type="button" class="bonus-cell"
                    data-right={String(goal.startsWith(letters().slice(0, i() + 1)))}
                    data-blocked={String(blocked() >= 0 && i() > blocked())}
                    aria-label={'撤回第' + (i() + 1) + '格' + c} onClick={() => pop(i(), true)}>{c}</button>
                )}
              </For>
            </div>
          }>
            <div class="stack-compare">
              {copy(before, '原稿')}
              {copy(goal, '改稿')}
              <div class="stack-seams" role="group" aria-label="夹住两稿共同的开头，左右移动，确认保留">
                {edges.map(n => (
                  <button type="button" ref={el => {gaps[n] = el}}
                    aria-pressed={edge() === n ? 'true' : 'false'}
                    aria-label={'保留 ' + n + ' 个字'}
                    tabindex={edge() === n ? 0 : -1}
                    onFocus={() => clip(n)}
                    onClick={() => prefix(n)}>
                    <i aria-hidden="true"/>
                  </button>
                ))}
              </div>
            </div>
          </Show>
          <div class="stack-rule">{finished() ? (edge() ? '夹住「' + before.slice(0, edge()) + '」' : '一个字也不留') :
            '要寄的那句　明天再来吧。'}</div>
        </div>
        <Show when={finished()} fallback={
          <div class="stack-keys">
            <button type="button" class="stack-pop" disabled={!letters()} aria-keyshortcuts="Backspace"
              onClick={() => pop(letters().length - 1)}>撤回末字</button>
            {keys.map(c => <button type="button" data-letter={c} onClick={() => push(c)}>{c}</button>)}
          </div>
        }>
          <div class="stack-confirm">
            <span>点夹口，或用 ← → 移动</span>
            <button type="button" onClick={() => prefix(edge())}>保留前 {edge()} 字</button>
          </div>
        </Show>
      </div>
    ),
    hint: () => finished() ? '从左向右比较，遇到第一个不同的字就停。' : shouldPop()
      ? '点最右边的「' + letters().at(-1) + '」撤回。左边的字要等它先走。'
      : '在下方找一找「' + goal[letters().length] + '」，把它放在最右边。',
    demo: () => finished() ? prefix(2) : shouldPop() ? pop(letters().length - 1) : push(goal[letters().length]),
    solved: done,
    get answer() { return '保留「明天」。这次用了 ' + steps() + ' 步。最少只需出栈四次，再入栈四次。' },
    lesson: '栈的规则是后进先出。列表尾部的 append 和 pop 就能实现它。模型回退生成结果时，也可以按这个顺序撤去末尾的 token。前缀完全相同、模型与位置等条件不变时，才可能复用之前的计算缓存。',
    ending: '我自己写的那句想好了。明天请早点过来。茶……我一个人喝不完。',
    code: `draft = list("明天别过来。")
goal = "明天再来吧。"
keep = 0
for a, b in zip(draft, goal):
    if a != b:
        break
    keep += 1

while len(draft) > keep:
    print("撤回", draft.pop())
for char in goal[keep:]:
    draft.append(char)
print("".join(draft))`,
  }
}
