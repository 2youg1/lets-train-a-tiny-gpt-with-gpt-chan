// SPDX-License-Identifier: MPL-2.0
import { lessons, type Card } from './content/review'
export type Help = 'demo'|'hint'|'solo'
export const helpLabel:Record<Help,string>={demo:'看过示范',hint:'借过提示',solo:'独立完成'}
export type Side=0|1
export type Paper = {attempts:number; streak:number; last:number}
export type Entry = { path?:Help; sides:[Paper|null,Paper|null] }
export type Progress = Record<string,Entry>
export type Turn = {id:string;side:Side}
export type Answer=(turn:Turn,correct:boolean)=>void
export const empty=():Entry=>({sides:[null,null]})

const natural=(n:unknown,max=1e8) => typeof n==='number' && Number.isSafeInteger(n) && n>=0?Math.min(n,max):0
function clean(p?:Paper|null) {
  const attempts=natural(p?.attempts)
  if(!p || !attempts)return null
  return {attempts,streak:natural(p.streak,attempts),last:natural(p.last)}
}
export function normalizeStudy(raw?:Progress):Progress {
  const result:Progress={}
  if(!raw || typeof raw!=='object')return result
  for(const id of Object.keys(lessons)){
    const value=raw[id]
    if(!value || typeof value!=='object')continue
    const {path,sides}=value
    const row:Entry={sides:[clean(sides?.[0]),clean(sides?.[1])]}
    if(path && typeof path==='string' && Object.hasOwn(helpLabel,path)) row.path=path
    if(row.path || row.sides.some(Boolean))result[id]=row
  }
  return result
}

export function practice(path:Help,progress:Progress,id:string):Progress {
  if(!Object.hasOwn(lessons,id))return progress
  const entry=progress[id]??empty()
  // The strongest evidence survives later replays to see a demonstration.
  const ranks:Help[]=['demo','hint','solo']
  if(entry.path && ranks.indexOf(entry.path)>=ranks.indexOf(path))return progress
  return {...progress,[id]:{...entry,path}}
}
function clock(rows:Progress){
  return Object.values(rows).reduce((n,row)=>Math.max(n,row.sides[0]?.last??0,row.sides[1]?.last??0),0)
}
export function evaluate(progress:Progress,{id,side}:Turn,right:boolean):Progress{
  if(!Object.hasOwn(lessons,id)||side!==0&&side!==1)return progress
  const row=progress[id]??empty()
  const prior=row.sides[side]
  const sides:Entry['sides']=[...row.sides]
  sides[side]={
    attempts:(prior?.attempts??0)+1,
    streak:right?(prior?.streak??0)+1:0,
    last:clock(progress)+1
  }
  return {...progress,[id]:{...row,sides}}
}

export function question({id,side}:Turn):Card{
  return side===0?lessons[id][2]:lessons[id][3]
}
export const keyOf=({id,side}:Turn)=>id+'-'+side
export function orderOf(turn:Turn,attempt:number) {
  const seed=[...keyOf(turn)].reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,17)
  // Deterministic on load, rotates between attempts; never tied to story choices.
  const first=(seed+attempt)%3,delta=(seed+Math.floor(attempt/3))%2?1:2
  return [first,(first+delta)%3,(first+2*delta)%3]
}
export const stars=(entry?:Entry)=>entry?.sides.filter(s=>s?.streak).length??0
export const recallLabel=(s?:Paper|null)=>!s?'未练习':!s.streak?'再想想':s.streak===1?'答对了':'已复习'

// Space by intervening questions instead of real time. A completed game should
// also be playable on the train with no connectivity or access to a clock.
export function itinerary(progress:Progress, completed:Record<string,string>,omit?:Turn):Turn[] {
  const now=clock(progress)
  const tasks:{turn:Turn; priority:number; when:number}[]=[]
  const ids=Object.keys(lessons)
  for(const id of ids){
    const entry=progress[id]
    if(!completed[id] && !entry)continue
    for(const side of [0,1] as const){
      const turn={id,side}, item=entry?.sides[side]
      if(omit && keyOf(turn)===keyOf(omit))continue
      if(item?.streak && item.streak>=2)continue
      const when=!item?0:item.last+(item.streak?6:2)
      // Due retries, first encounters, then cards still in their rest period.
      let priority=!item?(entry?.path==='demo'?2:3):when<=now?(item.streak?1:0):5
      if(omit?.id===id)priority+=.5
      tasks.push({turn,priority,when})
    }
  }
  return tasks.sort((a,b)=>a.priority-b.priority||a.when-b.when||a.turn.side-b.turn.side).map(t=>t.turn)
}
