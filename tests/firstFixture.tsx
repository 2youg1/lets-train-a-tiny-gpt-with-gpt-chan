// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { render } from '@solidjs/web'
import { FirstLab, firstTitles } from '../src/labs/first'
import { TodayLab, todayTitles } from '../src/labs/today'
import '../src/base.css'

function Labs() {
  const [id, setID] = createSignal('branch')
  const [script, setScript] = createSignal('')
  return <>
    <select aria-label="实验" onChange={e => { setID(e.currentTarget.value); setScript('') }}>
      {Object.keys({ ...firstTitles, ...todayTitles }).map(k => <option value={k}>{k}</option>)}
    </select>
    <section id="fixture">
      <Show when={id().startsWith('today-')} fallback={<FirstLab id={id()} complete={setScript} />}>
        <TodayLab id={id()} complete={setScript} />
      </Show>
    </section>
    <output hidden>{script()}</output>
  </>
}

render(() => <Labs />, document.body)
