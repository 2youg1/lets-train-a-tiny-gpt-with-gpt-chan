// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
import { createSignal, For, onCleanup, untrack } from 'solid-js'
import { Flourish, Icon } from './icons'
export const menu = [
  ['开始故事', 'START', 'start'],
  ['继续故事', 'LOAD', 'load'],
  ['章节选择', 'CHAPTER', 'chapters'],
  ['自由研究', 'LAB', 'library'],
  ['特别鉴赏', 'EXTRA', 'extra'],
  ['系统设置', 'CONFIG', 'prefs'],
] as const
export type Entry = (typeof menu)[number][2]
export function Title(p: { enter: (entry: Entry) => void; replay: boolean; hasSave: boolean }) {
  const [aim, setAim] = createSignal(untrack(() => (p.hasSave ? 1 : 0)))
  function keys(e: KeyboardEvent) {
    if (document.querySelector('[role=dialog]')) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const i = (aim() + (e.key === 'ArrowUp' ? -1 : 1) + menu.length) % menu.length
      setAim(i)
      document.querySelectorAll<HTMLButtonElement>('.routes button')[i]?.focus()
    } else if (e.key === 'Enter' && document.activeElement === document.body) p.enter(menu[aim()][2])
  }
  window.addEventListener('keydown', keys)
  onCleanup(() => window.removeEventListener('keydown', keys))
  return (
    <div class="title-ui">
      <div class="main-title">
        <h1>
          <img class="logo" alt="来和GPT酱训练小GPT吧！" src={asset('/title.svg')} />
        </h1>
        <div class="eng-title">
          <i />
          Let’s Train a Tiny GPT with GPT-chan!
          <i />
        </div>
        <nav class="routes" aria-label="主菜单">
          <For each={menu}>
            {([title, en, key], i) => (
              <button
                class={aim() === i() ? 'highlight' : ''}
                onPointerMove={() => setAim(i())}
                onFocus={() => setAim(i())}
                onClick={() => p.enter(key)}
              >
                <Flourish />
                <b>{key === 'start' && p.replay ? '重逢之夜' : title}</b>
                <span>{key === 'load' && !p.hasSave ? '可导入' : en}</span>
                <Icon name="star" />
              </button>
            )}
          </For>
        </nav>
      </div>
      <button class="colophon" onClick={() => p.enter('extra')}>
        <Icon name="star" /> 星见天文台 <i /> RAINTRAIN
      </button>
    </div>
  )
}
