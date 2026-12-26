// SPDX-License-Identifier: MPL-2.0
import { railProps } from './range'
import { For, Show, createSignal, createMemo } from 'solid-js'
import { attend, exampleValues, sentence, keys, words, prefix, placement } from './content/attention'
import './attention.css'
type Props = { i: number; quiet: () => void }
const targets = [...prefix.slice(1), '结束']
function Rows(p: Props) {
  const [picked, pick] = createSignal(0)
  const masked = () => p.i >= 146
  const four = () => p.i >= 149
  const active = () => (p.i === 151 || p.i === 152 ? 0 : p.i === 153 ? 1 : p.i === 154 ? 3 : picked())
  function select(j: number) {
    p.quiet()
    pick(j)
  }
  return (
    <div class="mask-sheet sea-sheet">
      <Show
        when={four()}
        fallback={
          <>
            <div class="slip-tokens">
              <small>输入</small>
              <For each={prefix}>
                {(word, j) => (
                  <button
                    class="ink-square"
                    type="button"
                    aria-label={'读到' + word}
                    aria-pressed={active() === j() ? 'true' : 'false'}
                    onClick={() => select(j())}
                    data-answers={String(p.i >= 143 && !masked() && j() === active() + 1)}
                    data-hidden={String(masked() && j() > active())}
                  >
                    {masked() && j() > active() ? '×' : word}
                  </button>
                )}
              </For>
            </div>
            <div class="slip-tokens" data-faint={String(p.i < 142)}>
              <small>目标</small>
              <For each={targets}>
                {(word, j) => <span data-answers={String(active() === j())}>{word}</span>}
              </For>
            </div>
            <output>
              {p.i < 143
                ? p.i < 142
                  ? '把四个字排好。'
                  : '轻点一个字，看看它要猜什么。'
                : masked()
                  ? '只看「' + prefix.slice(0, active() + 1).join('') + '」，猜「' + targets[active()] + '」'
                  : active() === 3
                    ? '句号后面，轮到「结束」。'
                    : '答案「' + targets[active()] + '」就藏在右边一格。'}
            </output>
          </>
        }
      >
        <div class="four-hands">
          <For each={prefix}>
            {(word, j) => (
              <div
                class="slip-tokens"
                data-reader={String(j() < 2)}
                data-current={String(p.i >= 151 && active() === j())}
              >
                <small>
                  {j() < 2 ? '她' : '我'}　{j() + 1}
                </small>
                <For each={prefix}>
                  {(item, k) => (
                    <span data-answers={String(k() === j())} data-hidden={String(k() > j())}>
                      {k() > j() ? '' : item}
                    </span>
                  )}
                </For>
                <Show when={p.i < 157}>
                  <div class="paper-hand" style={{ left: 4.48 + 2.16 * (j() + 1) + 'em' }} aria-hidden="true">
                    <svg viewBox="0 0 370 55" preserveAspectRatio="xMinYMid slice">
                      <path
                        class="edge"
                        d="M181 5H136 Q126 8 118 9L94 6Q78 3 58 6L21 7Q14 8 14 13Q14 15 16 16H9Q2 16 2 21Q2 25 10 26L17 26Q11 27 12 31Q12 35 19 36L30 36Q25 38 28 42Q30 45 38 45L58 46Q70 48 79 49 Q90 51 112 45L134 42H181"
                      />
                      <path d="M16 16L42 15 62 15M17 26H61M30 36H66M16 11 27 11 27 15M5 20H16V24M13 30H23V34M29 40H38V43M80 29Q84 23 101 26" />
                      <path class="cuff" d="M127 3L372 1V54L129 50Q135 28 127 3Z" />
                    </svg>
                  </div>
                </Show>
              </div>
            )}
          </For>
        </div>
        <Show when={p.i >= 157}>
          <output>读到哪一格，就看到哪一格。</output>
        </Show>
      </Show>
    </div>
  )
}
function Product(p: Props) {
  const [chosen, set] = createSignal(0)
  const first = [3, 4]
  const second = [0, 1]
  const selected = () => (p.i < 181 || !chosen() ? first : second)
  const pair = (w: number[]) => '[ ' + w.join(', ') + ' ]'
  const end = () => p.i > 179
  return (
    <div class="sea-sheet chalk-product">
      <header>{p.i < 181 ? '两两相乘，再加起来' : '点积　·　点一下换列'}</header>
      <div class="calculation">
        <b>{pair([2, 1])}</b>
        <span>·</span>
        <div class="matrix-pick">
          <For each={[first, second]}>
            {(col, j) => (
              <Show when={!j() || p.i >= 181}>
                <button
                  type="button"
                  aria-label={j() ? '第二列' : '第一列'}
                  aria-pressed={selected() === col ? 'true' : 'false'}
                  disabled={p.i < 181}
                  onClick={() => {
                    p.quiet()
                    set(j())
                  }}
                >
                  {col[0]}
                  <br />
                  {col[1]}
                </button>
              </Show>
            )}
          </For>
        </div>
        <Show when={end()}>
          <span>=</span>
          <strong>{p.i < 181 ? 10 : '[ 10, 1 ]'}</strong>
        </Show>
      </div>
      <output>
        {p.i >= 179
          ? '2 × ' +
            selected()[0] +
            ' + 1 × ' +
            selected()[1] +
            (end() ? ' = ' + (2 * selected()[0] + selected()[1]) : '')
          : '拿第一列试试。'}
      </output>
    </div>
  )
}

