// SPDX-License-Identifier: MPL-2.0
import {createSignal} from 'solid-js'
import {render} from '@solidjs/web'
import {SecondLab,secondTitles} from '../src/labs/second'
import '../src/base.css'

function Fixture(){
  const [id,setId]=createSignal('baseline')
  const [note,setNote]=createSignal('')
  return <>
    <select aria-label="选择实验" onChange={e=>{setId(e.currentTarget.value);setNote('')}}>
      {Object.keys(secondTitles).map(i=><option value={i}>{secondTitles[i]}</option>)}
    </select>
    <main style={{'max-height':'65dvh','overflow':'auto'}}>
      <SecondLab id={id()} complete={setNote}/>
    </main>
    <output hidden>{note()}</output>
  </>
}
render(()=><Fixture/>,document.getElementById('game')!)
