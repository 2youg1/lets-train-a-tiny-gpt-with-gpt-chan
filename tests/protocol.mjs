// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.PROTOCOL_PORT || 4843,
  process.env.PROTOCOL_URL,
  process.env.PROTOCOL_SHOTS,
)
const sheet = '.exam-paper .scale-sheet'
try {
  const p = await restore({ c: 13, i: 239, lap: 1 })
  const art = {
    239: 'lab',
    241: 'watchfile',
    244: 'judgeonce',
    261: 'thefew',
    267: 'nightbooth',
    268: 'openedwide',
  }
  const choose = async (title, text) => {
    await p.locator(sheet).getByRole('button', { name: title, exact: true }).click()
    await p
      .locator(sheet + ' svg')
      .filter({ hasText: text })
      .waitFor()
  }
  for (let i = 239; i <= 268; i++) {
    if (i > 239) await next(p, i, 13)
    if (art[i]) {
      await p.locator('.shot-layer[data-art=' + art[i] + '] img').waitFor()
      await check(p, art[i], '.dialogue', true)
    }
    if (i >= 247 && i <= 249) {
      const report = p.locator(sheet + ' svg')
      const count = (want) => report.locator('[data-match=' + String(want) + ']').count()
      await report
        .filter({ hasText: '机器给分' })
        .filter({ hasText: '应得' })
        .filter({ hasText: '判对了吗' })
        .waitFor()
      const counter = i >= 248
      const focus = counter ? '不是 19:00' : '19:01'
      const solved = p.locator(sheet).getByRole('button', { name: '整条比' })
      assert.equal(await solved.count(), i === 249 ? 1 : 0)
      if (!counter) assert.ok(!(await report.textContent()).includes('不是'))
      await choose('直接找', focus)
      assert.equal(await count(false), counter ? 2 : 1)
      assert.equal(await count(true), 2)
      await choose('统一后找', focus)
      assert.equal(await count(false), counter ? 1 : 0)
      assert.equal(await count(true), 3)
      if (i < 249) await check(p, counter ? 'contains' : 'firstThree', sheet, true)
      else {
        await choose('整条比', focus)
        assert.equal(await count(false), 0)
        assert.equal(await count(true), 4)
        await check(p, 'whole', sheet, true)
      }
    }
    if (i === 251) {
      await choose('第一封', '两项没过　·　零分')
      await choose('第二封', '一项没过　·　零分')
      await choose('第三封', '一分')
      await check(p, 'three', sheet, true)
    }
    if (i === 253) {
      await choose('乙在前', '选中了乙')
      await choose('甲在前', '选中了甲')
      await check(p, 'prefer', sheet, true)
      await choose('对照', '请人复核')
      await check(p, 'both', sheet, true)
    }
    if ([256, 257, 258].includes(i)) {
      if (i !== 256) await p.locator('.dialogue').filter({ hasText: '开发卷' }).waitFor()
      const s = '[data-ink=one-train] svg'
      await p.locator(s).filter({ hasText: '不用解释' }).filter({ hasText: '只答时间' }).waitFor()
      await check(p, 'form' + i, s, true)
    }
    if (i === 259) {
      await choose('问法一', '86%')
      await choose('问法二', '84%')
      assert.equal(await p.locator(sheet).getByRole('button', { name: '并排看' }).count(), 0)
      assert.ok(!(await p.locator(sheet).textContent()).includes('都留下'))
      await check(p, 'beforeReversal', sheet, true)
    }
    if (i === 260) {
      await choose('并排看', '86%')
      await p.locator(sheet).filter({ hasText: '84%' }).filter({ hasText: '都留下' }).waitFor()
      await check(p, 'reversal', sheet, true)
    }
    if (i === 263) {
      await choose('每题等重', '90%')
      await check(p, 'micro', sheet, true)
      await choose('每类等重', '50%')
      await check(p, 'macro', sheet, true)
    }
    if (i === 266) {
      await p
        .locator(sheet)
        .filter({ hasText: '30 道' })
        .filter({ hasText: '80%' })
        .filter({ hasText: '十秒' })
        .waitFor()
      await check(p, 'locked', sheet, true)
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'Full-answer match, three standards, order bias, two simultaneous questions, ranking reversal, macro and release gates tested before opening.',
  )
} finally {
  await close()
}
