// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.CRANES_PORT || 4835,
  process.env.CRANES_URL,
  process.env.CRANES_SHOTS,
)
const birds = '[data-ink=cranes] svg'
const shelf = '[data-ink=sill] svg'
const card = '.cache-paper .scale-sheet'
const step = (p, i) => next(p, i, 12)
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
try {
  const p = await restore({ c: 12, i: 120, lap: 1 })
  await p.locator(birds).waitFor()
  assert.equal(await p.locator(birds + ' [data-bird]').count(), 4)
  assert.equal(await p.locator(birds + ' [data-kv]').count(), 8)
  await check(p, 'group', birds, true)
  await step(p, 121)
  for (const [name, k, n] of [
    ['两对', 'GQA', 4],
    ['一对', 'MQA', 2],
    ['四对', 'MHA', 8],
  ]) {
    await p.locator(card).getByRole('button', { name }).click()
    await p.locator(card).filter({ hasText: k }).waitFor()
    assert.equal(await p.locator(card + ' [data-kv]').count(), n)
    assert.equal(await p.locator(card + ' [data-bird]').count(), 4)
    await check(p, k, card)
  }
  for (let i = 122; i <= 133; i++) {
    await step(p, i)
    if (i === 123) {
      await p.locator(birds).filter({ hasText: 'K2V2' }).waitFor()
      assert.equal(await p.locator(birds + ' [data-kv]').count(), 4)
      await check(p, 'pairs', birds)
    }
    if (i === 127) await p.locator(card).filter({ hasText: 'MQA' }).waitFor()
    if (i === 129) {
      await art(p, 'handsonbirds')
      await p.locator('.words').filter({ hasText: '总共就一个' }).waitFor()
      await check(p, 'protect', '.dialogue', true)
    }
  }
  await p.close()
  const q = await restore({ c: 12, i: 135, lap: 1 })
  await q.locator(shelf).waitFor()
  assert.equal(await q.locator(shelf + ' [data-bird]').count(), 4)
  await check(q, 'sill', shelf, true)
  await step(q, 136)
  await q
    .locator(shelf + ' .tipped')
    .first()
    .waitFor()
  const visibility = () =>
    q
      .locator(shelf + ' .bird-sway')
      .evaluateAll((nodes) => nodes.map((n) => Number(getComputedStyle(n).opacity)))
  assert.deepEqual(await visibility(), [1, 1, 0, 0])
  await check(q, 'down', shelf, true)
  for (let i = 137; i <= 167; i++) {
    await step(q, i)
    if (i === 140) {
      await q.locator('[data-ink=origami]').filter({ hasText: '停电那天，如果' }).waitFor()
      await check(q, 'wing', '[data-ink=origami] svg', true)
    }
    if (i === 144) {
      await q.locator('[data-ink=fullnote]').filter({ hasText: '停电那天' }).waitFor()
      assert.ok(!(await q.locator('[data-ink=fullnote]').textContent()).includes('下山'))
    }
    if (i === 145) {
      await q.locator('[data-ink=fullnote]').filter({ hasText: '记得陪那个人下山。' }).waitFor()
      await check(q, 'note', '[data-ink=fullnote] svg', true)
    }
    if (i === 158) await q.locator('.shot-layer[data-art=firstresponse] [data-ink=firstword]').waitFor()
    if (i === 162) {
      await art(q, 'paper')
      await check(q, 'again', '.dialogue', true)
    }
    if (i === 167) await art(q, 'quickanswer')
  }
  await q.close()
  const a = await restore({ c: 12, i: 135, lap: 1 }, true)
  await a.locator(shelf).waitFor()
  await step(a, 136)
  await a
    .locator(shelf + ' .tipped')
    .first()
    .waitFor()
  const animation = () =>
    a
      .locator(shelf + ' .bird-sway')
      .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).animationName))
  assert.deepEqual(await animation(), ['tip-little', 'tip-little', 'last-two', 'last-two'])
  await a.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await animation(), ['none', 'none', 'none', 'none'])
  await a.close()
  assert.deepEqual(errors, [])
  console.log('Four birds, 4/2/1 KV heads, motion, stills, note and origin of watch duty checked.')
} finally {
  await close()
}
