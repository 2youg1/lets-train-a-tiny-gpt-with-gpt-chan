// SPDX-License-Identifier: MPL-2.0
import { railProps } from '../range'
import {createSignal} from 'solid-js'
import type {JSX} from '@solidjs/web'

export interface Round {
  task: string
  hint: string
  view: () => JSX.Element
  solve: () => void
  check: () => string
}
export interface Trial {
  rounds: Round[]
  result: () => string
  insight: string
  log: string
  url?: string
  python: () => string
}

export { raceHistory as recordHistory, raceRules as boardRules } from '../content/recordBook'
export const ddp = 'https://docs.pytorch.org/docs/stable/notes/ddp.html'

export const sum = (a: number[]) => a.reduce((x,y) => x+y,0)
export const average = (a:number[]) => sum(a)/a.length
export const seq = (size:number) => Array.from({length:size}, (_,i) => i)
export const frac = (x:number) => Number.isFinite(x) ? (100*x).toFixed(1).replace('.0','')+'%' : '—'
export const replace = (a:number[], index:number, next:number) => a.map((x,i) => i === index ? next : x)
export function picks() {
  const [items, setItems] = createSignal<number[]>([])
  return {
    items,
    has: (item:number) => items().includes(item),
    toggle: (item:number) => setItems(a => a.includes(item) ? a.filter(i=>i!==item) : [...a,item]),
    set: setItems
  }
}

export function Readout(props: {label:string; value:string|number; good?: boolean}) {
  return <div class="st-metric" data-good={String(props.good)}>
    <span>{props.label}</span><strong>{props.value}</strong>
  </div>
}

// With a budget, keep the scale fixed across selections. The white
// tick stays at the target while the fill can extend beyond it.
export function Bar(props:{label:string; value:number; max:number; scale?:number; text:string; hot?:boolean}) {
  const pct=(value:number)=>Math.min(100,100*Math.max(0,value)/(props.scale ?? props.max))+'%'
  return <div class="st-bar" data-hot={String(!!props.hot)}>
    <span>{props.label}</span>
    <div aria-hidden="true">
      <i style={{width:pct(props.value)}}/>
      {props.scale && <b style={{left:pct(props.max)}}/>}
    </div>
    <strong>{props.text}</strong>
  </div>
}

export function Slider(props: {
  label:string
  min:number
  max:number
  value:number
  set:(n:number)=>void
  text?:string
  step?:number
  nextTicket?: number
}) {
  return <label class="st-slider">
    <span>{props.label}</span>
    <input type="range" step={props.step||1} {...railProps(props.min, props.max, props.value)}
      data-next-ticket={props.nextTicket}
      onInput={e=>props.set(Number(e.currentTarget.value))}/>
    <strong>{props.text ?? props.value}</strong>
  </label>
}

export function Select(props: {
  label:string
  choices: readonly (string|number)[]
  value:number
  set:(n:number)=>void
}) {
  return <div class="st-select" role="group" aria-label={props.label}>
    <span>{props.label}</span>
    <div>{props.choices.map((name,i) =>
       <button type="button" aria-pressed={props.value===i?'true':'false'}
         onClick={()=>props.set(i)}>{name}</button>)}</div>
  </div>
}

export function Tiles(props:{
  labels: string[]
  selected:(i:number)=>boolean
  toggle:(i:number)=>void
}) {
  return <div class="st-tiles">{props.labels.map((name,i)=>
    <button type="button" aria-pressed={props.selected(i)?'true':'false'} onClick={()=>props.toggle(i)}>
      <span aria-hidden="true">{props.selected(i)?'✓':'＋'}</span>{name}
    </button>)}</div>
}
