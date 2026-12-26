// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { eveningSlips as slips } from '../content/monitor'
import { asset } from '../media'
import { type Lab, pct, py, swapAt } from './firstKit'
import { paperDrag } from './paperDrag'
import './slips.css'

const endings = ['安', '风']
const key = slips.map((s) => endings.indexOf(s[1]))
const serial = ['一', '二', '三', '四']

export function bigram(): Lab {
  const [places, set] = createSignal(slips.map(() => -1))
  const [picked, hold] = createSignal(-1)
  const undo: { i: number; previous: number }[] = []
  const [canUndo, enableUndo] = createSignal(false)
  const notes: HTMLButtonElement[] = [], trays: HTMLButtonElement[] = []
  const total = () => places().filter((p) => p !== -1).length
  const count = (n: number) => places().filter((p) => p === n).length
  const rate = (n: number) => total() ? pct(count(n) / total()) : '尚未登记'
  function put(i: number, n: number, keyboard = false) {
    if (i < 0) return
    if (places()[i] !== n) {
      undo.push({ i, previous: places()[i] })
      enableUndo(true)
      set((list) => swapAt(list, i, n))
    }
    hold(-1)
    if (keyboard) requestAnimationFrame(() => (notes[places().indexOf(-1)] ?? notes[i])?.focus())
  }
  const drag = paperDrag(put)
  const active = () => drag.item() < 0 ? picked() : drag.item()
  function choose(i: number, keyboard: boolean) {
    const next = picked() === i ? -1 : i
    hold(next)
    if (keyboard && next >= 0) requestAnimationFrame(() => trays[0]?.focus())
  }
  function back(e: MouseEvent) {
    const last = undo.pop()
    if (!last) return
    set((list) => swapAt(list, last.i, last.previous))
    hold(last.i)
    enableUndo(undo.length > 0)
    if (!e.detail) requestAnimationFrame(() => notes[last.i]?.focus())
  }
  function keys(e: KeyboardEvent) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
    if (/^[1-4]$/.test(e.key)) {
      e.preventDefault()
      hold(Number(e.key) - 1)
      trays[0].focus()
    } else if (picked() >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      trays[e.key === 'ArrowLeft' ? 0 : 1].focus()
    }
  }
  return {
    task: '点纸签，再点「晚」后面那个字。也可以直接拖过去。同样的话，每一张都算。',
    hint: '重样的也算一张。「安」占几成，就拿「安」的张数除以已经登记的总张数。四张都记完了吗？',
    view: () => (
      <div class="slip-desk" data-paper-desk="" onKeyDown={keys}
        style={{ '--slips': 'url("' + asset('/art/revealed.webp') + '")' }}>
        <div class="slip-table">
          <div class="slip-plane" role="group" aria-label="四张纸签。按 1 到 4 拿起，左右键选字，回车登记。">
            {slips.map((word, i) => (
              <button class="slip-note" ref={(el) => { notes[i] = el }} type="button"
                aria-pressed={active() === i ? 'true' : 'false'}
                aria-label={`第${serial[i]}张，${word}，${places()[i] < 0 ? '未登记' : '已放在' + endings[places()[i]]}`}
                style={{ '--index': String(i) }}
                data-tray={places()[i]}
                {...drag.source(i, (keyboard) => choose(i, keyboard))}>
                <span class="slip-face" aria-hidden="true" />
                <span class="slip-pin" aria-hidden="true">
                  {serial[i]}{places()[i] >= 0 ? ' · ' + endings[places()[i]] : ''}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div class="slip-sort" role="group" aria-label="按下一个字登记">
          {endings.map((ch, n) => (
            <button type="button" ref={(el) => { trays[n] = el }}
              data-destination={n} data-drop={String(drag.over() === n)}
              aria-disabled={active() < 0 ? 'true' : 'false'}
              class="slip-tray" aria-label={'收进「' + ch + '」'}
              onClick={(e) => put(picked(), n, e.detail === 0)}>
              <span class="slip-script">{ch}</span>
              <span class="slip-count">
                <span><small>晚 → {ch}</small><b>{rate(n)}</b></span>
                <span class="slip-ledger">
                  {serial.map((num, i) => (
                    <i data-ink={String(places()[i] === n)}>{places()[i] === n ? num : ''}</i>
                  ))}
                  <small>{count(n)} / {total() || '—'}</small>
                </span>
              </span>
            </button>
          ))}
        </div>
        <div class="slip-progress">
          <span role="status" aria-atomic="true">
            已收 {total()} / 4　{active() >= 0 ? '手里是第' + serial[active()] + '张' :
              total() === 4 ? '点签可以改放' : '请拿一张纸签'}
            <span class="slip-sr">晚安 {rate(0)}，晚风 {rate(1)}</span>
          </span>
          <button type="button" disabled={!canUndo()} onClick={back}>撤回</button>
        </div>
        <Show when={drag.item() >= 0}>
          <div class="slip-drag" aria-hidden="true" style={{ '--index': String(drag.item()) }}>
            <span class="slip-face" />
          </div>
        </Show>
      </div>
    ),
    demo() { set(key); hold(-1); undo.length = 0; enableUndo(false) },
    check() {
      if (total() < slips.length) {
        const i = places().indexOf(-1)
        hold(i)
        return '还差 ' + (slips.length - total()) + ' 张。写着同样的字，也得一张张记。'
      }
      const wrong = places().findIndex((p, i) => p !== key[i])
      if (wrong < 0) return ''
      hold(wrong)
      return '晚风只来了一次。第' + serial[wrong] + '张折痕下的字，跟放它的地方一样吗？'
    },
    result: () => `晚 → 安  ${rate(0)}　·　风  ${rate(1)}`,
    note: '二元模型只看前一个 token，用相邻两字的出现次数估计条件概率。它也会写「晚风」，即便「晚安」更常见。',
    code: () => `from collections import Counter

pairs = ${py(slips)}
next_char = Counter(s[1] for s in pairs if s[0] == "晚")
for ch, n in next_char.items():
    print(ch, n / sum(next_char.values()))`,
  }
}
