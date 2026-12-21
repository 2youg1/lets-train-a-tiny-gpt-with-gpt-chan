// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.EGRET_PORT || 4948,
  process.env.EGRET_URL,
  process.env.EGRET_SHOTS,
)
const sheet = '.exam-paper[data-egret="true"] .scale-sheet'
try {
  const p = await restore({ c: 13, lap: 2, i: 188 })
  const pad = p.locator(sheet)
  const choose = async (title, match) => {
    await pad.getByRole('button', { name: title, exact: true }).click()
    await pad.filter({ hasText: match }).waitFor()
  }
  const expectDrawn = async (text) => pad.locator('svg').filter({ hasText: text }).waitFor()
  const checkPaper = async (title) => {
    await check(p, title, sheet)
    const overlaps = await pad.locator('svg').evaluate((root) => {
      const cells = [...root.querySelectorAll('text')].map((t) => [t.textContent, t.getBBox()])
      const bad = []
      for (const [name, a] of cells) {
        if (a.x < 0 || a.y < 0 || a.x + a.width > 840 || a.y + a.height > 373) bad.push([name, 'bounds'])
        for (const [other, b] of cells) {
          if (
            a !== b &&
            a.x + 1 < b.x + b.width &&
            b.x + 1 < a.x + a.width &&
            a.y + 1 < b.y + b.height &&
            b.y + 1 < a.y + a.height
          )
            bad.push([name, other])
        }
      }
      return bad
    })
    assert.deepEqual(overlaps, [], title)
  }
  for (let i = 302; i <= 347; i++) {
    await next(p, i, 13)
    const active = (i >= 309 && i <= 318) || (i >= 320 && i <= 326) || i >= 341
    if (!active) {
      assert.equal(await pad.count(), 0)
      if (i === 319 || i === 327) {
        await p
          .locator('[data-ink=wing-cover] svg')
          .filter({ hasText: i === 319 ? '1.4' : 'Del' })
          .waitFor()
      }
      if ([330, 338].includes(i)) await p.locator('.words').filter({ hasText: 'GPT酱' }).waitFor()
      if ([331, 339].includes(i)) await p.locator('.words').filter({ hasText: '嗯' }).waitFor()
      continue
    }
    await pad.waitFor()
    if (i === 309) {
      await expectDrawn('旧版用时')
      assert.equal(await pad.locator('button[aria-pressed="true"]').count(), 0)
      assert.equal(await pad.locator('text[data-row="2"]').filter({ hasText: '？' }).count(), 5)
      await checkPaper('start')
      for (const [name, delta] of [
        ['雨滴', '132 − 130 = 2'],
        ['月牙', '129 − 126 = 3'],
        ['海风', '131 − 129 = 2'],
        ['钟摆', '124 − 123 = 1'],
        ['白鹭', '140 − 141 = −1'],
      ]) {
        await choose(name, delta)
        await expectDrawn(delta)
      }
      await checkPaper('one')
      await p.keyboard.press('h')
      await p.locator('[data-ink=crane-notes] svg').filter({ hasText: '旧版用时' }).waitFor()
      await p.keyboard.press('h')
      await expectDrawn('−1')
    }
    if (i === 313) {
      await expectDrawn('7 ÷ 5 = 1.4')
      await checkPaper('average')
    }
    if (i === 314) {
      await choose('白鹭', '−1 − 1.4 = −2.4')
      assert.ok(!(await pad.innerText()).includes('5.76'))
      await checkPaper('difference')
    }
    if (i === 316) {
      for (const [name, delta] of [
        ['雨滴', '0.36'],
        ['月牙', '2.56'],
        ['海风', '0.36'],
        ['钟摆', '0.16'],
        ['白鹭', '5.76'],
      ]) {
        await choose(name, delta)
        await expectDrawn(delta)
      }
      await checkPaper('square')
    }
    if (i === 317) {
      await expectDrawn('平方和 = 9.2')
      await checkPaper('sum')
    }
    if (i === 320) {
      await expectDrawn('8 + ？ = 7')
      assert.equal(await pad.locator('button[aria-pressed="true"]').count(), 0)
      await checkPaper('covered')
      await choose('+1 秒', '多了两秒')
      await expectDrawn('9 ≠ 7')
      await choose('−2 秒', '还差一秒')
      await expectDrawn('6 ≠ 7')
      await choose('−1 秒', '正好凑够七秒')
      await expectDrawn('8 + (−1) = 7')
      await checkPaper('found')
    }
    if (i === 324) {
      assert.ok(!(await pad.innerText()).includes('0.678'))
      await choose('平方和', '0.36 + 2.56 + 5.76')
      await checkPaper('squares')
      await choose('除以四', '9.2 ÷ 4 = 2.3')
      await checkPaper('df')
      await choose('开方', '√2.3 ≈ 1.52')
      await checkPaper('sd')
    }
    if (i === 326) {
      await choose('标准误', '√2.3 ÷ √5 ≈ 0.678')
      await checkPaper('se')
    }
    if (i === 343) {
      await choose('左边', '左边罩住的面积小')
      await choose('右边', '越少见')
      await choose('中间', '试着把色带挪到两边')
      await checkPaper('bell')
    }
  }
  await next(p, 189, 13)
  await p.locator('.exam-paper[data-screen=true]').filter({ hasText: '0.678' }).waitFor()
  assert.deepEqual(errors, [])
  console.log(
    '46 lines on the second lap, all five seeds, both hidden answers, arithmetic, three regions of the bell curve and ten sizes passed.',
  )
} finally {
  await close()
}
