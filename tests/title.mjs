// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.TITLE_SHOTS
const { restore, errors, close } = await sceneTools(process.env.TITLE_PORT || 4931, undefined, dir)
try {
  const boot = await restore({ c: 0, i: 0, lap: 1 })
  const p = await boot
    .context()
    .browser()
    .newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(boot.url())
  await boot.close()
  await p.locator('.main-title .logo').waitFor()
  assert.equal(await p.title(), '来和GPT酱训练小GPT吧！')
  assert.equal(await p.locator('h1 img').getAttribute('alt'), await p.title())
  assert((await p.locator('.eng-title').textContent()).includes('Let’s Train a Tiny GPT with GPT-chan!'))
  await p.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()))
    await document.fonts.ready
    for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().endTime < 4000) a.finish()
  })
  if (dir) await p.waitForTimeout(850)
  for (const [width, height] of [
    [1440, 810],
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1920, 800],
  ]) {
    await p.setViewportSize({ width, height })
    const report = await p.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const line = document.querySelector('.eng-title')
      const range = document.createRange()
      range.selectNodeContents(line)
      const box = (r) => [r.left, r.top, r.right, r.bottom].map(Math.round)
      const menu = [...document.querySelectorAll('.routes button')]
      const rects = [
        box(range.getBoundingClientRect()),
        box(document.querySelector('.logo').getBoundingClientRect()),
        ...menu.map((b) => box(b.getBoundingClientRect())),
      ]
      const hits = menu.every((btn) => {
        const r = btn.getBoundingClientRect()
        return btn.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      })
      return { hits, rects, scroll: document.documentElement.scrollWidth, buttons: menu.length }
    })
    assert.equal(report.buttons, 6)
    assert(
      report.hits &&
        report.scroll <= width &&
        report.rects.every(([l, t, r, b]) => l >= -1 && t >= -1 && r <= width + 1 && b <= height + 1),
      JSON.stringify({ width, report }),
    )
    if (dir) await p.screenshot({ path: dir + '/title-' + width + '.png' })
  }
  assert.deepEqual(errors, [])
  console.log('Chinese title, English subtitle and six menu targets at ten sizes OK')
} finally {
  await close()
}
