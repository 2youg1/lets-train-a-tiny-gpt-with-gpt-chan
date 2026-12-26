// SPDX-License-Identifier: MPL-2.0
import { CodeSheet } from '../CodeSheet'
import { LabPage, LabReply, readFromTop, hintKey, confirmKey } from './LabPage'
import type { Coach } from '../Learning'
import { createEffect, createSignal, Show } from 'solid-js'
import * as foundations from './firstFoundations'
import * as learning from './firstLearning'
import * as decoder from './firstDecoder'
import type { Lab } from './firstKit'
import './letterfont.css'
import './first.css'

const lessons: Record<string, () => Lab> = { ...foundations, ...learning, ...decoder }

export const firstTitles: Record<string, string> = {
  branch: '条件分支 · 出门带伞吗',
  loop: '循环 · 雨夜的录音带',
  token: '切分 · 一封七格的信',
  dict: '字典 · 往返车票',
  bigram: '二元模型 · 三次晚安，一次晚风',
  list: '列表 · 改掉一个错字',
  queue: '队列 · 电车上的三格窗',
  tensor: '张量 · 六个座位',
  embed: '嵌入 · 雨和伞的向量',
  split: '划分数据 · 留出两个夜晚',
  loss: '交叉熵 · 猜错的代价',
  gradient: '梯度下降 · 谷底的灯',
  overfit: '过拟合 · 带走哪份存档',
  mask: '因果掩码 · 遮住明天',
  attention: '注意力 · 她带了什么',
  position: '位置向量 · 谁在等谁',
  residual: '残差连接 · 保留原稿',
  transformer: 'Transformer · 接好两条旁路',
  generate: '采样 · 下一声晚安',
  train: '第一次训练 · 让它接着写',
}

type Props = { coach?: Coach; id: string; complete: (code: string) => void; motion?: boolean }

function Exercise(props: Props) {
  const lab = lessons[props.id]()
  const [done, setDone] = createSignal(false)
  const [hint, setHint] = createSignal(false)
  const [feedback, setFeedback] = createSignal('')
  if (lab.answer) createEffect(lab.answer, () => { setFeedback('') })
  const busy = () => !!lab.busy?.()
  let root!: HTMLDivElement
  function focusTop() {
    readFromTop(root)
  }
  const code = () => {
    const s = lab.code()
    return s.includes('import torch') ? '# 需在本地安装 PyTorch\n' + s : s
  }
  function write() {
    props.complete(`# ${firstTitles[props.id]}\n# ${lab.note}\n${code()}`)
  }
  function check() {
    const error = lab.check()
    setFeedback(error)
    setDone(!error)
    if (!error) focusTop()
  }
  function demo() {
    setHint(true)
    setFeedback('')
    props.coach?.help('demo')
    lab.demo()
  }
  return (
    <div class="fl-lab" data-id={props.id} data-lab={props.id} tabindex={-1} ref={root}>
      <Show
        when={done()}
        fallback={
          <>
            <LabPage>
              <p class="fl-task">{lab.task}</p>
              <div class="fl-board" onClick={(e) => {
                const button = (e.target as Element).closest('button')
                if (!lab.answer && button && !button.matches('.fl-options [aria-pressed=true]')) setFeedback('')
              }} onInput={() => setFeedback('')}>
                {lab.view()}
              </div>
            </LabPage>
            <LabReply class="fl-feedback" message={feedback() || (hint() ? 'hint' : '')}>
              <Show when={feedback() || hint()}>
                <p>
                  <strong>GPT酱</strong>　{feedback() || props.coach?.prompt || lab.hint}
                </p>
              </Show>
              <Show when={hint() && !!props.coach}>
                <details class="review-hint">
                  <summary>再说一点</summary>
                  {lab.hint}
                </details>
              </Show>
            </LabReply>
            <div class="fl-footer">
              <button
                class="fl-quiet"
                type="button"
                aria-expanded={hint() ? 'true' : 'false'}
                {...hintKey}
                onClick={() => {
                  if (!hint()) props.coach?.help('hint')
                  setHint((h) => !h)
                  setFeedback('')
                }}
              >
                {hint() ? '收起提示' : '看提示'}
              </button>
              <button type="button" disabled={busy()} onClick={demo}>
                请她示范
              </button>
              <button class="fl-confirm" type="button" {...confirmKey} disabled={busy()} onClick={check}>
                检查结果
              </button>
            </div>
          </>
        }
      >
        <LabPage>
          <div class="fl-result" role="status">
            {lab.imprint ? lab.imprint(!!props.motion) : <>
              <small>实验完成</small>
              <strong>{lab.result()}</strong>
            </>}
          </div>
          <p class="fl-task">{lab.note}</p>
          {props.coach?.recap()}
          <div class="fl-script">
            <small>实验手账　·　Python</small>
            <CodeSheet source={code()} />
          </div>
        </LabPage>
        <div class="fl-footer">
          <button
            type="button"
            class="fl-quiet"
            onClick={() => {
              setDone(false)
              focusTop()
            }}
          >
            再试一试
          </button>
          <button type="button" class="fl-confirm" {...confirmKey} onClick={write}>
            收进手账
          </button>
        </div>
      </Show>
    </div>
  )
}

export function FirstLab(props: Props) {
  return (
    <Show when={props.id} keyed>
      {(id) => <Exercise id={id} coach={props.coach} complete={props.complete} motion={props.motion} />}
    </Show>
  )
}
