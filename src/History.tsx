// SPDX-License-Identifier: MPL-2.0
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js'
import { chapter, route, say, section, source, speaker, type Mark, type Slot } from './book'
import { Icon } from './icons'
import './history.css'

type ReturnProps = { previous: Slot | null; restore: (s: Slot) => void }
export function ReturnPoint(p: ReturnProps & { compact?: boolean }) {
  return (
    <Show when={p.previous}>
      {(slot) => {
        const location = () => {
          const m = slot().mark
          const episode = route.extra(m)?.episode
          const name = episode ? '失物簿 · ' + episode.title : section(m.c) + ' · ' + chapter(m).title
          return name + '　第 ' + (route.ordinal(m) + 1) + ' 句'
        }
        return (
          <button class="return-point" title={location()} onClick={() => p.restore(slot())}>
            <Icon name="log" />回到刚才
            <Show when={!p.compact}><small>{location()}</small></Show>
          </button>
        )
      }}
    </Show>
  )
}

// A whole reading session can contain over five thousand lines. Search the
// full transcript, but only lay out the part the reader has actually reached.
const batchSize = 64
export function History(p: ReturnProps & { log: Mark[]; rewind: (i: number) => void }) {
  const [query, setQuery] = createSignal('')
  const [choices, setChoices] = createSignal(false)
  const [limit, setLimit] = createSignal(batchSize)
  const rows = p.log.map((m, index) => {
    const { text, handset } = say(m)
    const who = speaker(m)
    const answer = m.choice != null && !m.echo ? source(m).choices?.[m.choice]?.text : undefined
    // The very first entry of a truncated/imported save may be the reply.
    // Never invent a missing question or jump to an unrelated preceding line.
    const prev = p.log[index - 1]
    const question = answer && prev?.c === m.c && prev.i === m.i && !prev.echo && prev.choice == null
      ? say(prev).text : undefined
    const search = [who, text, handset, answer].join(' ').toLowerCase()
    return { index, text, handset, who, answer, question, search }
  })
  const term = createMemo(() => query().trim().toLowerCase())
  const matches = createMemo(() => {
    const q = term()
    const only = choices()
    return !q && !only ? rows : rows.filter((r) =>
      (!only || r.answer) && (!q || r.search.includes(q) || (only && r.question?.toLowerCase().includes(q))))
  })
  const visible = createMemo(() => matches().slice(-limit()))
  const remaining = () => matches().length - visible().length
  const highlight = (text: string) => {
    const q = term()
    if (!q || !text.toLowerCase().includes(q)) return text
    const literal = q.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&')
    return text.split(new RegExp('(' + literal + ')', 'gi')).map((s, i) => i % 2 ? <mark>{s}</mark> : s)
  }

  let tools!: HTMLDivElement, body!: HTMLElement
  let pending = 0
  function latest(clear = true) {
    if (clear) {
      setQuery('')
      setChoices(false)
    }
    setLimit(batchSize)
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(() => {
      if (body?.isConnected) body.scrollTop = body.scrollHeight
      pending = 0
    })
  }
  function earlier() {
    if (pending || !remaining()) return
    const height = body.scrollHeight
    setLimit((n) => n + batchSize)
    pending = requestAnimationFrame(() => {
      if (body.isConnected) body.scrollTop += body.scrollHeight - height
      pending = 0
    })
  }
  createEffect(
    () => true,
    () => {
      body = tools.closest<HTMLElement>('.panel-body')!
      let last = body.scrollTop
      function scroll() {
        if (body.scrollTop < last && body.scrollTop < 120) earlier()
        last = body.scrollTop
      }
      body.addEventListener('scroll', scroll)
      return () => {
        cancelAnimationFrame(pending)
        body.removeEventListener('scroll', scroll)
      }
    },
  )
  return (
    <>
      <div class="log-tools" ref={tools}>
        <label>
          <input type="search" placeholder="搜索角色或对白" aria-label="搜索回看" maxlength={100}
            value={query()} onInput={(e) => { setQuery(e.currentTarget.value); latest(false) }} />
          <output aria-live="polite">{matches().length} {choices() ? '次' : '句'}</output>
        </label>
        <button aria-pressed={choices() ? 'true' : 'false'} onClick={() => {
          setChoices((v) => !v)
          latest(false)
        }}>只看选择</button>
        <button onClick={() => latest()}>回到最新</button>
        <ReturnPoint {...p} compact />
      </div>
      <Show when={remaining() > 0}>
        <button class="older-lines" onClick={earlier}>再往前翻　·　还有 {remaining()} 句</button>
      </Show>
      <div class="history">
        <Show when={!remaining() && matches().length}>
          <p>{choices() ? '选「重新选择」回到当时的问题。' : '点对白可以回到那一句。'}用「回到刚才」可返回原处。</p>
        </Show>
        <Show when={!matches().length}>
          <p>{choices() && !term() ? '这段回看里还没有做过选择。' : '没有找到这句话。试试角色名或更短的词。'}</p>
        </Show>
        <For each={visible()}>
          {({ index, text, who, handset, answer, question }) => (
            <>
              <Show when={choices() && question}>
                <button class="ask-again" onClick={() => p.rewind(index - 1)}>
                  <span>重新选择</span>
                  <div>{highlight(question!)}</div>
                </button>
              </Show>
              <Show when={answer}>
                <div class="my-answer"><span>我</span><div>{highlight(answer!)}</div></div>
              </Show>
              <button aria-current={index === rows.length - 1 ? 'true' : undefined}
                onClick={() => p.rewind(index)}>
                <span>{highlight(who)}</span>
                <div><Show when={handset}><small>等车小程序　{highlight(handset!)}</small></Show>{highlight(text)}</div>
              </button>
            </>
          )}
        </For>
      </div>
    </>
  )
}
