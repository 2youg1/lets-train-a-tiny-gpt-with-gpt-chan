// SPDX-License-Identifier: MPL-2.0
import { render } from '@solidjs/web'
import { createSignal } from 'solid-js'
import { BonusLab, bonusTitles } from '../src/labs/bonus'
import '../src/base.css'

function Fixture() {
  const [id, setId] = createSignal('bonus-stack')
  const [saved, setSaved] = createSignal('')
  return <>
    <select value={id()} onChange={event => {
      setId(event.currentTarget.value)
      setSaved('')
    }}>
      {Object.keys(bonusTitles).map(id => <option value={id}>{id}</option>)}
    </select>
    <main id="fixture">
      <BonusLab id={id()} complete={code => setSaved(code)}/>
    </main>
    <output hidden>{saved()}</output>
  </>
}
render(() => <Fixture/>, document.body)
