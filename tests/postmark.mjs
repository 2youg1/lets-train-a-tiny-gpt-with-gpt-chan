// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.PLUM_SHOTS
const { restore, at, next, errors, close } = await sceneTools(4901, undefined, dir)
function trail(k) {
  if (k < 0) return
  return '-'.repeat(14) + k + '-'.repeat(19) + k
}
const ink = (p) => p.locator('.shot-layer:last-child [data-ink=impression]')
const active = (p, name) => p.locator('.shot-layer:last-child img[src*="/' + name + '.webp"]').waitFor()
const photo = async (p, name) => {
  if (!dir) return
  await p.waitForTimeout(840)
  await p.screenshot({ path: dir + '/' + name + '.png' })
}
try {
  for (let k = -1; k < 3; k++) {
    const p = await restore({ c: 14, i: 1, lap: 1, trail: trail(k) }, k === 0)
    const name = ['postfromsea', 'postvoice', 'postchild', 'postdrawing'][k + 1]
    await next(p, 193)
    await active(p, name)
    await photo(p, name)
    if (k < 0) assert.match(await ink(p).innerText(), /我戴上啦/)
    else assert.equal(await ink(p).count(), 0)
    const letter = await p.locator('.words').innerText()
    if (k === 2) {
      await p.locator('.chapter-cue button').click()
      await p.getByRole('button',{name:'失物簿',exact:true}).click()
      const b = p.locator('[data-leaf="14"]')
      assert.match(await b.innerText(), /第三朵梅花/)
      assert.match(await b.innerText(), /尾声/)
      if (!(await p.locator('input[type=checkbox]').isChecked()))
        await p.locator('input[type=checkbox]').check()
      await b.click()
      await at(p, 193)
      await active(p, name)
      assert.equal(await p.locator('.words').innerText(), letter)
    }
    if (k === 0) {
      for (let j = 194; j <= 214; j++) await next(p, j)
      await active(p, 'waitingstamp')
      const press = p.getByRole('button', { name: '盖上第三朵梅花' })
      await press.waitFor()
      assert.equal(await ink(p).count(), 0)
      await photo(p, 'hand')
      await press.click()
      await at(p, 215)
      const stamp = ink(p).locator('svg[data-flower=three]')
      await stamp.waitFor()
      await photo(p, 'sealed')
      await p.keyboard.press('ArrowLeft')
      await at(p, 214)
      await stamp.waitFor({ state: 'detached' })
      await p.keyboard.press('Enter')
      await at(p, 215)
      await stamp.waitFor()
      for (let j = 216; j <= 231; j++) await next(p, j)
      await active(p, 'lingerblue')
      await photo(p, 'linger')
      await next(p, 2)
      await active(p, 'lastsheet')
      assert.match(await ink(p).innerText(), /请听完/)
      await photo(p, 'report0')
      await next(p, 3)
      await active(p, 'freight')
    } else {
      const end = await restore({ c: 14, i: 231, lap: 2, trail: trail(k) })
      await next(end, 2)
      await active(end, 'lastsheet')
      if (k < 0) assert.equal(await ink(end).count(), 0)
      else {
        await ink(end).waitFor()
        assert.match(await ink(end).innerText(), k === 1 ? /研究站/ : /先问问讲故事的人/)
        await photo(end, 'report' + k)
      }
      await end.close()
    }
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Postmark: three replies, blank trail, book and hand, stamp by touch and Enter, rewind, chapter jump, three annotations, both seams OK',
  )
} finally {
  await close()
}
