// SPDX-License-Identifier: MPL-2.0
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'

const port = Number(process.env.POSTCARD_PORT || 4779)
const url = 'http://127.0.0.1:' + port + '/'
const server = spawn('bun', ['run', 'server.ts'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
p.setDefaultTimeout(5000)
const click = (t) => p.getByText(t, { exact: true }).first().click()
const photo = (id) => p.locator('.gallery button[data-art="' + id + '"]')
const snap = async (name) => {
  if (!process.env.POSTCARD_SHOTS) return
  await pause(440)
  await p.screenshot({ path: process.env.POSTCARD_SHOTS + '/' + name + '.png' })
}
try {
  for (let n = 0; n < 50; n++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await pause(120)
  }
  await p.addInitScript(() => {
    if (localStorage.getItem('raintrain-v1')) return
    const m = { lap: 1, c: 0, i: 119, trail: '2' }
    const state = {
      read: ['0.115.-.0', '0.31.-.0', '1.87.-.0', '2.125.-.0', 'e1.71.-.0'],
      auto: { mark: m, time: 123, history: [m] },
      prefs: { speed: 100, muted: true, fx: false },
    }
    localStorage.setItem('raintrain-v1', JSON.stringify(state))
  })
  await p.goto(url, {timeout:40000})
  await click('特别鉴赏')
  await click('回忆画廊')
  await snap('postcards')
  await click('显示空位')
  const ordinals = p.locator('.gallery button > i')
  const count = await ordinals.count()
  assert(count >= 1000)
  assert.equal(await ordinals.last().textContent(), String(count))
  await ordinals.last().scrollIntoViewIfNeeded()
  assert(
    await ordinals.last().evaluate((num) => {
      const r = num.getBoundingClientRect()
      return r.height < 22 && r.right < num.parentElement.getBoundingClientRect().right
    }),
  )
  await snap('four-digits')
  await click('显示空位')
  assert((await photo('beside').locator('img').getAttribute('src')).includes('/thumb/'))
  await photo('beside').click()
  await p.locator('.lightbox img').evaluate((e) => e.decode())
  await click('当时的对白')
  await p.locator('.viewer-caption').waitFor()
  assert.match(await p.locator('.viewer-caption').innerText(), /一格/)
  await p.getByLabel('下一处').click()
  assert.match(await p.locator('.viewer-caption').innerText(), /一臂远/)
  await snap('aside')
  await click('放大')
  await p.locator('.lightbox[data-zoom=in]').waitFor()
  await p.mouse.move(200, 320)
  await p.mouse.down()
  await p.mouse.move(120, 355, { steps: 3 })
  await p.mouse.up()
  assert.match(await p.locator('.lightbox img').getAttribute('style'), /translate\(-80px/)
  await snap('zoom')
  await p.keyboard.press('z')
  await p.getByLabel('星标', { exact: true }).click()
  await p.keyboard.press('h')
  assert.equal(await p.locator('.viewer.bare').count(), 1)
  await p.touchscreen.tap(200, 415)
  await p.getByLabel('关闭大图').click()
  await photo('twoasone').click()
  const original = p.locator('.lightbox img')
  await original.evaluate((el) => el.decode())
  assert.match(await original.getAttribute('src'), /portrait\/twoasone/)
  await click('看横版')
  await original.evaluate((el) => el.decode())
  assert.match(await original.getAttribute('src'), /art\/twoasone/)
  await click('放大')
  await click('看竖版')
  await original.evaluate((el) => el.decode())
  assert.equal(await p.locator('.lightbox').getAttribute('data-zoom'), 'out')
  assert(await original.evaluate((el) => el.naturalHeight > el.naturalWidth))
  await p.keyboard.press('Escape')
  await click('尾声')
  assert.equal(await photo('reserved').count(), 1)
  await photo('reserved').click()
  await click('当时的对白')
  assert(
    !(await p.getByLabel('下一处').isEnabled()),
    'do not reveal a second ending before the relevant scene was read',
  )
  await p.setViewportSize({ width: 667, height: 375 })
  await snap('reservedquote')
  await p.keyboard.press('Escape')
  await p.locator('.gallery-filter').getByText('星标', { exact: true }).click()
  assert.equal(await photo('beside').count(), 1)
  await p.waitForTimeout(350)
  const state = await p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
  assert.equal(state.auto.mark.i, 119)
  assert.deepEqual(state.favorites, ['beside'])
  await p.addInitScript(() => {
    const journal = JSON.parse(localStorage.getItem('raintrain-v1'))
    const mark = { c: 1, i: 87, lap: 1 }
    journal.auto = { mark, time: 123, history: [mark] }
    localStorage.setItem('raintrain-v1', JSON.stringify(journal))
  })
  await p.reload()
  await click('继续故事')
  await p.locator('.slot').first().click()
  const onScreen = p.locator('.shot-layer:last-child img[data-art="twoasone"]')
  await onScreen.waitFor()
  assert.match(await onScreen.getAttribute('src'), /art\/twoasone/)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('.shot-layer:last-child img[src*="portrait/twoasone"]').waitFor()
  await p.setViewportSize({ width: 1000, height: 600 })
  await p.locator('.shot-layer:last-child img[src*="art/twoasone"]').waitFor()
  // A player's label remains attached to the new jar and its aged counterpart,
  // even when the gallery uses a different fit and zoom than the main story.
  const names = ['是糖。是糖啊。', '白龙一号', '等下一个晴天', '梅子糖浆']
  for (let k = 0; k < names.length; k++) {
    const tab = await browser.newPage({ viewport: { width: 390, height: 844 } })
    tab.on('pageerror', (e) => errors.push(e.message))
    tab.setDefaultTimeout(4800)
    const trail = k !== 3 ? '-'.repeat(8) + k : undefined
    await tab.addInitScript((trail) => {
      const mark = { c: 14, i: 10, lap: 1, trail }
      const blank = { c: 5, i: 216, lap: 1 }
      const fresh = { c: 5, i: 218, lap: 1, trail }
      localStorage.setItem(
        'raintrain-v1',
        JSON.stringify({
          auto: { mark, time: 123, history: [blank, fresh, mark] },
          plates: ['aged', 'unripe'],
          prefs: { speed: 100, muted: true, fx: false },
        }),
      )
    }, trail)
    const click = (t) => tab.getByText(t, { exact: true }).first().click()
    await tab.goto(url, {timeout:40000})
    await click('特别鉴赏')
    await click('回忆画廊')
    for (const id of ['aged', 'unripe']) {
      await tab.locator('.gallery [data-art="' + id + '"]').click()
      const name = tab.locator('.lightbox .preserve-name')
      if (k < 3 || id === 'aged') {
        await name.waitFor()
        assert.equal(await name.textContent(), names[k])
        await tab.keyboard.press('z')
        const styles = await tab
          .locator('.lightbox')
          .evaluate((n) => [
            n.querySelector('img').style.transform,
            n.querySelector('.preserve-name').style.transform,
          ])
        assert.equal(styles[0], styles[1])
        assert.match(styles[1], /scale\(2.35\)/)
      }
      await tab.keyboard.press('Escape')
    }
    await tab.keyboard.press('Escape')
    await click('继续故事')
    await tab.locator('.slot').first().click()
    const letter = tab.locator('.shot-layer:last-child .preserve-name > span')
    await letter.waitFor()
    assert.equal(await letter.textContent(), names[k])
    await tab.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [320, 568],
      [1280, 720],
      [390, 844],
      [1920, 810],
      [740, 360],
    ]) {
      await tab.setViewportSize({ width, height })
      await tab.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      const loc = await letter.boundingBox()
      assert.ok(
        loc.x > 0 && loc.x + loc.width < width && loc.y >= 0 && loc.y + loc.height < height * 0.67,
        JSON.stringify({ width, height, loc }),
      )
    }
    await tab.close()
  }
  for (const complete of [false, true]) {
    const tab = await browser.newPage()
    tab.on('pageerror', (e) => errors.push(e.message))
    await tab.addInitScript((complete) => {
      const lines = [116, 117, 168, 182, 185]
      if (complete) lines.push(155, 175, 186)
      localStorage.setItem(
        'raintrain-v1',
        JSON.stringify({
          read: lines.map((i) => '3.' + i + '.-.0'),
          plates: ['littlechange', 'register', 'may'],
          prefs: { speed: 100, muted: true, fx: false },
        }),
      )
    }, complete)
    await tab.goto(url, {timeout:40000})
    await tab.getByText('特别鉴赏', { exact: true }).first().click()
    await tab.getByText('回忆画廊', { exact: true }).first().click()
    for (const id of ['littlechange', 'may', 'register']) {
      await tab.locator('.gallery [data-art="' + id + '"]').click()
      const name = tab.locator('.lightbox .preserve-name')
      await name.waitFor()
      if (id === 'register') assert.equal(await name.locator('.circled').count(), complete ? 1 : 0)
      else {
        const words = await name.textContent()
        assert.ok(words.includes(id === 'may' ? '五月' : '让它改一点点'))
        assert.equal(words.includes(id === 'may' ? '不要再问' : '梯度'), complete)
      }
      await tab.getByText('当时的对白', { exact: true }).click()
      if (id === 'littlechange') assert.equal(await name.count(), 0)
      if (id === 'may') assert.equal((await name.textContent()).includes('开门'), false)
      if (id === 'register') assert.equal(await name.locator('.circled').count(), 0)
      await tab.keyboard.press('Escape')
    }
    await tab.close()
  }
  for (const finished of [false, true]) {
    // A frame only shows movements the player has actually seen. The
    // dialogue strip can still rewind to the corresponding empty prop.
    const tab = await browser.newPage({ viewport: { width: 390, height: 844 } })
    tab.on('pageerror', (e) => errors.push(e.message))
    await tab.addInitScript((finished) => {
      const at = [231, 323, 394]
      if (finished) at.push(253, 331, 401)
      localStorage.setItem(
        'raintrain-v1',
        JSON.stringify({
          read: at.map((i) => '12.' + i + '.-.0'),
          plates: ['twentydraws', 'turnonce', 'whalewatches'],
          prefs: { muted: true, fx: false },
        }),
      )
    }, finished)
    await tab.goto(url, {timeout:40000})
    const press = (s) => tab.getByText(s, { exact: true }).first().click()
    await press('特别鉴赏')
    await press('回忆画廊')
    for (const [id, sel] of [
      ['twentydraws', 'svg text[fill="#99301e"]'],
      ['turnonce', '.fd-vanes'],
      ['whalewatches', '.across-screen'],
    ]) {
      await tab.locator('.gallery [data-art="' + id + '"]').click()
      const check = async (show) => {
        await tab.locator('.lightbox img').evaluate((el) => el.decode())
        assert.equal(!!(await tab.locator('.lightbox ' + sel).count()), show, id)
      }
      await check(finished)
      await press('看横版')
      await check(finished)
      await press('看竖版')
      await press('当时的对白')
      await check(false)
      if (finished) {
        await tab.getByLabel('下一处').click()
        await check(true)
      }
      await tab.keyboard.press('Escape')
    }
    await tab.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Postcard thumbnails, chapter filters, safe captions, zoom, pointer drag, touch, keyboard and favorites OK',
  )
} finally {
  await browser.close()
  server.kill()
}
