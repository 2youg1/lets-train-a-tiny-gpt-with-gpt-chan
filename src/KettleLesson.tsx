// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { For, Show, createMemo, createSignal } from 'solid-js'
import { measureCup, normPairs, pairOf, kettleText as num, reluPath } from './content/kettle'
import './kettle.css'
import { FourPlaces } from './FourPlaces'
type Props = { i: number; quiet: () => void }

function Addendum(p: Props) {
  const [extra, setExtra] = createSignal<boolean>()
  const [backward, reverse] = createSignal<boolean>()
  const after = () => p.i >= 115
  const fromEnd = () => backward() ?? p.i >= 116
  const changes = () => extra() ?? p.i !== 111
  const x = () => (after() ? '[3, −2]' : '[4, 1]')
  const patch = () => (!changes() ? '[0, 0]' : after() ? '[1, 1]' : '[−1, 2]')
  const output = () => (!changes() ? x() : after() ? '[4, −1]' : '[3, 3]')
  return (
    <div class="sea-sheet extra-note">
      <header>{fromEnd() ? '从结果出发，沿两条路返回' : '原信不动，另添一张附页'}</header>
      <div class="two-routes" data-backward={String(fromEnd())}>
        <span aria-label="输入">{x()}</span>
        <div>
          <small>{fromEnd() ? '梯度直接回传' : '原样送达'}</small>
          <svg viewBox="0 0 160 60" aria-hidden="true">
            <path d="M1 13Q76 11 158 13M13 13V45H148V13" />
            <path
              d={fromEnd() ? 'M96 6L83 12L96 19M64 37L51 45L64 53' : 'M69 6L83 12L69 19M108 37L121 45L108 53'}
            />
          </svg>
          <button
            type="button"
            aria-label="切换附页"
            aria-pressed={changes() ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              setExtra(!changes())
            }}
          >
            附页　{patch()}
          </button>
        </div>
        <b>＋</b>
        <span aria-label="输出">{output()}</span>
      </div>
      <Show
        when={after()}
        fallback={
          <output>{changes() ? '点一下附页，试试两个零。' : '原信原样送到。再点一次可恢复。'}</output>
        }
      >
        <button
          type="button"
          class="paper-switch"
          onClick={() => {
            p.quiet()
            reverse(!fromEnd())
          }}
        >
          {fromEnd() ? '看原信怎么寄出去' : '看梯度怎么走回来'}
        </button>
      </Show>
    </div>
  )
}

