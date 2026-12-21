// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, at, next } = await sceneTools(
  process.env.WRAP_PORT || 4823,
  process.env.WRAP_URL,
  process.env.WRAP_SHOTS,
)
const open = (i) => restore({ c: 8, i, lap: 1 })
const line = async (p, a, b = a) => {
  for (let i = a; i <= b; ++i) await next(p, i, 8)
}
const tap = async (p, name) => p.getByRole('button', { name, exact: true }).click()
const note = (p) => p.locator('.delivery output').textContent()
const art = async (p, key) => p.locator('.shot-layer[data-art=' + key + '] img').waitFor()
const ink = '[data-ink=packages] svg'
try {
  const p = await open(125)
  await line(p, 126)
  await art(p, 'dingoven')
  await line(p, 127, 133)
  await check(p, 'original', '[data-ink=addresses] svg')
  await line(p, 134, 135)
  await tap(p, '清空集合')
  assert.match(await note(p), /集合是空的/)
  for (let k = 0; k < 7; k++) await tap(p, '读一行')
  assert.match(await note(p), /第七行和第二行/)
  await check(p, 'set', '.mail-list', true)
  await line(p, 136, 139)
  const report = (n) =>
    p
      .locator('.mail-list svg')
      .filter({ hasText: '写了 ' + n + ' 张' })
      .waitFor()
  await report(6)
  await tap(p, '只比门牌')
  await report(4)
  assert.match(await note(p), /楼上的人/)
  await tap(p, '核对住户')
  await report(5)
  await line(p, 140)
  await report(4)
  await line(p, 141, 142)
  await report(5)
  await line(p, 143, 144)
  await art(p, 'floorboxes')
  await line(p, 145, 149)
  await check(p, 'tree', ink, true)
  await line(p, 150, 153)
  await check(p, 'flip', ink, true)
  await tap(p, '把纸翻过来')
  await at(p, 154, 8)
  await line(p, 155, 157)
  await tap(p, '先试吃再烤')
  assert.match(await note(p), /有环/)
  await tap(p, '出炉后送')
  assert.match(await note(p), /准备工作/)
  await line(p, 158, 159)
  await check(p, 'loop', '.mail-plan', true)
  await line(p, 160, 162)
  await check(p, 'times', ink, true)
  await p.locator(ink).filter({ hasText: '10 分' }).waitFor()
  assert.doesNotMatch(await p.locator(ink).textContent(), /共 18 分/)
  await p.locator('.decision button').nth(1).click()
  await p.locator('.dialogue .words').filter({ hasText: '十八分钟' }).waitFor()
  await line(p, 163)
  await tap(p, '装盒')
  assert.match(await note(p), /先完成「烤饼干」「印说明」，才能「装盒」/)
  for (const t of ['印说明', '烤饼干', '装盒', '送达']) await tap(p, t)
  assert.match(await note(p), /印说明.*烤饼干.*装盒.*送达.*✓/)
  await check(p, 'order', '.mail-plan', true)
  await tap(p, '重来')
  assert.match(await note(p), /挑一件/)
  await line(p, 164, 166)
  await art(p, 'pointoforder')
  for (let i = 167; i <= 178; i++) {
    await line(p, i)
    const id = { 167: 'oneortwo', 168: 'firstwednesday', 174: 'sweetpotatoes', 178: 'lasteighth' }[i]
    if (id) await art(p, id)
  }
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Seven addresses, three ways of matching, delivery tree, cycle, dispatch times and topological order across ten layouts.',
  )
} finally {
  await close()
}
