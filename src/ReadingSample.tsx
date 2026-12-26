// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { cue, firstPage, type Journal, type Mark } from './book'
import { automaticDelay } from './direction'
import { Icon } from './icons'
import { asset } from './media'
import { typewriter } from './typing'

const line = '第一段路石板滑。送到樟树那里。'

// The example has its own clock. Trying a new pace must never reveal the
// rest of the real dialogue, update its history or advance the story.
export function ReadingSample(p: { prefs: Journal['prefs']; mark?: Mark }) {
  const art = () => p.mark ? cue(p.mark).art : 'rainy'
  const [chars, setChars] = createSignal(line.length)
  const [hold, setHold] = createSignal<{ ms: number }>()
  const duration = () => automaticDelay(firstPage, p.prefs.autoDelay, line.length)
  const writer = typewriter((n) => {
    setChars(n)
    if (n === line.length) setHold({ ms: duration() })
  })
  let debounce = 0
  function replay() {
    clearTimeout(debounce)
    setHold(undefined)
    writer.start(line, p.prefs.speed, p.prefs.pauses, false)
  }
  let initial = true
  createEffect(
    () => [p.prefs.speed, p.prefs.pauses, p.prefs.autoDelay].join('/'),
    () => {
      if (initial) {
        initial = false
        return
      }
      writer.cancel()
      setHold(undefined)
      clearTimeout(debounce)
      debounce = window.setTimeout(replay, 120)
    },
  )
  onCleanup(() => {
    writer.cancel()
    clearTimeout(debounce)
  })
  return (
    <div class="opacity-sample" style={{ 'background-image': 'url("' + asset('/thumb/' + art() + '.webp') + '")' }}>
      <blockquote>
        <div class="sample-controls">
          <strong>GPT酱</strong>
          <i />
          <small>停留 {(duration() / 1000).toFixed(1)} 秒</small>
          <button onClick={replay} aria-label="重播试读" title="按当前字速和停顿重播">
            <Icon name="play" />试读
          </button>
        </div>
        <div class="dialogue-sample" style={{ '--font-factor': String(p.prefs.size / 100) }} aria-label={line}>
          {line.slice(0, chars())}<span class="sample-rest">{line.slice(chars())}</span>
        </div>
        <Show when={hold()} keyed>
          {(wait) => <i class="auto-clock" aria-hidden="true" style={{ 'animation-duration': wait.ms + 'ms' }} />}
        </Show>
      </blockquote>
    </div>
  )
}
