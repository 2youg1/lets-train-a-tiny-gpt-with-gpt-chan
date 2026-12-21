// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, next, at, check, errors, close } = await sceneTools(
  process.env.SLIP_PORT || 4797,
  process.env.SLIP_URL,
  process.env.SLIP_SHOTS,
)
const start = (i) => restore({ c: 4, i, lap: 1 })
const go = async (p, first, last) => {
  for (let n = first + 1; n <= last; n++) await next(p, n, 4)
}
try {
  const r = await start(141)
  await next(r, 142, 4)
  await check(r, 'two-rows', '.mask-sheet', true)
  await r.getByRole('button', { name: '读到天', exact: true }).click()
  await next(r, 143, 4)
  assert.match(await r.locator('.mask-sheet output').textContent(), /答案「见」/)
  await go(r, 143, 146)
  assert.match(await r.locator('.mask-sheet output').textContent(), /只看「明天」/)
  await go(r, 146, 150)
  await check(r, 'fingertips', '.mask-sheet', true)
  assert.equal(await r.locator('.paper-hand').count(), 4)
  assert.equal(await r.locator('.four-hands [data-hidden=true]').count(), 6)
  await go(r, 150, 153)
  assert.match(await r.locator('.four-hands [data-current=true]').innerText(), /她\s+2/)
  await r.close()
  for (const [i, selector] of [
    [157, '.mask-sheet'],
    [172, '.sea-roles'],
    [181, '.chalk-product'],
    [194, '.four-dishes'],
    [200, '.four-dishes'],
    [205, '.four-dishes'],
    [255, '.message-pair'],
    [262, '.rope-face'],
  ]) {
    const p = await start(i === 205 ? 204 : i)
    if (i === 181) {
      await p.getByRole('button', { name: '第二列', exact: true }).click()
      assert.match(await p.locator('.chalk-product output').textContent(), /2 × 0 \+ 1 × 1 = 1/)
    } else if (i === 200) {
      const digits = () => p.locator('.porcelain small').allInnerTexts()
      assert.deepEqual(await digits(), ['2.1%', '12.5%', '73.0%', '12.5%'])
      await p.getByRole('button', { name: '读到带', exact: true }).click()
      assert.equal(await p.locator('.porcelain[data-future=true]').count(), 2)
      await p.getByRole('button', { name: '读到了', exact: true }).click()
      const range = p.getByRole('slider', { name: '调整查询的第一维' })
      await range.fill('0')
      assert.deepEqual(await digits(), Array(4).fill('25.0%'))
      await range.press('ArrowRight')
      assert.equal(await range.inputValue(), '0.5')
      await at(p, 200, 4)
    } else if (i === 205) {
      await p.getByRole('button', { name: '读到我', exact: true }).click()
      assert.equal(await p.locator('.porcelain[data-future=true]').count(), 3)
      await next(p, 205, 4)
      assert.equal(await p.locator('.porcelain[data-future=true]').count(), 0)
      await p.getByRole('button', { name: '取回伞', exact: true }).click()
      assert.equal(await p.locator('.four-dishes output').textContent(), '0.730 × [1, 2] ≈ [0.73, 1.459]')
      await next(p, 206, 4)
      assert.match(await p.locator('.four-dishes header').innerText(), /0.751, 1.459/)
      await p.getByRole('button', { name: '取回了', exact: true }).click()
      assert.match(await p.locator('.four-dishes output').textContent(), /0, -0.125/)
    } else if (i === 255) {
      await p.getByRole('button', { name: '比较位置2' }).click()
      assert.match(await p.locator('.message-pair output').textContent(), /加上 \[0, 3\]/)
    } else if (i === 262) {
      const time = () => p.locator('.rope-face strong').textContent()
      const angle = () => p.locator('.rope-face output').textContent()
      assert.equal(await time(), '12 点 · 3 点')
      await p.getByRole('button', { name: '都往前拨两格' }).click()
      assert.equal(await time(), '2 点 · 5 点')
      assert.match(await angle(), /90°/)
      await p.getByRole('button', { name: '只拨蓝针' }).click()
      assert.match(await angle(), /120°/)
    }
    await check(p, String(i), selector, true)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log('Three kinds of paper, four dishes and two hands on a dial respond in ten viewports.')
} finally {
  await close()
}
