// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const shots = process.env.EARLY_SHOTS
const { restore, at, next, errors, close } = await sceneTools(4856, process.env.EARLY_URL, shots)
const click = (tab, name) => tab.getByText(name, { exact: true }).first().click()
const sizes = [
  [1280, 720],
  [320, 568],
  [390, 844],
  [568, 320],
  [1024, 768],
]
async function frame(p, name, file) {
  const scene = p.locator('.shot-layer:last-child img[src="' + file + '"]')
  await scene.waitFor()
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))))
    assert.equal(await scene.count(), 1)
    if (shots) await p.screenshot({ path: shots + '/' + name + '-' + width + '.png' })
  }
}
try {
  for (const [i, art, variants, words] of [
    [10, 'waiting', ['wetpegs', 'downtheslope', ''], ['衣夹', '望远镜', '眉心']],
    [160, 'backtoback', ['oneblock', 'unsaidmilk', 'teatwice'], ['一个框', '拿铁', '罐子']],
  ]) {
    const base = '/art/' + art + '.webp'
    for (const k of [0, 1, 2, -1]) {
      const key = variants[k]
      const file = key ? '/memory/' + key + '.webp' : base
      const p = await restore({ c: 1, i, lap: 1, trail: k < 0 ? undefined : (i === 10 ? '' : '--') + k })
      const text = await p.locator('.words').getAttribute('aria-label')
      if (k >= 0) assert(text.includes(words[k]))
      else assert(words.every((word) => !text.includes(word)))
      await frame(p, key || i + '-' + k, file)
      await next(p, i + 1, 1)
      await p.locator('.shot-layer:last-child img[src="' + base + '"]').waitFor()
      // Reading a sentence is committed on leaving it, not on arrival.
      await next(p, i + 2, 1)
      await p.keyboard.press('ArrowLeft')
      await at(p, i + 1, 1)
      await p.keyboard.press('ArrowLeft')
      await at(p, i, 1)
      await p.locator('.shot-layer:last-child img[src="' + file + '"]').waitFor()
      assert.equal(await p.locator('.words').getAttribute('aria-label'), text)

      await p.keyboard.press('Escape')
      await click(p, '特别鉴赏')
      await click(p, '回忆画廊')
      await p.locator('.gallery button[data-art="' + art + '"]').click()
      await p.locator('.lightbox img[src="' + file + '"]').waitFor()
      await click(p, '当时的对白')
      assert((await p.locator('.viewer-caption').innerText()).includes(text))
      await p.getByLabel('下一处').click()
      await p.locator('.lightbox img[src="' + base + '"]').waitFor()
      await p.getByLabel('上一处').click()
      await p.locator('.lightbox img[src="' + file + '"]').waitFor()
      await p.close()
    }
  }
  for (const [c, i, art] of [
    [9, 27, 'snacks'],
    [13, 149, 'ticket'],
  ]) {
    const tab = await restore({ c, i, lap: 1 })
    await frame(tab, art, '/art/' + art + '.webp')
    await tab.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Umbrella, tea and early bookmarks: all choices, neutral old saves, rewind, gallery and five screen sizes OK.',
  )
} finally {
  await close()
}
