// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.DREAM_PORT || 4809,
  process.env.DREAM_URL,
  process.env.DREAM_SHOTS,
)
const open = (i) => restore({ c: 6, i, lap: 1 })
const ink = '.preserve-name > span'
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + ']').waitFor()
try {
  const p = await open(0)
  const cuts = { 0: 'silvertrack', 3: 'cupguest', 10: 'sleepatlast', 14: 'unsent', 17: 'mynotes' }
  for (let i = 0; i <= 28; i++) {
    if (i) await next(p, i, 6)
    if (cuts[i]) await art(p, cuts[i])
    if (i === 14) {
      await p.locator(ink).filter({ hasText: '早安' }).waitFor()
      await check(p, 'dawn', ink, true)
    }
    if (i === 15) {
      await p.locator(ink + ':empty').waitFor()
      assert(!(await p.locator(ink).textContent()))
    }
    if (i === 16 || i === 19) await p.locator(ink).waitFor({ state: 'detached' })
    if (i === 22) {
      await p.locator(ink).filter({ hasText: '位置' }).waitFor()
      assert.equal(await p.locator(ink + ' svg').count(), 0)
    }
    if (i === 23 || i === 24) {
      const stage = i === 23 ? 'myFirst' : 'myBlock'
      await p.locator('svg[data-drawing=' + stage + ']').waitFor()
      assert.equal(await p.locator(ink + ' svg .pot-title').count(), i - 22)
      assert.doesNotMatch(await p.locator(ink).textContent(), /禁止|然后|回走/)
      await check(p, stage, ink)
    }
    if (i === 27) {
      await p.locator('.long-line').waitFor()
      assert.doesNotMatch(await p.locator(ink).textContent(), /回走/)
    }
  }
  await p.locator('.long-line b').filter({ hasText: '往回走' }).waitFor()
  await check(p, 'backward', ink, true)
  await p.keyboard.press('ArrowLeft')
  await at(p, 27, 6)
  await p.locator('.long-line b').waitFor({ state: 'detached' })
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Moonlit rails, the unsent message, the two kettles and the last underline follow all 29 beats.',
  )
} finally {
  await close()
}
