// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, next, check, errors, close } = await sceneTools(
  process.env.LETTER_PORT || 4814,
  process.env.LETTER_URL,
  process.env.LETTER_SHOTS,
)
const open = (i) => restore({ c: 6, i, lap: 1 })
const move = async (p, a, b) => {
  for (let j = a; j <= b; j++) await next(p, j, 6)
}
try {
  const p = await open(253)
  const ink = p.locator('[data-ink=shoplist]>span')
  for (const [i, text] of ['鸡蛋两只，', '鸡蛋两只，青菜半', '鸡蛋两只，青菜半'].entries()) {
    if (i) await next(p, 253 + i, 6)
    await ink
      .getByText(text, { exact: true })
      .or(ink.filter({ hasText: text }))
      .first()
      .waitFor()
    assert.equal(await ink.textContent(), text)
    if (i === 2) await check(p, 'grocery', '[data-ink=shoplist]>span', true)
  }
  await move(p, 256, 263)
  const sheet = p.locator('.addressed')
  const row = sheet.locator('button')
  const output = sheet.locator('output')
  for (const [k, word] of ['托人', '收信人', '寄出去'].entries()) {
    await row.nth(k).click()
    assert.match(await output.innerText(), new RegExp(word))
    assert.equal(await row.nth(k).getAttribute('aria-pressed'), 'true')
    if (k === 0) await check(p, 'who', '.addressed', true)
  }
  await move(p, 264, 266)
  await sheet.locator('small').waitFor()
  assert.equal(await row.count(), 2)
  for (const [k, word] of ['更喜欢甲', '更喜欢乙'].entries()) {
    await row.nth(k).click()
    assert.match(await sheet.locator('small').innerText(), new RegExp(word))
  }
  await check(p, 'both', '.addressed', true)
  await next(p, 267, 6)
  assert.match(await sheet.locator('small').innerText(), /更喜欢乙/)
  // The inserted episode starts here. Old bookmarks still use 268 for
  // the line after it. Neither side should keep the preference sheet.
  await next(p, 350, 6)
  await sheet.waitFor({ state: 'detached' })
  await p.close()
  const returnPage = await open(503)
  await next(returnPage, 268, 6)
  assert.equal(await returnPage.locator('.addressed').count(), 0)
  await returnPage.close()
  assert.deepEqual(errors, [])
  console.log(
    'The shopping list unfolds across three lines. Demonstrations distinguish roles and a false claim. Both preferences work, fit and stay local.',
  )
} finally {
  await close()
}
