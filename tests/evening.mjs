// SPDX-License-Identifier: MPL-2.0
import pkg from '../package.json' with { type: 'json' }
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const html = await readFile(`./release/v${pkg.version}/Raintrain-evening.html`)
const server = createServer((req, res) => {
  if (req.url !== '/') return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': String(html.length) })
  res.end(html)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage()
const issues = []
p.on('pageerror', (e) => issues.push(e.message))
p.on('request', (req) => {
  if (!req.url().startsWith('data:') && req.url() !== url) issues.push(req.url().slice(0, 130))
})
const folder = process.env.EVENING_SHOTS
if (folder) await mkdir(folder, { recursive: true })
p.setDefaultTimeout(7500)
try {
  await p.addInitScript(() => localStorage.setItem('raintrain-v1', 'untouched'))
  await p.goto(url)
  if (folder) await p.screenshot({ path: folder + '/cover.png' })
  await p.getByText('翻开这一页').click()
  await p.locator('#sound').click()
  await p.waitForFunction(() => document.querySelector('audio').currentTime > 0.1)
  await p.locator('#sound').click()
  await p.locator('#sound[aria-pressed=false]').waitFor()
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'), 'false')
  await p.keyboard.press('ArrowRight')
  assert.match(await p.locator('#counter').textContent(), /02 \/ 71/)
  await p.keyboard.press('ArrowLeft')
  await p.locator('#face').click()
  assert.equal(await p.locator('#face').getAttribute('aria-pressed'), 'true')
  await p.locator('#face').click()
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [844, 390],
    [768, 1024],
    [1280, 720],
    [1440, 900],
    [1920, 800],
  ]) {
    await p.setViewportSize({ width, height })
    const info = await p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await Promise.all(
        [...document.images].map(async (n) => {
          try {
            await n.decode()
          } catch {
            await new Promise((resolve) => requestAnimationFrame(resolve))
            await n.decode().catch(() => {
              throw new Error('Broken picture ' + n.parentElement.id)
            })
          }
        }),
      )
      const turn = document.querySelector('#turn')
      const all = []
      for (let j = 0; j < 71; j++) {
        const img = document.querySelector('picture:not([hidden])')
        if (!img || !turn.innerText.trim()) throw Error('Missing a line at ' + j)
        const cue = {
          51: 'onebeat',
          52: 'lastsip',
          54: 'seatleft',
          56: 'touchofclay',
          57: 'joined',
          68: 'promise',
          69: 'ripple',
          70: 'atseven',
          72: 'away',
          73: 'handdetail',
          74: 'away',
          87: 'newcup',
          98: 'keepthesefingers',
        }
        if (cue[49 + j] && img.id !== 'shot-' + cue[49 + j])
          throw Error('Wrong cut at ' + (49 + j) + ' ' + img.id)
        if (img.id === 'shot-sketch') {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const pots = img.querySelectorAll('.from-memory .pot-title')
          if (pots.length !== 2 || !img.querySelector('.from-memory')?.innerText.includes('往回走'))
            throw Error('Missing notebook')
          const frame = img.getBoundingClientRect()
          for (const pot of pots) {
            const r = pot.getBoundingClientRect()
            if (
              !r.width ||
              r.left < frame.left ||
              r.right > frame.right ||
              r.bottom > frame.bottom ||
              r.top < frame.top
            )
              all.push([j, 'drawing', pot.textContent])
          }
        }
        const nodes = [
          turn,
          document.querySelector('header'),
          document.querySelector('nav'),
          document.querySelector('#face'),
          document.querySelector('#next'),
        ]
        for (const n of nodes) {
          const box = n.getBoundingClientRect()
          if (
            box.top < -0.5 ||
            box.bottom > innerHeight + 1 ||
            box.right > innerWidth + 1 ||
            box.left < -0.5 ||
            n.scrollWidth > n.clientWidth + 1 ||
            n.scrollHeight > n.clientHeight + 1
          )
            all.push([j, n.id, n.scrollHeight, n.clientHeight])
        }
        if (j < 70) turn.click()
      }
      return all
    })
    if (info.length) issues.push([width, height, info.slice(0, 5)])
    assert.match(await p.locator('#turn').innerText(), /不用等到七点/)
    await p.locator('#next').click()
    await p.getByText('再读一遍').click()
    if (folder && [320, 390, 568, 1280, 1920].includes(width)) {
      for (const idx of [51, 52, 54, 56, 57, 60, 68, 71, 73, 78, 79, 87, 95, 98, 101, 109]) {
        await p.evaluate((n) => {
          for (let i = 0; i < n; i++) document.querySelector('#next').click()
        }, idx - 49)
        await p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
        await p.screenshot({ path: folder + '/' + idx + '-' + width + '.png' })
        await p.keyboard.press('Escape')
        await p.getByText('再读一遍').click()
      }
    }
  }
  assert.equal(await p.evaluate(() => localStorage.getItem('raintrain-v1')), 'untouched')
  assert.deepEqual(issues, [])
  console.log(
    'Evening: 71 lines at 9 sizes, no external loads, narration, images, music, rewind, repeat and isolated storage OK',
  )
} finally {
  await browser.close()
  server.close()
}
