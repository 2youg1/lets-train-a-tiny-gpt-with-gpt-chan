// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show, untrack } from 'solid-js'
import { parseStack, presets, type FontKey, type FontPreferences } from './fonts'

type LocalWindow = Window & { queryLocalFonts?: () => Promise<{ family: string }[]> }

export function FontPicker(p: {
  prefs: FontPreferences
  change: (next: Partial<FontPreferences>) => void
}) {
  const [families, setFamilies] = createSignal<string[]>([])
  const [note, setNote] = createSignal('')
  const [loading, setLoading] = createSignal(false)
  const local = window as LocalWindow
  const canList = typeof local.queryLocalFonts === 'function'
  async function list() {
    if (!local.queryLocalFonts || loading()) return
    setLoading(true)
    try {
      const fonts = await local.queryLocalFonts()
      const names = [...new Set(fonts.map((font) => font.family))].filter((name) => parseStack(name)?.length === 1)
      setFamilies(names.sort((a, b) => a.localeCompare(b, 'zh-CN')))
      setNote(names.length ? '已找到 ' + names.length + ' 种字体，可在自定义栏输入名称搜索。' : '未找到字体，请手动输入。')
    } catch {
      setNote('未能读取本机字体。可以手动输入字体名，或使用浏览器字体。')
    } finally {
      setLoading(false)
    }
  }

  function field(key: FontKey, label: string) {
    const custom = () => p.prefs[key].startsWith('custom:')
    // Keep incomplete stacks (e.g. a trailing comma) editable without saving invalid CSS.
    const [draft, setDraft] = createSignal(untrack(() => custom() ? p.prefs[key].slice(7) : ''))
    const invalid = () => parseStack(draft()) === null
    return (
      <div class="font-field">
        <label>
          {label}
          <select
            aria-label={label}
            value={custom() ? 'custom:' : p.prefs[key]}
            onChange={(e) => {
              setDraft('')
              p.change({ [key]: e.currentTarget.value })
            }}
          >
            <Show when={key === 'readingFont'}>
              <option value="follow">跟随界面字体</option>
            </Show>
            <For each={Object.entries(presets)}>
              {([value, name]) => <option value={value}>{name}</option>}
            </For>
            <option value="custom:">本机字体 / 自定义字体栈</option>
          </select>
        </label>
        <Show when={custom()}>
          <input
            aria-label={label + '自定义字体栈'}
            list="local-fonts"
            type="text"
            spellcheck="false"
            autocomplete="off"
            placeholder="Maple Mono, 更纱等宽 SC"
            maxlength={240}
            value={draft()}
            aria-invalid={invalid() ? 'true' : 'false'}
            onInput={(e) => {
              const text = e.currentTarget.value
              setDraft(text)
              if (parseStack(text)) p.change({ [key]: 'custom:' + text })
            }}
          />
          <Show when={invalid()}>
            <p role="alert">请用逗号分隔字体名称。暂时保留上次有效的选择。</p>
          </Show>
        </Show>
      </div>
    )
  }
  return (
    <div class="font-picker">
      {field('uiFont', '界面字体')}
      {field('readingFont', '正文字体')}
      {field('codeFont', '代码字体')}
      <datalist id="local-fonts">
        <For each={families()}>{(family) => <option value={family} />}</For>
      </datalist>
      <div class="font-access">
        <Show when={canList}>
          <button class="font-action" disabled={loading()} onClick={list}>
            {loading() ? '读取中…' : '读取本机字体'}
          </button>
        </Show>
        <p role="status">
          {note() || (canList
            ? '选择「本机字体 / 自定义字体栈」即可输入，用逗号分隔。'
            : '此浏览器无法列出本机字体。可选「本机字体 / 自定义字体栈」手动输入。')}
        </p>
      </div>
    </div>
  )
}
