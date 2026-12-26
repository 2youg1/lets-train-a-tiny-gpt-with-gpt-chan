// SPDX-License-Identifier: MPL-2.0
import { CodeSheet } from './CodeSheet'
import { asset, download } from './media'
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js'
import { createPythonRunner, type RunState } from './studioEngine'
import { isTrainingNote, trainingInfo } from './labs/keepsake'
import type { Journal } from './book'
import { examples } from './studioExamples'
import './studio.css'

const draftKey = 'raintrain:python:1:'
const status = {
  ready: '准备就绪',
  loading: '载入中',
  running: '运行中',
  done: '已完成',
  error: '需要检查',
  stopped: '已停止',
}
function guidance(trace: string) {
  const tips = [
    ['ModuleNotFoundError', '这里只提供基础标准库。需要 PyTorch 的代码可以在电脑上运行。'],
    ['IndentationError', '看看行首的空格。循环或条件里的语句需要多缩进一级，同一层要对齐。'],
    ['SyntaxError', '检查提示行和上一行的符号。引号、括号要配对，if 和 for 语句末尾要加英文冒号。'],
    ['NameError', '先给变量赋值，再使用它。检查拼写和大小写。每次运行都会从第一行重新开始。'],
    ['IndexError', '下标从 0 开始。试试用 len() 看看列表或字符串究竟有多长。'],
    ['KeyError', '这个键还没放进字典里。试试用 in 检查它是否存在。'],
    ['ZeroDivisionError', '除数变成 0 了。检查分母，或在计算前用 if 排除这种情况。'],
    ['TypeError', '检查出错那行的数据类型。用 print(type(x)) 看看 x 当前是数字、字符串，还是别的类型。'],
    ['EOFError', '这里无法交互输入。可以把 input() 换成带引号的字符串。'],
  ]
  const last = trace.trimEnd().split('\n').pop() ?? ''
  return tips.find(([error]) => last.startsWith(error + ':'))?.[1]
}
function loadDraft(index: string, fallback: string) {
  try {
    return localStorage.getItem(draftKey + index) ?? fallback
  } catch {
    return fallback
  }
}
export function Studio(props: { codes: Record<string, string>; trainingNote?: string; journal: Journal }) {
  const [tab, setTab] = createSignal(0)
  const [example, setExample] = createSignal(0)
  const [drafts, setDrafts] = createSignal<Record<string, string>>({})
  const [local, setLocal] = createSignal(true)
  const [undo, setUndo] = createSignal<string | null>(null)
  const [state, setState] = createSignal<RunState>('ready')
  const [output, setOutput] = createSignal('')
  const [selected, setSelected] = createSignal('')
  const [model, setModel] = createSignal('')
  const titles = createMemo(() => Object.keys(props.codes))
  const title = () => selected() || titles()[0]
  // The notebook is indexed by translated titles. The model must come from
  // the original training slot, independent of its title and display order.
  const trained = createMemo(() => (isTrainingNote(props.trainingNote) ? props.trainingNote : undefined))
  const letters = createMemo(() => {
    const sources: [string, string | undefined][] = [
      ['第一封回信', props.journal.firstModel],
      ['最近一次', trained()],
      ['自动档', props.journal.auto?.model],
      ['快速档', props.journal.quick?.model],
      ...props.journal.saves.map((s, i): [string, string | undefined] => [
        '存档 ' + String(i + 1).padStart(2, '0'),
        s?.model,
      ]),
    ]
    const saved = new Map<
      string,
      { code: string; title: string; info: NonNullable<ReturnType<typeof trainingInfo>> }
    >()
    for (const [title, code] of sources) {
      if (!code) continue
      const existing = saved.get(code)
      if (existing) {
        existing.title += ' · ' + title
        continue
      }
      const info = trainingInfo(code)
      if (info) saved.set(code, { code, title, info })
    }
    return [...saved.values()]
  })
  const tip = createMemo(() => (state() === 'error' ? guidance(output()) : undefined))
  const practiceNotes = createMemo(() =>
    titles().filter((name) => !/\b(?:import|from) (?:torch|nanoGPT)\b|伪代码/.test(props.codes[name])),
  )
  const entry = createMemo(() => {
    const i = example()
    if (i < examples.length) return { ...examples[i], key: String(i) }
    const name = practiceNotes()[i - examples.length]
    return {
      key: 'note-' + name,
      code: props.codes[name],
      tip: '这条实验记录已复制到独立的练习页。修改不会影响手账原文。用「还原」可取回最新的实验记录。',
    }
  })
  const code = createMemo(() => drafts()[entry().key] ?? loadDraft(entry().key, entry().code))
  const noteDraft = () => entry().key.startsWith('note-') && code() !== entry().code
  function filename() {
    if (!entry().key.startsWith('note-')) return 'practice-' + String(example() + 1).padStart(2, '0') + '.py'
    if (isTrainingNote(code())) return 'raintrain.py'
    const slug = entry()
      .key.slice(5)
      .replace(/[^A-Za-z0-9\u3400-\u9fff]+/g, '-')
      .slice(0, 55)
    return (slug || 'raintrain') + (noteDraft() ? '-草稿' : '') + '.py'
  }
  const active = () => state() === 'loading' || state() === 'running'
  const lines = createMemo(() =>
    code()
      .split('\n')
      .map((_, i) => i + 1)
      .join('\n'),
  )
  const executePython = createPythonRunner()
  let numbers!: HTMLPreElement
  let cancel: (() => void) | undefined
  function stop() {
    if (!cancel) return
    cancel()
    cancel = undefined
    setState('stopped')
    setOutput('已结束这次练习，代码还在。')
  }
  onSettled(() => () => cancel?.())
  function run() {
    if (cancel || !code().trim()) return
    cancel = executePython(code(), (next, text) => {
      setState(next)
      setOutput(text)
      if (next === 'done' || next === 'error') cancel = undefined
    })
  }
  function edit(text: string) {
    setUndo(null)
    const key = entry().key
    setDrafts((previous) => ({ ...previous, [key]: text }))
    setState('ready')
    try {
      localStorage.setItem(draftKey + key, text)
      setLocal(true)
    } catch {
      setLocal(false)
    }
  }
  function changeExample(i: number) {
    setExample(i)
    setState('ready')
    setUndo(null)
    if (numbers?.isConnected) numbers.scrollTop = 0
  }
  function reset() {
    const before = code()
    const restored = undo()
    edit(restored ?? entry().code)
    if (restored === null) setUndo(before)
  }
  function hotkey(event: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) {
    if (event.isComposing || active()) return
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      run()
    } else if (event.key === 'Enter' && !event.shiftKey) {
      const box = event.currentTarget
      const row = box.value.slice(0, box.selectionStart).split('\n').pop() ?? ''
      const indent = row.match(/^\s*/)?.[0] ?? ''
      event.preventDefault()
      box.setRangeText(
        '\n' + indent + (row.trimEnd().endsWith(':') ? '    ' : ''),
        box.selectionStart,
        box.selectionEnd,
        'end',
      )
      edit(box.value)
    }
  }
  async function switchTab(i: number) {
    stop()
    setTab(i)
    if (i !== 2 || model()) return
    try {
      const response = await fetch(asset('/python/nanoGPT.py'))
      if (!response.ok) throw new Error()
      setModel(await response.text())
    } catch {
      setModel('暂时无法预览源码。请检查连接后重新打开自由研究。')
    }
  }
  const allNotes = () =>
    titles()
      .map((t) => '## ' + t + '\n\n' + props.codes[t])
      .join('\n\n')
  return (
    <div class="studio">
      <nav class="studio-nav" aria-label="自由研究内容">
        <button type="button" aria-pressed={tab() === 0 ? 'true' : 'false'} onClick={() => switchTab(0)}>
          练习本
        </button>
        <button type="button" aria-pressed={tab() === 1 ? 'true' : 'false'} onClick={() => switchTab(1)}>
          实验手账 <small>{titles().length}</small>
        </button>
        <button type="button" aria-pressed={tab() === 2 ? 'true' : 'false'} onClick={() => switchTab(2)}>
          我的 nanoGPT
        </button>
      </nav>
      <Show when={tab() === 0}>
        <div class="studio-tools">
          <select
            aria-label="选择 Python 示例"
            disabled={active()}
            value={example()}
            onChange={(e) => changeExample(Number(e.currentTarget.value))}
          >
            <For each={examples}>{(item, i) => <option value={i()}>{item.title}</option>}</For>
            <Show when={practiceNotes().length}>
              <optgroup label="实验手账">
                <For each={practiceNotes()}>
                  {(name, i) => <option value={examples.length + i()}>{name}</option>}
                </For>
              </optgroup>
            </Show>
          </select>
          <button
            type="button"
            disabled={active() || (undo() === null && code() === entry().code)}
            onClick={reset}
          >
            {undo() === null ? '还原' : '撤销还原'}
          </button>
          <button type="button" disabled={!code().trim()} onClick={() => download(filename(), code())}>
            下载 .py
          </button>
          <button
            type="button"
            class="studio-primary"
            disabled={!active() && !code().trim()}
            onClick={() => (active() ? stop() : run())}
          >
            {active() ? '■ 停止' : '▶ 运行'}
          </button>
        </div>
        <Show when={noteDraft()}>
          <p class="studio-draft" role="status">
            正在查看本机草稿，和最新收进手账的代码有差异。「下载
            .py」保存眼前的版本。点「还原」查看手账原文，之后还可以撤销。
          </p>
        </Show>
        <div class="studio-split">
          <div class="studio-editor">
            <pre ref={numbers} aria-hidden="true">
              {lines()}
            </pre>
            <textarea
              aria-label="Python 练习本"
              autocapitalize="off"
              autocomplete="off"
              spellcheck="false"
              wrap="off"
              maxlength={50000}
              placeholder="print('你好，白龙')"
              readonly={active()}
              value={code()}
              onInput={(e) => edit(e.currentTarget.value)}
              onKeyDown={hotkey}
              onScroll={(e) => {
                numbers.scrollTop = e.currentTarget.scrollTop
              }}
            />
          </div>
          <div class="studio-result" data-state={state()}>
            <div class="studio-status">
              {state() === 'ready' ? 'GPT酱的便笺' : '输出 · ' + status[state()]}
            </div>
            <div aria-live="polite">
              <Show when={state() !== 'ready'} fallback={<p>{entry().tip}</p>}>
                <pre>{output()}</pre>
                <Show when={tip()}>
                  <p>{tip()}</p>
                </Show>
              </Show>
            </div>
          </div>
        </div>
        <p class="studio-info">
          浏览器本地运行 Python，首次载入约 13 MB。支持基础标准库，未包含 PyTorch。
          {local() ? '草稿保存在此浏览器。' : '当前无法保存草稿，请及时下载。'}
          <span>Ctrl / ⌘ + Enter 运行</span>
        </p>
      </Show>
      <Show when={tab() === 1}>
        <Show
          when={titles().length > 0}
          fallback={
            <div class="studio-empty">
              <strong>第一张纸，留给雨夜的你。</strong>
              <p>完成剧情中的实验后，GPT酱会把替你写好的代码留在这里。</p>
              <button type="button" onClick={() => switchTab(0)}>
                先试试练习本
              </button>
            </div>
          }
        >
          <div class="studio-tools">
            <select
              aria-label="选择手账记录"
              value={title()}
              onChange={(e) => setSelected(e.currentTarget.value)}
            >
              <For each={titles()}>{(t) => <option value={t}>{t}</option>}</For>
            </select>
            <button type="button" onClick={() => download('白龙的实验手账.txt', allNotes())}>
              下载全部笔记
            </button>
            <Show when={practiceNotes().includes(title())}>
              <button
                type="button"
                class="studio-primary"
                onClick={() => {
                  changeExample(examples.length + practiceNotes().indexOf(title()))
                  switchTab(0)
                }}
              >
                在练习本打开
              </button>
            </Show>
          </div>
          <CodeSheet source={props.codes[title()] ?? ''} notebook />
          <p class="studio-info">部分笔记是实验片段或伪代码，需要结合剧情中的数据和上下文阅读。</p>
        </Show>
      </Show>
      <Show when={tab() === 2}>
        <Show
          when={trained()}
          fallback={
            <p class="studio-info">
              {props.trainingNote
                ? '手账里的训练记录格式不完整。原文仍在「实验手账」，重做「第一次训练」可生成新的模型文件。'
                : '在「自由研究 → 上篇」完成「第一次训练」，再把结果收进手账，就能在这里下载自己的模型。'}
            </p>
          }
        >
          {(script) => (
            <>
              <div class="studio-tools">
                <span>上篇终章 · 你亲手训练的模型</span>
                <button
                  class="studio-primary"
                  type="button"
                  onClick={() => download('raintrain.py', script())}
                >
                  下载 raintrain.py
                </button>
              </div>
              <p class="studio-info">
                上方下载的是最近一次收进手账的 2,280 个参数和续写程序。只需 Python
                标准库。也可从「实验手账」打开这次训练。
              </p>
            </>
          )}
        </Show>
        <Show when={letters().length}>
          <section class="studio-letters">
            <h3>回信</h3>
            <p class="studio-info">
              第一封会单独留下。故事里训练过的模型也会跟随本机存档，直到那个位置被覆盖。交换单个进度时不附带模型。
            </p>
            <For each={letters()}>
              {(letter, i) => (
                <article>
                  <div>
                    <small>{letter.title}</small>
                    <strong>{letter.info.sample}</strong>
                    <p>
                      「{letter.info.prompt}」起笔　·　{letter.info.steps} 步　·　温度{' '}
                      {letter.info.temperature}　·　种子 {letter.info.seed}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      download(
                        'raintrain-' + String(i() + 1).padStart(2, '0') + '-' + letter.info.steps + '.py',
                        letter.code,
                      )
                    }
                  >
                    取出这封
                  </button>
                </article>
              )}
            </For>
          </section>
        </Show>
        <div class="studio-tools">
          <span>进阶训练 · 自带语料 · CPU 可运行</span>
          <a class="studio-primary" href={asset('/python/nanoGPT.py')} download="nanoGPT.py">
            下载 nanoGPT.py
          </a>
        </div>
        <p class="studio-info">
          选修练习。下载后在带有 PyTorch 的电脑上运行 <code>python nanoGPT.py</code>
          ，观察训练、验证与生成。游戏通关无需安装。
        </p>
        <CodeSheet source={model() || '正在打开源码…'} notebook />
      </Show>
    </div>
  )
}
