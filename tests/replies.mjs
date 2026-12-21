// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.REPLY_PORT || 4836,
  process.env.REPLY_URL,
  process.env.REPLY_SHOTS,
)
const card = '.reply-paper .scale-sheet'
const step = (p, i) => next(p, i, 12)
const checkText = (p, text) => p.locator(card).filter({ hasText: text }).waitFor()
async function choose(p, label, text) {
  await p.locator(card).getByRole('button', { name: label, exact: true }).click()
  await checkText(p, text)
}
try {
  for (const [j, reply] of ['眼睛都酸了', '带我一起走', '两个都不肯回头'].entries()) {
    const p = await restore({ c: 12, i: 167, lap: 1 })
    await step(p, 168)
    if (j === 0) await check(p, 'waiting', '.decision', true)
    await p.locator('.decision button').nth(j).click()
    await p.locator('.words').filter({ hasText: reply }).waitFor()
    assert.equal(await p.locator('.byline').textContent(), 'GPT酱')
    await step(p, 169)
    await p.locator('[data-ink=delay] svg').filter({ hasText: '多久会有回音' }).waitFor()
    if (j === 1) await check(p, 'stopwatch', '[data-ink=delay] svg', true)
    if (j === 2) {
      for (let i = 170; i <= 177; i++) {
        await step(p, i)
        if (i === 170) {
          await checkText(p, '没有后续间隔')
          await choose(p, '4 个', '3 × 17 ms')
          await choose(p, '10 个', '9 × 17 ms')
          assert.equal(await p.locator(card + ' [data-token]').count(), 10)
          await check(p, 'intervals', card, true)
        }
        if (i === 174) {
          await checkText(p, '整批 20 个')
          await choose(p, '8 人', '整批 80 个')
          await check(p, 'rate', card)
        }
        if (i === 176) {
          await checkText(p, '共 6 拍')
          await check(p, 'bench', card, true)
          await choose(p, '等齐再换', '共 7 拍')
        }
      }
    }
    await p.close()
  }
  const q = await restore({ c: 12, i: 180, lap: 1 })
  for (let i = 181; i <= 197; i++) {
    await step(q, i)
    if (i === 181) {
      await checkText(q, 'P95　1100 ms')
      assert.equal(await q.locator(card + ' [data-rank]').count(), 100)
      await choose(q, '一样快', 'P99　180 ms')
      await choose(q, '4 人慢', 'P99　2100 ms')
      await checkText(q, 'P95　100 ms')
      await check(q, 'p95', card, true)
    }
    if (i === 183) {
      await checkText(q, 'P99　2100 ms')
      await q
        .locator('[data-ink=delay] svg')
        .filter({ hasText: '96 份各等 100 毫秒' })
        .filter({ hasText: '4 份各等 2100 毫秒' })
        .waitFor({ state: 'attached' })
    }
    if (i === 186) {
      await q.locator('[data-ink=firstfile]').filter({ hasText: '我想回家' }).waitFor()
      assert.ok(!(await q.locator('[data-ink=firstfile]').textContent()).includes('明天见'))
    }
    if (i === 187) {
      await q.locator('[data-ink=firstfile]').filter({ hasText: '好。明天见。' }).waitFor()
      await check(q, 'program', '[data-ink=firstfile] svg', true)
    }
    if (i === 190) {
      await checkText(q, '换成「一」')
      await check(q, 'speculate', card, true)
      await choose(q, '全对', '「终」')
      assert.equal(await q.locator(card + ' [data-emitted=accepted]').count(), 6)
      await choose(q, '头一个错', '换成「好」')
      assert.equal(await q.locator(card + ' [data-emitted=accepted]').count(), 0)
    }
  }
  // Follow the puppet episode into the next scene on an old bookmark.
  await step(q, 220)
  await q.locator('.shot-layer[data-art=sleepscript] img').waitFor()
  await q.close()
  const weights = await restore({ c: 12, i: 425, lap: 1 })
  for (let i = 198; i <= 205; i++) {
    await step(weights, i)
    if (i === 203) {
      await checkText(weights, '4 字节')
      await choose(weights, '4 位两组', '0.04')
      await choose(weights, '8 位一组', '8 字节')
      await check(weights, 'small', card, true)
    }
  }
  await weights.close()
  assert.deepEqual(errors, [])
  console.log(
    'Three replies, TTFT, intervals, batching, nearest ranks, greedy speculation and weight scales checked.',
  )
} finally {
  await close()
}
