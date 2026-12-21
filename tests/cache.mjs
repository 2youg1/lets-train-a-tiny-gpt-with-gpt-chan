// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const { restore, check, errors, close, next } = await sceneTools(
  process.env.CACHE_PORT || 4834,
  process.env.CACHE_URL,
  process.env.CACHE_SHOTS,
)
const sheet = '.cache-paper .scale-sheet'
const bare = '[data-ink=copied] svg'
const button = (p, label) => p.locator(sheet).getByRole('button', { name: label, exact: true }).click()
const inspect = (p, text) => p.locator(sheet).filter({ hasText: text }).waitFor()
const step = (p, i) => next(p, i, 12)
const verify = (p, name) => check(p, name, sheet, true)
try {
  const p = await restore({ c: 12, i: 67, lap: 1 })
  await p.locator(bare).filter({ hasText: '今晚七点见' }).waitFor()
  assert.equal(await p.locator(bare + ' rect').count(), 10)
  await check(p, 'rows', bare, true)
  for (let i = 68; i <= 77; i++) {
    await step(p, i)
    if (i === 70) {
      await inspect(p, '「今」的 Q')
      await button(p, '七')
      await inspect(p, '这次可读「今晚七」')
      await verify(p, 'query')
    }
    if (i === 71) await inspect(p, '只能看自己')
    if (i === 77) {
      await inspect(p, '第 2 层')
      await button(p, '第一层')
      await inspect(p, '第 1 层')
      await verify(p, 'layer')
    }
  }
  await step(p, 78)
  await p.locator(bare).filter({ hasText: '风从海上' }).waitFor()
  await check(p, 'four', bare)
  for (let i = 79; i <= 83; i++) await step(p, i)
  await inspect(p, '新算 1 格，沿用 5 格')
  const n = async (kind) => p.locator(sheet + ' [data-projection=' + kind + ']').count()
  assert.equal(await n('new'), 6)
  assert.equal(await n('reuse'), 9)
  assert.deepEqual(await p.locator(sheet + ' [data-result]').allTextContents(), ['吹', '过', '来'])
  await verify(p, 'sea')
  await button(p, '从头算')
  await inspect(p, '新算 6 格')
  assert.equal(await n('new'), 15)
  assert.equal(await n('reuse'), 0)
  await button(p, '第一遍')
  await button(p, '用缓存')
  await inspect(p, '新算 4 格，沿用 0 格')
  await step(p, 84)
  assert.equal(await p.locator(sheet).count(), 0)
  await check(p, 'choice', '.decision', true)
  await p.locator('.decision button').first().click()
  await p.locator('.words').filter({ hasText: '第一遍已经' }).waitFor()
  await step(p, 85)
  await inspect(p, '每一层都能沿用')
  await button(p, '七点')
  await inspect(p, '前文不变的 5 格')
  await button(p, '九点')
  await inspect(p, '前文不变的 2 格')
  await verify(p, 'revision')
  await p.close()
  const q = await restore({ c: 12, i: 92, lap: 1 })
  await step(q, 93)
  await q.locator(bare + ' [opacity="1"]').waitFor()
  await check(q, 'pressed', bare, true)
  for (let i = 94; i <= 119; i++) {
    await step(q, i)
    assert.equal(
      await q.locator('.insert .paper-note').count(),
      0,
      'A second piece of paper would cover the calculator.',
    )
    if (i === 94) await q.locator('.shot-layer[data-art=switchclick]').waitFor()
    if (i === 101) {
      await button(q, '32 格')
      await inspect(q, '读 32 对')
      await verify(q, 'reads')
    }
    if (i === 105) await check(q, 'data', bare, true)
    if (i === 106) {
      await inspect(q, '2 × 64 × 2')
      await button(q, '一层')
      await inspect(q, '256 字节')
      await verify(q, 'unit')
    }
    if (i === 109) await inspect(q, '4,096 字节')
    if (i === 110) {
      await q.locator('[data-calc]').filter({ hasText: '4096' }).waitFor()
      await check(q, 'calculator', '[data-ink=budget] .budget-draft', true)
    }
    if (i === 111) await inspect(q, '16 MiB')
    if (i === 112) {
      await inspect(q, '128 MiB')
      await button(q, '十二份')
      await inspect(q, '1,536 MiB')
      await verify(q, 'people')
    }
    if (i === 116) {
      await inspect(q, '1 → 3')
      await verify(q, 'table')
      await button(q, '清空')
      await inspect(q, '四个块都空着')
      for (let s = 0; s < 5; s++) await button(q, '下一步')
      await inspect(q, '1 → 3 → 2')
      await inspect(q, '甲读到「今晚七点见」')
      await verify(q, 'reuse')
      await button(q, '上一步')
      await inspect(q, '归还')
    }
  }
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Causal rows, prefill vs recomputation, edited prefixes, cache size and noncontiguous blocks checked.',
  )
} finally {
  await close()
}