function Roles(p: Props) {
  const data = [
    ['Q', '要找什么', '查询'],
    ['K', '门口的牌', '键'],
    ['V', '带回的东西', '值'],
  ]
  return (
    <div class="sea-roles">
      <For each={data}>
        {(triple, j) => (
          <div data-weighted={String((p.i === 173 && j() < 2) || (p.i === 174 && j() === 2))}>
            <strong>{triple[0]}</strong>
            <Show when={p.i >= 171}>
              <small>{triple[1]}</small>
            </Show>
            <Show when={p.i >= 172}>
              <b>{triple[2]}</b>
            </Show>
          </div>
        )}
      </For>
    </div>
  )
}
function Dishes(p: Props) {
  const [first, change] = createSignal(2.5)
  const [at, point] = createSignal(3)
  const [part, partOf] = createSignal(2)
  const movable = () => p.i >= 198
  const vector = (v: number[]) => '[' + v.map((x) => String(Math.round(x * 1000) / 1000)).join(', ') + ']'
  const index = () => (p.i >= 200 && phase() !== 'take' ? at() : 3)
  const phase = () =>
    p.i < 189
      ? 'sentence'
      : p.i < 192
        ? 'key'
        : p.i === 192
          ? 'dot'
          : p.i < 195
            ? 'scale'
            : p.i < 196
              ? 'exp'
              : p.i < 198
                ? 'share'
                : p.i < 205
                  ? 'allocate'
                  : p.i < 207
                    ? 'take'
                    : 'allocate'
  const values = createMemo(() => attend([movable() ? first() : 2.5, 0], index()))
  const subtitle = () => {
    switch (phase()) {
      case 'sentence':
        return '站在「了」的位置。'
      case 'key':
        return '键　K　·　每格两个数'
      case 'dot':
        return '各自跟 [2.5, 0] 做点积'
      case 'scale':
        return '除以 √2 后'
      case 'exp':
        return '各自取指数'
      case 'share':
        return '总和约 ' + values().total.toFixed(2) + '　·　用各份除以总和'
      case 'take':
        return p.i === 205 ? '站回「了」。点字看它送来的一份。' : '合在一起 ≈ ' + vector(values().result)
      default:
        return p.i < 200 ? '试试改变查询的第一个数' : '点一个字，看右边哪些位置被遮住。'
    }
  }
  const label = (j: number) => {
    const v = values()
    if (j > index()) return p.i === 200 ? '−∞' : '0.0%'
    switch (phase()) {
      case 'sentence':
        return ''
      case 'key':
        return '[' + keys[j].join(', ') + ']'
      case 'dot':
        return String(v.dot[j])
      case 'scale':
        return v.scaled[j].toFixed(2)
      case 'exp':
        return v.exponential[j].toFixed(2)
      default:
        return (100 * v.weights[j]).toFixed(1) + '%'
    }
  }
  const amount = (j: number) => {
    if (p.i < 192 || j > index()) return 0
    if (p.i < 195) return 0
    return Math.sqrt(values().weights[j])
  }
  return (
    <div class="sea-sheet four-dishes">
      <header>{subtitle()}</header>
      <div class="row-dishes">
        <For each={sentence}>
          {(word, j) => (
            <button
              class="porcelain"
              type="button"
              disabled={p.i < 200}
              aria-label={(phase() === 'take' ? '取回' : '读到') + word}
              aria-pressed={(phase() === 'take' ? part() : index()) === j() ? 'true' : 'false'}
              data-future={String(j() > index())}
              onClick={() => {
                p.quiet()
                if (phase() === 'take') partOf(j())
                else point(j())
              }}
            >
              <Show when={p.i >= 192} fallback={<b>{word}</b>}>
                <div class="dish">
                  <div class="tea-surface" style={{ transform: 'scale(' + amount(j()) + ')' }}></div>
                  <span>{word}</span>
                </div>
              </Show>
              <small>{label(j())}</small>
            </button>
          )}
        </For>
      </div>
      <Show when={movable()}>
        <Show
          when={phase() !== 'take'}
          fallback={
            <output>
              {values().weights[part()].toFixed(3)} × {vector(exampleValues[part()])} ≈{' '}
              {vector(values().parts[part()])}
            </output>
          }
        >
          <label>
            Q = [{first()}, 0]
            <input
              aria-label="调整查询的第一维"
              type="range"
              step="0.5"
              {...railProps(-4, 4, first())}
              onInput={(e) => {
                p.quiet()
                change(+e.currentTarget.value)
              }}
            />
          </label>
        </Show>
      </Show>
    </div>
  )
}
function Order(p: Props) {
  const [active, set] = createSignal(0)
  return (
    <div class="sea-sheet message-pair">
      <div class="slip-tokens">
        <For each={words}>
          {(_, j) => (
            <button
              class="ink-square"
              type="button"
              aria-pressed={active() === j() ? 'true' : 'false'}
              aria-label={'比较位置' + j()}
              onClick={() => {
                p.quiet()
                set(j())
              }}
            >
              {j()}
            </button>
          )}
        </For>
      </div>
      <For each={[words, [...words].reverse()]}>
        {(row) => (
          <div class="slip-tokens">
            <For each={row}>
              {(c, j) => (
                <span data-answers={String(j() === active())}>
                  <b>{c}</b>
                  <Show when={p.i >= 254}>
                    <small>{placement(c, j())}</small>
                  </Show>
                </span>
              )}
            </For>
          </div>
        )}
      </For>
      <output>
        {p.i < 253
          ? '点一张位置卡。'
          : p.i < 254
            ? '第 ' + (active() + 1) + ' 格，查第 ' + active() + ' 行。'
            : '位置 ' + active() + '　→　加上 [0, ' + (active() + 1) + ']'}
      </output>
    </div>
  )
}
export function ClockPair(p: { quiet: () => void }) {
  const [start, set] = createSignal(0)
  const [diff, move] = createSignal(3)
  const time = (n: number) => n % 12 || 12
  const x = (n: number) => 76 + 54 * Math.sin((n * Math.PI) / 6)
  const y = (n: number) => 76 - 54 * Math.cos((n * Math.PI) / 6)
  return (
    <div class="rope-face">
      <svg
        viewBox="0 0 152 152"
        role="img"
        aria-label={time(start()) + ' 点与 ' + time(start() + diff()) + ' 点的两根指针'}
      >
        <circle cx="76" cy="76" r="72" class="dial" />
        <circle cx="76" cy="76" r="66" />
        <For each={Array.from({ length: 12 }, (_, j) => j)}>
          {(j) => (
            <text x={76 + (x(j) - 76) * 1.08} y={79 + (y(j) - 76) * 1.08}>
              {time(j)}
            </text>
          )}
        </For>
        <g style={{ transform: 'rotate(' + 30 * start() + 'deg)' }}>
          <path
            class="underarc"
            d={
              'M76 76 V39 A37 37 0 0 1 ' +
              (76 + ((x(diff()) - 76) * 37) / 54) +
              ' ' +
              (76 + ((y(diff()) - 76) * 37) / 54) +
              'Z'
            }
          />
          <path d="M76 76V27M72 35L76 26L80 35" />
          <path
            style={{ transform: 'rotate(' + 30 * diff() + 'deg)' }}
            class="sapphire"
            d="M76 76V27M72 35L76 26L80 35"
          />
        </g>
        <circle cx="76" cy="76" r="3" class="pin" />
      </svg>
      <div>
        <strong>
          {time(start())} 点　·　{time(start() + diff())} 点
        </strong>
        <output>
          相隔 {diff()} 格　夹角 {30 * diff()}°
        </output>
        <button
          type="button"
          onClick={() => {
            p.quiet()
            set((v) => v + 2)
          }}
        >
          都往前拨两格
        </button>
        <button
          type="button"
          onClick={() => {
            p.quiet()
            move((v) => (v % 6) + 1)
          }}
        >
          只拨蓝针
        </button>
      </div>
    </div>
  )
}
export function AttentionPage(p: Props) {
  const deck = createMemo(() => {
    if (p.i >= 141 && p.i <= 162 && p.i !== 156) return 'rows'
    if ((p.i >= 170 && p.i <= 176) || (p.i >= 184 && p.i <= 187)) return 'roles'
    if (p.i >= 178 && p.i <= 183) return 'dot'
    if (p.i >= 188 && p.i <= 211 && p.i !== 203) return 'dishes'
    if (p.i >= 251 && p.i <= 258 && p.i !== 256) return 'position'
    if (p.i >= 260 && p.i <= 263) return 'dial'
  })
  return (
    <Show when={deck()} keyed>
      {(type) => (
        <section class="sea-paper" data-study={type}>
          {type === 'rows' ? (
            <Rows {...p} />
          ) : type === 'roles' ? (
            <Roles {...p} />
          ) : type === 'dot' ? (
            <Product {...p} />
          ) : type === 'dishes' ? (
            <Dishes {...p} />
          ) : type === 'dial' ? (
            <ClockPair quiet={p.quiet} />
          ) : (
            <Order {...p} />
          )}
        </section>
      )}
    </Show>
  )
}
