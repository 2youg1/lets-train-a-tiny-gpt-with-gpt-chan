// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { asset } from '../media'
import './perforation.css'

function Scissors() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round">
      {[false, true].map((left) => (
        <g transform={left ? 'translate(40) scale(-1 1)' : undefined}>
          <path d="M15 27 30 4Q23 7 19 17L13 26" fill="currentColor" stroke-width="1.2" />
          <ellipse cx="11.7" cy="30" rx="4.5" ry="5.5" transform="rotate(26 11.7 30)" stroke-width="2.5"/>
        </g>
      ))}
      <circle cx="20" cy="18" r="2.3" fill="#60352b" stroke-width="1.4" />
    </svg>
  )
}

export function PaperStrip(p: { text: string; cuts: number[]; toggle: (i: number) => void; parts: string[] }) {
  const chars = [...p.text]
  const seam = (i: number) => p.cuts.includes(i)
  const keys: HTMLButtonElement[] = []
  const count = chars.length - 1
  function move(e: KeyboardEvent, i: number) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const n = e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowRight' ? i + 1 :
      e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : null
    if (n === null) return
    e.preventDefault()
    keys[(n + count) % count].focus()
  }
  return (
    <div class="cutting-mat" style={{ '--desk': 'url("' + asset('/art/writetop.webp') + '")' }}>
      <div class="fl-cuts" role="group" aria-label={p.text + ' 左右键选缝，空格剪开或接回。'}>
        {chars.map((ch, i) => (
          <div class="cut-square" data-start={String(i > 0 && seam(i - 1))}
            data-end={String(seam(i))} data-single={String((!i || seam(i - 1)) && (i === count || seam(i)))}>
            <span aria-hidden="true">{ch}</span>
            {i < count &&
              <button ref={(el) => { keys[i] = el }} type="button" data-contact="snip"
                title={seam(i) ? '接回' : '剪开'}
                aria-label={'在「' + ch + '」后切分'} aria-pressed={seam(i) ? 'true' : 'false'}
                onKeyDown={(e) => move(e, i)} onClick={() => p.toggle(i)}>
                <i aria-hidden="true"><Scissors /></i>
              </button>}
          </div>
        ))}
      </div>
      <div class="cut-sorting" role="status" aria-atomic="true">
        <span>{p.parts.length} 片</span>
        <strong>{p.parts.join('｜')}</strong>
      </div>
    </div>
  )
}

export function ReturnTickets(p: { text: string; vocab: string[]; ids: number[]; pick: (i: number, n: number) => void }) {
  const [printed, show] = createSignal(false)
  const chars = [...p.text]
  const stamps: HTMLButtonElement[][] = chars.map(() => [])
  const value = (i: number) => p.vocab[p.ids[i]]
  const verdict = (i: number) => !value(i) ? 'empty' : chars[i] === value(i) ? 'same' : 'different'
  function key(e: KeyboardEvent, i: number, n: number) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const pos = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key)
    const digit = /^[0-2]$/.test(e.key) ? Number(e.key) : -1
    if (pos < 0 && digit < 0) return
    e.preventDefault()
    if (digit >= 0) {
      if (!e.repeat) {
        stamps[i][digit].click()
        const next = (i + 1) % 3
        stamps[next][Math.max(0, p.ids[next])].focus()
      }
      return
    }
    const vertical = stamps[0][1].offsetTop !== stamps[0][0].offsetTop
    const within = vertical === (pos >= 2)
    const shift = pos % 2 ? 1 : 2
    stamps[within ? i : (i + shift) % 3][within ? (n + shift) % 3 : n].focus()
  }
  return (
    <div class="punch-desk">
      <div class="punch-index" aria-label="字表">
        <b>字表</b>
        {p.vocab.map((word, n) => <span>{n}<i>号</i>　{word}</span>)}
      </div>
      <div class="punch-tickets" data-printed={String(printed())}>
        <img src={asset('/art/tickets.webp')} alt="" onLoad={() => show(true)} onError={() => show(false)} />
        {chars.map((ch) => <span aria-hidden="true">{ch}</span>)}
      </div>
      <div class="punch-roll">
        {chars.map((ch, i) => (
          <div class="punch-seat" data-mark={verdict(i)}>
            <div class="fl-options" role="group" aria-label={ch + ' 的 ID，可按数字 0、1、2'}>
              {p.vocab.map((word, n) => (
                <button type="button" ref={(el) => { stamps[i][n] = el }} data-contact="punch"
                  aria-label={ch + ' 选 ' + n + ' 号，读回' + word}
                  aria-pressed={p.ids[i] === n ? 'true' : 'false'}
                  onClick={() => p.pick(i, n)} onKeyDown={(e) => key(e, i, n)}>
                  {n}
                </button>
              ))}
            </div>
            <div class="punch-return" aria-hidden="true">
              {value(i) || '□'}<i>{!value(i) ? '' : chars[i] === value(i) ? '✓' : '≠'}</i>
            </div>
          </div>
        ))}
      </div>
      <output class="punch-receipt">
        {p.ids.map((n) => n < 0 ? '?' : n).join(' · ')}　→　{chars.map((_, i) => value(i) || '□').join('')}
      </output>
    </div>
  )
}
