// SPDX-License-Identifier: MPL-2.0
// Delay two ordinary WebP requests in a real run. A reader can get to the
// last line of a page before its painting arrives, or skip the page entirely.
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, close, errors, at, next } = await sceneTools(4854, process.env.BACKDROP_URL)
const photo = (key) => '.shot-layer[data-art="' + key + '"] .photo'
function hold(p, filename) {
  let release
  const gate = new Promise((ok) => (release = ok))
  let count = 0
  const ready = p.route('**/art/' + filename + '.webp', async (route) => {
    count++
    await gate
    await route.continue().catch(() => {})
  })
  return { ready, release, count: () => count }
}
try {
  const p = await restore({ c: 5, i: 5, lap: 1 }, true)
  const note = hold(p, 'foldednote'),
    call = hold(p, 'firstcall')
  await Promise.all([note.ready, call.ready])
  try {
    await p.reload()
    await p.getByText('继续故事', { exact: true }).click()
    await p.locator('.slot').first().click()
    await at(p, 5, 5)
    const letter = p.locator(photo('privatepost'))
    await letter.waitFor()
    for (let i = 6; i <= 8; i++) await next(p, i, 5)
    await letter.waitFor()
    assert.equal(await p.locator(photo('foldednote')).count(), 0)
    note.release()
    const paper = p.locator(photo('foldednote'))
    await paper.waitFor()
    const image = await paper.elementHandle()
    const writing = p.locator('.shot-layer[data-art=foldednote] .preserve-name')
    await writing.filter({ hasText: '切切' }).waitFor()
    assert.equal(note.count(), 1)
    for (const [step, i] of [7, 6, 7, 8].entries()) {
      if (step < 2) {
        await p.keyboard.press('ArrowLeft')
        await at(p, i, 5)
      } else await next(p, i, 5)
      assert(await image.evaluate((e) => e.isConnected))
      assert.equal(await writing.count(), i === 6 ? 0 : 1)
      if (i === 7) assert.doesNotMatch(await writing.textContent(), /切切/)
    }
    await p.setViewportSize({ width: 390, height: 844 })
    await writing.filter({ hasText: '切切' }).waitFor()
    assert(await image.evaluate((e) => e.isConnected))
    for (let i = 9; i <= 13; i++) await next(p, i, 5)
    assert.equal(call.count(), 1)
    await next(p, 14, 5)
    await p.locator(photo('soysmall')).waitFor()
    call.release()
    await p.locator('.shot-layer:not([data-art=soysmall])').waitFor({ state: 'detached' })
    assert.equal(await p.locator('.shot-layer').count(), 1)
    // Line 18 uses the same shot. After line 14 it can be fetched
    // speculatively but must not reappear on screen before its cue.
    assert(call.count() <= 2)
    assert.doesNotMatch(await p.locator('body').innerText(), /插画载入失败/)
    assert.equal(note.count(), 1)
  } finally {
    note.release()
    call.release()
    await p.close()
  }

  const q = await restore({ c: 12, i: 0, lap: 1 }, true)
  const phone = await q.locator(photo('notdelivered')).elementHandle()
  for (let i = 1; i <= 9; i++) {
    await next(q, i, 12)
    assert(await phone.evaluate((e) => e.isConnected))
    assert.equal(await q.locator('[data-ink=onplatform]').count(), 1)
  }
  await q.locator('.decision button').last().click()
  await q.locator('[data-ink=onplatform]').filter({ hasText: '登门' }).waitFor()
  assert(await phone.evaluate((e) => e.isConnected))
  assert.match(await q.locator('[data-ink=onplatform]').textContent(), /登门/)
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Delayed and canceled stills, letter rewind, eight updates and a choice on the same handset OK.',
  )
} finally {
  await close()
}
