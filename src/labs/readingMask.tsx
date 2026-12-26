// SPDX-License-Identifier: MPL-2.0
import { asset } from '../media'
import './readingMask.css'

export function ReadingMask(p: {
  text: string[]; hidden: number[]; row: number; mark: number
  inspect: (i: number) => void; toggle: (cell: number) => void
}) {
  const cells: HTMLButtonElement[] = []
  const visible = () => p.text.filter((_, j) => !p.hidden.includes(p.row * 4 + j)).join('')
  function move(e: KeyboardEvent, r: number, c: number) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    const key = e.key
    if (key === 'ArrowUp') r--
    else if (key === 'ArrowDown') r++
    else if (key === 'ArrowLeft') c--
    else if (key === 'ArrowRight') c++
    else return
    e.preventDefault()
    cells[(r + 4) % 4 * 4 + (c + 4) % 4].focus()
  }
  return (
    <div class="mask-frame">
      <div class="mask-page" style={{ '--paper': 'url("' + asset('/art/fourhands.webp') + '")' }}>
        <div class="fl-mask" role="group" aria-label="行是读到的字，列是可见的字。方向键移格，空格开合。">
          <div class="mask-columns" aria-hidden="true">
            <span>↓</span>{p.text.map(ch => <span>{ch}</span>)}
          </div>
          {p.text.map((ch, i) => (
            <div class="mask-line" data-active={String(p.row === i)}>
              <span>{ch}</span>
              {p.text.map((col, j) => {
                const n = i * 4 + j
                return (
                  <button type="button" ref={el => {cells[n] = el}}
                    aria-pressed={p.hidden.includes(n) ? 'true' : 'false'}
                    aria-label={'读到' + ch + '时遮住' + col}
                    data-current={String(i === j)} data-mark={String(p.mark === n)}
                    onPointerEnter={() => p.inspect(i)} onFocus={() => p.inspect(i)}
                    onKeyDown={e => move(e, i, j)} onClick={() => { p.inspect(i); p.toggle(n) }}>
                    <span>{col}</span>
                    <i aria-hidden="true">×</i>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div class="mask-readout">
        <span>读到「{p.text[p.row]}」</span>
        <strong role="status" aria-atomic="true">看见　{visible() || '全遮住了'}</strong>
        <span>已遮 {p.hidden.length} 格</span>
      </div>
    </div>
  )
}
