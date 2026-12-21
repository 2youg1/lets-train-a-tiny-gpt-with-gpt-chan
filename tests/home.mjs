// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.HOMEGAME_PORT || 4838,
  process.env.HOMEGAME_URL,
  process.env.HOMEGAME_SHOTS,
)
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
try {
  const p = await restore({ c: 13, i: 0, lap: 2 })
  const frames = new Map([
    [0, 'firstboat'],
    [2, 'paleeyelash'],
    [4, 'passinghome'],
    [7, 'springonions'],
    [15, 'stoprequest'],
    [17, 'pastfour'],
    [18, 'crumbornot'],
    [22, 'smallbites'],
    [23, 'cabinet'],
    [24, 'emptyholes'],
    [28, 'measuring'],
    [29, 'thewindhere'],
    [36, 'potfroth'],
    [38, 'toohigh'],
    [39, 'holdingback'],
  ])
  for (let i = 0; i < 40; i++) {
    if (i) await next(p, i, 13)
    if (!frames.has(i)) continue
    const id = frames.get(i)
    await art(p, id)
    if (i === 17) {
      const text = await p.locator('[data-ink=fare] svg').textContent()
      assert.match(text, /岬 西/)
      assert.match(text, /4 站2 人/)
    }
    await check(p, id, i === 17 ? '[data-ink=fare] svg' : '.dialogue', true)
    if (i === 28) {
      await p.locator('.dialogue').click()
      await p.locator('.shot-layer[data-version=copperhooks] img').waitFor()
      await check(p, 'hooks', '.dialogue', true)
    }
  }
  await p.close()
  const q = await restore({ c: 15, i: 33, lap: 1 })
  await art(q, 'measuring')
  assert.equal(await q.locator('[data-version=copperhooks]').count(), 0)
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'The first train, fare slip, shiso leaf, kitchen, blue cord and both views of the screw holes checked.',
  )
} finally {
  await close()
}
