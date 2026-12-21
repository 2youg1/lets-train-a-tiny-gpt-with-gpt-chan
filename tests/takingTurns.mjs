// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.TURNS_PORT || 4812,
  process.env.TURNS_URL,
  process.env.TURNS_SHOTS,
)
const open = (i, more) => restore({ c: 6, i, lap: 1, ...more })
const ink = '.shot-layer .preserve-name > span'
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + ']').waitFor()
const step = (p, i) => next(p, i, 6)
const lines = async (p, a, b) => {
  for (let i = a; i <= b; i++) await step(p, i)
}
try {
  for (const [j, phrase] of ['第一排', '扶正', '纪念照'].entries()) {
    const p = await open(152, { trail: '-----' + j })
    await art(p, 'easythere')
    assert.match(await p.locator('.words').textContent(), new RegExp(phrase))
    await p.close()
  }
  const p = await open(151)
  await art(p, 'rimgold')
  const cuts = {
    152: 'easythere',
    154: 'guardtemples',
    157: 'monitor',
    161: 'nowhere',
    164: 'whotaught',
    167: 'strokeofeight',
    169: 'reporting',
    170: 'monitor',
    181: 'reporting',
  }
  for (let i = 152; i <= 181; i++) {
    await step(p, i)
    if (cuts[i]) await art(p, cuts[i])
    if (i === 157) await p.locator('.backing-up').filter({ hasText: '备份完成' }).waitFor()
    if (i === 170) assert.doesNotMatch(await p.locator('.model-vars').textContent(), /宽度/)
    if (i === 173) await p.locator('.model-vars').filter({ hasText: '视野' }).waitFor()
    if (i === 176) await p.locator('.model-vars').filter({ hasText: '层数' }).waitFor()
    if (i === 179) {
      await p.locator('.model-vars').filter({ hasText: '2,280' }).waitFor()
      await check(p, 'inventory', ink, true)
    }
  }
  if (process.env.TURNS_SHOTS)
    for (const [width, height] of [
      [568, 320],
      [1280, 720],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height })
      await p.screenshot({ path: process.env.TURNS_SHOTS + '/pickFirst-' + width + '.png' })
    }
  await p.locator('.decision button').nth(1).click()
  await p.locator('.words').filter({ hasText: '体重' }).waitFor()
  await step(p, 182)
  const bill = '.parts-list'
  assert.equal(await p.locator(bill + ' button:enabled').count(), 3)
  assert.match(await p.locator(bill + ' strong').textContent(), /1,212/)
  await check(p, 'qkv', bill, true)
  await lines(p, 183, 185)
  assert.match(await p.locator('.words').textContent(), /称一下/)
  await check(p, 'parts', bill, true)
  for (const [idx, cost] of [492, 144, 576, 576, 492].entries()) {
    const b = p.locator(bill + ' button').nth(idx)
    await b.click()
    assert.equal(await b.getAttribute('aria-pressed'), 'true')
    assert.equal(await b.locator('span').last().textContent(), String(cost))
    assert.equal(await p.locator(bill + ' .bill-strip span[data-chosen=true]').count(), 1)
  }
  assert.match(await p.locator(bill + ' strong').textContent(), /合计\s+2,280/)
  await lines(p, 186, 191)
  await p.locator('.shot-layer[data-version=nosign]').waitFor()
  await check(p, 'unsigned', ink)
  await lines(p, 192, 194)
  await p.locator('.photo[src$="/art/signedfor.webp"]').waitFor()
  assert.doesNotMatch(await p.locator(ink).textContent(), /○|家属/)
  await step(p, 195)
  await p.locator(ink).filter({ hasText: '○' }).waitFor()
  await step(p, 196)
  assert.doesNotMatch(await p.locator(ink).textContent(), /家属/)
  await step(p, 197)
  await p.locator(ink).filter({ hasText: '家属' }).waitFor()
  await check(p, 'signed', ink, true)
  await p.keyboard.press('ArrowLeft')
  await at(p, 196, 6)
  await p.locator(ink).filter({ hasText: '家属' }).waitFor({ state: 'detached' })
  for (let i = 197; i <= 210; i++) {
    await step(p, i)
    const id = { 201: 'ourlittleone', 204: 'fallenpen', 205: 'younameit', 210: 'monitor' }[i]
    if (id) await art(p, id)
  }
  await p.locator('.insert .prompt').waitFor()
  assert.equal(await p.locator('.sample-line').count(), 0)
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Glasses, three remembered replies, live parameter counts, signing, her tail and the blank terminal all passed.',
  )
} finally {
  await close()
}
