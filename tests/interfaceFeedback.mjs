// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const shots = process.env.FEEDBACK_SHOTS
const { restore, close, errors } = await sceneTools(4858, process.env.FEEDBACK_URL, shots)
try {
  const p = await restore({ c: 0, i: 0, lap: 1 }, true)
  const button = (name) => p.getByRole('button', { name, exact: true })
  const shot = async (name) => {
    if (!shots) return
    await p.waitForTimeout(380)
    await p.screenshot({ path: shots + '/' + name + '.png' })
  }
  await p.evaluate(() => {
    window.played = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args)
      const duration = Math.round(1000 * (this.buffer?.duration ?? 0))
      if ([210, 320].includes(duration)) window.played.push([duration, this.playbackRate.value])
      return result
    }
  })
  const sounds = () => p.evaluate(() => window.played.splice(0))
  await p.keyboard.press('m')
  await p.waitForTimeout(150)
  await button('回看').hover()
  await p.waitForFunction(() => window.played.length > 0)
  assert.deepEqual(await sounds(), [[320, 1.5]])
  await p.mouse.down()
  await p.waitForFunction(() => window.played.length >= 2)
  assert.deepEqual(await sounds(), [[210, 1], [320, 0.75]])
  await p.mouse.up()
  await p.getByLabel('搜索回看').waitFor()
  assert.deepEqual(await sounds(), [[210, 1.5], [320, 1]])
  await p.keyboard.press('Escape')
  await p.keyboard.press('c')
  const field = (name) => p.getByLabel(name, { exact: true })
  const panel = p.locator('.panel-body')
  await panel.waitFor()
  await shot('settings')
  await field('会话栏不透明度').press('Home')
  await field('菜单不透明度').press('End')
  await field('插画亮度').press('Home')
  const shade = () => p.locator('.fx').evaluate((el) => {
    const layer = getComputedStyle(el, '::after')
    return layer.content === 'none' ? 0 : Number(layer.opacity)
  })
  assert.equal(await shade(), .5)
  assert.equal(await p.locator('.opacity-sample').evaluate((el) =>
    Number(getComputedStyle(el, '::before').opacity)), .5)
  const opacity = () => p.locator('#stage').evaluate((el) => {
    const css = getComputedStyle(el)
    return ['--dialogue-opacity', '--panel-opacity'].map((prop) => Number(css.getPropertyValue(prop)))
  })
  assert.deepEqual(await opacity(), [0.65, 1])
  for (const tab of ['常规', '操作', '声音']) {
    await button(tab).click()
    for (const [width, height] of [[320, 568], [390, 844], [568, 320], [1280, 720]]) {
      await p.setViewportSize({ width, height })
      assert(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), tab + ' ' + width)
      if (width === 320 || width === 1280) await shot(tab + '-' + width)
    }
  }
  await p.getByRole('switch', { name: '悬停提示' }).click()
  await p.waitForTimeout(160)
  await sounds()
  await button('操作').hover()
  await p.waitForTimeout(120)
  assert.deepEqual(await sounds(), [])
  await p.mouse.down()
  await p.mouse.move(10, 10)
  await p.mouse.up()
  await p.waitForTimeout(100)
  assert.deepEqual(await sounds(), [[210, 1], [320, 0.75]], 'dragging away cancels release')
  await field('界面音效').press('Home')
  await p.waitForTimeout(180)
  await sounds()
  await button('操作').click()
  await p.waitForTimeout(120)
  assert.deepEqual(await sounds(), [])
  await p.keyboard.press('Escape')
  await shot('story')
  await p.keyboard.press('h')
  assert.equal(await shade(), 0)
  await p.keyboard.press('h')
  assert.equal(await shade(), .5)
  await p.keyboard.press('b')
  await shot('history')
  assert.deepEqual(errors, [])
  console.log('Hover, press, confirmed/cancelled release, volume, opacity and four settings sizes OK.')
} finally {
  await close()
}
