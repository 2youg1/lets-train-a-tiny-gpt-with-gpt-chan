// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const dir = process.env.RESUME_SHOTS
const { restore, errors, close, at } = await sceneTools(4866, process.env.RESUME_URL, dir)
try {
  const p = await restore({ c: 5, i: 88, lap: 1 })
  const home = async () => {
    await p.keyboard.press('Escape')
    await p.getByText('返回标题', { exact: true }).click()
    await p.locator('.bookmark').waitFor()
  }
  const bookmark = p.locator('.bookmark')
  await home()
  assert((await bookmark.innerText()).includes('Transformer'))
  assert.equal(await p.locator('.routes button').count(), 6)
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((img) => img.decode()))
  })
  for (const [width, height] of [
    [1280, 720], [1440, 810], [320, 568], [390, 844], [568, 320], [667, 375],
    [844, 390], [768, 1024], [1024, 768], [1920, 800], [420, 445], [600, 750],
  ]) {
    await p.setViewportSize({ width, height })
    const bounds = await bookmark.evaluate(async (el) => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const { left, top, right, bottom, width, height } = el.getBoundingClientRect()
      const clash = [...document.querySelectorAll('.logo, .tools, .routes, .colophon')].some((item) => {
        const b = item.getBoundingClientRect()
        return b.bottom > top && b.top < bottom && b.left < right && b.right > left
      })
      return { left, top, right, bottom, clash, overflow: el.scrollWidth - el.clientWidth,
        hit: el.contains(document.elementFromPoint(left + width / 2, top + height / 2)) }
    })
    if (dir) await p.screenshot({ path: dir + '/resume-' + width + '.png' })
    assert(bounds.hit && !bounds.clash && bounds.left >= 0 && bounds.top >= 0 &&
      bounds.right <= width && bounds.bottom <= height && bounds.overflow <= 1, JSON.stringify({ width, bounds }))
  }
  await bookmark.click()
  await at(p, 88, 5)
  await p.setViewportSize({ width: 1280, height: 720 })
  await home()
  await p.keyboard.press('c')
  await p.keyboard.press('r')
  await p.locator('.panel[data-page=prefs]').waitFor()
  await p.keyboard.press('Escape')
  await p.keyboard.press('r')
  await at(p, 88, 5)
  const q = await restore({ c: 1, i: 178, lap: 1 })
  await q.keyboard.press('Escape')
  await q.getByText('返回标题', { exact: true }).click()
  const label = await q.locator('.bookmark').getAttribute('aria-label')
  assert.match(label, /失物簿 · 少了两只手套/)
  await q.getByText('继续故事', { exact: true }).click()
  assert.match(await q.locator('.slot').first().innerText(), /失物簿.*少了两只手套/)
  await q.keyboard.press('Escape')
  await q.keyboard.press('r')
  await at(q, 178, 1)
  // The title in another tab follows a newer save. Closing the original
  // reader after the switch must not roll the shared save back.
  await q.keyboard.press('q')
  const shared = await q.context().browser().newContext({ storageState: await q.context().storageState() })
  const old = await shared.newPage()
  old.on('pageerror', (e) => errors.push(e.message))
  await old.goto(q.url(), { timeout: 40000 })
  await old.locator('.bookmark').click()
  await at(old, 178, 1)
  const idle = await shared.newPage()
  idle.on('pageerror', (e) => errors.push(e.message))
  await idle.goto(q.url(), { timeout: 40000 })
  const first = await idle.locator('.bookmark').getAttribute('aria-label')
  await old.keyboard.press('ArrowRight')
  await at(old, 179, 1)
  await idle.waitForFunction((old) => document.querySelector('.bookmark')?.getAttribute('aria-label') !== old, first)
  await idle.keyboard.press('r')
  await at(idle, 179, 1)
  await idle.keyboard.press('ArrowRight')
  await at(idle, 180, 1)
  await idle.keyboard.press('q')
  await old.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await old.close()
  const saved = await idle.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
  assert.equal(saved.auto.mark.i, 180)
  assert.equal(saved.quick.mark.i, 180)
  assert.deepEqual(errors, [])
  console.log('Auto bookmark, R key, inserted episodes, shared saves and title layout at 12 sizes OK.')
} finally {
  await close()
}
