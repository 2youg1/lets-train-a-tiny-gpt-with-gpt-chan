// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.WATCH_PORT || 4842,
  process.env.WATCH_URL,
  process.env.WATCH_SHOTS,
)
try {
  const p = await restore({ c: 13, i: 214, lap: 1 })
  const art = {
    217: 'andtheninety',
    221: 'allready',
    222: 'nodelkey',
    224: 'smile',
    227: 'shifts',
    228: 'fornextwatch',
    230: 'break',
    232: 'whowill',
    236: 'chairout',
    237: 'polished',
    238: 'watchstation',
  }
  for (let i = 214; i <= 238; i++) {
    if (i > 214) await next(p, i, 13)
    if (i === 227) await p.locator('.words').filter({ hasText: '明天也来' }).waitFor()
    if (art[i]) {
      await p.locator('.shot-layer[data-art=' + art[i] + '] img').waitFor()
      await check(p, art[i], '.dialogue', true)
    }
    if (i === 229) {
      const caption = '[data-ink=night-mail] svg'
      await p.locator(caption).filter({ hasText: '请交下一位值夜人' }).waitFor()
      await check(p, 'addressee', caption, true)
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'The missing caps, a stamped envelope, duty chair and station through glass pass ten screen sizes.',
  )
} finally {
  await close()
}
