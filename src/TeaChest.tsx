// SPDX-License-Identifier: MPL-2.0
import { createSignal, For } from 'solid-js'
import './chest.css'

// Arranged in the same order as the ten wrappers behind the glass.
// The tea shop lets the reader try both policies on the same set of packets.
const packets = [
  '#cccb95',
  '#ffccaa',
  '#d6b5ce',
  '#b7cae2',
  '#f7ce86',
  '#c4c396',
  '#d9b5de',
  '#ffceab',
  '#b9d1ea',
  '#ffa9ad',
]
export function TeaChest(p: { quiet: () => void }) {
  const [row, setRow] = createSignal(packets.map((_, i) => i + 1))
  const [taken, display] = createSignal('')
  function pick(top: boolean) {
    if (!row().length) return
    p.quiet()
    const n = top ? row().at(-1) : row()[0]
    display((top ? '最新' : '最早') + '的第 ' + n + ' 包')
    setRow((r) => (top ? r.slice(0, -1) : r.slice(1)))
  }
  function reset() {
    p.quiet()
    setRow(packets.map((_, i) => i + 1))
    display('')
  }
  return (
    <aside class="chest-demo" aria-label="按放进去的先后给十包茶编号">
      <button type="button" disabled={!row().length} onClick={() => pick(false)}>
        左门取
      </button>
      <div class="sachets">
        <div class="wrappers" aria-label="还剩下的茶">
          <For each={row()}>{(n) => <b style={{ background: packets[n - 1] }}>{n}</b>}</For>
        </div>
        <span role="status" aria-live="polite">
          {taken() || '先放　→　后放'}
        </span>
      </div>
      <button type="button" disabled={!row().length} onClick={() => pick(true)}>
        顶盖取
      </button>
      <button
        type="button"
        title="按原顺序装回十包"
        aria-label="全部放回茶匣"
        onClick={reset}
        disabled={!taken()}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M4 7A7 7 0 1 1 3 12M3 2V8H9" />
        </svg>
      </button>
    </aside>
  )
}
