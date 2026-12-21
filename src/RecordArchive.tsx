// SPDX-License-Identifier: MPL-2.0
import { createSignal, For } from 'solid-js'
import {
  records,
  entry,
  raceHistory,
  raceRules,
  threshold,
  comparePages,
  type RecordPage,
} from './content/recordBook'
import './recordArchive.css'

const examples = [
  ['同一份程序', '21', '21b'],
  ['同一天的两页', '21b', '22'],
  ['共用读写权重', '51', '53'],
  ['从第一张到最后', '1', '92'],
] as const

type Side = 0 | 1
const names = ['甲', '乙'] as const
const indexOf = (key: string) => records.findIndex((r) => r.key === key)
const x = (i: number) => (100 * i) / (records.length - 1)
const pageName = (r: RecordPage) =>
  '第 ' + r.no + ' 号' + (r.rerun ? (r.key === '21a' ? ' · 二月复测' : ' · 五月复测') : '')
const legend = (r: RecordPage) => pageName(r) + '　' + r.day + '　' + r.minutes + ' 分钟　' + r.topic

// Remember the two open leaves on a side trip to the lab. This is strictly
// local reading state and travels neither with a saved game nor its owner.
let spread = { left: '21', right: '21b', active: 1 as Side, log: true }
export function RecordArchive(p: { open: (lab: string) => void; titles: Record<string, string> }) {
  const [view, set] = createSignal(spread)
  const change = (patch: Partial<typeof spread>) => {
    spread = { ...view(), ...patch }
    set(spread)
  }
  const key = (i: Side) => (i === 0 ? view().left : view().right)
  const selected = (i: Side) => entry(key(i))
  const turn = (i: Side, value: string) =>
    change(i === 0 ? { left: value, active: i } : { right: value, active: i })
  const curr = () => indexOf(key(view().active))
  const diff = () => comparePages(selected(0), selected(1))
  const go = (i: number) => {
    if (records[i]) turn(view().active, records[i].key)
  }
  const ticks = () => (view().log ? [0.5, 1, 2, 5, 10, 20, 50] : [0, 10, 20, 30, 40, 50])
  const y = (minutes: number) => 100 * (1 - (view().log ? Math.log10(minutes / 0.5) / 2 : minutes / 50))
  const point = (index: number) => x(index) + ',' + y(Number(records[index].minutes))
  const dot = (i: number) => ({ left: x(i) + '%', top: y(Number(records[i].minutes)) + '%' })
  return (
    <section class="folio" aria-label="蓝皮夹里的公开计时">
      <header>
        <div>
          <h3>
            NanoGPT Speedrun <small>主赛道选录</small>
          </h3>
          <p>
            8 × H100　·　FineWeb 验证损失 ≤ {threshold}　·　收录至 {records.at(-1)!.day}
          </p>
        </div>
        <nav aria-label="公开资料">
          <a href={raceHistory} target="_blank" rel="noopener noreferrer">
            纪录原表 ↗
          </a>
          <a href={raceRules} target="_blank" rel="noopener noreferrer">
            竞赛规则 ↗
          </a>
        </nav>
      </header>
      <nav class="folio-shortcuts" aria-label="推荐对照">
        {examples.map(([caption, left, right]) => (
          <button
            aria-pressed={view().left === left && view().right === right ? 'true' : 'false'}
            onClick={() => change({ left, right, active: 1 })}
          >
            {caption}
          </button>
        ))}
      </nav>
      <div class="folio-spread">
        {([0, 1] as const).map((side) => {
          const r = () => selected(side)
          return (
            <article data-leaf={side} data-active={String(view().active === side)}>
              <div class="leaf-controls" data-label={'第 ' + r().no + ' 号'}>
                <button
                  aria-pressed={view().active === side ? 'true' : 'false'}
                  aria-label={'在图上选' + names[side] + '页'}
                  onClick={() => change({ active: side })}
                >
                  {names[side]}
                </button>
                <select
                  aria-label={names[side] + '页的纪录'}
                  value={key(side)}
                  onChange={(e) => turn(side, e.currentTarget.value)}
                  onFocus={() => change({ active: side })}
                >
                  {records.map((item) => (
                    <option value={item.key}>
                      {pageName(item)}　{item.topic}
                    </option>
                  ))}
                </select>
              </div>
              <time datetime={r().day}>{r().day}</time>
              <strong>
                {r().minutes}
                <small> 分钟</small>
              </strong>
              <span>× 60 ＝ {r().seconds} 秒</span>
              <h4>{r().topic}</h4>
            </article>
          )
        })}
      </div>
      <div class="folio-summary">
        <div aria-live="polite" aria-atomic="true">
          <strong>{diff().label}</strong> <small>甲用时 ÷ 乙用时 ≈ {diff().ratio}</small>
        </div>
        <button
          onClick={() =>
            change({ left: view().right, right: view().left, active: view().active === 0 ? 1 : 0 })
          }
        >
          互换两页
        </button>
      </div>
      <p class="folio-caption">{diff().context}</p>
      <div class="folio-plot">
        <div class="plot-header">
          <span>训练用时 · 分钟</span>
          <div>
            {['等差', '对数'].map((s, i) => (
              <button
                aria-pressed={view().log === !!i ? 'true' : 'false'}
                onClick={() => change({ log: !!i })}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div class="plot-grid">
          <For each={ticks()}>
            {(level) => (
              <div class="plot-line" style={{ top: y(level) + '%' }}>
                <span>{level}</span>
              </div>
            )}
          </For>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {records.slice(1).map((r, i) => (
              <polyline
                vector-effect="non-scaling-stroke"
                points={point(i) + ' ' + point(i + 1)}
                stroke-dasharray={r.rerun ? '3 4' : 'none'}
              />
            ))}
          </svg>
          {records.map((r, i) => (
            <i class="plot-point" data-repeat={String(r.rerun)} style={dot(i)} />
          ))}
          {([0, 1] as const).map((side) => (
            <b
              class="plot-place"
              data-leaf={side}
              data-active={String(view().active === side)}
              style={dot(indexOf(key(side)))}
            >
              <span>{names[side]}</span>
            </b>
          ))}
          <input
            type="range"
            aria-label={'沿时间轴翻动' + names[view().active] + '页'}
            aria-valuetext={legend(records[curr()])}
            min="0"
            max={records.length - 1}
            value={curr()}
            step="1"
            onInput={(e) => go(Number(e.currentTarget.value))}
          />
          <div class="plot-months">
            <span>2024.05</span>
            <span style={{ left: x(indexOf('19')) + '%' }}>2025.01</span>
            <span style={{ left: x(indexOf('46')) + '%' }}>2025.11</span>
            <span>2026.08</span>
          </div>
        </div>
        <div class="plot-header">
          <button disabled={curr() === 0} aria-label="上一条计时" onClick={() => go(curr() - 1)}>
            ‹ 上一条
          </button>
          <output class="plot-value" data-leaf={view().active}>
            <span>
              {names[view().active]} · {pageName(records[curr()])}
            </span>
            <strong>{records[curr()].minutes} 分钟</strong>
          </output>
          <button
            disabled={curr() === records.length - 1}
            aria-label="下一条计时"
            onClick={() => go(curr() + 1)}
          >
            下一条 ›
          </button>
        </div>
        <p>
          点图翻动{names[view().active]}页。横向为 {records.length} 条计时，按收录顺序等距排列，虚线通往复测。
          {view().log ? '对数刻度中，纵向相同的距离表示相同的倍数。' : '等差刻度中，每一格都是十分钟。'}
        </p>
      </div>
      <div class="folio-notes">
        {([0, 1] as const).map((side) => {
          const r = () => selected(side)
          return (
            <aside data-leaf={side}>
              <h4>
                {names[side]}　{r().topic}
              </h4>
              <p>{r().detail}</p>
              <button onClick={() => p.open(r().lab)}>实验 · {p.titles[r().lab]}　›</button>
            </aside>
          )
        })}
      </div>
    </section>
  )
}
