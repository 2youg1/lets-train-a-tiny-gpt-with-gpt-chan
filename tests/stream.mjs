// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, next } = await sceneTools(
  process.env.STREAM_PORT || 4826,
  process.env.STREAM_URL,
  process.env.STREAM_SHOTS,
)
const open = (i, lap = 1) => restore({ c: 9, i, lap })
const step = async (p, a, b = a) => {
  for (let i = a; i <= b; i++) await next(p, i, 9)
}
const art = async (p, k) => p.locator('.shot-layer[data-art=' + k + '] img').waitFor()
const sheet = '.stream .scale-sheet'
const read = (p, text) =>
  p
    .locator(sheet + ' svg')
    .filter({ hasText: text })
    .waitFor()
const by = (p, name) => p.getByRole('button', { name, exact: true }).click()
try {
  const frame = await open(40)
  await art(frame, 'forgetstheframe')
  await step(frame, 41)
  await art(frame, 'focus')
  await frame.close()
  const cup = await open(71)
  await art(cup, 'aircup')
  await cup.locator('.decision button').first().click()
  await cup.locator('.words').filter({ hasText: '茶具要烫过' }).waitFor()
  await step(cup, 72)
  await art(cup, 'cupflaw')
  await step(cup, 73)
  await art(cup, 'teasafe')
  await step(cup, 74, 76)
  await art(cup, 'speedtable')
  await cup.close()
  const sea = await open(88)
  await art(sea, 'seathermometer')
  await step(sea, 89, 90)
  await step(sea, 150) // The repair of Xiaohong's bell comes before taking off the glasses.
  await art(sea, 'tellitsweight')
  await sea.close()
  const p = await open(294)
  const cuts = {
    91: 'justhalfthedesk',
    94: 'crumpled',
    98: 'wantwalk',
    100: 'twoandsix',
    102: 'debt',
    105: 'lefthere',
    106: 'smalltable',
  }
  for (let i = 91; i <= 106; i++) {
    await step(p, i)
    if (cuts[i]) await art(p, cuts[i])
    if (i === 100) {
      await p.locator('[data-ink=sumonhand]').filter({ hasText: '6　2' }).waitFor()
      await check(p, 'six', '[data-ink=sumonhand]>span', true)
    }
  }
  await read(p, '16 格')
  await by(p, '8 个位置')
  await read(p, '64 格')
  await step(p, 107, 108)
  await read(p, '36 格')
  await check(p, 'grid', sheet, true)
  await step(p, 109)
  await by(p, '第4块')
  await read(p, '第 7、8 项')
  await check(p, 'blocks', sheet, true)
  await step(p, 110, 114)
  await art(p, 'twosenbei')
  await step(p, 115)
  await read(p, '右边高出 ln(2)')
  await by(p, '四滴')
  await read(p, '分量是 4 倍')
  await by(p, '一滴')
  await read(p, '各占一半')
  await step(p, 116)
  await read(p, '3 × 1 ＋ 6 × 2 ＝ 15')
  await step(p, 117)
  await by(p, '四滴')
  await read(p, '5.4')
  assert.match(await p.locator(sheet + ' output').innerText(), /试算四滴。她点的是两滴/)
  assert.match(await p.locator('.words').innerText(), /按你点的两滴，十五/)
  await check(p, 'four', sheet, true)
  await by(p, '一滴')
  await read(p, '4.5')
  assert.match(await p.locator(sheet + ' output').innerText(), /试算一滴。她点的是两滴/)
  await step(p, 118, 119)
  await read(p, '7.5 ÷ (0.5 ＋ 1) ＝ 5')
  await by(p, '原来的分量')
  await read(p, '15 ÷ (1 ＋ 2) ＝ 5')
  await check(p, 'same', sheet, true)
  await step(p, 120, 121)
  await read(p, 'exp(−ln(2))')
  await by(p, '再加')
  await read(p, '7.5 ÷ 1.5 = 5')
  await check(p, 'merge', sheet, true)
  await step(p, 122, 123)
  assert.match(await p.locator('.words').innerText(), /值是二和四，得分都是一。分子六，分母二/)
  await step(p, 124)
  await check(p, 'flash', '[data-ink=blocksum] svg', true)
  await p.close()
  const q = await open(125, 2)
  await step(q, 126, 128)
  await read(q, '26 格')
  await by(q, '近两项')
  await read(q, '15 格')
  await check(q, 'window', sheet, true)
  await step(q, 129, 132)
  await q.locator('[data-ink=blue-page]').filter({ hasText: '2.731' }).waitFor()
  await step(q, 133, 137)
  await art(q, 'mypair')
  await step(q, 138)
  await art(q, 'giveit')
  await step(q, 139, 141)
  await art(q, 'clearbag')
  await q.locator('[data-ink=kilnslip]').filter({ hasText: '取件凭单' }).waitFor()
  assert.equal(await q.locator('[data-ink=kilnslip]').filter({ hasText: '客人手绘' }).count(), 0)
  await step(q, 142, 143)
  await q.locator('[data-ink=kilnslip]').filter({ hasText: '客人手绘' }).waitFor()
  await check(q, 'pair', '[data-ink=kilnslip]>span', true)
  await step(q, 144, 149)
  await art(q, 'drinkuptoo')
  await q.locator('.dialogue').click()
  await q.locator('.words').filter({ hasText: '尤其是最后那晚' }).waitFor()
  await art(q, 'drinkuptoo')
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Two sums, causal pairs, blocks, soy drops, recentering, late correction and window in ten layouts.',
  )
} finally {
  await close()
}
