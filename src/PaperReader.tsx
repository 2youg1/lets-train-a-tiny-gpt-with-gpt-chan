// SPDX-License-Identifier: MPL-2.0
import { For, Show, createSignal } from 'solid-js'
import type { Copy } from './content/largePrint'
import './paperReader.css'

export function PaperReader(p: { copy: Copy; size: number; close: () => void }) {
  const [bigger, setBigger] = createSignal(false)
  const scale = () => Math.max(1, p.size / 100) * (bigger() ? 1.25 : 1)
  return (
    <>
      <article class="clear-page" style={{ '--copy-scale': String(scale()) }} aria-label={p.copy.title}>
        <header>
          <h3>{p.copy.title}</h3>
          <button aria-pressed={bigger() ? 'true' : 'false'} onClick={() => setBigger((v) => !v)}>
            {bigger() ? '还原' : '再放大'}
          </button>
        </header>
        <Show when={p.copy.heading}>
          <table aria-label={p.copy.title}>
            <thead>
              <tr>
                <For each={p.copy.heading}>{(name) => <th scope="col">{name}</th>}</For>
              </tr>
            </thead>
            <tbody>
              <For each={p.copy.rows}>
                {(row, i) => (
                  <tr data-circle={String(i() === p.copy.circled)}>
                    <th scope="row">{row[0]}</th>
                    <td>{row[1]}</td>
                    <td>
                      <span>{row[2]}</span>
                      <Show when={i() === p.copy.circled}>
                        <span class="circled-answer">已圈出</span>
                      </Show>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </Show>
        <Show when={p.copy.paths}>
          <dl>
            <For each={p.copy.paths}>
              {(entry) => (
                <div>
                  <dt>{entry.label}</dt>
                  <dd>{entry.body}</dd>
                </div>
              )}
            </For>
          </dl>
        </Show>
        <Show when={p.copy.aside}>
          <p>{p.copy.aside}</p>
        </Show>
      </article>
      <button class="fold-page" onClick={p.close}>
        合上，继续读
      </button>
    </>
  )
}
