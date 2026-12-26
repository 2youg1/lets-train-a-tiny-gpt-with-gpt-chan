// SPDX-License-Identifier: MPL-2.0
import { Show } from 'solid-js'
import { minLong, minQuestions, protocol, result, sizes } from '../content/protocol'
import './protocolSlip.css'

export const conditions = [
  '锁定未见过的题与版本', '看完结果再决定主要指标', '统一提示词和生成预算',
  '测试题拿来调提示词', '预设主指标与最低分项要求', '公布各类结果与复跑方法',
]
export const agreed = [0, 2, 4, 5]
const stages = ['约定', '判分', '盲审', '复跑', '汇总', '决定']

export function ProtocolSlip(p: { step: number; chosen: number[] }) {
  return (
    <details class="agreement" data-sealed={String(p.step > 1)}>
      <summary title="查阅开封前的约定"
        aria-label={(p.step === 1 ? '协议草案' : '约定已封') + '，' + stages[p.step - 1]
          + '。长问至少 ' + minLong + '%，每类至少 ' + minQuestions + ' 道。查阅约定'}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="currentColor"/>
          <circle cx="24" cy="24" r="18" fill="none" stroke="#ffecaf" stroke-width="1.3"/>
          <path fill="none" stroke="#ffecaf" stroke-width="1.6" d="M12 16H36V32H12ZM12 16 24 25 36 16M12 32 21 23M36 32 27 23"/>
          <path fill="#ffecaf" d="M24 17Q24 24 32 24Q24 24 24 31Q24 24 16 24Q24 24 24 17Z"/>
        </svg>
        <strong>{p.step === 1 ? '协议草案' : '约定已封'}</strong>
        <span class="st-note">长问 ≥ {minLong}%　每类 ≥ {minQuestions} 道</span>
        <span class="agreement-stage">{stages[p.step - 1]}</span>
      </summary>
      <div>
        <p>{protocol}</p>
        <Show when={p.chosen.length}>
          <ol>{conditions.map((item, n) =>
            <Show when={p.chosen.includes(n)}><li>{item}</li></Show>
          )}</ol>
        </Show>
      </div>
    </details>
  )
}

// A fixed baseline keeps the apparent winner before reweighting visible.
export function Standings(p: { weight: number }) {
  const score = (id: 'A' | 'B', n: number) => result(id, n).mark
  function ranking(n: number) {
    const a = score('A', n), b = score('B', n)
    return a === b ? '并列' : a > b ? 'A 领先' : 'B 领先'
  }
  return (
    <div class="eval-ranks">
      <div><small>题数　{sizes[0]} ∶ {sizes[1]}</small>
        <span>A {score('A', 9)}%　B {score('B', 9)}%</span><b>{ranking(9)}</b>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <small>权重　{p.weight} ∶ {10 - p.weight}</small>
        <span>A {score('A', p.weight)}%　B {score('B', p.weight)}%</span>
        <b>{ranking(p.weight)}</b>
      </div>
    </div>
  )
}
