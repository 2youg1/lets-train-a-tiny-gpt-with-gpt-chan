// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.STEPS_PORT || 4833,
  process.env.STEPS_URL,
  process.env.STEPS_SHOTS,
)
const sheet = '[data-ink=stonepath] svg'
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
try {
  const p = await restore({ c: 12, i: 38, lap: 2, echo: true })
  await p.locator('.shot-layer[data-version=twounused] img').waitFor()
  await check(p, 'tickets', '.dialogue', true)
  await next(p, 39, 12)
  await art(p, 'camphortree')
  for (let i = 40; i <= 58; i++) {
    await next(p, i, 12)
    if (i === 43) await art(p, 'tuitionfee')
    if (i === 47) await art(p, 'returnsteps')
    if ([49, 53, 54, 55].includes(i)) {
      const word = '今晚七点见'.slice(0, i === 49 ? 3 : i < 55 ? 4 : 5)
      await p.locator(sheet).filter({ hasText: word }).waitFor()
      assert.equal(await p.locator(sheet).textContent(), word)
      const stairs = p.locator(sheet + ' g[data-stone]')
      assert.equal(await stairs.count(), word.length)
      assert.equal(await stairs.last().getAttribute('data-stone'), String(word.length + 8))
      if (i === 55) {
        await check(p, 'firstStone', sheet + ' [data-stone="9"]')
        await check(p, 'lastStone', sheet + ' [data-stone="13"]', true)
      }
    }
    if (i === 50) await art(p, 'sevenaccident')
    if (i === 56) await art(p, 'stone')
    if (i === 58) await art(p, 'findapage')
  }
  await p.close()
  assert.deepEqual(errors, [])
  console.log('Ticket echo and three climbs, all ending on the correct stair.')
} finally {
  await close()
}
