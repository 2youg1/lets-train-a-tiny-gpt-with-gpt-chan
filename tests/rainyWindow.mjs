// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.MIST_PORT || 4873,
  process.env.MIST_URL,
  process.env.MIST_SHOTS,
)
const slip = '[data-ink=third-seat] svg',
  phone = '[data-ink=my-question] svg',
  grid = '[data-ink=mist] svg'
const board = '.exam-paper .scale-sheet'
async function choose(p, k, reply) {
  await p.locator('.decision button').nth(k).click()
  await p.locator('.words').filter({ hasText: reply }).waitFor()
}
const shown = async (p, selector, needle) => p.locator(selector).filter({ hasText: needle }).waitFor()

try {
  const p = await restore({ c: 13, i: 95, lap: 1 })
  await p.locator(slip).waitFor()
  await check(p, 'rip', '[data-ink=third-seat] g[data-scrap]', true)
  for (let i = 96; i <= 149; i++) {
    if (i === 108) await choose(p, 1, '码头')
    if (i === 130) await choose(p, 1, '漏报四次')
    if (i === 138) {
      await p.close()
      break
    }
    await next(p, i, 13)
    if (i === 98) {
      assert.equal(await p.locator(slip + ' [data-car]').count(), 0)
      await check(p, 'zero', slip + ' [data-scrap]', true)
    }
    if (i === 100) {
      await p.locator(slip + ' [data-car]').waitFor()
      assert.equal(await p.locator(slip + ' [data-dragon]').count(), 0)
    }
    if (i === 101) {
      await p.locator(slip + ' [data-dragon=third]').waitFor()
      await check(p, 'third', slip + ' [data-car]', true)
    }
    if (i === 102) await check(p, 'take', '.dialogue', true)
    if (i === 105 || i === 111) await check(p, 'ask' + i, phone, true)
    if (i === 107) await check(p, 'why', '.decision', true)
    if (i === 108) await shown(p, '.words', '轮渡')
    if (i === 113) await check(p, 'write', '.dialogue', true)
    if (i >= 114 && i <= 132) {
      await p.locator(grid).waitFor()
      if (i >= 115) assert.equal(await p.locator(grid + ' [data-cell]').count(), 4)
      if (i === 121) await p.locator(grid + ' [data-cell=FN][data-lit=true]').waitFor()
      if (i === 123 || i === 125 || i === 129) {
        const codes = await p
          .locator(grid + ' [data-lit=true]')
          .evaluateAll((all) => all.map((a) => a.dataset.cell))
        assert.deepEqual(codes, i === 129 ? ['TP', 'TN'] : i === 123 ? ['TP', 'FP'] : ['TP', 'FN'])
      }
      if (i === 130) assert.equal(await p.locator(grid + ' [data-cell=FN]').textContent(), 'FN10')
      if ([115, 119, 123, 126, 129, 130].includes(i)) await check(p, 'mist' + i, grid, true)
    }
    if (i === 134) {
      await shown(p, board, '67%')
      assert.equal(await p.locator(board + ' [data-alarm=true]').count(), 3)
      await p.locator(board).getByRole('button', { name: '45 分' }).click()
      await shown(p, board, '四趟全报到了')
      assert.equal(await p.locator(board + ' [data-alarm=true]').count(), 6)
      await check(p, 'fortyfive', board, true)
    }
    if (i === 136) {
      await shown(p, board, '75%')
      assert.equal(await p.locator(board + ' [data-alarm=true]').count(), 4)
      await check(p, 'sixtyfive', board, true)
    }
    if (i === 137) await check(p, 'metric', '.decision', true)
  }
  const q = await restore({ c: 13, i: 138, lap: 1 })
  for (let i = 138; i <= 149; i++) {
    if (i > 138) await next(q, i, 13)
    const art = {
      138: 'saltstop',
      139: 'coathook',
      140: 'barefloor',
      141: 'justintime',
      144: 'securely',
      145: 'sevenriders',
      148: 'questionglass',
      149: 'ticket',
    }[i]
    if (art) {
      await q.locator('.shot-layer[data-art=' + art + '] img').waitFor()
      await check(q, art, i === 148 ? phone : '.dialogue', true)
    }
  }
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Torn exam, follow-up to the ferry, mist, 2 counts, 4 thresholds and the two umbrellas checked.',
  )
} finally {
  await close()
}
