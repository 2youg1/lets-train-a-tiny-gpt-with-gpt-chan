// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.FISH_PORT || 4844,
  process.env.FISH_URL,
  process.env.FISH_SHOTS,
)
const art = {
  269: 'fivelong',
  273: 'inthedip',
  274: 'smallcall',
  275: 'sixthtime',
  279: 'readthelong',
  286: 'polished',
  287: 'dontcallhere',
  290: 'calldirect',
  292: 'justhere',
  295: 'callagain',
  300: 'besideme',
}
const ink = '[data-ink=night-mail] svg'
async function imageAt(p, i) {
  if (!art[i]) return
  await p.locator('.shot-layer[data-art=' + art[i] + '] img').waitFor()
  await check(p, art[i], '.dialogue', true)
}
try {
  for (let j = 0; j < 3; j++) {
    const start = j === 0 ? 269 : 282
    const p = await restore({ c: 13, i: start, lap: j === 0 ? 2 : 1, trail: '-' + j })
    for (let i = start; i <= 282; i++) {
      if (i > start) await next(p, i, 13)
      await imageAt(p, i)
      if (i === 281) {
        const report = '[data-ink=one-train] svg'
        await p.locator(report).filter({ hasText: '9 / 10' }).filter({ hasText: '暂缓' }).waitFor()
        await check(p, 'report', report, true)
      }
    }
    const btn = p.locator('.decision button').nth(j)
    await btn.waitFor()
    if (j === 0) await check(p, 'blank', '.decision', true)
    const message = (await btn.innerText()).match(/「(.+)」/)[1]
    const letter = p.locator('.shot-layer[data-art=lastsheet] ' + ink)
    assert.equal(await letter.count(), 0)
    await btn.click()
    await letter.filter({ hasText: message }).waitFor()
    await check(p, 'message' + j, ink, true)
    await next(p, 283, 13)
    assert.equal((await letter.textContent()).trim(), message)
    for (let i = 284; i <= 301; i++) {
      await next(p, i, 13)
      if (j === 0) await imageAt(p, i)
      if (i === 291)
        await p
          .locator('.words')
          .filter({ hasText: ['和那次隔着茶盘', '那句客套话', '很轻的声音'][j] })
          .waitFor()
      if (i === 293 || i === 295 || i === 297)
        await p.locator('.byline').filter({ hasText: 'GPT酱 · 电话' }).waitFor()
    }
    if (j === 0) {
      await p.locator('.dialogue').click()
      await p.locator('.shot-layer[data-version=firstwordshard] img').waitFor()
      await p.locator(ink).filter({ hasText: '越熟的人' }).waitFor()
      await check(p, 'redbook', ink, true)
    }
    await next(p, 0, 14)
    await next(p, 1, 14)
    for (let i = 193; i <= 231; i++) await next(p, i, 14)
    await next(p, 2, 14)
    await p
      .locator('.shot-layer[data-art=lastsheet] [data-ink=impression]')
      .filter({ hasText: message })
      .waitFor()
    await p
      .locator('.words')
      .filter({ hasText: ['请听完', '不知道', '先问问讲故事的人'][j] })
      .waitFor()
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Both ends of the call and all three letters turn over together. The last note in the book waits until the second read.',
  )
} finally {
  await close()
}
