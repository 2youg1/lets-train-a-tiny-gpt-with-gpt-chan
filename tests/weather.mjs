// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, next, at, errors, close } = await sceneTools(4881, process.env.WEATHER_URL)
async function canvas(p, active) {
  const surface = p.locator('.fx canvas')
  await surface.waitFor({ state: active ? 'visible' : 'hidden' })
  assert.equal(await surface.count(), 1)
  assert.equal(await surface.evaluate((el) => el.hidden), !active)
  if (active)
    await p.waitForFunction(() => {
      const el = document.querySelector('.fx canvas')
      const ctx = el.getContext('2d')
      if (!ctx) return true
      return ctx.getImageData(0, 0, el.width, el.height).data.some((n, i) => i % 4 === 3 && n > 0)
    })
}
try {
  for (const [c, i, lap] of [
    [4, 112, 1],
    [15, 67, 2],
  ]) {
    const p = await restore({ c, i, lap }, true)
    await canvas(p, true)
    await p.getByRole('button', { name: '菜单', exact: true }).click()
    await canvas(p, false)
    await p.keyboard.press('Escape')
    await at(p, i, c)
    await canvas(p, true)
    if (lap === 2) {
      await next(p, 68, 15)
      await canvas(p, false)
      await next(p, 69, 15)
      await canvas(p, false)
    }
    await p.close()
  }
  const quiet = await restore({ c: 4, i: 110, lap: 1 }, false)
  await canvas(quiet, false)
  await quiet.close()
  assert.deepEqual(errors, [])
  console.log('Foreground rain pauses on the menu, stops at the cup, and obeys the motion preference.')
} finally {
  await close()
}
