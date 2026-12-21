// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show } from 'solid-js'
import './rehearsal.css'

// These are optional interjections, not graded choices. A save on an odd
// line still has precisely the same meaning as before the lesson was staged.
type Prompt = { names: [string, string]; right: 0 | 1; memory: string; drawing: string }
export const prompts: Prompt[] = [
  {
    names: ['因果遮罩', 'RoPE'],
    right: 1,
    memory: '遮住未来，用的是那块布。转动的是笔尖相抵的两支铅笔。',
    drawing: 'M16 60H102M31 71V9M31 60L90 24M87 34L90 24L80 23M66 60A35 35 0 0 0 61 42M58 48L61 42L68 44',
  },
  {
    names: ['Muon', 'AdamW'],
    right: 0,
    memory: 'AdamW 逐个数调步子。这次要把那个椭圆往圆上靠。',
    drawing:
      'M4 40a23 11 0 1 0 46 0a23 11 0 1 0 -46 0M54 40H70L65 35M70 40L65 45M73 40a21 21 0 1 0 42 0a21 21 0 1 0 -42 0',
  },
  {
    names: ['梯度累积', '通信与计算重叠'],
    right: 1,
    memory: '累积是攒几小批再走一步。这一桶已经上车了。',
    drawing:
      'M7 25H26V36H7ZM31 25H56V36H31ZM61 25H97V36H61ZM30 47H55V58H30ZM61 47H84V58H61ZM89 47H111V58H89ZM26 17V56M56 17V56',
  },
  {
    names: ['FlashAttention', 'KV 缓存'],
    right: 0,
    memory: '缓存替下一个字留下旧的键和值。这回，要少来回搬那张大表。',
    drawing:
      'M5 18H46V60H5ZM5 32H46M5 46H46M19 18V60M33 18V60M54 33H72L67 27M72 46H54L60 52M81 26H108V53H81ZM81 39H108M95 26V53',
  },
  {
    names: ['嵌入层与输出头', '查询与键'],
    right: 0,
    memory: '查询和键在中间找线索。她问的是整条路的两头。',
    drawing:
      'M5 16H25V63H5ZM5 25H25M5 48H25M5 35H25M5 53H25M25 30L44 39L25 44M45 39H76M71 34L76 39L71 44M79 39L94 16V63L79 39M94 16H113V63H94M94 25H113M94 48H113M94 35H113M94 53H113',
  },
]
const dots = ['8,44', '39,16', '75,37', '113,12', '152,29']
function Question(p: { step: number; ready: boolean; advance: () => void; quiet: () => void }) {
  const prompt = prompts[p.step]
  const [mistake, setMistake] = createSignal(false)
  return (
    <section class="summon" aria-label="闭上眼，想一想">
      <svg
        viewBox="0 0 120 80"
        class="mnemonic"
        stroke-linejoin="round"
        stroke-linecap="round"
        stroke="currentColor"
        fill="none"
        stroke-width="1.45"
        aria-hidden="true"
      >
        <path d={prompt.drawing} pathLength="100" />
      </svg>
      <Show when={p.ready}>
        <div class="whisper-options">
          <For each={prompt.names}>
            {(name, j) => (
              <button
                data-miss={String(mistake() && j() !== prompt.right)}
                onClick={() => {
                  p.quiet()
                  if (j() === prompt.right) p.advance()
                  else setMistake(true)
                }}
              >
                {name}
              </button>
            )}
          </For>
        </div>
        <p role="status">{mistake() ? prompt.memory : '试着接一句，或轻点对白听答案。'}</p>
      </Show>
    </section>
  )
}
export function Rehearsal(props: { index: number; ready: boolean; advance: () => void; quiet: () => void }) {
  const count = () => Math.floor((props.index - 48) / 2)
  const q = () => (props.index % 2 === 1 ? props.index : undefined)
  return (
    <div class="starmap" data-between={String(!q())}>
      <svg class="mini-sky" viewBox="0 0 160 54" aria-hidden="true" fill="none">
        <polyline points={dots.join(' ')} stroke="#a5cbef55" stroke-dasharray="2 3" />
        <polyline points={dots.slice(0, count()).join(' ')} stroke="#fcd48d" />
        <For each={dots}>
          {(dot, i) => (
            <g transform={'translate(' + dot + ')'} class={i() < count() ? 'filled-star' : 'unlit-star'}>
              <path d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7Z" fill="currentColor" />
            </g>
          )}
        </For>
      </svg>
      <Show when={q()} keyed>
        {(i) => (
          <Question step={(i - 49) / 2} ready={props.ready} advance={props.advance} quiet={props.quiet} />
        )}
      </Show>
    </div>
  )
}
