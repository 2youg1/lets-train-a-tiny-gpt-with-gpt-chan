// SPDX-License-Identifier: MPL-2.0
import { createEffect, createSignal, For, Show } from 'solid-js'
import { evening, continuation, decoding, seaPrefix, times, paging } from './content/cache'
import { cranePaper, layoutAt } from './cranes'
import { eyeAt, passAt, memoryAt, twoRows, seaPass, nextTime, readLine, perHead, pageMap } from './cacheInk'

const all = [...evening],
  fees = ['一层', '十六层', '整段', '八头', '十二份']
const outputs = decoding(seaPrefix.length, continuation.length)
export const showCacheLesson = (i: number) =>
  [
    [70, 77],
    [79, 83],
    [85, 87],
    [101, 103],
    [106, 109],
    [111, 113],
    [115, 118],
    [121, 122],
    [124, 128],
  ].some(([a, b]) => i >= a && i <= b)
function initial(i: number) {
  if (i <= 77) return eyeAt(i)
  if (i <= 83) return passAt(i)
  if (i <= 87) return 1
  if (i <= 103) return Math.min(i - 101, 2)
  if (i <= 113) return memoryAt(i)
  return i <= 118 ? [2, 3, 4, 5][i - 115] : layoutAt(i)
}
function labels(i: number) {
  if (i <= 76) return all
  if (i === 77) return ['第一层', '第二层']
  if (i <= 83) return ['第一遍', '第二遍', '第三遍']
  if (i <= 87) return times.map((s) => s + '点')
  if (i <= 103) return ['4 格', '8 格', '16 格', '32 格']
  if (i <= 113) return fees
  if (i >= 120) return ['四对', '两对', '一对']
  return []
}
function explain(i: number, k: number, repeat: boolean, chosen: boolean) {
  if (i === 77) return k === 0 ? '第一页留给第一层。' : '第二层另算，另存。'
  if (i <= 76) {
    if (i === 70 && !chosen) return '换一个发问的字，看看谁被遮住。'
    if (i === 75 || i === 76) return '旧的 Q 已用完。留 K 和 V 就够了。'
    return k === 0 ? '「今」只能看自己。' : '这次可读「' + all.slice(0, k + 1).join('') + '」。'
  }
  if (i <= 83) {
    const r = outputs.steps[k]
    if (i === 79 && !chosen) return '第一遍同时处理四个位置。'
    return (
      '新算 ' +
      (repeat ? r.context : r.fresh) +
      ' 格，沿用 ' +
      (repeat ? 0 : r.reused) +
      ' 格。选出「' +
      continuation[k] +
      '」。'
    )
  }
  if (i <= 87)
    return i === 85 && !chosen
      ? '「点」前面，还是原来那三个字吗？'
      : k === 0
        ? '一个字也没变。'
        : '「点」虽没改，读过的前文变了。'
  if (i <= 103) return '改一改长度，看看要读几对。'
  if (i <= 113)
    return [
      '一份请求，一个位置，一个头。',
      '这里只乘层数。',
      '1 MiB 等于 1,048,576 字节。',
      '只换头数，位置和层数都不变。',
      '十二个人各存一份完整的缓存。',
    ][k]
  if (i >= 120)
    return [
      '四个问题，四套键和值。',
      '查询头各自算权重，键和值两两共用。',
      '四个不同的查询，读同一套键和值。',
    ][k]
  return [
    '四个块都空着。',
    '甲用了第一块。',
    '第二块分给乙。',
    '甲从第一块跳到第三块。',
    '第二块归还给大家。',
    '甲在第三块之后读第二块。',
  ][k]
}
function draw(i: number, k: number, repeat: boolean, chosen: boolean) {
  if (i === 77) return twoRows(i, 4, k + 1)
  if (i <= 76) return twoRows(i, k)
  if (i <= 83) return seaPass(i, k, !repeat, chosen)
  if (i <= 87) return nextTime(k, i === 85 && !chosen)
  if (i <= 103) return readLine(k)
  if (i <= 113) return perHead(k, i, chosen)
  if (i >= 120) return cranePaper(i, k, true)
  return pageMap(k)
}
export function CacheLesson(p: { i: number; quiet: () => void }) {
  const [picked, choose] = createSignal<{ i: number; k: number; repeat: boolean }>()
  const chosen = () => picked()?.i === p.i
  const index = () => (chosen() ? picked()!.k : p.i === 77 ? 1 : initial(p.i))
  const full = () => chosen() && picked()!.repeat
  function pick(k: number, repeat = full()) {
    p.quiet()
    choose({ i: p.i, k, repeat })
  }
  let face!: HTMLDivElement
  createEffect(
    () => [p.i, index(), full(), chosen()] as const,
    ([i, k, r, c]) => face.replaceChildren(draw(i, k, r, c)),
  )
  return (
    <section class="sea-paper numbers cache-paper" aria-label="深夜的缓存笔记">
      <div class="sea-sheet scale-sheet">
        <div class="scale-face" ref={face} />
        <div class="paper-choices">
          <For each={labels(p.i)}>
            {(label, k) => (
              <button aria-pressed={index() === k() ? 'true' : 'false'} onClick={() => pick(k())}>
                {label}
              </button>
            )}
          </For>
          <Show when={p.i >= 79 && p.i <= 83}>
            <button class="recompute" onClick={() => pick(index(), !full())}>
              {full() ? '用缓存' : '从头算'}
            </button>
          </Show>
          <Show when={p.i >= 115 && p.i <= 118}>
            <button disabled={!index()} onClick={() => pick(Math.max(0, index() - 1))}>
              上一步
            </button>
            <button onClick={() => pick(0)}>清空</button>
            <button
              disabled={index() === paging.length - 1}
              onClick={() => pick(Math.min(paging.length - 1, index() + 1))}
            >
              下一步
            </button>
          </Show>
        </div>
        <output aria-live="polite">{explain(p.i, index(), full(), chosen())}</output>
      </div>
    </section>
  )
}
