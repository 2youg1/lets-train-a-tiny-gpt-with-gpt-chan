// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.SHELVES_PORT || 4830,
  process.env.SHELVES_URL,
  process.env.SHELVES_SHOTS,
)
const open = (i, lap = 1) => restore({ c: 10, i, lap })
const step = async (p, a, b = a) => {
  for (let i = a; i <= b; i++) await next(p, i, 10)
}
const shot = (p, art) => p.locator('.shot-layer[data-art=' + art + '] img').waitFor()
const shown = (p, text) => p.locator('.words').filter({ hasText: text }).waitFor()
const ink = '[data-ink=numbered] span'
try {
  const a = await open(101, 2)
  await shot(a, 'putdownlate')
  await step(a, 102, 105)
  await shot(a, 'bookswill')
  await step(a, 106, 108)
  await shot(a, 'stayshere')
  assert.equal(await a.locator(ink).count(), 0)
  await a.locator('.dialogue').click()
  await shown(a, '搬运用的')
  await check(a, 'number', ink, true)
  assert.equal(await a.locator(ink).innerText(), '07')
  await step(a, 109)
  await shot(a, 'shellsaway')
  await a.close()
  const p = await open(126)
  await shot(p, 'byfishingline')
  await check(p, 'cupleft', '.dialogue', true)
  await step(p, 127, 129)
  await shot(p, 'notebook')
  await step(p, 130, 133)
  await shot(p, 'oldbrass')
  await step(p, 134, 135)
  await shot(p, 'missedvisits')
  await step(p, 136, 137)
  await shot(p, 'iftheres')
  await check(p, 'lastRequest', '.decision', true)
  await p.locator('.decision button').nth(0).click()
  await shown(p, '别挪回去')
  await step(p, 138)
  await shown(p, '这回是她挪的')
  await step(p, 139)
  await shot(p, 'atouchofsilver')
  await step(p, 140)
  await shot(p, 'endofcall')
  await check(p, 'telephone', '.dialogue', true)
  await step(p, 141, 144)
  await shot(p, 'pickupplease')
  await check(p, 'sure', '.dialogue', true)
  await step(p, 145)
  await shot(p, 'littleweight')
  await check(p, 'shoulder', '.dialogue', true)
  await p.close()
  for (const [n, line, answer] of [
    [1, '当面还', '星图还了'],
    [2, '穿厚一点', '后天的天气'],
  ]) {
    const s = await open(137)
    await s.locator('.decision button').nth(n).click()
    await shown(s, line)
    await step(s, 138)
    await shown(s, answer)
    await s.close()
  }
  assert.deepEqual(errors, [])
  console.log('The shelf label, two chairs, three replies, the call and the shoulder in ten layouts.')
} finally {
  await close()
}
