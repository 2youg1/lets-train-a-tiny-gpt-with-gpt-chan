// SPDX-License-Identifier: MPL-2.0
import { For, Show, createMemo } from 'solid-js'
import type { Mark } from './book'
import { shownScore } from './content/results'
import { trainingInfo } from './labs/keepsake'
import './inserts.css'
import { Forecast, Offset } from './Forecast'
import {
  cassette,
  alphabet,
  dictionary,
  pairs,
  bowl,
  shutdown,
  eveningEnds,
  morningColumns,
  morning,
} from './content/monitor'

type Insert =
  | 'loop'
  | 'prediction'
  | 'strip'
  | 'dict'
  | 'pair'
  | 'counts'
  | 'parabola'
  | 'chance'
  | 'log'
  | 'offset'
  | 'cycle'
  | 'sample'
  | 'finish'
  | 'turnoff'
const scenes: [number, number, number, Insert][] = [
  [0, 82, 88, 'loop'],
  [0, 133, 137, 'prediction'],
  [1, 36, 42, 'strip'],
  [1, 58, 67, 'dict'],
  [1, 78, 84, 'pair'],
  [1, 133, 140, 'counts'],
  [1, 146, 151, 'counts'],
  [3, 56, 64, 'chance'],
  [3, 65, 74, 'log'],
  [3, 76, 81, 'offset'],
  [3, 150, 153, 'parabola'],
  [6, 146, 150, 'cycle'],
  [6, 210, 215, 'sample'],
  [14, 149, 158, 'finish'],
  [14, 187, 191, 'turnoff'],
]
export function insertFor(mark: Mark) {
  if (mark.echo) return
  return scenes.find(([c, a, b]) => c === mark.c && mark.i >= a && mark.i <= b)?.[3]
}
function Tiles(props: { text: string; active?: number; joined?: boolean }) {
  return (
    <span class={props.joined ? 'letterpress joined' : 'letterpress'}>
      <For each={Array.from(props.text)}>
        {(ch, j) => <b data-lit={String(j() === props.active)}>{ch}</b>}
      </For>
    </span>
  )
}
const curve = Array.from(
  { length: 100 },
  (_, j) => (j + 1) * 2 + ',' + (100 + Math.log((j + 1) / 100) * 20),
).join(' ')
function scene(name: Insert, mark: () => Mark, model: () => string | undefined, quiet: () => void) {
  const i = () => mark().i
  const finish = () => {
    const value = mark().result
    return value?.type === 'race' ? shownScore(value) : undefined
  }
  switch (name) {
    case 'parabola':
      return (
        <div class="crt">
          <small>损失　(w − 3)²</small>
          <svg
            viewBox="0 0 330 147"
            class="crt-parabola"
            role="img"
            aria-label="碗底在参数等于 3 时，损失等于 0"
          >
            <path d="M12 116H319 M21 10V123 M164 115V121 M307 115V121" />
            <path d="M21 16 Q164 216 307 16" stroke-width="3" />
            <circle cx={i() < 152 ? 21 : 164} cy={i() < 152 ? 16 : 116} r="6" fill="#f5c389" />
            <text x="21" y="142">
              −3
            </text>
            <text x="164" y="142">
              3
            </text>
            <text x="307" y="142">
              9
            </text>
          </svg>
          <em>{bowl(i())}</em>
        </div>
      )
    case 'loop':
      return (
        <div class="crt">
          <small>未署名　／　01</small>
          <Tiles text={cassette(i())} active={i() === 87 ? 0 : -1} joined={i() === 88} />
          <em>{i() === 88 ? '已读入　7 / 7' : '　'}</em>
        </div>
      )
    case 'prediction':
      return (
        <div class="light-writing">
          <span>明天还会下</span>
          <b>{i() === 133 ? '　' : '雨'}</b>
          <Show when={i() >= 136}>
            <b>雪</b>
          </Show>
        </div>
      )
    case 'strip':
      return (
        <div class="slip">
          <Tiles text="晚安，明天见。" joined={i() < 38} />
        </div>
      )
    case 'dict':
      return (
        <div class="crt">
          <small>{dictionary(i()).heading}</small>
          <div class="drawers">
            <For each={alphabet}>
              {(ch, j) => (
                <span data-lit={String(j() === 1 && i() >= 60)}>
                  {i() >= 66 ? j() : ch}
                  <i>↓</i>
                  {i() >= 66 ? ch : j()}
                </span>
              )}
            </For>
          </div>
          <em>{dictionary(i()).example}</em>
        </div>
      )
    case 'pair':
      return (
        <div class="paper-note woodtype">
          <small>茶　单</small>
          <For each={['红茶', '红茶拿铁', '红茶冻', '绿茶']}>
            {(s) => (
              <div>
                <Show when={i() >= 80 && s.startsWith('红茶')} fallback={<Tiles text={s} />}>
                  <strong>红茶</strong>
                  <Tiles text={s.slice(2)} />
                </Show>
              </div>
            )}
          </For>
        </div>
      )
    case 'counts':
      return (
        <Show when={i() < 148} fallback={<StopAndSmooth i={i()} />}>
          <div class="crt">
            <small>相邻的字　／　次数</small>
            <table>
              <thead>
                <tr>
                  <th>↘</th>
                  <th>晚</th>
                  <th>安</th>
                  <th>风</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>晚</th>
                  <td>0</td>
                  <td data-lit={String(i() >= 135)}>{pairs(i()).seen}</td>
                  <td>{pairs(i()).wind}</td>
                </tr>
                <tr>
                  <th>安</th>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                </tr>
                <tr data-lit={String(i() >= 146)}>
                  <th>风</th>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                </tr>
              </tbody>
            </table>
            <em>{pairs(i()).example}</em>
          </div>
        </Show>
      )
    case 'chance':
      return <Forecast i={i()} quiet={quiet} />
    case 'log':
      return (
        <div class="paper-note">
          <small>{i() < 67 ? '代价' : '损失　−ln(p)'}</small>
          <svg class="slide" viewBox="-15 -10 238 135">
            <path d="M0 0V100H212 M100 97v6M200 97v6M-3 60h6M-3 20h6" />
            <polyline points={curve} />
            <text x="-12" y="64">
              2
            </text>
            <text x="-12" y="24">
              4
            </text>
            <text x="-6" y="116">
              0
            </text>
            <text x="92" y="116">
              .5
            </text>
            <text x="196" y="116">
              1
            </text>
            <text x="209" y="96">
              p
            </text>
            <Show when={i() >= 73}>
              <circle cx="20" cy="53.95" r="4" />
              <circle cx="160" cy="95.54" r="4" />
              <text x="30" y="50">
                2.30
              </text>
              <text x="146" y="82">
                0.22
              </text>
            </Show>
          </svg>
        </div>
      )
    case 'offset':
      return <Offset i={i()} quiet={quiet} />
    case 'cycle':
      return (
        <div class="paper-note">
          <small>训练　／　一步</small>
          <p>①　把梯度清零</p>
          <Show when={i() >= 147}>
            <p>②　向前计算、算损失、反向传播</p>
          </Show>
          <Show when={i() >= 148}>
            <p>③　合起来取平均，再更新参数</p>
          </Show>
        </div>
      )
    case 'sample':
      return (
        <div class="crt">
          <small>天文台　／　nanoGPT</small>
          <span class="prompt">›　_</span>
        </div>
      )
    case 'turnoff':
      return (
        <div class="crt">
          <small>星见天文台　／　存档</small>
          <Show when={trainingInfo(model())} fallback={<span>训练记录 · 配置 · 初稿</span>}>
            {(note) => (
              <span class="saved-reply">
                <span>{note().prompt}</span>
                {note().sample.slice(note().prompt.length)}
              </span>
            )}
          </Show>
          <em>
            {shutdown(mark()).status}
            <span class="prompt">▮</span>
          </em>
          <span class="end-meter" aria-hidden="true">
            <i style={{ width: shutdown(mark()).percent }} />
          </span>
        </div>
      )
    case 'finish':
      return (
        <div class="crt">
          <small>天文台　／　模拟赛</small>
          <Show when={i() >= 152} fallback={<span class="prompt">›　_</span>}>
            <Show when={finish()} fallback={<strong>达标</strong>}>
              {(v) => (
                <>
                  <strong>
                    {v().seconds.toFixed(2)} <small>秒</small>
                  </strong>
                  <span>验证损失　{v().loss.toFixed(3)}</span>
                </>
              )}
            </Show>
            <em>两项达标　✓</em>
          </Show>
        </div>
      )
  }
}
export function Inserts(props: { mark: Mark; model?: string; quiet: () => void }) {
  const name = createMemo(() => insertFor(props.mark))
  return (
    <Show when={name()} keyed>
      {(key) => (
        <div class="insert" data-prop={key}>
          {scene(
            key,
            () => props.mark,
            () => props.model,
            props.quiet,
          )}
        </div>
      )}
    </Show>
  )
}

function StopAndSmooth(p: { i: number }) {
  const row = createMemo(() => morning(p.i))
  return (
    <div class="crt new-row">
      <Show
        when={p.i === 148}
        fallback={
          <>
            <small>{row().title}</small>
            <table aria-label="早的下一格">
              <thead>
                <tr>
                  <th>↘</th>
                  {morningColumns.map((ch) => (
                    <th>{ch}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr data-lit="true">
                  <th>早</th>
                  <For each={row().cells}>{(value) => <td>{value}</td>}</For>
                </tr>
              </tbody>
            </table>
            <em>{row().note}</em>
          </>
        }
      >
        <small>添上结束标记</small>
        {eveningEnds.map(([a, b, end, n]) => (
          <span>
            {a} → {b} → <b data-lit="true">{end}</b>　× {n}
          </span>
        ))}
        <em>抽到「终」就停</em>
      </Show>
    </div>
  )
}
