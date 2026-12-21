// SPDX-License-Identifier: MPL-2.0
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js'
import type { Mark } from './book'
import { closeTo, lexicon, searchTerms } from './content/glossary'
import { drawings, clock, TermFigure } from './TermFigure'
import { Icon } from './icons'
import './glossary.css'

type Props = {
  mark?: Mark
  lab?: string
  task?: string
  query: string
  setQuery: (value: string) => void
  titles?: Record<string, string>
  back?: string
  open?: (id: string, name: string) => void
}
export function Glossary(p: Props) {
  let list!: HTMLElement, search!: HTMLInputElement
  const [expanded, fold] = createSignal('')
  const suggested = createMemo(() => closeTo(p.mark, p.lab, p.task))
  const results = createMemo(() => {
    if (p.query.trim()) return searchTerms(p.query)
    const first = suggested().items
    return first.concat(lexicon.filter((row) => !first.includes(row)))
  })
  function locate(name: string, graph = false) {
    const item = [...list.querySelectorAll<HTMLElement>('article')].find((el) => el.dataset.term === name)
    if (!item) return
    const graphOnly = graph && list.clientHeight < 344
    const first = graphOnly
      ? (item.querySelector('.term-figure') ?? item)
      : graph
        ? (item.querySelector('.term-illustrate') ?? item)
        : item
    const offset = first.getBoundingClientRect().top - list.getBoundingClientRect().top
    list.scrollTop += offset - (graph ? 6 : 0)
  }
  function find(word: string) {
    p.setQuery(word)
    fold('')
    list.scrollTop = 0
  }
  function toggle(name: string) {
    const show = expanded() !== name
    fold(show ? name : '')
    requestAnimationFrame(() => {
      if (list?.isConnected) locate(name, show)
    })
  }
  createEffect(
    () => p.back,
    (name) => {
      if (!name) return
      requestAnimationFrame(() => {
        if (list?.isConnected) locate(name)
      })
    },
  )
  return (
    <div class="glossary">
      <div class="term-search">
        <input
          ref={search}
          aria-label="搜索术语"
          type="search"
          maxlength={128}
          spellcheck={false}
          autocomplete="off"
          placeholder="搜中文、英文或缩写"
          value={p.query}
          onInput={(e) => find(e.currentTarget.value)}
        />
        <Show when={p.query.length}>
          <button
            type="button"
            onClick={() => {
              find('')
              search.focus({ preventScroll: true })
            }}
          >
            清空
          </button>
        </Show>
        <span aria-live="polite">
          {results().length} / {lexicon.length}
        </span>
      </div>
      <Show when={!p.query.trim() && suggested().items.length}>
        <div class="term-near">
          <span>{suggested().label}</span>
          <For each={suggested().items}>
            {([name]) => (
              <button type="button" onClick={() => find(name)}>
                {name}
              </button>
            )}
          </For>
        </div>
      </Show>
      <section ref={list} class="term-list" aria-label="术语解释" tabindex={0}>
        <For each={results()} fallback={<p>还没找到这个词。试试「梯度」或「KV」。</p>}>
          {([term, alias, note, id]) => (
            <article data-term={term}>
              <h3>
                {term}
                <Show when={alias !== term}>
                  <small>{alias}</small>
                </Show>
              </h3>
              <p>{note}</p>
              <div class="term-links">
                <Show when={term === clock || drawings.has(term)}>
                  <button
                    type="button"
                    class="term-illustrate"
                    aria-expanded={expanded() === term ? 'true' : 'false'}
                    onClick={() => toggle(term)}
                  >
                    <Icon name="book" />
                    {expanded() === term ? '收起图解' : '动手试一试'}
                  </button>
                </Show>
                <Show when={id && p.open && p.titles?.[id]}>
                  <button type="button" class="term-practice" onClick={() => p.open?.(id, term)}>
                    <span>相关实验</span>
                    <span>{p.titles?.[id]}</span>
                    <Icon name="next" />
                  </button>
                </Show>
              </div>
              <Show when={expanded() === term}>
                <TermFigure name={term} />
              </Show>
            </article>
          )}
        </For>
      </section>
    </div>
  )
}
