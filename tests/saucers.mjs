// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, at, next } = await sceneTools(
  process.env.DISH_PORT || 4822,
  process.env.DISH_URL,
  process.env.DISH_SHOTS,
)
const open = (i) => restore({ c: 8, i, lap: 1 })
const line = async (p, a, b = a) => {
  for (let i = a; i <= b; ++i) await next(p, i, 8)
}
const ink = (name) => '[data-ink=' + name + '] svg'
const tap = async (p, name, group = '') => {
  const base = group ? p.getByRole('group', { name: group }) : p
  await base.getByRole('button', { name, exact: true }).click()
}
const note = (p) => p.locator('.saucers output').textContent()
try {
  const p = await open(85)
  await line(p, 86, 87)
  await check(p, 'empty', ink('drinks'))
  await line(p, 88)
  assert.match(await note(p), /6 只/)
  await tap(p, '再摆一只')
  assert.match(await note(p), /第七只/)
  await check(p, 'seventh', '.place-dishes', true)
  await tap(p, '收起')
  for (let i = 0; i < 4; i++) await tap(p, '再摆一只')
  assert.match(await note(p), /摆好 4 只/)
  await tap(p, '取下一只')
  assert.match(await note(p), /摆好 3 只/)
  await line(p, 89, 91)
  assert.match(await note(p), /摆好 4 只/)
  await line(p, 92, 97)
  await p.locator(ink('drinks')).filter({ hasText: '第二轮' }).waitFor()
  await check(p, 'nextset', ink('drinks'))
  await line(p, 98)
  await tap(p, '各算一半')
  await p.locator('.saucers svg').filter({ hasText: '＝ 2' }).waitFor()
  await tap(p, '按个数加权')
  await p.locator('.saucers svg').filter({ hasText: '＝ 1.5' }).waitFor()
  await check(p, 'weighted', '.batch-hands', true)
  await line(p, 99, 101)
  await check(p, 'four', ink('sharing'))
  await line(p, 102)
  await tap(p, '8', '微批大小')
  assert.match(await note(p), /超了 4 GiB/)
  await tap(p, '4', '微批大小')
  await tap(p, '4', '累积轮数')
  assert.match(await note(p), /合计 16 条/)
  await line(p, 103, 106)
  assert.match(await note(p), /合计 128 条/)
  await check(p, 'many', '.batch-hands', true)
  await p.keyboard.press('h')
  await p.locator(ink('sharing')).filter({ hasText: '卡8' }).waitFor()
  await p.keyboard.press('h')
  await line(p, 107, 108)
  await check(p, 'before', ink('sharing'), true)
  await p.close()
  const q = await open(109)
  await line(q, 110, 115)
  await q.locator(ink('compare')).filter({ hasText: '乙 用时 150 秒' }).waitFor()
  await check(q, 'reports', ink('compare'), true)
  await line(q, 116, 118)
  await q.locator('[data-art=savedminutes] img').waitFor()
  await line(q, 119, 124)
  await q.locator('[data-ink=blue-page]').filter({ hasText: '3.014' }).waitFor()
  await line(q, 125)
  await q.locator('[data-art=twoyolks] img').waitFor()
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Saucers to microbatch, per-token weighting, one and eight cards, two reports and archived reruns across ten layouts.',
  )
} finally {
  await close()
}
