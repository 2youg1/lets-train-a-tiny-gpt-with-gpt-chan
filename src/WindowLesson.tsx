// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { createSignal, For, Show } from 'solid-js'
import './glass.css'

type Props = { i: number; quiet: () => void; touch: (level: number) => void }
// An illustration of one parameter. A finger can move along the same
// parabola as the numerical exercise that follows.
const x = (w: number) => 261 + 33 * (w - 3)
const loss = (w: number) => (w - 3) ** 2
const y = (w: number) => 187 - loss(w) * 4
const print = (v: number) => String(v).replace('-', '−')

function Curve(p: Props) {
  const [manual, set] = createSignal<number>()
  const [previous, remember] = createSignal<number>()
  const movable = () => p.i >= 134
  function step(by: number) {
    const from = value()
    if (from + by < -3 || from + by > 9) return
    p.touch(by)
    remember(from)
    set(from + by)
  }
  const value = () => (movable() ? (manual() ?? (p.i === 149 ? 3 : -1)) : -1)
  function trace(e: PointerEvent & { currentTarget: SVGSVGElement }) {
    const svg = e.currentTarget
    if (!movable() || !e.isPrimary || (e.type === 'pointerdown' && e.button !== 0)) return
    if (e.type === 'pointerdown') {
      svg.setPointerCapture(e.pointerId)
      p.quiet()
    }
    const screen = svg.getScreenCTM()
    if (!screen || !svg.hasPointerCapture(e.pointerId)) return
    const cursor = new DOMPoint(e.clientX, e.clientY).matrixTransform(screen.inverse())
    remember(undefined)
    set(Math.max(-3, Math.min(9, Math.round(3 + (cursor.x - 261) / 33))))
  }
  const slope = () => 2 * (value() - 3)
  const path = () =>
    [Math.max(-1.5, -3.2 - value()), Math.min(1.5, 9.2 - value())]
      .map((d, j) => (j ? 'L' : 'M') + x(value() + d) + ' ' + (y(value()) - d * slope() * 4))
      .join('')
  const guide = () => (slope() < 0 ? '往右试' : slope() > 0 ? '往左试' : '到碗底了')
  return (
    <div class="frost-curve">
      <svg
        viewBox="0 0 520 232"
        data-trace={String(movable())}
        onPointerDown={trace}
        onPointerMove={trace}
        role="img"
        aria-label="横轴是参数，纵轴是损失。左边向右走会降低损失，右边相反"
      >
        <path d="M40 38V188H470M464 182L470 188L464 194M34 45L40 38L46 45" stroke-width="1.7" />
        <path class="wet-line" d="M63 43 Q261 331 459 43" stroke-width="6" pathLength="100" />
        <text x="40" y="25">
          损失
        </text>
        <text x="490" y="198">
          w
        </text>
        <text x="261" y="35" class="bowl-title">
          (w − 3)²
        </text>
        <For each={[-3, 0, 3, 6, 9]}>
          {(n) => (
            <>
              <path d={'M' + x(n) + ' 187v6'} stroke-width="1.5" />
              <text x={x(n)} y="222">
                {print(n)}
              </text>
            </>
          )}
        </For>
        <Show when={p.i >= 131}>
          <path d={path()} class="tangent" stroke-width="3" />
        </Show>
        <Show when={movable() && previous() !== undefined}>
          <circle class="glass-last" cx={x(previous() ?? value())} cy={y(previous() ?? value())} r="7" />
        </Show>
        <circle cx={x(value())} cy={y(value())} r="8" />
      </svg>
      <Show when={movable()}>
        <div class="glass-walk">
          <button type="button" aria-label="左移一格" disabled={value() <= -3} onClick={() => step(-1)}>
            ← 左
          </button>
          <input
            type="range"
            step="1"
            aria-label="移动玻璃上的点"
            {...railProps(-3, 9, value())}
            onInput={(e) => {
              p.quiet()
              remember(undefined)
              set(+e.currentTarget.value)
            }}
          />
          <button type="button" aria-label="右移一格" disabled={value() >= 9} onClick={() => step(1)}>
            右 →
          </button>
          <span role="status" aria-atomic="true">
            <span>w {print(value())}</span>
            <span>
              损失 {previous() === undefined ? '' : loss(previous()!) + ' → '}
              {loss(value())}
            </span>
            <span>坡度 {print(slope())}</span>

            <b>{manual() === undefined && p.i === 134 ? '每格 1' : guide()}</b>
          </span>
        </div>
      </Show>
    </div>
  )
}

