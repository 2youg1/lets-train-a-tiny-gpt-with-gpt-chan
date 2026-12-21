// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, next } = await sceneTools(
  process.env.DAY_PORT || 4824,
  process.env.DAY_URL,
  process.env.DAY_SHOTS,
)
const open = (i, lap, n) => restore({ c: 8, i, lap, trail: '-'.repeat(21) + n })
const art = async (p, id) => p.locator('[data-art=' + id + '] img').waitFor()
try {
  for (const choice of [0, 1]) {
    const first = await open(22, 1, choice)
    const href = choice === 0 ? '/memory/firstknock.webp' : '/art/'
    await first.locator('.shot-layer:last-child img[src^="' + href + '"]').waitFor()
    await first.locator('.words').filter({ hasText: choice === 0 ? '手背' : '挡住过道' }).waitFor()
    await first.close()
  }
  const q = await open(181, 1, 1)
  await q.locator('.words').filter({ hasText: '过道' }).waitFor()
  await art(q, 'unasked')
  await q.close()
  const p = await open(179, 2, 0)
  await art(p, 'homelocal')
  for (let i = 180; i <= 190; ++i) {
    await next(p, i, 8)
    const id = {
      181: 'unasked',
      182: 'mybusiness',
      187: 'thewords',
      188: 'heardclearly',
      190: 'thirdstroke',
    }[i]
    if (id) await art(p, id)
    if (i === 181) await p.locator('.words').filter({ hasText: '敲门' }).waitFor()
  }
  const sign = '[data-ink=weekday]'
  await p.locator(sign + ' svg[aria-label*=一笔]').waitFor()
  await p.locator('.dialogue').click()
  await p.locator('.words').filter({ hasText: '戳破了纸' }).waitFor()
  await p.locator(sign + ' svg[aria-label*=戳破]').waitFor()
  await check(p, 'pierced', sign + ' svg', true)
  await p.close()
  assert.deepEqual(errors, [])
  console.log('Different promises from the two seats. No Wednesday inscription before the return trip.')
} finally {
  await close()
}
