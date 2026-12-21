// SPDX-License-Identifier: MPL-2.0
import { For, Show, createMemo, createSignal } from 'solid-js'
import { footfalls, turningPath } from './labs/adam'
import './footsteps.css'
type Props = { c: number; i: number; quiet: () => void }
const paths = [turningPath, [2, -2, 2, -2], [2, 2, 2, 2]] as const
const examples = ['忽左忽右', '正负一样大', '一直同向']
const num = (v: number, places = 3) => String(Number(v.toFixed(places))).replace('-', '−')
const signed = (v: number, places = 3) => (v > 0 ? '+' : '') + num(v, places)

function Accounts(p: Props & { early: boolean }) {
  const [scenario, change] = createSignal<number>()
  const [until, point] = createSignal<number>()
  const [original, setOriginal] = createSignal<boolean>()
  const [scaleTen, toggle] = createSignal(false)
  const lower = () => p.c === 10
  const code = () => scenario() ?? (!lower() && p.i >= 85 ? 1 : 0)
  const gradients = createMemo(() => {
    const scale = scaleTen() ? 10 : 1
    return (p.early ? [2, 2, -1] : paths[code()]).map((g) => g * scale)
  })
  const rows = createMemo(() => footfalls(gradients(), lower() ? { beta2: 0.99, rate: 1 } : {}))
  const end = () => until() ?? rows().length - 1
  const book = () => rows()[end()]
  const hasOne = () => (lower() ? p.i >= 48 : p.i >= 81)
  const hasTwo = () => (lower() ? p.i >= 55 : p.i >= 82)
  const hasRoot = () => (lower() ? p.i >= 56 : p.i >= 84)
  const hasStep = () => (lower() ? p.i >= 60 : p.i >= 86)
  const hasCorrection = () => (lower() ? p.i >= 59 : p.i >= 86)
  const raw = () => !hasCorrection() || !!original()
  const sign = (given: number) => (given > 0 ? '向左' : '向右')
  const status = () => {
    if (!hasOne()) return '这一次梯度为' + (book().g > 0 ? '正' : '负') + '，只看它就' + sign(book().g) + '。'
    if (p.early) {
      const previous = rows()[end() - 1]?.first ?? 0
      return (
        '旧账 ' +
        num(previous) +
        ' × 0.9 ＋ ' +
        (book().g < 0 ? '(' + num(book().g) + ')' : num(book().g)) +
        ' × 0.1'
      )
    }
    if (hasStep()) return '学习率 ' + (lower() ? '1' : '0.014') + '　这一步 ' + signed(book().move, 5)
    if (hasRoot()) return '按这把尺子走，参数会' + sign(book().direction) + '。'
    if (hasTwo()) return '第二本记平方，正负抵不掉。'
    return '参考前几次，参数会' + sign(book().direction) + '。'
  }
  return (
    <div class="sea-sheet trail-notes">
      <header>
        {p.early ? '前天、昨天和今天' : lower() ? '再走一趟山路' : '沿着一个参数走'}　·　点脚印，翻到那一步
      </header>
      <div class="trail-sketch">
        <svg viewBox="0 0 440 95" aria-hidden="true">
          <path d="M4 72L42 27L53 45L82 7L120 55L136 44L150 62Q222 85 268 42L281 49L307 24L319 32L343 8L393 64L425 29L439 61M36 36L45 38L50 39M64 32 L79 29L86 35 L94 24M321 32L340 22L351 34L363 28" />
          <path d="M2 82Q89 59 167 77T299 74Q371 57 438 78M5 87H92M183 87H258M355 87H428" />
        </svg>
        <div class="path-buttons">
          <For each={gradients()}>
            {(g, k) => (
              <button
                type="button"
                data-read={String(k() <= end())}
                aria-label={'第 ' + (k() + 1) + ' 步，梯度 ' + signed(g)}
                aria-pressed={k() === end() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  point(k())
                }}
              >
                <svg viewBox="0 0 41 56" aria-hidden="true" data-side={g > 0 ? 'left' : 'right'}>
                  <path d="M12 34C8 25 1 26 3 16C4 1 19 -1 27 5C35 11 32 26 31 32L25 36Z M13 39L30 39L30 46Q30 56 20 55Q11 55 13 39Z" />
                </svg>
                <span>{signed(g)}</span>
              </button>
            )}
          </For>
        </div>
      </div>
      <Show when={!p.early}>
        <div class="paper-choices">
          <For each={examples}>
            {(label, k) => (
              <button
                type="button"
                aria-pressed={code() === k() ? 'true' : 'false'}
                onClick={() => {
                  p.quiet()
                  change(k())
                }}
              >
                {label}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="two-ledgers">
        <span>
          本次梯度<b>{signed(book().g)}</b>
        </span>
        <Show when={hasOne()}>
          <span>
            梯度均值<b>{signed(raw() ? book().first : book().direction, 4)}</b>
          </span>
        </Show>
        <Show when={hasTwo()}>
          <span>
            平方均值<b>{num(raw() ? book().second : book().squared, 4)}</b>
          </span>
        </Show>
        <Show when={hasRoot()}>
          <span>
            开平方<b>{num(Math.sqrt(raw() ? book().second : book().squared), 4)}</b>
          </span>
        </Show>
      </div>
      <output aria-live="polite">{status()}</output>
      <Show when={hasOne() && !hasCorrection()}>
        <small>第一本保留 90% 旧账{hasTwo() && '　·　第二本保留 ' + (lower() ? '99%' : '99.9%')}</small>
      </Show>
      <Show when={hasCorrection()}>
        <div class="paper-choices">
          <button
            type="button"
            aria-pressed={raw() ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              setOriginal(!raw())
            }}
          >
            {raw() ? '查看校正后' : '查看原始账本'}
          </button>
          <button
            type="button"
            aria-pressed={scaleTen() ? 'true' : 'false'}
            onClick={() => {
              p.quiet()
              toggle(!scaleTen())
            }}
          >
            {scaleTen() ? '还原梯度' : '梯度全乘 10'}
          </button>
        </div>
        <small>
          {raw() ? '原数 · 步幅用校正值' : '均值已校正'}　β₁ 0.9　β₂ {lower() ? '0.99' : '0.999'}
        </small>
      </Show>
    </div>
  )
}
export function AdamFootsteps(p: Props) {
  const scene = () => {
    if (p.c === 6 && p.i >= 79 && p.i <= 87) return 'hill'
    if (p.c === 10 && p.i >= 45 && p.i <= 50) return 'wind'
    if (p.c === 10 && p.i >= 54 && p.i <= 61) return 'two'
  }
  return (
    <Show when={scene()} keyed>
      {(id) => (
        <section class="sea-paper walking" data-lane={id}>
          <Accounts {...p} early={id === 'wind'} />
        </section>
      )}
    </Show>
  )
}
