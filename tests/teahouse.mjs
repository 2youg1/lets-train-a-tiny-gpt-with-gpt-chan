// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.TEAHOUSE_SHOTS
const { restore, next, at, errors, close } = await sceneTools(4905, undefined, dir)

const photo = (p, id) => p.locator('.shot-layer:last-child img[src*="/' + id + '.webp"]').waitFor()
const vertical = [
  [[0.29, 0.394]],
  [
    [0.273, 0.39],
    [0.336, 0.389],
  ],
  [
    [0.196, 0.393],
    [0.361, 0.391],
  ],
]
const street = [
  ['oneblue', '蓝色的只有一颗', [0.259, 0.471]],
  ['sidepath', '抄近路', [0.23, 0.445]],
  ['threebanyan', '三棵榕树', [0.727, 0.335], [0.87, 0.39]],
]
try {
  // The table with two teas and the details on either side have to fit the same shot.
  for (const [n, [file, word, ...points]] of street.entries()) {
    const p = await restore({ c: 15, i: 176, lap: 2, trail: '----' + n })
    await photo(p, file)
    assert.ok((await p.locator('.words').innerText()).includes(word))
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [568, 320],
      [844, 390],
      [800, 1280],
      [1024, 768],
      [1280, 720],
      [1920, 800],
    ]) {
      await p.setViewportSize({ width, height })
      const tall = width / height <= 0.6
      const folder = tall ? 'portrait' : 'memory'
      await p.locator('.shot-layer:last-child img[src="/' + folder + '/' + file + '.webp"]').waitFor()
      const failed = await p.evaluate(
        async (pts) => {
          const image = document.querySelector('.shot-layer:last-child img')
          await image.decode()
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          const r = image.getBoundingClientRect()
          const c = getComputedStyle(image)
          const scale = (c.objectFit === 'cover' ? Math.max : Math.min)(
            r.width / image.naturalWidth,
            r.height / image.naturalHeight,
          )
          const w = image.naturalWidth * scale,
            h = image.naturalHeight * scale
          const [dx, dy] = c.objectPosition.split(' ').map((x) => parseFloat(x) / 100)
          const over = [...document.querySelectorAll('.dialogue,.chapter-cue,.tools')].map((n) =>
            n.getBoundingClientRect(),
          )
          return pts.filter(([x, y]) => {
            const u = r.x + (r.width - w) * dx + w * x,
              v = r.y + (r.height - h) * dy + h * y
            return (
              u < r.left + 3 ||
              u > r.right - 3 ||
              v < r.top ||
              v > r.bottom ||
              over.some((b) => u > b.left && u < b.right && v > b.top && v < b.bottom)
            )
          })
        },
        tall ? [[0.64, 0.27], ...vertical[n]] : [[0.48, 0.322], ...points],
      )
      if (failed.length) errors.push([width, height, file, failed])
      if (dir && ([390, 1280].includes(width) || failed.length))
        await p.screenshot({ path: dir + '/' + file + '-' + width + '.png' })
    }
    await next(p, 177, 15)
    await photo(p, 'plainreserve')
    await p.keyboard.press('ArrowLeft')
    await at(p, 176, 15)
    await photo(p, file)
    await p.close()
  }
  const p = await restore({ c: 15, i: 186, lap: 2 })
  await photo(p, 'midweek')
  await next(p, 187, 15)
  await photo(p, 'cominground')
  assert.match(await p.locator('.words').innerText(), /回过身。她站在柜台后/)
  await p.getByRole('button', { name: '举起手' }).click()
  await at(p, 188, 15)
  await photo(p, 'coming')
  assert.match(await p.locator('.words').innerText(), /牵住了我/)
  await p.close()
} finally {
  await close()
}
assert.deepEqual(errors, [])
console.log('Teahouse: all three streets, bookmarks, gestures and 24 screen checks OK')
