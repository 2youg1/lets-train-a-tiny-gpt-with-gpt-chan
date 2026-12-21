// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import './codeSheet.css'

// The notebook may have come from another player. Colour the notation as
// plain text, never HTML, and never evaluate a line to render the handout.
const keywords = new Set(
  'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield'.split(
    ' ',
  ),
)
const builtin = new Set(
  'abs bool dict enumerate float int len list map max min print range round set sorted str sum tuple zip'.split(
    ' ',
  ),
)
type Tone = 'word' | 'builtin' | 'number' | 'string' | 'comment' | ''
function add(parent: HTMLElement, tone: Tone, text: string) {
  if (!tone) return parent.append(text)
  const s = document.createElement('span')
  s.dataset.py = tone
  // Move a short string or literal to the next visual row as one unit.
  // Longer strings can still wrap on the narrowest supported phone.
  if (
    (tone === 'number' || tone === 'string') &&
    text.replace(/[^\x20-\x7e]/g, 'xx').length <= 14 &&
    !text.includes('\t')
  )
    s.dataset.atom = ''
  s.textContent = text
  parent.append(s)
}
function paintRow(row: HTMLElement, text: string, triple: string) {
  // Colour is only a reading aid. All characters, even tabs, comments and
  // quotes in half-written programs, retain their original positions.
  const next = /#|["']|[A-Za-z_]\w*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/g
  let n = 0
  while (n < text.length) {
    if (triple) {
      const j = text.indexOf(triple, n)
      if (j === -1) {
        add(row, 'string', text.slice(n))
        return triple
      }
      add(row, 'string', text.slice(n, j + 3))
      triple = ''
      n = j + 3
      continue
    }
    next.lastIndex = n
    const match = next.exec(text)
    if (!match) {
      row.append(text.slice(n))
      break
    }
    if (match.index > n) row.append(text.slice(n, match.index))
    n = next.lastIndex
    const token = match[0]
    if (token === '#') {
      add(row, 'comment', text.slice(match.index))
      break
    }
    if (token === '"' || token === "'") {
      if (text.startsWith(token.repeat(3), match.index)) {
        triple = token.repeat(3)
        add(row, 'string', triple)
        n += 2
      } else {
        while (n < text.length) {
          const c = text[n++]
          if (c === token) break
          if (c === '\\') n++
        }
        add(row, 'string', text.slice(match.index, n))
      }
    } else
      add(
        row,
        keywords.has(token) ? 'word' : builtin.has(token) ? 'builtin' : /^[0-9.]/.test(token) ? 'number' : '',
        token,
      )
  }
  return triple
}
function sourceRows(target: HTMLElement, code: string) {
  const rows = code.split('\n')
  const fragment = document.createDocumentFragment()
  let triple = ''
  // Avoid generating thousands of controls for an unusually long imported note.
  if (rows.length > 2000) {
    target.textContent = code
    target.dataset.plain = 'true'
    return
  }
  delete target.dataset.plain
  rows.forEach((text, i) => {
    if (i) fragment.append('\n')
    const row = document.createElement('span')
    row.className = 'py-row'
    row.dataset.line = String(i + 1)
    const indent = text.match(/^\s*/)?.[0].replaceAll('\t', '    ').length ?? 0
    row.style.setProperty('--indent', Math.min(8, indent) + 'ch')
    triple = paintRow(row, text, triple)
    fragment.append(row)
  })
  target.style.setProperty('--gutter', Math.max(2, String(rows.length).length) + 1.5 + 'ch')
  target.replaceChildren(fragment)
}

export function CodeSheet(props: { source: string; notebook?: boolean; preview?: boolean }) {
  let code!: HTMLElement, pre!: HTMLPreElement
  let timeout: number | undefined
  const [wrap, setWrap] = createSignal(!props.preview)
  const [status, setStatus] = createSignal('')
  const endOfWeights = () => {
    const block = props.source.match(/\nmatrices = unpack\("""\n([A-Za-z0-9+/=\n]{1000,})\n"""\)/)
    if (!block) return 0
    return props.source.slice(0, block.index! + block[0].length).split('\n').length + 1
  }
  function revealRun() {
    code
      .querySelector<HTMLElement>('[data-line="' + endOfWeights() + '"]')
      ?.scrollIntoView({ block: 'center' })
  }
  createEffect(
    () => props.source,
    (source) => {
      sourceRows(code, source)
      pre.scrollTop = 0
      pre.scrollLeft = 0
      setStatus('')
    },
  )
  onCleanup(() => clearTimeout(timeout))
  async function copy() {
    const value = props.source
    clearTimeout(timeout)
    let result = '已复制'
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      if (!code.isConnected || value !== props.source) return
      const selection = window.getSelection()
      selection?.selectAllChildren(code)
      result = selection?.toString() === value ? '已选中，请复制' : '请手动选择'
    }
    if (!code.isConnected || value !== props.source) return
    setStatus(result)
    timeout = window.setTimeout(() => setStatus(''), 3500)
  }
  return (
    <section class="code-sheet" data-wrap={String(wrap())} aria-label="Python 代码">
      <Show when={!props.preview}>
        <div class="code-tools">
          <button type="button" aria-pressed={wrap() ? 'true' : 'false'} onClick={() => setWrap((v) => !v)}>
            {wrap() ? '✓ 自动折行' : '自动折行'}
          </button>
          <button type="button" onClick={copy} aria-live="polite">
            {status() || '复制代码'}
          </button>
          <Show when={endOfWeights() > 0}>
            <button type="button" onClick={revealRun}>
              跳过参数 ↓
            </button>
          </Show>
        </div>
        <p class="code-guide">
          {wrap() ? '左侧是行号，弯箭头表示接上行。复制时保留原缩进。' : '每行按原样显示。左右滑动可查看长行。'}
        </p>
      </Show>
      <pre ref={pre} class={props.notebook ? 'studio-code' : ''} tabindex={0}>
        <code ref={code} />
      </pre>
    </section>
  )
}
