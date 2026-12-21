// SPDX-License-Identifier: MPL-2.0
import { sceneTools } from './sceneTools.mjs'
import assert from 'node:assert/strict'
const dir = process.env.TWO_READERS_SHOTS
const { restore, at, next, check, close, errors } = await sceneTools(
  process.env.TWO_READERS_PORT || 4955,
  process.env.TWO_READERS_URL,
  dir,
)
const start = (i, lap = 1, fx = false) => restore({ c: 4, i, lap }, fx)
const art = async (p, key, side = 'art') => {
  const photo = p.locator('.shot-layer:last-child .photo[src$="/' + side + '/' + key + '.webp"]')
  await photo.waitFor()
  await photo.evaluate((img) => img.decode())
}
const shot = async (p, k) => {
  if (dir) await p.screenshot({ path: dir + '/' + k + '.png' })
}
const step = (p, i) => next(p, i, 4)
try {
  const names = [
    'thankyouhere',
    'eartosea',
    'redtip',
    'redtip',
    'redtip',
    'redtip',
    'goldenhour',
    'reflection',
  ]
  for (const [width, height, lap] of [
    [390, 844, 1],
    [1280, 720, 2],
  ]) {
    const a = await start(43, lap, true)
    await a.setViewportSize({ width, height })
    for (const [k, name] of names.entries()) {
      await step(a, 44 + k)
      await art(a, name, width === 390 ? 'portrait' : 'art')
      if (k < 7) assert.equal(await a.locator('[data-art=reflection]').count(), 0)
      if (k < 3) assert.equal(await a.locator('.shot-layer').count(), 1)
      if (dir && [0, 1, 2, 6, 7].includes(k)) {
        await a.waitForTimeout(900)
        await shot(a, 'coast-' + k + '-' + width)
      }
    }
    assert.match(await a.locator('.words').innerText(), /窗外是海。\n玻璃里，她在看我/)
    await a.keyboard.press('ArrowLeft')
    await at(a, 50, 4)
    await art(a, 'goldenhour', width === 390 ? 'portrait' : 'art')
    await a.close()
  }
  const b = await start(307)
  const ink = b.locator('[data-ink=two-readers] > span')
  for (let i = 307; i <= 311; i++) {
    if (i > 307) await step(b, i)
    await art(b, 'underthesaucer')
    assert.equal(await ink.count(), 0)
  }
  await step(b, 312)
  await art(b, 'tworeaders')
  await check(b, 'address', '[data-ink=two-readers] > span', true)
  assert.equal(await ink.textContent(), '山上的姐姐还有帮忙数数的人')
  const sizes = await ink
    .locator('small span')
    .evaluateAll((letters) => letters.map((n) => parseFloat(getComputedStyle(n).fontSize)))
  assert.equal(sizes.length, 8)
  assert.ok(sizes.every((s, j) => !j || s < sizes[j - 1]))
  await b.keyboard.press('z')
  await b.locator('.clear-page').waitFor()
  assert.match(await b.locator('.clear-page').innerText(), /还有帮忙数数的人/)
  await b.keyboard.press('Escape')
  await step(b, 313)
  await b.keyboard.press('h')
  await ink.waitFor()
  assert.match(await ink.textContent(), /帮忙数数/)
  await b.keyboard.press('h')
  await step(b, 314)
  await step(b, 315)
  await art(b, 'liftwhale')
  await ink.waitFor({ state: 'detached' })
  await step(b, 316)
  await art(b, 'readitproperly')
  assert.match(await b.locator('.words').innerText(), /和帮忙数数的人/)
  for (let i = 317; i <= 323; i++) await step(b, i)
  const page = b.locator('[data-ink=blue-reply] svg')
  await page.waitFor()
  const columns = page.locator('[data-written]')
  assert.equal(await columns.count(), 2)
  assert.doesNotMatch(await page.getAttribute('aria-label'), /送给/)
  await step(b, 324)
  await page.locator('[data-written="2"]').waitFor()
  assert.match(await page.textContent(), /送给你们/)
  assert.doesNotMatch(await page.textContent(), /每年/)
  await step(b, 325)
  await page.locator('[data-written="3"]').waitFor()
  await check(b, 'present', '[data-ink=blue-reply] svg', true)
  assert.match(await page.textContent(), /每年都可以演/)
  await b.keyboard.press('ArrowLeft')
  await at(b, 324, 4)
  await page.locator('[data-written="3"]').waitFor({ state: 'detached' })
  assert.doesNotMatch(await page.textContent(), /每年/)
  await b.close()
  assert.deepEqual(errors, [])
  console.log(
    'Both trips to the sea, her gaze delayed until the glass, and eight letters running out of space on the other side of Xiaoman’s envelope checked.',
  )
} finally {
  await close()
}
