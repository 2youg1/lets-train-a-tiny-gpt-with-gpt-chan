// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { sceneTools } from './sceneTools.mjs'
const folder = process.env.LESSON_ALBUM_SHOTS
const { restore, errors, close } = await sceneTools(process.env.LESSON_ALBUM_PORT || 4961, undefined, folder)
const index = JSON.parse(await readFile('src/content/lessonPrints.json', 'utf8'))
const cases = {
  projector: [0, 133, 134, 136],
  seaview: [2, 57, 58, 66, 68],
  answers: [3, 56, 57, 58, 59, 60, 62, 76, 77, 78],
  slide: [3, 65, 67, 73],
  fog: [3, 130, 131, 134, 137, 141, 143, 144, 149],
  writetop: [4, 141, 149, 170, 178, 184, 190, 205, 251, 260],
  monitor: [5, 238, 240],
  cleardesk: [6, 140, 144, 182, 184, 190],
}
const read = Object.values(cases).flatMap(([c, ...arr]) => arr.map((i) => c + '.' + i + '.-.0'))
try {
  const t = await restore({ c: 0, i: 0, lap: 1 })
  const p = await t
    .context()
    .browser()
    .newPage({ viewport: { width: 1280, height: 720 } })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await p.addInitScript(
    ({ read, plates }) =>
      localStorage.setItem(
        'raintrain-v1',
        JSON.stringify({ read, plates, prefs: { speed: 100, fx: false, muted: true } }),
      ),
    { read, plates: Object.keys(cases) },
  )
  await p.goto(t.url())
  await t.close()
  p.setDefaultTimeout(7500)
  const click = (label) => p.getByText(label, { exact: true }).first().click()
  const key = (label) => p.getByLabel(label, { exact: true }).click()
  const fit = async (host, name) => {
    const layer = host.locator('[data-ink="teaching"][data-print="' + name + '"] > span')
    await layer.waitFor()
    const box = await layer.evaluate(async (s) => {
      const src = getComputedStyle(s).backgroundImage.slice(5, -2)
      const check = new Image()
      check.src = src
      await check.decode()
      const ink = s.getBoundingClientRect()
      const photo = s.parentElement.previousElementSibling
      await photo.decode()
      const frame = photo.getBoundingClientRect()
      const ratio = getComputedStyle(photo).objectFit === 'cover' ? Math.max : Math.min
      const width =
        ratio(frame.width / photo.naturalWidth, frame.height / photo.naturalHeight) * photo.naturalWidth
      return {
        sample: check.naturalWidth,
        w: ink.width,
        width,
        offset: Math.abs(ink.x + ink.width / 2 - frame.x - frame.width / 2),
      }
    })
    assert.equal(box.sample, 1920)
    assert(Math.abs(box.w - box.width) < 1.2 && box.offset < 1.2, [name, JSON.stringify(box)].join(' '))
  }
  const lens = p.locator('.lightbox')
  await click('特别鉴赏')
  await click('回忆画廊')
  const shot = async (name) => {
    if (!folder) return
    await p.waitForTimeout(130)
    await p.screenshot({ path: folder + '/' + name + '.png' })
  }
  for (const [id, [c, ...moments]] of Object.entries(cases)) {
    const card = p.locator('.gallery button[data-art="' + id + '"]')
    const first = index[id][c + '.' + (id === 'monitor' ? moments[0] : moments.at(-1))]
    await card.scrollIntoViewIfNeeded()
    await fit(card, first)
    await card.click()
    await fit(lens, first)
    assert.equal(await lens.locator('button,input,select').count(), 0)
    await click('当时的对白')
    for (const [n, i] of moments.entries()) {
      if (n > 0) await key('下一处')
      const name = index[id][c + '.' + i]
      await fit(lens, name)
      await shot(name)
    }
    if (id === 'fog' || id === 'writetop') {
      for (const [width, height] of [
        [320, 568],
        [844, 390],
        [1280, 720],
      ]) {
        await p.setViewportSize({ width, height })
        await p.waitForTimeout(180)
        await fit(lens, first)
        await shot(id + '-' + width)
      }
      await lens.hover()
      await p.mouse.wheel(0, -350)
      await p.locator('.lightbox[data-zoom=in]').waitFor()
      await fit(lens, first)
      await shot('zoom-' + id)
    }
    await key('关闭大图')
  }
  assert.deepEqual(errors, [])
  console.log('Teaching wall, dialogue-by-dialogue prints, letterboxing and zoom OK:', read.length, 'lines')
} finally {
  await close()
}