function Dials() {
  return (
    <div class="glass-knobs">
      <div>只拧一个</div>
      <svg viewBox="0 0 510 132" aria-label="拧动橙色旋钮，其他旋钮不动">
        <For each={[25, -42, 77, -110, 31]}>
          {(angle, j) => (
            <g transform={'translate(' + (55 + 100 * j()) + ' 64)'} class={j() === 1 ? 'knob-active' : ''}>
              <circle r="37" class="knob" />
              <path d="M0 -33V-7" transform={'rotate(' + angle + ')'} stroke-width="5" />
            </g>
          )}
        </For>
      </svg>
      <p>
        只看第 <b>2</b> 个旋钮的坡度
      </p>
    </div>
  )
}

function Carriage(p: { x: number; name: string }) {
  return (
    <g transform={'translate(' + p.x + ' 0)'}>
      <path
        d="M0 80Q0 72 10 72H112Q122 72 122 82V144H0Z M-4 66H126 M-9 152H131 M23 159a9 9 0 1 0 .01 0 M84 159a9 9 0 1 0 .01 0"
        stroke-width="3"
      />
      <text x="61" y="122">
        {p.name}
      </text>
    </g>
  )
}
function Guess(p: Props) {
  const [pick, choose] = createSignal(0)
  const hint = () =>
    pick() === 3
      ? '第二节接到的，已经是两倍了。'
      : pick() === 5
        ? '第二节收到两倍。再乘三，别相加。'
        : pick() === 6
          ? '2 × 3 ＝ 6　走完三节了。'
          : '传到底，几倍？'
  return (
    <div class="glass-guess">
      <span role="status" aria-atomic="true">
        {hint()}
      </span>
      <div role="group" aria-label="先猜一猜，放大到几倍">
        {[3, 5, 6].map((n, k) => (
          <button
            type="button"
            aria-pressed={pick() === n ? 'true' : 'false'}
            onClick={() => {
              p.touch(k - 1)
              choose(n)
            }}
          >
            {n} 倍
          </button>
        ))}
      </div>
    </div>
  )
}

function Train(p: Props) {
  const [hop, go] = createSignal<number>()
  const reached = () => (p.i < 144 ? 0 : (hop() ?? (p.i >= 145 ? 2 : 0)))
  return (
    <div class="glass-train">
      <svg
        viewBox="0 0 600 242"
        role="img"
        aria-label={
          p.i < 142
            ? '三节车厢，参数、中间量、损失，算答案向右。'
            : p.i < 143
              ? '三节车厢，算答案向右，传梯度向左。'
              : '三节车厢，参数到中间量乘二，中间量到损失乘三。算答案向右，传梯度向左。'
        }
      >
        <path d="M72 36H524L513 26M524 36L513 46M132 144H476M2 179H598" stroke-width="2" />
        <text x="300" y="25">
          算答案
        </text>
        <Carriage x={14} name="参数" />
        <Carriage x={239} name="中间量" />
        <Carriage x={464} name="损失" />
        <Show when={p.i >= 143}>
          <text x="187" y="119">
            ×2
          </text>
          <text x="412" y="119">
            ×3
          </text>
        </Show>
        <Show when={p.i >= 142}>
          <path d="M528 202H76L86 192M76 202L86 212" stroke-width="2" />
          <text x="300" y="238">
            传梯度
          </text>
          <path d={'M525 202H' + (525 - 225 * reached())} stroke-width="5" class="tangent" />
          <circle cx={525 - 225 * reached()} cy="202" r="8" />
        </Show>
      </svg>
      <Show when={p.i === 143}>
        <Guess {...p} />
      </Show>
      <Show when={p.i >= 144}>
        <button
          type="button"
          onClick={() => {
            p.touch(1 - reached())
            go((reached() + 1) % 3)
          }}
        >
          {['从损失往回传　起点 1', '1 × 3 ＝ 3　再传一节', '3 × 2 ＝ 6　再看一遍'][reached()]}
        </button>
      </Show>
    </div>
  )
}

export function WindowLesson(p: Props) {
  return (
    <div class="glass-panel">
      <Show when={p.i <= 136 || p.i >= 148}>
        <Curve {...p} />
      </Show>
      <Show when={p.i >= 137 && p.i < 141}>
        <Dials />
      </Show>
      <Show when={p.i >= 141 && p.i <= 147}>
        <Train {...p} />
      </Show>
    </div>
  )
}
