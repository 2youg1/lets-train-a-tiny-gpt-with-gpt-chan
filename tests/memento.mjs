// SPDX-License-Identifier: MPL-2.0
// The backs of the two tickets should be legible on a phone and remember
// which title the player gave their first program in chapter 14.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { mkdir } from 'node:fs/promises'

const port = String(process.env.MEMENTO_PORT || 4782)
const url = 'http://127.0.0.1:' + port + '/'
const screenshots = process.env.MEMENTO_SHOTS
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const server = spawn('bun', ['run', 'server.ts'], { env: { ...process.env, PORT: port, HOST: '127.0.0.1' } })
const titles = ['来和GPT酱训练小GPT吧！', '从一场雨开始。', '写给下一位问路的人。', '七点见']
const reactions = [/一个字也没省/, /眉心/, /小箭头/, /小白龙/]
const errors = []
try {
  for (let tries = 0; tries < 50; tries++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await wait(100)
  }
  if (screenshots) await mkdir(screenshots, { recursive: true })
  for (let variant = 0; variant < titles.length; variant++) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
    p.setDefaultTimeout(5500)
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    const mark = { c: 15, i: 179, lap: 2, trail: variant < 3 ? '-'.repeat(15) + variant : undefined }
    await p.addInitScript((mark) => {
      localStorage.setItem(
        'raintrain-v1',
        JSON.stringify({
          auto: { mark, history: [mark], time: Date.now() },
          prefs: { muted: true, speed: 100, size: 135, fx: false },
        }),
      )
    }, mark)
    await p.goto(url)
    await p.getByText('继续故事', { exact: true }).click()
    await p.locator('.slot').first().click()
    const ticket = p.locator('.returned-fares')
    await ticket.waitFor()
    assert.equal(await ticket.locator('strong').innerText(), titles[variant])
    assert.deepEqual(await ticket.locator('code').allTextContents(), [
      'if 话 == "你好": print("晚上好")',
      'elif 话 == "晚安": print("好梦")',
      'else: print("你好！有什么可以帮你的吗？")',
    ])
    assert.equal(await ticket.locator('.fare-arrow').count(), Number(variant === 2))
    assert.equal(await ticket.locator('.fare-rain').count(), Number(variant === 1))
    assert.match(await p.locator('.words').getAttribute('aria-label'), reactions[variant])
    await p.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [568, 320],
      [667, 375],
      [740, 360],
      [1280, 720],
      [1024, 768],
      [1920, 820],
    ]) {
      await p.setViewportSize({ width, height })
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      const geometry = await ticket.evaluate((t) => {
        const top = document.querySelector('.dialogue').getBoundingClientRect().top
        const labels = Array.from(t.querySelectorAll('code,strong,svg')).map((e) => {
          const { x, y, bottom, right } = e.getBoundingClientRect()
          return [e.tagName, x, y, right, bottom, parseFloat(getComputedStyle(e).fontSize)]
        })
        return { top, labels }
      })
      if (screenshots) await p.screenshot({ path: screenshots + '/fare-' + variant + '-' + width + '.png' })
      for (const [name, x, y, right, bottom, size] of geometry.labels) {
        if (name === 'CODE') assert.ok(size >= 8.1, 'lettering at ' + width + 'px = ' + size)
        assert.ok(
          x >= 0 && y >= 0 && right <= width && bottom <= geometry.top,
          'ticket ' + variant + ' ' + width + 'x' + height + ' ' + name + ' ' + JSON.stringify(geometry),
        )
      }
    }
    await p.keyboard.press('ArrowRight')
    await p.waitForFunction(() =>
      document.querySelector('.words')?.getAttribute('aria-label')?.includes('第一版'),
    )
    assert.equal(await ticket.locator('strong').innerText(), titles[variant])
    await p.keyboard.press('Escape')
    for (const label of ['特别鉴赏', '回忆画廊']) await p.getByText(label, { exact: true }).first().click()
    await p.locator('.gallery [data-art="firstedition"]').click()
    const inscription = p.locator('.lightbox .preserve-name')
    assert.equal(await inscription.locator('strong').innerText(), titles[variant])
    await p.keyboard.press('z')
    await p.locator('.lightbox[data-zoom=in]').waitFor()
    const transforms = await p
      .locator('.lightbox')
      .evaluate((n) => [
        n.querySelector('img').style.transform,
        n.querySelector('.preserve-name').style.transform,
      ])
    assert.equal(transforms[0], transforms[1])
    assert.match(transforms[1], /scale\(2.35\)/)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Two ticket backs: original program, all three naming choices and old saves at eight viewport sizes OK.',
  )
} finally {
  await browser.close()
  server.kill()
}
