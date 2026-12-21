// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.FESTIVAL_PORT || 4796,
  process.env.FESTIVAL_URL,
  process.env.FESTIVAL_SHOTS,
)
const start = (i, extra = {}) => restore({ i, c: 4, lap: 1, ...extra })
try {
  const p = await start(0)
  await check(p, 'week', '.week-strip')
  await next(p, 1, 4)
  await next(p, 2, 4)
  await p.locator('.appointment mark').waitFor()
  assert.equal(await p.locator('.appointment mark').innerText(), '相机')
  await next(p, 3, 4)
  await next(p, 4, 4)
  await p.locator('.appointment[data-action=修改]').waitFor()
  await check(p, 'picked', '.appointment', true)
  await p.getByRole('button', { name: '改掉这两个字' }).click()
  await at(p, 5, 4)
  await p.locator('.appointment[data-action=已保存]').waitFor()
  assert.equal(await p.locator('.appointment mark').innerText(), '她去')
  await check(p, 'her', '.appointment', true)
  await p.keyboard.press('ArrowLeft')
  await at(p, 4, 4)
  await p.locator('.appointment[data-action=修改]').waitFor()
  assert.equal(await p.locator('.appointment mark').innerText(), '相机')
  await p.close()
  const q = await start(12)
  await q.locator('.shot-layer[data-art=invitation]').waitFor()
  assert.equal(await q.locator('.preserve-name').count(), 0)
  for (let i = 13; i <= 15; i++) await next(q, i, 4)
  await check(q, 'invite', '.preserve-name > span', true)
  assert.equal(await q.locator('.preserve-name').innerText(), '星期六，和我去看灯吗？')
  await q.getByRole('button', { name: '接过纸条' }).click()
  await at(q, 16, 4)
  await next(q, 17, 4)
  await q.locator('.shot-layer[data-art=agreed]').waitFor()
  await q.close()
  const r = await start(52)
  await check(r, 'legend', '.preserve-name[data-ink=handbill] > span', true)
  assert.match(await r.locator('.preserve-name').innerText(), /一封捎给明天/)
  await r.close()
  const snaps = ['hearwind', 'veil', 'stopshort']
  const buttons = ['按下快门', '再拍一张', '最后一张']
  const sizes = [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 800],
    [800, 1280],
  ]
  for (let k = 0; k < 3; k++) {
    const s = await start(64, { lap: 2 })
    for (const [j, text] of buttons.entries()) {
      await s.getByRole('button', { name: text }).click()
      await at(s, 65 + j, 4)
      await s.locator('.shot-layer[data-art="' + snaps[j] + '"]').waitFor()
    }
    await next(s, 68, 4)
    await next(s, 69, 4)
    await s.locator('.decision .snap').last().waitFor()
    assert.equal(await s.locator('.decision .snap').count(), 3)
    if (k === 0)
      for (const [width, height] of sizes) {
        await s.setViewportSize({ width, height })
        const issues = await s.evaluate(async (snaps) => {
          const choices = [...document.querySelectorAll('.decision .snap')]
          await Promise.all(choices.map((t) => t.decode()))
          await document.fonts.ready
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const dialog = document.querySelector('.dialogue').getBoundingClientRect()
          const bounds = document.querySelector('.decision').getBoundingClientRect()
          return choices.map((photo, j) => {
            const b = photo.parentElement
            const box = b.getBoundingClientRect()
            const hud = document.querySelector('.chapter-cue').getBoundingClientRect()
            return [
              photo.src.endsWith('/thumb/' + snaps[j] + '.webp'),
              photo.naturalWidth > 100,
              box.top >= hud.bottom - 2 && box.bottom <= innerHeight + 1,
              box.right <= innerWidth + 1 && box.left >= -1,
              b.scrollWidth <= b.clientWidth + 2 && b.scrollHeight <= b.clientHeight + 2,
              box.top >= bounds.top - 2 && box.bottom <= bounds.bottom + 2,
              box.bottom <= dialog.top + 1 || box.right <= dialog.left + 2 || box.left >= dialog.right - 2,
            ]
          })
        }, snaps)
        if (process.env.FESTIVAL_SHOTS)
          await s.screenshot({ path: process.env.FESTIVAL_SHOTS + '/pick-' + width + '.png' })
        if (issues.some((row) => row.includes(false))) errors.push(['pick', width, issues])
      }
    await s.locator('.decision button').nth(k).click()
    await s.locator('.shot-layer[data-exposure="' + snaps[k] + '"]').waitFor()
    await s.locator('.dialogue').click()
    await s.locator('.shot-layer[data-version="trusted"]').waitFor()
    assert.match(await s.locator('.words').innerText(), /三张/)
    await s.keyboard.press('ArrowLeft')
    await s.locator('.shot-layer[data-exposure="' + snaps[k] + '"]').waitFor()
    await s.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'The invitation, legend and three snapshots fit ten sizes. Choice, echo and rewind all restore the right photos.',
  )
} finally {
  await close()
}
