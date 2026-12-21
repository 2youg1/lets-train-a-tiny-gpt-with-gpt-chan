// SPDX-License-Identifier: MPL-2.0
import { Show } from 'solid-js'
import type { Mark } from './book'
import { delivery } from './content/expertTray'
import { reel } from './direction'
import './gesture.css'

// One action, no hidden flag or timing test. A reader can lift the light by
// touch, click or use the usual keys. Autoplay and read skip keep working.
export function handAt(m: Mark) {
  if (m.echo || m.choice != null) return
  const r = reel(m)
  if (r === 2 && m.i === 124) return '把纸袋挪到膝上'
  if (r === 2 && m.i === 187) return '替她留座'
  if (r === 4 && m.i === 4) return '改掉这两个字'
  if (r === 4 && m.i === 15) return '接过纸条'
  if (r === 4 && m.i === 64) return '按下快门'
  if (r === 4 && m.i === 65) return '再拍一张'
  if (r === 4 && m.i === 66) return '最后一张'
  if (r === 4 && m.i === 124) return '把纸签挪开'
  if (r === 4 && m.i === 272) return '接住海灯'
  if (r === 4 && m.i === 294) return '举起手'
  if (r === 6 && m.i === 252) return '拆开纸星'
  if (r === 6 && m.i === 317) return '举起手'
  if (r === 6 && m.i === 339) return '替她垫好'
  if (r === 6 && m.i === 348) return '接上第四句'
  if (r === 7 && m.i === 9) return '再推一下'
  if (r === 7 && m.i === 41) return '翻开蓝皮夹'
  if (r === 7 && m.i === 51) return '摊开方格纸'
  if (r === 7 && m.i === 134) return '加到红线'
  if (r === 8 && m.i === 35) return '翻开第一份报告'
  if (r === 8 && m.i === 61) return '把七块拼起来'
  if (r === 8 && m.i === 153) return '把纸翻过来'
  if (r === 11 && m.i >= 282 && m.i <= 289) return delivery(m.i).gesture
  if (r === 14 && m.i === 214) return '盖上第三朵梅花'
  if (r === 15 && m.i === 88) return '捎一句话'
  if (r !== 16) return
  if (m.i === 46) return '握住她的手'
  if (m.i === 143 || m.i === 187) return '举起手'
  if (m.i === 192) return '等她说完'
}
export function Gesture(p: { act: string; advance: () => void }) {
  let y = 0
  const lift = () => p.act === '举起手' || p.act === '接住海灯'
  return (
    <button
      class="hand-action"
      data-lift={lift() ? 'true' : 'false'}
      aria-label={p.act}
      title={lift() ? '轻触或向上提起' : '轻触继续'}
      onClick={p.advance}
      onPointerDown={(e) => {
        if (!lift() || !e.isPrimary || e.button !== 0) return
        y = e.clientY
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const dy = Math.min(innerHeight * 0.115, Math.max(0, y - e.clientY))
        e.currentTarget.style.setProperty('--raise', dy + 'px')
      }}
      onLostPointerCapture={(e) => e.currentTarget.style.removeProperty('--raise')}
    >
      <span class="lift">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">
          <Show
            when={lift()}
            fallback={<path d="M5 24a19 19 0 0 1 38 0M43 28a19 19 0 0 1-38 0" stroke-dasharray="1 4" />}
          >
            <path class="rise" d="M15 10L24 4l9 6M8 16l16-10 16 10" />
            <path d="M14 38q10 11 20 0M19 42l5 5 5-5" />
          </Show>
          <path d="M24 11Q26 22 36 24Q26 26 24 37Q22 26 12 24Q22 22 24 11" fill="currentColor" />
        </svg>
        {p.act}
      </span>
    </button>
  )
}