function Norm(p: Props) {
  const compare = () => p.i >= 147
  const [picked, choose] = createSignal<number>()
  const [centering, toggle] = createSignal<boolean>()
  const idx = () => picked() ?? (compare() ? 2 : 0)
  const data = () => normPairs[idx()]
  const known = () => p.i >= 141
  const centered = () => known() && (centering() ?? (compare() ? p.i >= 151 : p.i === 141))
  const trace = createMemo(() => measureCup(data(), centered()))
  const epsilon = () => p.i >= 139
  const buttons = () => (compare() ? [2, 3, 4] : p.i < 139 ? [0, 1] : [0, 1, 3])
  const scale = () => (compare() ? 3 : 40)
  return (
    <div class="sea-sheet norm-sheet">
      <div class="paper-choices">
        <For each={buttons()}>
          {(k) => (
            <button
              type="button"
              aria-pressed={idx() === k ? 'true' : 'false'}
              onClick={() => {
                p.quiet()
                choose(k)
              }}
            >
              {pairOf(normPairs[k])}
            </button>
          )}
        </For>
      </div>
      <Show when={known()}>
        <div class="paper-choices center-within">
          <For each={['RMSNorm', 'LayerNorm']}>
            {(title, n) => (
              <button
                type="button"
                aria-pressed={centered() === (n() === 1) ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  toggle(n() === 1)
                }}
              >
                {title}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="cup-pair">
        <For each={[0, 1]}>
          {(j) => (
            <div class="cup-sample">
              <b>{num(data()[j])}</b>
              <div class="cup-measure">
                <i style={{ width: (100 * data()[j]) / scale() + '%' }} />
              </div>
              <Show when={p.i >= 137}>
                <strong>→</strong>
                <div class="cup-axis">
                  <i
                    data-negative={String(trace().result[j] < 0)}
                    style={{ width: 33 * Math.abs(trace().result[j]) + '%' }}
                  />
                </div>
                <b>{num(trace().result[j])}</b>
              </Show>
            </div>
          )}
        </For>
      </div>
      <Show when={p.i >= 137} fallback={<output>切换两排数，看看大小相差多少。</output>}>
        <output>
          {centered()
            ? '先各减去 ' + num(trace().mean) + ' → ' + pairOf(trace().adjusted)
            : '平方后取平均　(' + trace().squares.map(num).join(' + ') + ') ÷ 2 = ' + num(trace().meanSquare)}
          <br />
          {pairOf(trace().adjusted)} ÷ √({num(trace().meanSquare)}
          {epsilon() ? ' + 0.00001' : ''}) ≈ {pairOf(trace().result)}
        </output>
        <Show when={epsilon()}>
          <small>
            {!trace().meanSquare
              ? '这时分子全是零。分母也有办法了。'
              : '只看归一化这一步，略去可学习的缩放和偏移。'}
          </small>
        </Show>
      </Show>
    </div>
  )
}

function Feed(p: Props) {
  const [x, change] = createSignal(-2)
  const gate = createMemo(() => reluPath(x()))
  const wide = () => p.i >= 169
  const open = () => p.i >= 170
  const back = () => p.i >= 173
  const example = () => p.i >= 176
  const width = (n: number, filtered = false) => (
    <span class="cup-stack" data-meaning={String(filtered)} aria-hidden="true">
      <For each={Array.from({ length: n }, (_, k) => k)}>
        {(j) => <i data-empty={String(filtered && (j % 7 === 2 || j % 3 === 0))} />}
      </For>
    </span>
  )
  return (
    <div class="sea-sheet tea-gate">
      <header>{example() ? '只取一个数，试着走两条路' : '一个位置　·　同一套权重'}</header>
      <Show when={!example()}>
        <div class="racks">
          <div>
            {width(12)}
            <small>输入 12</small>
          </div>
          <Show when={wide()}>
            <span>→</span>
            <div>
              {width(24)}
              <small>展开 24</small>
            </div>
          </Show>
          <Show when={open()}>
            <span>→</span>
            <div>
              {width(24, true)}
              <small>ReLU</small>
            </div>
          </Show>
          <Show when={back()}>
            <span>→</span>
            <div>
              {width(12)}
              <small>还原 12</small>
            </div>
          </Show>
        </div>
      </Show>
      <Show when={open()} fallback={<output>每根竖线代表一个数。</output>}>
        <div class="walk-x">
          <label for="relu-x">x ＝ {num(x())}</label>
          <input
            id="relu-x"
            type="range"
            step="1"
            {...railProps(-5, 5, x())}
            onInput={(e) => {
              p.quiet()
              change(e.currentTarget.valueAsNumber)
            }}
          />
        </div>
        <Show
          when={example()}
          fallback={
            <output>
              max(0, {num(x())}) ＝ {num(Math.max(0, x()))}　·　浅色是零
            </output>
          }
        >
          <div class="gate-route">
            <span>乘二 → 乘三</span>
            <b>
              {num(x())} → {num(gate().expanded)} → {num(gate().direct)}
            </b>
            <span>中间加 ReLU</span>
            <b>
              {num(x())} → {num(gate().expanded)} → <em>{num(gate().active)}</em> → {num(gate().out)}
            </b>
          </div>
          <output>{x() < 0 ? '负数被截成零，两条路的结果不同。' : '两边一样。试试让 x 变成负数。'}</output>
        </Show>
      </Show>
    </div>
  )
}

function Layers(p: Props) {
  const [layers, add] = createSignal(1)
  return (
    <div class="sea-sheet stacking">
      <header>同一句话　·　四个位置　·　每处十二个数</header>
      <div class="stairs">
        <For each={[1, 2, 3]}>
          {(n) => (
            <span data-visible={String(n <= layers())}>
              <b>第{['一', '二', '三'][n - 1]}层</b> 权重 {['A', 'B', 'C'][n - 1]}
              <small>↓</small>
              <output>[1, 4, 12]</output>
            </span>
          )}
        </For>
      </div>
      <button
        type="button"
        class="paper-switch"
        onClick={() => {
          p.quiet()
          add((v) => (v === 3 ? 1 : v + 1))
        }}
      >
        {layers() === 3 ? '只留第一层' : '再叠一层'}
      </button>
    </div>
  )
}
export function KettleLesson(p: Props) {
  const deck = createMemo(() => {
    if ((p.i >= 108 && p.i <= 113) || (p.i >= 115 && p.i <= 118)) return 'residual'
    if ((p.i >= 135 && p.i <= 143) || (p.i >= 147 && p.i <= 152)) return 'norm'
    if (p.i >= 166 && p.i <= 178) return 'feed'
    if (p.i >= 185 && p.i <= 187) return 'states'
    if (p.i >= 188 && p.i <= 191) return 'layers'
  })
  return (
    <Show when={deck()} keyed>
      {(type) => (
        <section class="sea-paper kettle-lesson" data-study={type}>
          {type === 'residual' ? (
            <Addendum {...p} />
          ) : type === 'norm' ? (
            <Show when={p.i} keyed>
              {(i) => <Norm quiet={p.quiet} i={i} />}
            </Show>
          ) : type === 'feed' ? (
            <Feed {...p} />
          ) : type === 'states' ? (
            <FourPlaces {...p} />
          ) : (
            <Layers {...p} />
          )}
        </section>
      )}
    </Show>
  )
}
