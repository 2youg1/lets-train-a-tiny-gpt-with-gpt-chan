// SPDX-License-Identifier: MPL-2.0
// Observe a real AudioContext with the public game controls. Verify scheduled
// notes, independent cancellation, and silent mode without a testing API.
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, close, errors } = await sceneTools(process.env.CHIME_PORT || 4870, process.env.CHIME_URL)
try {
  const p = await restore({ c: 6, i: 477, lap: 1 })
  const hit = (name) => p.getByRole('button', { name, exact: true }).first().click()
  await p.evaluate(() => {
    const source = AudioBufferSourceNode.prototype
    const start = source.start,
      stop = source.stop
    window.notes = []
    const refs = new WeakMap()
    source.start = function (...args) {
      const result = start.apply(this, args)
      // Individual bell recordings last 2.96 s and have a specific ordered pitch.
      const b = this.buffer
      if (!this.loop && b && Math.abs(b.duration - 2.96) < 0.04) {
        const data = b.getChannelData(0)
        const entry = { t: args[0], live: this.context.state, left: b.length, stopped: false, peak: 0 }
        for (let i = 0; i < data.length; i += 4) entry.peak = Math.max(entry.peak, Math.abs(data[i]))
        refs.set(this, entry)
        window.notes.push(entry)
      }
      return result
    }
    source.stop = function (...args) {
      const e = refs.get(this)
      if (e) e.stopped = true
      return stop.apply(this, args)
    }
  })
  await hit('恢复全部声音')
  await p.locator('.decision button').first().click()
  await p.locator('.st-lab[data-id="windbells"]').waitFor()
  await hit('请她示范')
  await hit('检查结果')
  await hit('下一步')
  const notes = () => p.evaluate(() => window.notes)
  const played = async (n) => p.waitForFunction((n) => window.notes.length >= n, n, { timeout: 6000 })
  await hit('听原谱')
  await played(4)
  const a = await notes()
  assert.equal(a.length, 4)
  assert(a.every((m) => m.live === 'running' && m.left && m.peak > 0.019))
  assert(Math.abs(a[3].t - a[0].t - 1.902) < 0.001)
  await hit('听新增')
  await played(8)
  const b = await notes()
  assert(b.slice(0, 4).every((m) => m.stopped))
  assert(Math.abs(b[5].t - b[4].t - 0.016) < 0.001)
  assert(Math.abs(b[6].t - b[4].t - 1.268) < 0.001)
  await hit('听合奏')
  await played(14)
  assert.equal((await notes()).length, 14)
  const active = p.locator('.fd-rack tr[data-beat=true]')
  await active.waitFor()
  assert.equal(await p.getByText(/仅显示节拍/).count(), 0)
  const hide = (hidden) =>
    p.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await hide(true)
  await active.waitFor({ state: 'hidden', timeout: 900 })
  assert(
    (await notes()).every((m) => m.stopped),
    'no scheduled notes survive the hidden tab',
  )
  await hide(false)
  await hit('听合奏')
  await played(20)
  await active.waitFor()
  assert.equal((await notes()).length, 20)
  await hit('请她示范')
  await hit('检查结果')
  await hit('下一步')
  await p.locator('.fd-papers').waitFor()
  assert(
    (await notes()).every((m) => m.stopped),
    'closing the step releases the voices',
  )
  assert.deepEqual(errors, [])
  console.log(
    'Four sampled chimes. Original, added notes and duet use 4 / 4 / 6 voices, accurate onsets, release on change or exit.',
  )
} finally {
  await close()
}
