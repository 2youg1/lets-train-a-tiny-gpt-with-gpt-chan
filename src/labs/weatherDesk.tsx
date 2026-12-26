// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { asset } from '../media'
import { py, swapAt, type Lab } from './firstKit'
import { paperDrag } from './paperDrag'
import './weatherDesk.css'

const rain = [2.4, 0, 0.1, 0]
const labels = ['带伞', '不带']
const output = rain.map((mm) => Number(mm <= 0))
// Centres on the 1672 × 941 illustration. Keep the original handwriting.
const centres = [[375, 327], [388, 436], [396, 550], [405, 668]]
const seals = [[666, 309], [1055, 287]]

export function branch(): Lab {
  const [illustrated, ready] = createSignal(false)
  const [plans, update] = createSignal(rain.map(() => -1))
  const [index, select] = createSignal(2)
  const [review, mark] = createSignal(-1)
  const current = () => plans()[index()]
  const total = () => plans().filter((a) => a !== -1).length
  const tickets: HTMLButtonElement[] = []
  const stamps: HTMLButtonElement[] = []
  function decide(i: number, action: number) {
    select(i)
    if (plans()[i] === action) return
    mark(-1)
    update((items) => swapAt(items, i, action))
  }
  const drag = paperDrag(decide)
  const hand = () => drag.item() >= 0 ? drag.item() : index()
  function keys(e: KeyboardEvent) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      stamps[e.key === 'ArrowLeft' ? 0 : 1].focus()
    } else if (/^[1-4]$/.test(e.key) || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const i = e.key.length === 1 ? Number(e.key) - 1 : (index() + (e.key === 'ArrowUp' ? 3 : 1)) % 4
      select(i)
      tickets[i].focus()
    }
  }
  return {
    answer: () => plans().join(','),
    task: '一小时雨量大于零就带伞。点一张票，再点伞或太阳。也可以把票拖过去。',
    hint: '「大于」不包括等于。哪怕只有 0.1 毫米，我也会把伞递给你。',
    view: () => (
      <div class="weather-work" data-paper-desk="" data-illustrated={String(illustrated())} onKeyDown={keys}
        style={{ '--weather-art': 'url("' + asset('/art/weather.webp') + '")' }}>
        <img src={asset('/art/weather.webp')} alt="" hidden onLoad={() => ready(true)} onError={() => ready(false)} />
        <div class="weather-frame">
          <div class="fl-weather" role="group" aria-label="四张气象票，按上下键或 1 到 4 选票，左右键选印章，回车落印">
            {rain.map((mm, i) => (
              <button type="button" ref={(el) => { tickets[i] = el }}
                class="weather-ticket" data-current={String(hand() === i)} data-review={String(review() === i)}
                data-action={plans()[i]} aria-pressed={index() === i ? 'true' : 'false'}
                aria-label={`第 ${i + 1} 张，${mm} 毫米，${labels[plans()[i]] ?? '未选'}`}
                style={{ '--x': centres[i][0] / 16.72 + '%', '--y': centres[i][1] / 9.41 + '%' }}
                {...drag.source(i, () => select(i))}
              >
                <span class="ticket-serial">0{i + 1}</span>
                <span class="ticket-amount">{mm} <small>mm</small></span>
                <span class="ticket-plan">{labels[plans()[i]] ?? '待选'}</span>
              </button>
            ))}
          </div>
          <div class="weather-fork">
            <svg viewBox="0 0 1672 941" aria-hidden="true">
              <Show when={current() >= 0 ? index() + 1 : 0} keyed>
                {(n) => <path class="weather-pencil" pathLength="1"
                  d={output[n - 1] === 0 ? 'M868 521 Q866 510 865 496 L721 376' : 'M868 521 Q866 510 865 496 L997 358'}
                  stroke={output[n - 1] === 0 ? '#1d52a5' : '#b1480d'} />}
              </Show>
            </svg>
            <span class="weather-ink" aria-hidden="true">
              {rain[index()]} &gt; 0　{current() < 0 ? '?' : output[index()] === 0 ? '✓' : '×'}
            </span>
            {labels.map((name, i) => (
              <button type="button" class="weather-seal" ref={(el) => { stamps[i] = el }}
                data-destination={i} data-drop={String(drag.over() === i)}
                data-path={String(current() >= 0 && output[index()] === i)}
                aria-pressed={current() === i ? 'true' : 'false'}
                style={{ left: seals[i][0] / 16.72 + '%', top: seals[i][1] / 9.41 + '%' }}
                onClick={() => decide(index(), i)}
              ><span>{name}</span></button>
            ))}
          </div>
        </div>
        <div class="fl-path" role="status" aria-atomic="true" data-wrong={String(current() >= 0 && current() !== output[index()])}>
          <div><small>第 {index() + 1} 张</small> <strong>{rain[index()]} mm</strong><small>已选 {total()} / 4</small></div>
          <div>
            <Show when={current() >= 0} fallback={<span>这张票该盖哪枚印？</span>}>
              <span>你选 <b>{labels[current()]}</b></span>
              <span><code>{rain[index()]} &gt; 0</code> {output[index()] === 0 ? '成立' : '不成立'}</span>
              <span>程序 <code>{output[index()] === 0 ? 'if' : 'else'}</code> → <b>{labels[output[index()]]}</b></span>
            </Show>
          </div>
        </div>
        <Show when={drag.item() >= 0}>
          <span class="weather-copy" aria-hidden="true">{rain[drag.item()]} mm</span>
        </Show>
      </div>
    ),
    demo() { update(output); mark(-1); select(2) },
    check() {
      const i = plans().findIndex((choice, j) => choice !== output[j])
      mark(i)
      if (i === -1) return ''
      select(i)
      requestAnimationFrame(() => {
        if (review() === i && tickets[i]?.isConnected)
          tickets[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
      if (plans()[i] < 0) return `第 ${i + 1} 张还没选好。带伞，还是不带？`
      return rain[i] ? `第 ${i + 1} 张，${rain[i]} 大于零。小数点后那一滴，也算雨。`
        : `第 ${i + 1} 张正好是零。再读一遍 if 后面的「大于」？`
    },
    result: () => plans().map(i => labels[i]).join(' · '),
    note: '条件成立，程序执行 if 里的缩进部分。条件不成立就走 else。你刚才写了一条能反复用的规则。',
    code: () => `def plan(rain_mm):
    if rain_mm > 0:
        return "带伞"
    else:
        return "不带"

for rain in ${py(rain)}:
    print(plan(rain))`,
  }
}
