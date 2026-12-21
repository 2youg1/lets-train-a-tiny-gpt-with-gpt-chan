// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.PAPER_SHOTS
const { restore, at, next, close, errors } = await sceneTools(4907, undefined, dir)
const papers = [
  [3, 174, /验证损失/],
  [5, 184, /此处禁止加水/],
  [6, 23, /原样通过/],
  [8, 108, /卡8/],
  [10, 62, /保留 90%/],
]
const snap = async (p, n) => {
  if (!dir) return
  await p.screenshot({ path: dir + '/' + n + '.png' })
}
try {
  let cases = 0
  for (const [c, i, check] of papers) {
    const p = await restore({ c, i, lap: 1 })
    const key = p.getByRole('button', { name: '放大纸面' })
    const paper = p.locator('[data-page=paper]')
    const page = p.locator('.clear-page')
    const text = await p.locator('.words').innerText()
    await key.waitFor()
    for (const [w, h] of [
      [320, 568],
      [390, 844],
      [568, 320],
      [844, 390],
      [800, 1280],
      [1024, 768],
      [1280, 720],
      [1920, 800],
    ]) {
      await p.setViewportSize({ width: w, height: h })
      await key.click()
      await page.waitFor()
      assert.match(await page.innerText(), check)
      assert.equal(await page.locator('[data-circle=true]').count(), 0)
      await p.keyboard.press('ArrowRight')
      for (const bigger of [false, true]) {
        if (bigger) await p.getByRole('button', { name: '再放大' }).click()
        const bad = await paper.evaluate(async (panel) => {
          await document.fonts.ready
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          const out = []
          for (const el of panel.querySelectorAll(
            '.panel-body,.clear-page,dt,dd,td,th,.clear-page p,.clear-page h3,button',
          )) {
            const r = el.getBoundingClientRect()
            if (el.scrollWidth > el.clientWidth + 2 || r.left < 0 || r.right > innerWidth + 1)
              out.push([el.tagName, el.className, 'overflow', el.scrollWidth, el.clientWidth])
            if (el.matches('dt,dd,td,th,.clear-page p') && parseFloat(getComputedStyle(el).fontSize) < 16)
              out.push([el.tagName, 'text too small'])
          }
          const x = panel.querySelector('header .round')
          const b = x.getBoundingClientRect()
          if (!x.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)))
            out.push('cannot close')
          return out
        })
        cases++
        if (bad.length) errors.push([c, w, bigger, bad])
        if ((!bigger && [320, 568, 1280].includes(w)) || bad.length)
          await snap(p, c + '-' + w + (bigger ? '-big' : ''))
      }
      if (w === 320) await p.getByRole('button', { name: '合上，继续读' }).click()
      else if (w === 390) await p.keyboard.press('z')
      else await p.keyboard.press('Escape')
      await paper.waitFor({ state: 'detached' })
      await at(p, i, c)
      assert.equal(await p.locator('.words').innerText(), text)
      await key.waitFor()
    }
    await p.close()
  }
  // The paper follows each stroke. The automatic timer resumes from the
  // same line only once the reader folds it away.
  const t = await restore({ c: 6, i: 19, lap: 1 })
  assert.equal(await t.locator('.paper-open').count(), 0)
  await next(t, 20, 6)
  await t.locator('.quick button').filter({ hasText: '自动' }).click()
  await t.keyboard.press('z')
  await t.locator('.clear-page').waitFor()
  assert.doesNotMatch(await t.locator('.clear-page').innerText(), /错开一格/)
  await t.waitForFunction(
    () => document.querySelector('.clear-page') && document.querySelector('#stage[data-line="6.20"]'),
  )
  await t.waitForTimeout(6100)
  assert.equal(await t.locator('#stage').getAttribute('data-line'), '6.20')
  await t.keyboard.press('z')
  await at(t, 21, 6)
  await t.locator('.quick button').filter({ hasText: '暂停' }).click()
  await t.keyboard.press('z')
  await t.locator('.clear-page').waitFor()
  assert.match(await t.locator('.clear-page').innerText(), /错开一格/)
  await t.close()
  assert.equal(cases, 80)
} finally {
  await close()
}
assert.deepEqual(errors, [])
console.log(
  'Reading sheets: 80 checks, five small drawings, 135% plus extra enlargement, progressively written notes, automatic reading and full keyboard navigation OK',
)
