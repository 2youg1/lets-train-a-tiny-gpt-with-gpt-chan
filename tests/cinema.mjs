// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const shots = process.env.FILM_SHOTS
const { restore, close, errors } = await sceneTools(4896, process.env.FILM_URL, shots)
const scenes = [
  [0,128,'observatory'], [3,337,'moon'], [6,232,'crossing'], [14,164,'tide'],
]
const only = process.env.FILM_ONLY
const cases = only ? scenes.filter(([, , id]) => id === only) : scenes
assert(cases.length, 'Unknown FILM_ONLY value')
const shot = async (p, name) => {
  if (!shots) return
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: shots + '/' + name + '.png' })
}
const loaded = (p, selector) => p.waitForFunction((query) => {
  const v = document.querySelector(query)
  return v && v.readyState >= 2 && v.currentTime > 0 && v.videoWidth === 1920 && v.muted
}, selector, { timeout: 19000 })
try {
  for (const [c, i, id] of cases) {
    const p = await restore({c, i, lap: 1}, true)
    p.setDefaultTimeout(15000)
    const inline = p.locator('.film-cut video')
    await loaded(p, '.film-cut video')
    assert.equal(await inline.evaluate((v) => v.duration), 7.2)
    await p.keyboard.press('c')
    await p.locator('.settings').waitFor()
    await p.waitForFunction(() => document.querySelector('.film-cut video')?.paused)
    await p.keyboard.press('Escape')
    await inline.evaluate((v) => { v.currentTime = 3.15 })
    await p.waitForTimeout(485)
    await shot(p, id + '-story')
    await p.locator('.film-open').click()
    await loaded(p, '.projection video')
    await p.keyboard.press('Space')
    const video = p.locator('.projection video')
    assert(await video.evaluate((v) => v.paused))
    const progress = p.locator('.projection input')
    await progress.evaluate((el) => {
      el.value = '3.92'
      el.dispatchEvent(new Event('input', { bubbles:true }))
    })
    await p.waitForFunction(() => {
      const v=document.querySelector('.projection video')
      return !v.seeking && Math.abs(v.currentTime - 3.92) < .05
    })
    await shot(p, id + '-viewer')
    await p.keyboard.press('h')
    await p.locator('.projection[data-clean=true]').waitFor()
    await p.keyboard.press('ArrowLeft')
    await p.waitForFunction(() => Math.abs(document.querySelector('.projection video').currentTime - 3.67)<.08)
    await p.keyboard.press('h')
    await p.keyboard.press('Escape')
    await p.locator('.projection').waitFor({ state: 'detached' })
    assert.equal(await p.locator('#stage').getAttribute('data-line'), c + '.' + i)
    await p.setViewportSize({ width: 320, height: 568 })
    await inline.evaluate((v) => { v.currentTime = 3.75 })
    await p.waitForTimeout(240)
    await shot(p, id + '-phone')
    const overlap=await p.evaluate(() => {
      const a=document.querySelector('.chapter-cue button').getBoundingClientRect()
      const b=document.querySelector('.film-open').getBoundingClientRect()
      return a.right>b.left && a.bottom>b.top
    })
    assert.equal(overlap, false, id + ' replay button overlaps chapter')
    await p.locator('.dialogue').click()
    await inline.waitFor({ state: 'detached' })
    if (id === 'observatory') {
      await p.keyboard.press('Escape')
      await p.getByText('返回标题', {exact: true}).click()
      await p.getByText('特别鉴赏', {exact: true}).first().click()
      await p.getByText('特殊 CG', {exact: true}).first().click()
      assert.equal(await p.locator('.film-tile:enabled').count(), 1)
      assert.equal(await p.locator('.film-tile:disabled img').count(), 0)
      await shot(p, 'gallery-320')
      await p.setViewportSize({ width:1280,height:720 })
      await p.emulateMedia({ reducedMotion:'reduce' })
      await shot(p, 'gallery-1280')
      await p.locator('.film-tile:enabled').click()
      await p.locator('dialog.projection').waitFor()
      assert.equal(await video.getAttribute('src'),null)
      await p.getByRole('button',{name:'播放',exact:true}).last().click()
      await loaded(p,'.projection video')
      await p.getByRole('button',{name:'关闭放映'}).click()
      assert.equal(await p.locator('.film-tile:enabled:focus').count(), 1)
    }
    await p.close()
    console.log(id, 'story, settings pause, silent playback, scrubbing, H, Escape, portrait, manual turn')
  }
  if (!only || only === 'observatory') {
    const p = await restore({c:0, i:128, lap:1}, false)
    p.setDefaultTimeout(14000)
    assert.equal(await p.locator('.film-cut').count(), 0)
    let attempts = 0
    await p.route('**/cg/observatory.mp4', route => {
      attempts++
      return route.fulfill({ contentType: 'video/mp4', body: 'unsupported' })
    })
    await p.locator('.film-open').click()
    const screen = p.locator('.projection')
    await screen.waitFor()
    assert.equal(await screen.locator('video').getAttribute('src'), null)
    assert.equal(attempts, 0)
    await p.keyboard.press('Space')
    await screen.getByText('短片未能播放，已展示静帧。').waitFor()
    assert(await screen.locator('img').evaluate(async img => { await img.decode(); return img.naturalWidth > 0 }))
    await p.keyboard.press('Escape')
    await p.keyboard.press('c')
    await p.getByRole('switch',{name:'动态演出', exact:true}).click()
    await p.keyboard.press('Escape')
    await p.locator('.film-cut img').waitFor()
    await p.locator('.dialogue').click()
    await p.locator('#stage[data-line="0.129"]').waitFor()
    await p.close()
    console.log('Static mode starts without a movie request. Broken video falls back in both players.')
  }
  assert.deepEqual(errors, [])
} finally { await close() }
