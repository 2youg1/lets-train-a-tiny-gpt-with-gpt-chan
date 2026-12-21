// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, at, next } = await sceneTools(
  process.env.LOCAL_PORT || 4821,
  process.env.LOCAL_URL,
  process.env.LOCAL_SHOTS,
)
const open = (i, lap = 1) => restore({ c: 8, i, lap })
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] .photo').waitFor()
const line = async (p, a, b = a) => {
  for (let i = a; i <= b; ++i) await next(p, i, 8)
}
const action = async (p, name, i) => {
  await p.getByRole('button', { name, exact: true }).click()
  await at(p, i, 8)
}
const summary = (p) => p.locator('.time-ink svg').getAttribute('aria-label')
const ink = (p) => p.locator('.preserve-name[data-ink=profile] > span')
const cuts = {
  0: 'sidebyside',
  3: 'notveryswift',
  7: 'clockmist',
  9: 'jacketback',
  11: 'justoverthere',
  20: 'liftedtip',
  22: 'reachedfirst',
  23: 'passingloop',
  27: 'turningtome',
  29: 'twopeaks',
  31: 'bothyours',
  36: 'tracing',
  57: 'cookieportion',
  62: 'oneeighth',
  65: 'somedaysclosed',
  66: 'windowcustomer',
  70: 'paperjam',
}
try {
  const reply = async (p, index) => {
    await p.locator('.decision button').nth(index).click()
    await p
      .locator('.dialogue .words')
      .filter({ hasText: index === 0 ? '顺着鳞片' : '靠窗' })
      .waitFor()
    await line(p, 22)
    await p
      .locator('.dialogue .words')
      .filter({ hasText: index === 0 ? '敲了一下我的手背' : '在我俩中间给自己找了个位置' })
      .waitFor()
  }
  const branch = await open(21)
  await reply(branch, 1)
  await branch.close()
  const train = await open(0)
  for (let i = 0; i <= 28; i++) {
    if (i === 22) await reply(train, 0)
    else if (i > 0) await line(train, i)
    if (cuts[i]) await art(train, cuts[i])
  }
  // The station episode is between the train and the observatory.
  await line(train, 191)
  await art(train, 'salutethesun')
  await train.close()
  const p = await open(346)
  for (let i = 29; i <= 35; i++) {
    await line(p, i)
    if (cuts[i]) await art(p, cuts[i])
  }
  await action(p, '翻开第一份报告', 36)
  await art(p, cuts[36])
  const sheet = '.report-tape'
  assert.match(await summary(p), /全过程 14 毫秒/)
  await line(p, 37, 39)
  await p.getByRole('button', { name: '等甲算完再读' }).click()
  assert.match(await summary(p), /全过程 18 毫秒/)
  await p.getByRole('button', { name: '发完就读乙' }).click()
  assert.match(await summary(p), /空闲 3 毫秒/)
  await line(p, 40, 41)
  await p.locator('.time-ink').filter({ hasText: '发令的 1 毫秒' }).waitFor()
  await line(p, 42, 44)
  assert.match(await summary(p), /18 毫秒/)
  await line(p, 45, 46)
  assert.match(await summary(p), /14 毫秒/)
  await p.keyboard.press('h')
  await ink(p).locator('svg').waitFor()
  await p.locator('.report-tape').waitFor({ state: 'hidden' })
  await p.keyboard.press('h')
  await line(p, 47, 49)
  const slider = p.getByRole('slider', { name: '读取第二批的毫秒数' })
  assert.equal(await slider.inputValue(), '6')
  for (const [ms, total] of [
    [10, 18],
    [3, 11],
    [1, 11],
    [6, 14],
  ]) {
    await slider.fill(String(ms))
    assert.match(await summary(p), new RegExp('全过程 ' + total + ' 毫秒'))
  }
  await check(p, 'overlap', sheet, true)
  await line(p, 50)
  assert.equal(await slider.inputValue(), '3')
  await line(p, 51)
  assert.equal(await slider.inputValue(), '1')
  await line(p, 52, 54)
  await p.locator('.report-tape').waitFor({ state: 'hidden' })
  await line(p, 55, 57)
  await art(p, cuts[57])
  await line(p, 58, 59)
  await ink(p).filter({ hasText: '40 毫秒' }).waitFor()
  await check(p, 'serial', '[data-ink=profile] .time-card', true)
  await p.close()
  const q = await open(60)
  await line(q, 61)
  await action(q, '把七块拼起来', 62)
  for (let i = 62; i <= 71; i++) {
    if (i > 62) await line(q, i)
    if (cuts[i]) await art(q, cuts[i])
  }
  await ink(q).filter({ hasText: '反向传播' }).waitFor()
  await check(q, 'update', '[data-ink=profile] .time-card')
  await line(q, 72, 79)
  const rates = () => q.locator('.pace-row > span').allInnerTexts()
  await q.locator('.pace-tape').waitFor()
  await q.getByRole('button', { name: '都读 30 条' }).click()
  assert.match((await rates())[0], /共 30 条，用 30 毫秒/)
  await q.getByRole('button', { name: '折合每秒' }).click()
  assert.deepEqual(await rates(), ['每秒约 1000 条', '每秒约 2000 条'])
  await check(q, 'rate', '.pace-tape', true)
  await line(q, 80, 82)
  assert.match((await rates())[1], /共 30 条，用 15 毫秒/)
  await line(q, 83)
  assert.deepEqual(await rates(), ['每秒约 1000 条', '每秒约 2000 条'])
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Local train, each choice, GPU idle gap, fence cost, serial times and equal work compared in ten layouts.',
  )
} finally {
  await close()
}
