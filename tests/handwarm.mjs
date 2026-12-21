// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.HANDS_PORT || 4837,
  process.env.HANDS_URL,
  process.env.HANDS_SHOTS,
)
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
try {
  const p = await restore({ c: 12, i: 198, lap: 2 })
  const clock = '[data-ink=threeam] svg'
  await p.locator(clock).waitFor()
  assert.deepEqual(
    await p.locator(clock + ' [data-segment]').evaluateAll((els) => els.map((e) => e.dataset.segment)),
    ['0', '3', '0', '0'],
  )
  await check(p, 'clock', clock, true)
  const beats = new Map([
    [199, 'drowsyarms'],
    [200, 'onesmallchime'],
    [206, 'ihaventtaught'],
    [208, 'willcomeup'],
    [209, 'straightback'],
    [211, 'bothcold'],
    [213, 'whitemist'],
    [214, 'shadowofbirds'],
    [216, 'firstcold'],
    [217, 'warmagain'],
    [218, 'stillcold'],
    [219, 'sunthrough'],
  ])
  for (let i = 199; i <= 219; i++) {
    await next(p, i, 12)
    if (!beats.has(i)) continue
    const id = beats.get(i)
    await art(p, id)
    if (i === 216 || i === 218)
      assert.equal((await p.locator('.words').innerText()).trim(), i === 216 ? '……冷。' : '还冷。')
    await check(p, id, '.dialogue', true)
  }
  await p.locator('.dialogue').click()
  await p.locator('.shot-layer[data-version=sunnysecret] img').waitFor()
  assert.ok((await p.locator('.words').innerText()).includes('不怕冷'))
  await check(p, 'secret', '.dialogue', true)
  await p.close()
  const q = await restore({ c: 12, i: 213, lap: 1 }, true)
  await art(q, 'whitemist')
  const layer = q.locator('.shot-layer:last-child')
  const motion = () => layer.evaluate((el) => getComputedStyle(el, '::after').animationName)
  assert.equal(await motion(), 'hand-mist')
  assert.equal(await layer.evaluate((el) => getComputedStyle(el, '::after').animationDuration), '1.42s')
  for (let i = 214; i <= 217; i++) await next(q, i, 12)
  await art(q, 'warmagain')
  assert.equal(await motion(), 'hand-mist')
  assert.equal(await layer.evaluate((el) => getComputedStyle(el, '::after').animationDuration), '1.65s')
  await q.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await motion(), 'none')
  await q.close()
  assert.deepEqual(errors, [])
  console.log('03:00, two different answers, dawn, motion settings and second journey checked.')
} finally {
  await close()
}
