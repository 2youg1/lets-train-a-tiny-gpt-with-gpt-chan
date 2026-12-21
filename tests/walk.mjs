// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const shots = process.env.WALK_SHOTS
const { restore, close, at, errors, next } = await sceneTools(process.env.MAP_WALK_PORT || 4871, process.env.WALK_URL, shots)
const shotsizes = [
  [1280, 720],
  [320, 568],
  [390, 844],
  [568, 320],
  [740, 360],
  [844, 390],
  [1024, 768],
  [1920, 820],
]
const assertable = []
async function sweep(p, within, buttons, name) {
  const element = p.locator(within)
  await element.waitFor()
  for (const [width, height] of shotsizes) {
    await p.setViewportSize({ width, height })
    const test = await element.evaluate(async (node, selector) => {
      await document.fonts.ready
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      const fields = [...node.querySelectorAll(selector)]
      const body = document.querySelector('.panel-body')
      const box = document.querySelector('.dialogue')?.getBoundingClientRect()
      const out = []
      for (let i = 0; i < fields.length; i++) {
        const f = fields[i],
          b = f.getBoundingClientRect()
        if (b.left < 0 || b.right > innerWidth || b.top < 0 || (!body && b.bottom > box.top + 1))
          out.push([f.textContent, Math.round(b.top), Math.round(b.bottom), Math.round(box.top)])
        for (const g of fields.slice(i + 1)) {
          const d = g.getBoundingClientRect()
          if (b.left + 1 < d.right && b.right > d.left + 1 && b.top + 1 < d.bottom && b.bottom > d.top + 1)
            out.push([f.textContent, g.textContent])
        }
      }
      if (body && body.scrollWidth > body.clientWidth + 1)
        out.push(['overflow', body.scrollWidth, body.clientWidth])
      return { out, count: fields.length }
    }, buttons)
    if (shots) await p.screenshot({ path: shots + '/' + name + '-' + width + '.png' })
    if (test.out.length || test.count !== 6) assertable.push([name, width, test])
  }
}
try {
  for (const [c, i, where] of [
    [2, 21, '盐仓'],
    [11, 41, '天文台'],
  ]) {
    const p = await restore({ c, i, lap: 1 })
    const click = (text) => p.getByText(text, { exact: true }).first().click()
    const page = '.shot-layer:last-child .preserve-name[data-ink="town-map"]'
    await sweep(p, page, ':scope > span > span', 'ink' + c)
    await next(p, i + 1, c)
    await p.locator('.chapter-cue button').click()
    assert.equal(await p.getByText('馆内图', { exact: true }).count(), Number(c === 11))
    await click('沿海线')
    assert.equal(await p.locator('.walk h3').innerText(), where)
    const run = async (id) => {
      await p.locator('.walk-map img').evaluate((e) => e.decode())
      await sweep(p, '.walk', '.walk-pin', 'map' + id)
      const names = await p.locator('.walk-pin').allInnerTexts()
      for (const [k, name] of names.entries()) {
        await p.locator('.walk-pin').nth(k).click()
        assert.equal(await p.locator('.walk h3').innerText(), name)
        assert.equal(await p.locator('.walk-pin[aria-pressed=true]').count(), 1)
        assert.equal(await p.locator('.walk-leaf figure').count(), 0)
      }
      await p.keyboard.press('ArrowRight')
      assert.equal(await p.locator('.walk h3').innerText(), names[0])
      await p.getByLabel('上一处').click()
      assert.equal(await p.locator('.walk h3').innerText(), names.at(-1))
    }
    await run(c)
    if (c === 11) {
      await click('馆内图')
      assert.equal(await p.locator('.walk h3').innerText(), '机房')
      await run('house')
      await click('沿海线')
      assert.equal(await p.locator('.walk h3').innerText(), '灯塔')
    }
    await click('上篇')
    await p.locator('.chapter-list button').first().waitFor()
    await p.keyboard.press('Escape')
    await at(p, i + 1, c)
    await p.close()
  }
  const p = await restore({ c: 0, i: 9, lap: 1 })
  await p.locator('.chapter-cue button').click()
  await p.getByText('沿海线', { exact: true }).first().click()
  await p.locator('.walk-leaf figure img[src="/thumb/bottomstep.webp"]').waitFor()
  await sweep(p, '.walk', '.walk-pin', 'photo')
  await p.close()
  assert.deepEqual(assertable, [])
  assert.deepEqual(errors, [])
  console.log(
    'Coastal railway, observatory, optional prints, pins and ink at eight sizes with spoiler gating OK',
  )
} finally {
  await close()
}
