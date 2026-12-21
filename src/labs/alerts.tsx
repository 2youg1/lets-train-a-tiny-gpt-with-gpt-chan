// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { action, actual, cellCodes, cellNames, late, risk, score } from '../content/alerts'
import { frac, Slider, type Trial } from './secondKit'
import './alerts.css'

const names = cellNames.map((s, i) => s + ' ' + cellCodes[i])
const coordinate = (i: number) => action[Math.floor(i / 2)] + '，' + actual[i % 2]
const order = [2, 3, 0, 1]

export function metric(): Trial {
  const [threshold, setThreshold] = createSignal(80)
  const [target, setTarget] = createSignal(90)
  const [classified, setClassified] = createSignal([-1, -1, -1, -1])
  const [cursor, move] = createSignal(0)

  function put(option: number) {
    // Each term appears at most once. An occupied cell swaps with the one
    // being edited. A second click on any cell lets the player revise it.
    const here = cursor(),
      before = classified(),
      other = before.indexOf(option)
    const next = before.slice()
    if (other >= 0) next[other] = before[here]
    next[here] = option
    setClassified(next)
    const empty = next.indexOf(-1)
    if (empty >= 0) move(empty)
  }
  function matrix(stats?: () => ReturnType<typeof score>) {
    return (
      <table class="alert-grid" aria-label="末班车混淆矩阵">
        <thead>
          <tr>
            <td></td>
            {actual.map((name) => (
              <th scope="col">{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {action.map((name, r) => (
            <tr>
              <th scope="row">{name}</th>
              {[r * 2, r * 2 + 1].map((i) => (
                <td data-code={cellCodes[i]}>
                  {stats ? (
                    <div>
                      <span>{cellNames[i]}</span> <b>{stats().counts[i]}</b>
                    </div>
                  ) : (
                    <button
                      aria-pressed={cursor() === i ? 'true' : 'false'}
                      onClick={() => move(i)}
                      aria-label={coordinate(i) + '，' + (names[classified()[i]] ?? '空白')}
                    >
                      {names[classified()[i]] ?? (cursor() === i ? '填这里' : '—')}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )
  }
  function chart(level: () => number, change: (n: number) => void, showCost: boolean) {
    const stats = () => score(level())
    return (
      <>
        <div
          class="st-risks"
          role="img"
          aria-label={risk
            .map(
              (s, i) => s + ' 分，' + (late[i] ? '晚点' : '准时') + '，' + (s >= level() ? '提醒' : '不提醒'),
            )
            .join('。')}
        >
          {risk.map((s, i) => (
            <div data-alarm={String(s >= level())}>
              {s}
              <b>{late[i] ? '晚' : '准'}</b>
            </div>
          ))}
        </div>
        <Slider label="达到就提醒" min={0} max={100} step={5} value={level()} set={change} />
        <div class="alert-detail">
          {matrix(stats)}
          <div class="alert-ratios" aria-live="polite">
            <div>
              <span>查准率</span>
              <span>
                {stats().tp} / {stats().sent}
              </span>
              <b data-good={String(!showCost && stats().precision >= 0.75)}>{frac(stats().precision)}</b>
            </div>
            <div>
              <span>召回率</span>
              <span>
                {stats().tp} / {stats().delayed}
              </span>
              <b data-good={String(!showCost && stats().recall >= 0.75)}>{frac(stats().recall)}</b>
            </div>
            <div>
              {showCost ? (
                <>
                  <span>总损失</span>
                  <span>
                    {stats().fn} × 5 + {stats().fp}
                  </span>
                  <b data-good={String(stats().cost <= 2)}>{stats().cost} 点</b>
                </>
              ) : (
                <>
                  <span>准确率</span>
                  <span>
                    {stats().tp + stats().tn} / {risk.length}
                  </span>
                  <b>{frac(stats().accuracy)}</b>
                </>
              )}
            </div>
          </div>
        </div>
        <Show when={!stats().sent}>
          <p class="st-note">没有发出提醒，查准率的分母为零。横线表示没法算。</p>
        </Show>
      </>
    )
  }

  return {
    rounds: [
      {
        task: '把四张签放回车窗。先看亮着的格子，点下面的签填进去。点格子可以改。',
        hint: '行看发没发提醒，列看实际晚没晚。两者都为是，叫命中。报了却没晚，叫误报。',
        view: () => (
          <>
            {matrix()}
            <div class="alert-here" role="status">
              {coordinate(cursor())}　·　{classified().filter((n) => n >= 0).length} / 4
            </div>
            <div class="alert-names">
              {order.map((v) => (
                <button
                  data-used={String(classified().includes(v))}
                  aria-pressed={classified()[cursor()] === v ? 'true' : 'false'}
                  onClick={() => put(v)}
                >
                  {names[v]}
                </button>
              ))}
            </div>
          </>
        ),
        solve: () => setClassified([0, 1, 2, 3]),
        check: () => {
          const i = classified().findIndex((n, j) => n !== j)
          if (i < 0) return ''
          move(i)
          if (classified()[i] === -1) return '「' + coordinate(i) + '」这一格还没填。'
          const prediction = i < 2 ? '发了提醒，系统说会晚，末尾是 P。' : '没发提醒，系统说不晚，末尾是 N。'
          const truth = i % 3 === 0 ? '它猜对了，开头是 T。' : '它猜错了，开头是 F。'
          return (
            '「' +
            coordinate(i) +
            '」。' +
            (Math.floor(classified()[i] / 2) !== Math.floor(i / 2) ? prediction : truth)
          )
        },
      },
      {
        task: '同一批 12 趟验证记录。分数达到阈值就提醒。把查准率、召回率都调到至少 75%。',
        hint: '看第一行发了几次，再看第一列晚了几趟。阈值降到 65，四次提醒里三次命中。',
        view: () => chart(threshold, setThreshold, false),
        solve: () => setThreshold(65),
        check: () =>
          !score(threshold()).sent
            ? '没发出提醒，分母是零。把门槛降一点。'
            : score(threshold()).recall < 0.75
              ? '还有太多晚点没被提醒。把门槛往下调。'
              : score(threshold()).precision < 0.75
                ? '误报太多。把门槛稍微调高一些。'
                : '',
      },
      {
        task: '这次只看代价。漏报一趟扣 5 点，误报一趟扣 1 点。让总损失不超过 2 点。',
        hint: '分数最低的真晚点为 46。门槛要大于 32，且不超过 46。',
        view: () => chart(target, setTarget, true),
        solve: () => setTarget(45),
        check: () =>
          score(target()).fn > 0
            ? '还有人会白等末班车。一次漏报就抵上五次误报。'
            : score(target()).cost > 2
              ? '晚点都提醒了。再少打扰几位准时的客人吧。'
              : '',
      },
    ],
    result: () => `双指标阈值 ${threshold()}　·　最低代价阈值 ${target()}`,
    insight:
      '四趟晚点都没漏。一共误报两次。目标一换，选出的门槛也变了。在验证集上选定门槛，锁好，再拿没看过的测试集估计表现。',
    log: '查准率的分母是提醒，召回率的分母是真晚点。没发提醒时，查准率没有定义。这组指标适合二分类，和语言模型预测下一个词用的损失不同。',
    url: 'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html',
    python: () => `risk = ${JSON.stringify(risk)}
late = ${JSON.stringify(late)}
for cutoff in [${threshold()}, ${target()}]:
    tp = fp = fn = tn = 0
    for s, y in zip(risk, late):
        if s >= cutoff:
            if y: tp += 1
            else: fp += 1
        else:
            if y: fn += 1
            else: tn += 1
    precision = tp / (tp + fp) if tp + fp else None
    recall = tp / (tp + fn)
    print([tp, fp], [fn, tn])
    print(cutoff, precision, recall, fp + 5 * fn)`,
  }
}
