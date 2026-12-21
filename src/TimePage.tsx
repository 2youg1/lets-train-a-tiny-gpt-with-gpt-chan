// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, For, Show, onCleanup } from 'solid-js'
import { section } from './book'
import { download } from './media'
import { duration, sumTime, summarize, timeKey, type Stopwatch, type Elapsed } from './readingTime'
import './timePage.css'

const title = (id: string) =>
  id === 'library' ? '自由研究' : id === 'extra' ? '番外' : section(+id.slice(2))
const lap = (id: string) => (id.startsWith('1.') ? '初读' : id.startsWith('2.') ? '重逢' : '自习')
const label = (id: string) => (id.includes('.') ? lap(id) + ' · ' + title(id) : title(id))
const categories = ['阅读', '实验', '示范后'] as const

function Strip(p: { title: string; row: Elapsed }) {
  const parts = () => [p.row.read, p.row.work, p.row.demo]
  return (
    <div class="hours-entry">
      <div class="hours-name">
        <span>{p.title}</span>
        <b>{duration(sumTime(p.row))}</b>
      </div>
      <div class="hours-bar" aria-hidden="true">
        <For each={parts()}>
          {(ms) => <span style={{ width: (ms / Math.max(sumTime(p.row), 1)) * 100 + '%' }} />}
        </For>
      </div>
      <div class="hours-parts">
        <For each={parts()}>
          {(ms, i) => (
            <span>
              {categories[i()]}　{duration(ms)}
            </span>
          )}
        </For>
      </div>
    </div>
  )
}

export function TimePage(p: { clock: Stopwatch }) {
  const [data, read] = createSignal(p.clock.snapshot())
  const [sure, confirm] = createSignal(false)
  const refresh = () => {
    confirm(false)
    read(p.clock.snapshot())
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === timeKey || !e.key) refresh()
  }
  window.addEventListener('storage', onStorage)
  onCleanup(() => window.removeEventListener('storage', onStorage))
  const sorted = createMemo(() =>
    Object.keys(data().rows).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
  )
  const total = () => summarize(data().rows)
  function change(reset = false) {
    p.clock.change(reset ? data().enabled : !data().enabled, reset)
    refresh()
  }
  function write() {
    const text = [
      ['篇目', '阅读秒数', '实验秒数', '示范后秒数', '合计秒数'],
      ...sorted().map((id) => {
        const r = data().rows[id]
        return [label(id), ...[r.read, r.work, r.demo, sumTime(r)].map((ms) => (ms / 1000).toFixed(3))]
      }),
    ]
    download('Raintrain-time.tsv', '\ufeff' + text.map((row) => row.join('\t')).join('\r\n') + '\r\n')
  }
  return (
    <div class="hours">
      <div class="hours-head">
        <h3>在天文台的时间</h3>
        <button role="switch" aria-checked={data().enabled ? 'true' : 'false'} onClick={() => change()}>
          本机计时
          <i />
        </button>
      </div>
      <p>开启后从此刻累计。只记时长，留在这个浏览器里，不随存档或备份带走。</p>
      <Show when={data().temporary}>
        <p role="status">浏览器无法保存计时，这次关掉网页后可能丢失。</p>
      </Show>
      <Show when={data().enabled || sorted().length > 0}>
        <p>设置、快进、隐藏界面和切到后台时暂停。画面停在原处且 90 秒没操作也会暂停。</p>
        <details class="hours-book">
          <summary>
            <span>分篇查看</span>
            <b>{duration(sumTime(total()))}</b>
          </summary>
          <p>自动播放也计入阅读。打开实验后单独计时。从点「示范」到离开本次实验的时间列在「示范后」。</p>
          <Show when={!sorted().length}>
            <p>翻开故事或去「自由研究」试试。这里会按章节记下时间。</p>
          </Show>
          <For each={['1.', '2.']}>
            {(key, i) => {
              const ids = () => sorted().filter((id) => id.startsWith(key))
              return (
                <Show when={ids().length > 0}>
                  <Strip title={i() ? '重逢之夜' : '初读'} row={summarize(data().rows, key)} />
                  <details class="hours-chapters">
                    <summary>{i() ? '重逢' : '初读'}章节明细</summary>
                    <For each={ids()}>{(id) => <Strip title={title(id)} row={data().rows[id]} />}</For>
                  </details>
                </Show>
              )
            }}
          </For>
          <For each={sorted().filter((id) => !id.includes('.'))}>
            {(id) => <Strip title={title(id)} row={data().rows[id]} />}
          </For>
          <Show when={sorted().length > 0}>
            <div class="hours-actions">
              <button onClick={write}>导出计时表</button>
              <Show
                when={!sure()}
                fallback={
                  <>
                    <span>只清空本机计时？</span>
                    <button onClick={() => confirm(false)}>取消</button>
                    <button onClick={() => change(true)}>确认清空</button>
                  </>
                }
              >
                <button onClick={() => confirm(true)}>清空计时</button>
              </Show>
            </div>
          </Show>
        </details>
      </Show>
    </div>
  )
}
