// SPDX-License-Identifier: MPL-2.0
import { foundTitles } from '../content/lost/cards'
import { foundTrials } from './found'
import { pointer, nextStep } from '../content/help'
import { CodeSheet } from '../CodeSheet'
import { LabPage, LabReply, readFromTop, hintKey, confirmKey } from './LabPage'
import type { Coach } from '../Learning'
import { createSignal, Show } from 'solid-js'
import { recordHistory, type Trial } from './secondKit'
import {
  baseline,
  rules,
  profile,
  batch,
  precision,
  flash,
  adam,
  muon,
  schedule,
  parallel,
  comm,
} from './secondTraining'
import { kv, gqa, decode } from './secondInference'
import { leak, metric, variance, benchmark } from './secondEval'
import { speedrun } from './secondRace'
import './second.css'

const makers: Record<string, () => Trial> = {
  baseline,
  rules,
  profile,
  batch,
  precision,
  flash,
  adam,
  muon,
  schedule,
  parallel,
  comm,
  kv,
  gqa,
  decode,
  leak,
  metric,
  variance,
  benchmark,
  speedrun,
  ...foundTrials,
}
export const secondTitles: Record<string, string> = {
  baseline: '五趟复跑，寻找基线',
  rules: '主赛道的入场券',
  profile: '读懂单步耗时图',
  batch: '装进显存的微批量',
  precision: '小数点后的世界',
  flash: '拼合两块注意力',
  adam: '动量与步幅',
  muon: '哪些参数交给 Muon？',
  schedule: '画一条学习率曲线',
  parallel: '四张卡的分工',
  comm: '让通信和计算并行',
  kv: '复用前缀的 KV 缓存',
  gqa: '查询头的共享计划',
  decode: '首词延迟与吞吐量',
  leak: '分开考题与练习',
  metric: '末班车的晚点提醒',
  variance: '快了两秒，可信吗？',
  benchmark: '锁定一份评测协议',
  speedrun: '九十秒，水开之前',
}

type LabProps = { coach?: Coach; id: string; complete: (code: string) => void }

function Experiment(props: LabProps) {
  const trial = makers[props.id]()
  const title = foundTitles[props.id]
  const [index, setIndex] = createSignal(0)
  const [showHint, setHint] = createSignal(false)
  const [demonstrated, setDemo] = createSignal(false)
  const [error, setError] = createSignal('')
  const [passed, setPassed] = createSignal(false)
  const [finished, setFinished] = createSignal(false)
  const round = () => trial.rounds[index()]
  const isHistory = () => props.id === 'speedrun' && index() === 0
  let root!: HTMLDivElement
  function focusTop() {
    readFromTop(root)
  }
  function note() {
    return `# ${title ?? secondTitles[props.id]} · 天文台模拟实验
# ${trial.result()}
# ${trial.insight}
${trial.python()}`
  }
  function tryAgain() {
    setError('')
    setDemo(false)
    setPassed(false)
  }
  function demonstrate() {
    props.coach?.help('demo')
    round().solve()
    setError('')
    setDemo(true)
    setHint(true)
    setPassed(false)
  }
  function next() {
    if (passed()) {
      tryAgain()
      setHint(false)
      setIndex((i) => i + 1)
      focusTop()
      return
    }
    const why = round().check()
    setError(why)
    if (why) return
    if (index() === trial.rounds.length - 1) {
      setFinished(true)
      focusTop()
    } else {
      setPassed(true)
    }
  }
  function replay() {
    setFinished(false)
    tryAgain()
    setHint(false)
    setIndex(0)
    focusTop()
  }
  return (
    <div class="st-lab" data-book={title ? 'found' : undefined} data-id={props.id} data-step={index()+1} ref={root} tabindex={-1}>
      <Show
        when={!finished()}
        fallback={
          <div class="st-solved">
            <LabPage>
              <div class="st-result" role="status">
                <span>实验完成</span>
                <strong>{trial.result()}</strong>
              </div>
              <p class="st-conclusion">{trial.insight}</p>
              {props.coach?.recap()}
              <div class="st-transcript">
                <div>实验手账　·　Python</div>
                <CodeSheet source={trial.python()} />
              </div>
              <p class="st-source">
                {trial.log}　
                <Show when={!title || trial.url}>
                  <a href={trial.url || recordHistory} target="_blank" rel="noreferrer">
                    查阅原文 ↗
                  </a>
                </Show>
              </p>
            </LabPage>
            <div class="st-actions">
              <button type="button" onClick={replay}>
                再试一试
              </button>
              <button type="button" class="st-teal" {...confirmKey} onClick={() => props.complete(note())}>
                收进手账
              </button>
            </div>
          </div>
        }
      >
        <LabPage>
          <div class="st-kicker">
            {title ? '灯下失物簿' : isHistory() ? '主榜历史摘录' : '天文台 · 教学模拟'}
            <Show when={trial.rounds.length > 1}>
              <span>
                　/　步骤 {index() + 1} · {trial.rounds.length}
              </span>
            </Show>
          </div>
          <p class="st-task">{round().task}</p>
          <div
            class="st-console"
            onClick={(e) => {
              // Inspecting a diagram or listening to a part doesn't edit an answer.
              const button = (e.target as Element).closest('button')
              if (button && !button.matches('[data-audition],[data-inspect],.st-select [aria-pressed=true]')) tryAgain()
            }}
            onInput={e=>{if (!(e.target as Element).closest('[data-inspect]')) tryAgain()}}
          >
            <Show when={round()} keyed>
              {(r) => r.view()}
            </Show>
          </div>
        </LabPage>
        <LabReply
          class="st-feedback"
          message={error() || (passed() ? 'pass' : demonstrated() ? 'demo' : showHint() ? 'hint' : '')}
        >
          <Show when={error()}>
            <p class="st-error">GPT酱　{error()}</p>
          </Show>
          <Show when={passed()}>
            <p class="st-good">✓　{nextStep(props.id, index())}</p>
          </Show>
          <Show when={showHint()}>
            <p>
              {demonstrated() ? '「我调好了。你看看这一步。」　' : '提示　'}
              {demonstrated() || !props.coach ? round().hint : pointer(props.id, index())}
            </p>
            <Show when={!demonstrated() && !!props.coach}>
              <details class="review-hint">
                <summary>再说一点</summary>
                {round().hint}
              </details>
            </Show>
          </Show>
        </LabReply>
        <div class="st-actions">
          <button
            type="button"
            aria-expanded={showHint() ? 'true' : 'false'}
            {...hintKey}
            onClick={() => {
              if (!showHint()) props.coach?.help('hint')
              setHint((x) => !x)
            }}
          >
            {showHint() ? '收起提示' : '看提示'}
          </button>
          <button type="button" onClick={demonstrate}>
            请她示范
          </button>
          <button type="button" class="st-teal" {...confirmKey} onClick={next}>
            {passed() ? '下一步' : '检查结果'}
          </button>
        </div>
      </Show>
    </div>
  )
}

export function SecondLab(props: LabProps) {
  return (
    <Show when={props.id} keyed>
      {(id) => <Experiment id={id} coach={props.coach} complete={props.complete} />}
    </Show>
  )
}
