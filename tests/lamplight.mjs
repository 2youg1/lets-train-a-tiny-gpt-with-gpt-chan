// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.LAMP_PORT || 4872,
  process.env.LAMP_URL,
  process.env.LAMP_SHOTS,
)
const start = (i) => restore({ c: 4, i, lap: 1 })
try {
  const p = await start(123)
  await next(p, 124, 4)
  await p.locator('.shot-layer[data-art=paperwall]').waitFor()
  await p.getByRole('button', { name: '把纸签挪开' }).click()
  await at(p, 125, 4)
  await p.locator('.shot-layer[data-art=holdhands]').waitFor()
  await p.close()

  const q = await start(135)
  await q.locator('.shot-layer[data-art=onehint]').waitFor()
  assert.equal(await q.locator('.preserve-name').count(), 0)
  await next(q, 136, 4)
  await check(q, 'hint', '.preserve-name[data-ink=onehint] > span', true)
  assert.equal(await q.locator('.preserve-name').textContent(), '我')
  await q.close()
  const r = await start(225)
  const ink = '.preserve-name[data-ink=wish]'
  await r.locator('.shot-layer[data-art=wish]').waitFor()
  assert.equal(await r.locator(ink).count(), 0)
  await next(r, 226, 4)
  await r.locator(ink).waitFor()
  assert.equal(await r.locator(ink).textContent(), '我等你。')
  assert.equal(await r.locator('.ink-flower').count(), 0)
  await next(r, 227, 4)
  await next(r, 228, 4)
  assert.equal(await r.locator('.ink-flower').innerText(), '等')
  await check(r, 'waiting', ink + ' > span', true)
  await r.close()
  const s = await start(238)
  await s.locator(ink).waitFor()
  assert.equal(await s.locator(ink).textContent(), '我等你。')
  await next(s, 239, 4)
  await s
    .locator(ink + ' > span > span:first-child span')
    .first()
    .waitFor()
  assert.equal(await s.locator(ink).textContent(), '你等我。我等你。')
  await check(s, 'twosides', ink + ' > span', true)
  await next(s, 240, 4)
  await s.locator('.shot-layer[data-art=uneasy]').waitFor()
  await s.close()
  const t = await start(283)
  await t.locator(ink).waitFor()
  assert.equal(await t.locator(ink).textContent(), '你等我，我等你。')
  await next(t, 284, 4)
  await t.locator('.appended').waitFor()
  assert.equal(await t.locator(ink).textContent(), '你等我，明年也和你来看灯。我等你。')
  await check(t, 'nextyear', ink + ' > span', true)
  await t.keyboard.press('ArrowLeft')
  await at(t, 283, 4)
  await t.locator('.appended').waitFor({ state: 'detached' })
  assert.equal(await t.locator(ink).textContent(), '你等我，我等你。')
  await t.close()

  const ride = await start(269)
  await ride.locator('.shot-layer[data-art=trainlight]').waitFor()
  await next(ride, 270, 4)
  const car = ride.locator('.rail-cars')
  await car.waitFor()
  assert.equal(await car.locator('.lit-window').count(), 14)
  await check(ride, 'crossing', '.rail-cars', true)
  await next(ride, 271, 4)
  await next(ride, 272, 4)
  await ride.getByRole('button', { name: '接住海灯' }).click()
  await at(ride, 273, 4)
  await ride.close()

  const enter = await restore({ c: 4, i: 280, lap: 1 }, true)
  const tunnel = enter.locator('svg[data-scene=approach]')
  await tunnel.waitFor()
  const frames = await tunnel.evaluate(async (el) => {
    const train = el.querySelector('.rail-cars')
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const run = train.getAnimations()[0]
    if (!run) return []
    run.pause()
    return [0, 1300, 2850, 4599].map((t) => {
      run.currentTime = t
      const boundary = el.getBoundingClientRect().right
      return [...train.querySelectorAll('.lit-window')].filter(
        (v) => v.getBoundingClientRect().right < boundary,
      ).length
    })
  })
  assert.equal(frames.length, 4)
  assert.equal(frames[0], 14)
  assert(frames[1] < 14 && frames[1] > frames[2] && frames[2] > 0)
  assert.equal(frames[3], 0)
  await next(enter, 281, 4)
  await enter.locator('svg[data-scene=dark]').waitFor()
  await enter.close()
  assert.deepEqual(errors, [])
  console.log('Two wet strips, the hidden line, the comma and the annual invitation stay in their places.')
} finally {
  await close()
}
