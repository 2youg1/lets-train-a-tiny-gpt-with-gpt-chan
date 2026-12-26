// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, Show } from 'solid-js'
import { action, actual, cellCodes, cellNames, late, risk, score } from '../content/alerts'
import { frac, Slider, type Trial } from './secondKit'
import { asset } from '../media'
import { paperDrag } from './paperDrag'
import './alerts.css'

const names = cellNames.map((s, i) => s + ' ' + cellCodes[i])
const coordinate = (i: number) => action[Math.floor(i / 2)] + '，' + actual[i % 2]
const order = [2, 3, 0, 1]

export function metric(): Trial {
  const [threshold, setThreshold] = createSignal(80)
  const [target, setTarget] = createSignal(80)
  const [classified, setClassified] = createSignal([-1, -1, -1, -1])
  const [cursor, move] = createSignal(0)

  const drag = paperDrag(put)
  const art = () => ({ '--station': 'url("' + asset('/art/latetrain.webp') + '")' })
  function put(option: number, here = cursor()) {
    // Each term appears at most once. An occupied cell swaps with the one
    // being edited. A second click on any cell lets the player revise it.
    const before = classified(),
      other = before.indexOf(option)
    const next = before.slice()
    if (other >= 0) next[other] = before[here]
    next[here] = option
    setClassified(next)
    const empty = next.indexOf(-1)
    move(empty < 0 ? here : empty)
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
                      type="button" data-destination={i} data-drop={String(drag.over() === i)}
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
    const stats = createMemo(() => score(level()))
    const initial = () => score(threshold())
    const lowest = risk[late.lastIndexOf(1)]
    const receipt = () => {
      if (!stats().sent) return '没寄出提醒。查准率的分母是零。'
      if (level() > lowest) return '那班 ' + lowest + ' 分的车晚点了。站台上还有人在等。'
      if (stats().fp > 2) return '四班都赶上了。还有 ' + stats().fp + ' 封提醒，寄给了准点车的乘客。'
      return '四班晚点的车，都有人提前收到了信。'
    }
    return (
      <>
        <div class="alert-rail" style={art()}>
          <div class="alert-line">
            <span aria-live="polite" aria-atomic="true">
              {showCost ? '总损失 ' + stats().cost + ' 点　目标 ≤ 2' :
                '查准 ' + frac(stats().precision) + '　召回 ' + frac(stats().recall)}
            </span>
            <b>发信 {stats().sent} / {risk.length}</b>
          </div>
          <div class="alert-coaches" role="img" aria-label={risk.map((s, i) =>
            s + ' 分，' + (late[i] ? '晚点' : '准时') + '，' + (s >= level() ? '提醒' : '不提醒')
          ).join('。')}>
            {risk.map((s, i) => (
              <div class="alert-window" data-sent={String(s >= level())} data-late={late[i]}
                data-edge={String(i === stats().sent - 1)}
                title={s + ' 分 · ' + (late[i] ? '晚点' : '准时') + (s >= level() ? ' · 已发提醒' : ' · 未发提醒')}>
                <b>{s}</b>
                <span>
                  <svg viewBox="0 0 32 22" aria-hidden="true">
                    <rect x="2" y="2" width="28" height="18" rx="2" />
                    <path d="M3 3L16 13L29 3M3 19L12 10M29 19L20 10" />
                  </svg>
                </span>
                <em>{late[i] ? '晚' : '准'}</em>
              </div>
            ))}
          </div>
          <span class="alert-message">{receipt()}</span>
        </div>
        <Slider label="达到就提醒" min={0} max={100} step={5} value={level()} set={change}
          nextTicket={risk[stats().sent]} />
        <Show when={showCost}>
          <div class="alert-before">
            <span>上次门槛 {threshold()}　漏报 {initial().fn}，误报 {initial().fp}，共 {initial().cost} 点</span>
            <button type="button" disabled={level() === threshold()} onClick={() => change(threshold())}>换回上次</button>
          </div>
        </Show>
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
      </>
    )
  }

  return {
    rounds: [
      {
        task: '把四张签放回对应的车窗。点签填入亮格，或直接把签拖过去。点车窗可以改。',
        hint: '行看发没发提醒，列看实际晚没晚。两者都为是，叫命中。报了却没晚，叫误报。',
        view: () => (
          <div class="alert-sorting" data-paper-desk="" style={art()}>
            <div class="alert-counter">{matrix()}</div>
            <div class="alert-here" role="status">
              {coordinate(cursor())}　·　{classified().filter((n) => n >= 0).length} / 4
            </div>
            <div class="alert-names">
              {order.map((v) => (
                <button
                  data-used={String(classified().includes(v))}
                  aria-pressed={classified()[cursor()] === v ? 'true' : 'false'}
                  type="button"
                  {...drag.source(v, () => put(v))}
                >
                  {names[v]}
                </button>
              ))}
            </div>
            <Show when={drag.item() >= 0}>
              <span class="alert-ticket" aria-hidden="true">{names[drag.item()]}</span>
            </Show>
          </div>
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
        task: '这 12 趟车，晚点风险分达到阈值就提醒。把查准率、召回率都调到至少 75%。',
        hint: '看第一行发了几次，再看第一列晚了几趟。阈值降到 65，四次提醒里三次命中。',
        view: () => chart(threshold, setThreshold, false),
        solve: () => setThreshold(65),
        check: () => {
          const stats = score(threshold())
          if (!stats.sent) return '没发出提醒，分母是零。把门槛降一点。'
          if (stats.recall < .75) return '还有太多晚点没被提醒。把门槛往下调。'
          if (stats.precision < .75) return '误报太多。把门槛稍微调高一些。'
          // Reprice the player's actual plan before asking for a different one.
          setTarget(threshold())
          return ''
        },
      },
      {
        task: '这次，漏报一趟扣 5 点，误报一趟扣 1 点。把上一轮的方案改到总损失不超过 2 点。',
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
    result: () => `门槛 ${threshold()} → ${target()}　·　损失 ${score(threshold()).cost} → ${score(target()).cost} 点`,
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
