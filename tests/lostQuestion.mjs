// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.QUESTION_PORT || 4831,
  process.env.QUESTION_URL,
  process.env.QUESTION_SHOTS,
)
const start = (i, lap = 2) => restore({ c: 11, i, lap })
const through = async (p, a, b = a) => {
  for (let i = a; i <= b; i++) await next(p, i, 11)
}
const frame = (p, name) => p.locator('.shot-layer[data-art=' + name + '] img').waitFor()
const rule = '[data-ink=fogrules] svg'
const pack = '[data-ink=packing] svg'
try {
  const p = await start(149)
  await frame(p, 'tothesummit')
  await through(p, 150)
  await frame(p, 'treehook')
  await through(p, 151, 153)
  await frame(p, 'firstresponse')
  await through(p, 154, 155)
  await frame(p, 'watchbell')
  await through(p, 156, 157)
  await frame(p, 'remembersthebay')
  await check(p, 'box', '.dialogue', true)
  await through(p, 158, 160)
  await frame(p, 'costlyname')
  await through(p, 161, 162)
  await check(p, 'firstdraft', rule, true)
  for (let i = 163; i <= 168; i++) {
    await next(p, i, 11)
    const text = await p.locator(rule).textContent()
    assert.ok(text.includes('if "雾" in msg:'))
    assert.equal(text.includes('别出船'), true)
    if (i >= 164) {
      assert.ok(text.includes(i === 164 ? '今晚有雾' : i < 167 ? '雾散了' : '一头雾水'))
      assert.equal(text.split('别出船').length, i % 2 === 0 ? 3 : 2)
    }
  }
  await check(p, 'wrong', rule, true)
  await through(p, 169)
  await frame(p, 'fogcleared')
  await through(p, 170, 171)
  await frame(p, 'askpermission')
  await through(p, 172, 174)
  await frame(p, 'conditioner')
  await check(p, 'broken', '.dialogue', true)
  await through(p, 175)
  await check(p, 'badge', '[data-ink=namebadge] svg', true)
  await through(p, 176, 178)
  await frame(p, 'beside')
  await through(p, 179, 183)
  await p.locator(pack).filter({ hasText: '第九箱' }).waitFor()
  await through(p, 184)
  await frame(p, 'weightofit')
  await through(p, 185, 189)
  await frame(p, 'yesand')
  await check(p, 'hope', '.dialogue', true)
  await through(p, 190, 191)
  await frame(p, 'tinyhall')
  await through(p, 192, 195)
  await frame(p, 'justmybooks')
  await check(p, 'them', '.dialogue', true)
  assert.equal(await p.locator(pack).count(), 0)
  await p.locator('.dialogue').click()
  await p.locator(pack).filter({ hasText: '那我呢' }).waitFor()
  await check(p, 'backside', pack, true)
  await p.close()
  const s = await start(195, 1)
  await frame(s, 'justmybooks')
  await through(s, 196)
  assert.equal(await s.locator(pack).count(), 0)
  await s.close()
  assert.deepEqual(errors, [])
  console.log('Copper pipe, bell, three inputs, name badge, the ninth box and a private line on its back.')
} finally {
  await close()
}
