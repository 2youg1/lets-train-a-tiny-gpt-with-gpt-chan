// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import type { JSX } from '@solidjs/web'

export type Lab = {
  task: string
  hint: string
  view: () => JSX.Element
  demo: () => void
  check: () => string
  note: string
  code: () => string
  result: () => string
  imprint?: (motion: boolean) => JSX.Element
  busy?: () => boolean
  // Only answer changes clear a correction while inspecting a paper or dragging it.
  answer?: () => string
}

export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
export const pct = (p: number) => (100 * p).toFixed(1).replace(/\.0$/, '') + '%'
export const vector = (v: number[]) => '[' + v.map(n => +n.toFixed(2)).join(', ') + ']'
export const swapAt = (a: number[], i: number, v: number) => a.map((x, j) => i === j ? v : x)
export const py = (v: unknown) => JSON.stringify(v).replaceAll(',', ', ')
export const normalize = (values: number[]) => {
  const sum = values.reduce((a, b) => a + b)
  return values.map(x => x / sum)
}

export function Meter(p: { label: string; value: number; text?: string; gold?: boolean }) {
  return <div class="fl-meter" data-gold={String(!!p.gold)}>
    <span>{p.label}</span>
    <div><i style={{ width: Math.max(0, Math.min(1, p.value)) * 100 + '%' }} /></div>
    <strong>{p.text ?? pct(p.value)}</strong>
  </div>
}

export function Slider(p: {
  name: string; min: number; max: number; step: number; n: number
  set: (n: number) => void; text?: string; disabled?: boolean
}) {
  return <label class="fl-slider">
    <span>{p.name}</span>
    <input type="range" step={p.step} {...railProps(p.min, p.max, p.n)}
      disabled={p.disabled} onInput={e => p.set(+e.currentTarget.value)} />
    <strong>{p.text ?? p.n}</strong>
  </label>
}

export function Options(p: {
  name: string; items: (string | number)[]; selected: number; set: (index: number) => void
  disabled?: boolean
}) {
  return <div role="group" class="fl-options" aria-label={p.name}>
    <span>{p.name}</span>
    <div class="fl-row">
      {p.items.map((v, i) =>
        <button type="button" disabled={p.disabled} aria-pressed={p.selected === i ? "true" : "false"}
          onClick={() => p.set(i)}>{v}</button>)}
    </div>
  </div>
}

export function Trace(p: {
  values: number[]; label: string; max: number; second?: number[]; focus?: number
  left: string; middle?: string; right: string; samples?: number
}) {
  const x = (i: number, n: number) => 8 + 484 * i / Math.max(1, (p.samples ?? n) - 1)
  const y = (v: number) => 112 - 104 * v / p.max
  const path = (a: number[]) => a.map((v, i) => x(i, a.length) + ',' + y(v)).join(' ')
  const focus = () => p.focus ?? p.values.length - 1
  const point = () => x(focus(), p.values.length)
  return <div class="fl-chart">
    <div class="fl-scale" aria-hidden="true">
      {seq(5).map(i => <span style={{top: (8 + 26 * i) / 1.2 + '%'}}>{+(p.max * (1 - i / 4)).toFixed(3)}</span>)}
    </div>
    <svg class="fl-trace" viewBox="0 0 500 120" role="img"
      aria-label={p.label + '，纵轴从 0 到 ' + p.max + '，横轴从 ' + p.left + ' 到 ' + p.right}>
    {seq(5).map(i => <line x1={8} x2={492} y1={8 + 26 * i} y2={8 + 26 * i} />)}
    <line x1={point()} x2={point()} y1={6} y2={114} stroke-dasharray="3 3" />
    <polyline points={path(p.values)} />
    <circle cx={point()} cy={y(p.values[focus()])} r={5} />
    {p.second && <g>
      <polyline points={path(p.second)} />
      <circle cx={point()} cy={y(p.second[focus()])} r={5} />
    </g>}
  </svg>
  <div class="fl-axis" aria-hidden="true">
    <small>{p.left}</small><small>{p.middle}</small><small>{p.right}</small>
  </div></div>
}
