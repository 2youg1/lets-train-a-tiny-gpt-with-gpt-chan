// SPDX-License-Identifier: MPL-2.0
// Last lesson: fallible recollection, return to the same page, readable boards
// and the persistent CRT during the three claps. Run after bun run build.
import { sceneTools } from './sceneTools.mjs'
import assert from 'node:assert/strict'
const { restore, check, at, next, errors, close } = await sceneTools(
  process.env.LESSON_PORT || 4793,
  process.env.LESSON_URL,
  process.env.LESSON_SHOTS,
)
try {
  const p = await restore({ c: 14, i: 46, lap: 1 })
  await check(p, 46, '.record-line')
  await next(p, 47)
  await next(p, 48)
  assert.equal(await p.locator('.eyelids').evaluate((d) => getComputedStyle(d).opacity), '1')
  const correct = ['RoPE', 'Muon', '通信与计算重叠', 'FlashAttention', '嵌入层与输出头']
  for (let j = 0; j < 5; j++) {
    const i = 49 + j * 2
    await next(p, i)
    const b = p.locator('.whisper-options button')
    const index = (await b.allTextContents()).indexOf(correct[j])
    assert.ok(index >= 0)
    await b.nth(1 - index).click()
    await p.locator('.whisper-options button[data-miss=true]').waitFor()
    assert.doesNotMatch(await p.locator('.summon p').textContent(), /试着接一句/)
    await at(p, i)
    await check(p, i, '.summon')
    await b.nth(index).click()
    await at(p, i + 1)
    assert.equal(await p.locator('.filled-star').count(), j + 1)
  }
  await next(p, 59)
  assert.equal(await p.locator('.eyelids').evaluate((d) => getComputedStyle(d).opacity), '0')
  for (let i = 60; i <= 116; i++) {
    await next(p, i)
    if ([62, 68, 72, 74, 77, 80, 83, 88, 93, 97, 103, 106, 109, 112, 116].includes(i))
      await check(p, i, i >= 110 ? '.pr-paper' : '.writing', i === 116)
    if (i === 79) assert.equal(await p.locator('.writing em').count(), 2)
  }
  const table = await p.locator('.pr-paper').textContent()
  for (const term of ['39.914', '73.889', '18 次', '9 次', '两次', '缺一份', '估算'])
    assert.ok(table.includes(term))
  await p.close()
  for (const [c, i] of [
    [1, 60],
    [1, 138],
    [3, 62],
    [13, 129],
  ]) {
    const page = await restore({ c, i, lap: 1 })
    if (c === 13) {
      const grid = '[data-ink=mist] svg'
      await page
        .locator(grid + ' [data-lit=true]')
        .first()
        .waitFor()
      assert.equal(await page.locator(grid + ' [data-lit=true]').count(), 2)
      await check(page, 'grid', grid, true)
    } else await page.locator('.insert [data-lit=true]').first().waitFor()
    await page.close()
  }
  const autoplay = await restore({ c: 14, i: 55, lap: 2 }, true)
  await autoplay.locator('.quick button').filter({ hasText: '自动' }).click()
  await at(autoplay, 56)
  await autoplay.close()
  assert.deepEqual(errors, [])
  console.log(
    'All five interjections retried, keyboard/auto-compatible passage, 21 boards and actions at ten sizes, restored highlights and two ablations checked.',
  )
} finally {
  await close()
}
