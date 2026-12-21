// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.VAULT_PORT || 4829,
  process.env.VAULT_URL,
  process.env.VAULT_SHOTS,
)
const start = (i, lap = 2) => restore({ c: 11, i, lap })
const jump = async (p, a, b = a) => {
  for (let i = a; i <= b; i++) await next(p, i, 11)
}
const shot = (p, k) => p.locator('.shot-layer[data-art=' + k + '] img').waitFor()
const packing = '[data-ink=packing] svg'
try {
  const p = await start(0)
  await shot(p, 'twoseconds')
  await jump(p, 1)
  await shot(p, 'powerback')
  await jump(p, 2, 6)
  await shot(p, 'whatanswered')
  await jump(p, 7, 12)
  await shot(p, 'whoknocked')
  await check(p, 'tailunder', '.dialogue', true)
  await jump(p, 13)
  await shot(p, 'shelaughs')
  await jump(p, 14, 20)
  await shot(p, 'secretbutton')
  await jump(p, 21, 22)
  await shot(p, 'moveplease')
  await jump(p, 23, 26)
  await shot(p, 'archive')
  await jump(p, 27, 28)
  await check(p, 'tags', '[data-ink=logbooks] svg', true)
  assert.equal(
    await p
      .locator('[data-ink=logbooks] text')
      .allTextContents()
      .then((a) => a.join('')),
    '晴微风阴有浪雨停航雨停航雨今天也是',
  )
  await jump(p, 29)
  await shot(p, 'voices')
  await jump(p, 30, 31)
  await shot(p, 'secondonly')
  await jump(p, 32, 36)
  await shot(p, 'power')
  await jump(p, 37, 39)
  await check(p, 'eight', '[data-ink=lit-up] svg', true)
  assert.equal(await p.locator('[data-ink=lit-up] path[stroke="#efffff"]').count(), 8)
  await jump(p, 40, 41)
  await shot(p, 'houseplan')
  await jump(p, 42, 43)
  await shot(p, 'onceweather')
  await jump(p, 44, 48)
  await shot(p, 'badnews')
  await check(p, 'unfold', '.dialogue', true)
  await jump(p, 49)
  await check(p, 'packing', packing, true)
  assert.equal(await p.locator(packing + ' rect').count(), 8)
  assert.doesNotMatch(await p.locator(packing).textContent(), /第九箱|月底/)
  await jump(p, 50, 54)
  await shot(p, 'andthebooks')
  assert.equal(await p.locator(packing).count(), 0)
  await p.locator('.dialogue').click()
  await p.locator(packing).filter({ hasText: '月底' }).waitFor()
  await check(p, 'handover', packing, true)
  await jump(p, 55)
  await shot(p, 'andthebooks')
  await p.close()
  const s = await start(182, 1)
  await s.locator(packing).waitFor()
  assert.doesNotMatch(await s.locator(packing).textContent(), /第九箱|月底/)
  await jump(s, 183)
  await s.locator(packing).filter({ hasText: '第九箱' }).waitFor()
  await check(s, 'carry', packing, true)
  await s.close()
  assert.deepEqual(errors, [])
  console.log(
    'Blackout, knocks, five weather labels, eight lights, packing list and ninth box in ten layouts.',
  )
} finally {
  await close()
}
