// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { eveningSlips } from './content/monitor'
import { newTray, putBack, turnUp } from './content/eveningDraw'
import './eveningTray.css'

export function EveningTray(p: { sound: (back: boolean) => void }) {
  const [tray, setTray] = createSignal(newTray())
  const held = () => tray().held
  const current = () => tray().pile[held()]
  const record = () => tray().recent.join('　')
  function draw(k: number) {
    if (held() !== -1) return
    p.sound(false)
    setTray((t) => turnUp(t, k))
  }
  function restore() {
    if (held() === -1) return
    p.sound(true)
    setTray((t) => putBack(t))
  }
  function cue() {
    if (held() >= 0) return '第 ' + tray().draws + ' 次　' + current()
    if (!tray().draws) return '从「晚」出发　挑一张签'
    return '放回了　安 3/4　风 1/4'
  }
  return (
    <div class="tray-stage">
      <div class="evening-tray" data-mixed={String(tray().draws > 0 && held() === -1)}>
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>{cue()}</strong>
          <span>
            {tray().draws
              ? '共 ' + tray().draws + ' 次　安 ' + (tray().draws - tray().wind) + '　风 ' + tray().wind
              : '三张「安」　 一张「风」'}
          </span>
        </div>
        <div class="evening-pack" aria-label="四张折好的纸签" role="group">
          {eveningSlips.map((_, k) => (
            <button
              type="button"
              class="evening-slip"
              data-up={String(held() === k)}
              aria-label={held() === k ? '把「' + current() + '」放回去' : '抽第 ' + (k + 1) + ' 张签'}
              disabled={held() !== -1 && held() !== k}
              onClick={() => (held() === k ? restore() : draw(k))}
            >
              <span>晚</span>
              <Show when={held() === k}>
                <span>{current()?.[1]}</span>
              </Show>
            </button>
          ))}
        </div>
        <div class="evening-controls">
          <div class="evening-last">
            <small>{tray().draws > 4 ? '最近四次' : '抽到的字'}</small>
            <b>{record() || '—'}</b>
          </div>
          <button
            type="button"
            onClick={() =>
              held() === -1 ? draw(Math.floor(Math.random() * eveningSlips.length)) : restore()
            }
          >
            {held() === -1 ? (tray().draws ? '再抽一张' : '随手抽一张') : '放回，摇匀'}
          </button>
        </div>
      </div>
    </div>
  )
}
