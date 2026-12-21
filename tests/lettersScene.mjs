// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.LETTER_PORT || 4783,
  process.env.LETTER_URL,
  process.env.LETTER_SHOTS,
)
const start = (i, more) => restore({ c: 5, i, lap: 1, ...more })
const read = async (p, i, name) => {
  if (i !== null) await next(p, i, 5)
  await p.locator('.shot-layer[data-art=' + name + ']').waitFor()
}
const ink = '.shot-layer .preserve-name > span'
try {
  const p = await start(6)
  await read(p, null, 'foldednote')
  assert.equal(await p.locator(ink).count(), 0)
  await read(p, 7, 'foldednote')
  await p.locator(ink).getByText('久疏问候', { exact: false }).waitFor()
  assert.doesNotMatch(await p.locator(ink).textContent(), /切切|今晚/)
  await read(p, 8, 'foldednote')
  await p.locator(ink).getByText('切切', { exact: false }).waitFor()
  await check(p, 'front', ink, true)
  await read(p, 9, 'firstcall')
  await p.close()

  const q = await start(18)
  await read(q, 19, 'foldednote')
  assert.equal(await q.locator(ink).count(), 0)
  await read(q, 20, 'foldednote')
  await q.locator(ink).getByText('酱油', { exact: false }).waitFor()
  assert.doesNotMatch(await q.locator(ink).textContent(), /今晚|切切/)
  await read(q, 21, 'foldednote')
  await q.locator(ink).getByText('今晚', { exact: false }).waitFor()
  await check(q, 'back', ink, true)
  await q.keyboard.press('ArrowLeft')
  await at(q, 20, 5)
  await q.locator(ink).getByText('今晚', { exact: false }).waitFor({ state: 'detached' })
  assert.match(await q.locator(ink).textContent(), /酱油/)
  await q.close()

  const bottle = await start(76)
  await read(bottle, null, 'parasol')
  await check(bottle, 'plums', ink, true)
  assert.equal(await bottle.locator(ink + ' svg path').count(), 17)
  await bottle.close()
  const recipe = await start(82)
  await read(recipe, null, 'agedrecipe')
  for (const [j, words] of ['一层梅', '弄干', '多备点', '是糖啊'].entries()) {
    if (j) await read(recipe, 82 + j, 'agedrecipe')
    await recipe.locator(ink).filter({ hasText: words }).waitFor()
    if (j < 3) assert.doesNotMatch(await recipe.locator(ink).textContent(), /盐/)
  }
  await check(recipe, 'sugar', ink, true)
  await recipe.close()
  const kiln = await start(54)
  await read(kiln, null, 'kiln')
  assert.equal(await kiln.locator(ink).count(), 0)
  await read(kiln, 55, 'kiln')
  await kiln.locator('.preserve-name').waitFor()
  assert.equal(
    (await kiln.locator(ink).textContent()).replaceAll('\n', ''),
    '在白瓷上，亲手写几个字给重要的人。',
  )
  await check(kiln, 'flyer', ink, true)
  await kiln.close()

  for (const [choice, versions] of [
    ['reserved', 'leafpair'],
    ['enamel', 'enamel'],
    ['footmark', 'aftermeal'],
  ].entries()) {
    for (const lap of [1, 2]) {
      const i = lap === 1 ? 71 : 32
      const m = { c: 15, lap, i, trail: '-------' + choice }
      const cup = await restore(m)
      const detail = versions[lap - 1]
      const img = cup.locator('.shot-layer .photo[src$="/' + detail + '.webp"]')
      await img.waitFor()
      assert(await img.evaluate((el) => el.complete && el.naturalWidth))
      for (const width of [1280, 390]) {
        if (!process.env.LETTER_SHOTS) continue
        await cup.setViewportSize({ width, height: width === 1280 ? 720 : 844 })
        await cup.evaluate(async () => {
          await document.fonts.ready
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        })
        await cup.screenshot({
          path: process.env.LETTER_SHOTS + '/cup' + lap + choice + '-' + width + '.png',
        })
      }
      await next(cup, i + 1, 15)
      const original = lap === 1 ? 'reserved' : 'seafoam'
      await cup.locator('.shot-layer .photo[src$="/art/' + original + '.webp"]').waitFor()
      await cup.close()
    }
  }
  assert.deepEqual(errors, [])
  console.log('The other side of the letter only appears after the call. Rewinding the promise works.')
} finally {
  await close()
}
