// SPDX-License-Identifier: MPL-2.0
import { createSignal, For, Show } from 'solid-js'
import { type Journal, type Mark } from './book'
import { asset } from './media'
import { coast, house, walkStart } from './content/walk'
import { Icon } from './icons'
import './walk.css'

type Props = { inside: boolean; journal: Journal; mark?: Mark }
export function Walk(p: Props) {
  const [outdoor, setOutdoor] = createSignal(walkStart(p.mark, false))
  const [indoor, setIndoor] = createSignal(walkStart(p.mark, true))
  const choices = () => (p.inside ? house : coast)
  const index = () => (p.inside ? indoor() : outdoor())
  const selected = () => choices()[index()]
  const unlocked = () => p.journal.plates.includes(selected().memory[0])
  const select = (i: number) => (p.inside ? setIndoor : setOutdoor)((i + choices().length) % choices().length)
  const browse = (event: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1
    const i = (index() + direction + choices().length) % choices().length
    select(i)
    const focus = event.target as HTMLElement
    if (focus.classList.contains('walk-pin')) {
      focus.parentElement?.querySelectorAll<HTMLButtonElement>('.walk-pin')[i].focus({ preventScroll: true })
    }
  }
  return (
    <section
      class="walk"
      data-inside={String(p.inside)}
      onKeyDown={browse}
      aria-label={p.inside ? '天文台剖面图' : '沿海线散步图'}
    >
      <div class="walk-map" role="group" aria-label="点选地点或用方向键翻看">
        <img
          alt={p.inside ? '圆顶、茶室与机房，沿楼梯相连' : '沿海线向海延伸，出终点站可换船去灯塔'}
          draggable={false}
          src={asset('/art/' + (p.inside ? 'houseplan' : 'foldedcoast') + '.webp')}
        />
        <For each={choices()}>
          {(place, i) => (
            <button
              class="walk-pin"
              style={{ left: place.x + '%', top: place.y + '%' }}
              aria-pressed={i() === index() ? 'true' : 'false'}
              onClick={() => select(i())}
            >
              <span>{place.name}</span>
            </button>
          )}
        </For>
      </div>
      <div class="walk-leaf">
        <div class="walk-folio">
          <button aria-label="上一处" onClick={() => select(index() - 1)}>
            <Icon name="next" />
          </button>
          <small>
            {p.inside ? '星见天文台' : '沿海线散步图'}　·　{index() + 1} / {choices().length}
          </small>
          <button aria-label="下一处" onClick={() => select(index() + 1)}>
            <Icon name="next" />
          </button>
        </div>
        <article aria-live="polite" aria-atomic="true">
          <h3>{selected().name}</h3>
          <div class="walk-way">{selected().way}</div>
          <p>{selected().notes}</p>
          <Show when={unlocked()} fallback={<small class="walk-unseen">走到这里时，夹一张照片进来。</small>}>
            <figure>
              <img src={asset('/thumb/' + selected().memory[0] + '.webp')} alt="" />
              <figcaption>{selected().memory[1]}</figcaption>
            </figure>
          </Show>
        </article>
      </div>
    </section>
  )
}
