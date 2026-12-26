// SPDX-License-Identifier: MPL-2.0
import { CodeSheet } from '../CodeSheet'
import { LabPage, LabReply, readFromTop, hintKey, confirmKey } from './LabPage'
import type { Coach } from '../Learning'
import { createSignal, Show } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { stack, trie, hash } from './bonusWords'
import { heap, dag } from './bonusNumbers'
import './first.css'
import './bonus.css'

export type SideStory = {
  opening: string
  purpose: string
  board: () => JSX.Element
  hint: () => string
  demo: () => void
  solved: () => boolean
  answer: string
  lesson: string
  ending: string
  code: string
}
export type Feedback = (message: string) => void
type Props = { coach?: Coach; id: string; complete: (code: string) => void }
const lessons: Record<string, (respond: Feedback) => SideStory> = {
  'bonus-stack': stack,
  'bonus-trie': trie,
  'bonus-heap': heap,
  'bonus-dag': dag,
  'bonus-hash': hash,
}
export const bonusTitles: Record<string, string> = {
  'bonus-stack': '栈 · 撤回未寄出的信',
  'bonus-trie': '前缀树 · 雨夜茶馆',
  'bonus-heap': '最小堆 · 留下三滴雨',
  'bonus-dag': '计算图 · 两路回声',
  'bonus-hash': '哈希表 · 共用一个抽屉',
}

function Scene(props: Props & { restart: () => void }) {
  const [feedback, setFeedback] = createSignal('')
  const [review, setReview] = createSignal(false)
  let root!: HTMLDivElement
  const task = lessons[props.id](setFeedback)
  return (
    <div class="fl-lab bonus-lab" data-id={props.id} ref={root} tabindex={-1}>
      <Show
        when={review()}
        fallback={
          <>
            <LabPage>
              <p class="bonus-story">
                <em>GPT酱</em>　{task.opening}
              </p>
              <p class="fl-task">{task.purpose}</p>
              <fieldset class="fl-board bonus-board" disabled={task.solved()}>
                {task.board()}
              </fieldset>
            </LabPage>
            <LabReply class="fl-feedback" message={task.solved() ? task.answer : feedback()}>
              <Show when={feedback() || task.solved()}>
                <p>
                  <strong>GPT酱</strong>　{task.solved() ? task.answer : feedback()}
                </p>
              </Show>
            </LabReply>
            <div class="fl-footer">
              <button type="button" class="fl-quiet" onClick={props.restart}>
                从头来
              </button>
              <Show
                when={!task.solved()}
                fallback={
                  <button
                    type="button"
                    class="fl-confirm"
                    {...confirmKey}
                    onClick={() => {
                      setReview(true)
                      readFromTop(root)
                    }}
                  >
                    翻开手记
                  </button>
                }
              >
                <button
                  type="button"
                  {...hintKey}
                  onClick={() => {
                    props.coach?.help('hint')
                    setFeedback(task.hint())
                  }}
                >
                  看提示
                </button>
                <button
                  type="button"
                  class="fl-confirm"
                  onClick={() => {
                    props.coach?.help('demo')
                    task.demo()
                  }}
                >
                  示范一步
                </button>
              </Show>
            </div>
          </>
        }
      >
        <LabPage>
          <div class="fl-result" role="status">
            <small>实验完成</small>
            <strong>{task.answer}</strong>
          </div>
          <p class="fl-task">{task.lesson}</p>
          {props.coach?.recap()}
          <div class="fl-script">
            <small>实验手账　·　可复制到练习本运行</small>
            <CodeSheet source={task.code} />
          </div>
          <p class="bonus-story">
            <em>GPT酱</em>　{task.ending}
          </p>
        </LabPage>
        <div class="fl-footer">
          <button type="button" class="fl-quiet" onClick={props.restart}>
            再试一试
          </button>
          <button type="button" class="fl-confirm" {...confirmKey} onClick={() => props.complete(task.code)}>
            收进手账
          </button>
        </div>
      </Show>
    </div>
  )
}

export function BonusLab(props: Props) {
  const [attempt, setAttempt] = createSignal(0)
  return (
    <Show keyed when={{ id: props.id, attempt: attempt() }}>
      {({ id }) => (
        <Scene
          id={id}
          coach={props.coach}
          complete={props.complete}
          restart={() => setAttempt((n) => n + 1)}
        />
      )}
    </Show>
  )
}
