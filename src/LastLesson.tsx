// SPDX-License-Identifier: MPL-2.0
import { Show, For, createMemo } from 'solid-js'
import { entry } from './content/recordBook'
import './lesson.css'

const sketches = [
  [46, 46, 'start'],
  [60, 64, 'split'],
  [65, 68, 'weight'],
  [72, 72, 'future'],
  [73, 75, 'pair'],
  [76, 82, 'collision'],
  [83, 86, 'future'],
  [88, 92, 'goal'],
  [93, 94, 'fuse'],
  [97, 98, 'end'],
  [103, 104, 'sample'],
  [105, 106, 'ideas'],
  [107, 109, 'graph'],
  [110, 116, 'evidence'],
] as const
type Sketch = (typeof sketches)[number][2]
export function sketchFor(i: number) {
  return sketches.find(([from, to]) => i >= from && i <= to)?.[2]
}
function Line(p: { kind: Sketch; i: number }) {
  const start = () => p.kind === 'start'
  const end = () => p.kind === 'end'
  return (
    <div class="record-line">
      <p>
        <span>{entry('1').minutes} min</span>
        <span>{start() ? '' : entry(end() ? '92' : '72').minutes + ' min'}</span>
      </p>
      <svg viewBox="0 0 520 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true">
        <path pathLength="100" class="long-dash" d="M9 11Q126 10 243 12T510 11" />
        <circle cx="8" cy="11" r="5" />
        <circle cx="510" cy="11" r={end() ? 7 : 3} fill="currentColor" />
        <Show when={!start()}>
          <path d="M123 6V18M199 6V18M278 6V18M382 6V18" />
        </Show>
      </svg>
      <Show when={!start()}>
        <p>
          <span>№ 1</span>
          <span>
            {end()
              ? '№ 92　' + entry('92').seconds + ' 秒'
              : p.i === 88
                ? '№ 72　× 60'
                : '№ 72　' + entry('72').seconds + ' 秒'}
          </span>
        </p>
      </Show>
      <Show when={p.i === 92}>
        <small>学习率下限　＋　动态最大长度</small>
      </Show>
    </div>
  )
}
function Evidence() {
  return (
    <div class="pr-paper">
      <div class="pr-title">同机穿插复测　·　PR #360</div>
      <table aria-label="训练段用时">
        <thead>
          <tr>
            <th>方案</th>
            <th>次数</th>
            <th>训练段均值</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>新方案</td>
            <td>18 次</td>
            <td>39.914 秒</td>
          </tr>
          <tr>
            <td>第 89 号</td>
            <td>9 次</td>
            <td>73.889 秒</td>
          </tr>
        </tbody>
      </table>
      <footer>
        缺一份日志，数据仍计入。
        <br />
        单项大多只跑两次，部分秒数由损失估算。
      </footer>
    </div>
  )
}
function draw(kind: Sketch, i: () => number) {
  switch (kind) {
    case 'start':
    case 'goal':
    case 'end':
      return <Line kind={kind} i={i()} />
    case 'split':
      return (
        <div class="board-rows">
          <p>
            <span>№ 8</span>
            <b>
              读 <i>W₁</i>　　写 <i>W₂</i>
            </b>
          </p>
          <Show when={i() >= 61}>
            <p>
              <span>№ 51</span>
              <b>
                读 ↘ <em>W</em> ↙ 写
              </b>
            </p>
          </Show>
          <Show when={i() >= 62}>
            <p>
              <span>№ 53</span>
              <b>
                <em>W</em>　→　<i>W₁　W₂</i>
              </b>
            </p>
            <small>开始共用　　约 ⅔ 时分开</small>
          </Show>
        </div>
      )
    case 'weight':
      return (
        <>
          <p>
            词表　<em>1,000 行 × 64 列</em>
          </p>
          <div class="lookup-chalk">
            <span>
              「晚」<small>挑一行</small>
            </span>
            →
            <div class="mini-weights" aria-label="词表中的一行">
              <For each={[1, 2, 3, 4, 5]}>
                {(n) => <i class={n === 3 || (i() >= 66 && i() < 68) ? 'lit-row' : ''} />}
              </For>
            </div>
            →<span>64 个数</span>
          </div>
          <Show when={i() >= 66}>
            <p>
              每行做点积 → <em>1,000 个分数</em>
            </p>
          </Show>
          <Show when={i() >= 67}>
            <small>{i() === 67 ? '共用　读写的梯度加到同一张表' : '分开　两张表可以各自变化'}</small>
          </Show>
        </>
      )
    case 'pair':
      return (
        <>
          <small>已经读到的　　　要猜的</small>
          <p class="before-next">
            <b>晚　安</b> → <em>？</em>
          </p>
          <p class="before-next">
            <b>晚　风</b> → <em>？</em>
          </p>
          <small>相邻的两个 token　一起查一行</small>
        </>
      )
    case 'collision':
      return (
        <>
          <Show
            when={i() < 78}
            fallback={
              <>
                <p>
                  小表演示　<i>(a + b) % 4</i>
                </p>
                <div class="board-rows">
                  <p>
                    <span>晚安</span>
                    <b>
                      3 + 5　→　<em>第 0 行</em>
                    </b>
                  </p>
                  <Show when={i() >= 79}>
                    <p>
                      <span>晚风</span>
                      <b>
                        3 + 9　→　<em>第 0 行</em>
                      </b>
                    </p>
                  </Show>
                </div>
                <small>
                  {i() === 78
                    ? '两个编号相加，除以 4 取余数'
                    : i() < 81
                      ? '共用这行向量，彼此会有影响'
                      : '字典还要核对原来的键'}
                </small>
              </>
            }
          >
            <small>上一个编号　×　当前编号</small>
            <p>50,000 × 50,000</p>
            <p>
              =　<em>{i() === 76 ? '？' : '2,500,000,000 行'}</em>
            </p>
          </Show>
        </>
      )
    case 'future':
      return (
        <>
          <small>训练时　·　多词元预测示意</small>
          <div class="look-both">
            <b>晚　安</b>
            <svg viewBox="0 0 75 70" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
              <path d="M3 35Q18 35 33 20T71 8L62 2M71 8L62 15M3 35Q18 35 33 50T71 62L62 56M71 62L62 68" />
            </svg>
            <span>
              下一字　<em>明</em>
              <br />
              再一字　<em>天</em>
            </span>
          </div>
          <small>{i() === 86 ? '推测解码　生成时先拟草稿，再验证' : '只给相同前文　　对照两个目标'}</small>
        </>
      )
    case 'fuse':
      return (
        <>
          <small>两道运算</small>
          <p>
            A → <em>写回　读出</em> → B
          </p>
          <p>
            合起来　<i>A → B</i>
          </p>
          <small>减少中间结果的搬运</small>
        </>
      )
    case 'sample':
      return (
        <>
          <p>早期训练　·　采样 softmax</p>
          <div class="subsample" aria-label="只用一部分候选的示意">
            <For each={Array.from({ length: 12 }, (_, n) => n)}>
              {(n) => <b class={n === 4 ? 'hit-target' : [1, 8, 9].includes(n) ? 'other-target' : ''} />}
            </For>
          </div>
          <p>目标 + 部分候选</p>
          <small>验证回到同一把尺子</small>
        </>
      )
    case 'ideas':
      return (
        <>
          <p>晚　安　呀</p>
          <p>
            晚安　／　安呀　／　<em>晚安呀</em>
          </p>
          <small>两两一组　　三个一组</small>
          <Show when={i() === 106}>
            <small>同批改动　 FP8 · 注意力宽度 · ANVIL</small>
          </Show>
        </>
      )
    case 'graph':
      return (
        <>
          <p>CUDA Graph　·　录制与重放</p>
          <div class="task-link">
            <i>A</i> → <i>B</i> → <i>C</i>
          </div>
          <p>记下顺序和依赖</p>
          <small>每次重放　重新计算</small>
        </>
      )
    case 'evidence':
      return <Evidence />
  }
}
export function LastLesson(props: { i: number }) {
  const kind = createMemo(() => sketchFor(props.i))
  return (
    <Show when={kind()} keyed>
      {(k) => (
        <div class="writing-area" data-sketch={k}>
          <div class="writing">{draw(k, () => props.i)}</div>
        </div>
      )}
    </Show>
  )
}
