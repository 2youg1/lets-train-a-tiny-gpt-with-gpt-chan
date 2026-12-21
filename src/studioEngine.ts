// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
// Only the first manual run loads CPython. Each run gets a fresh isolated interpreter.
const files = [
  'pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json',
]
export type RunState = 'ready' | 'loading' | 'running' | 'done' | 'error' | 'stopped'
type Notify = (state: RunState, text: string) => void

type Runtime = { workerSource: string; assets: Record<string, ArrayBuffer> }
export function createPythonRunner() {
  // The game server may revalidate files every time. Keep a single copy until
  // the studio closes so subsequent practice runs don't repeat a 13 MB request.
  let runtime: Runtime | undefined
  async function load(signal: AbortSignal) {
    if (runtime) return runtime
    const get = async (path: string) => {
      const response = await fetch(asset('/python/' + path), { signal })
      if (!response.ok) throw new Error(path)
      return response
    }
    const [workerSource, ...bytes] = await Promise.all([
      get('runner.mjs').then(r => r.text()),
      ...files.map(file => get('runtime/' + file).then(r => r.arrayBuffer())),
    ])
    const assets = Object.fromEntries(files.map((file, index) => [file, bytes[index]]))
    return runtime = { workerSource, assets }
  }
  return (source: string, notify: Notify) => executePython(source, notify, load)
}

function executePython(source: string, notify: Notify, load: (signal: AbortSignal) => Promise<Runtime>) {
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.title = 'Python 练习环境'
  frame.setAttribute('sandbox', 'allow-scripts')
  const { port1, port2 } = new MessageChannel()
  const controller = new AbortController()
  const timeout = (message: string, ms: number) =>
    window.setTimeout(() => finish('error', message), ms)
  let timer = timeout('解释器加载超时，请检查连接后重试。', 60000)
  const close = () => {
    window.clearTimeout(timer)
    controller.abort()
    port1.postMessage('stop')
    port1.close()
    frame.remove()
  }
  function finish(state: RunState, message: string) {
    if (controller.signal.aborted) return
    close()
    notify(state, message)
  }
  port1.onmessage = ({ data }) => {
    if (controller.signal.aborted) return
    if (data?.type === 'running') {
      window.clearTimeout(timer)
      timer = timeout('已运行 10 秒，先停一下。检查循环是否有退出条件吧。', 10000)
      notify('running', '正在计算…')
    } else if (data?.type === 'done' || data?.type === 'error') {
      const message = typeof data.message === 'string' ? data.message.slice(0, 16000) : ''
      finish(data.type, message.trim() ? message : '已运行。想看看结果的话，试试 print()。')
    }
  }
  frame.onload = async () => {
    try {
      const { workerSource, assets } = await load(controller.signal)
      if (controller.signal.aborted) return
      // Opaque frame origins require '*'. Only this frame receives the one-shot port.
      frame.contentWindow?.postMessage({ workerSource, assets, source }, '*', [port2])
    } catch {
      finish('error', '读取本地 Python 环境失败，请重新连接游戏后再试。')
    }
  }
  frame.onerror = () => finish('error', '无法打开 Python 练习环境。')
  frame.src = asset('/python/frame.html')
  document.body.appendChild(frame)
  notify('loading', '正在载入本地 Python 环境…')
  return close
}
