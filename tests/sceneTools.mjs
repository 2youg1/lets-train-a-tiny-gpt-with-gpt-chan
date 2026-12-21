// SPDX-License-Identifier: MPL-2.0
// Restore a real archived line and inspect the story, with no runtime test hooks.
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
export async function sceneTools(portValue, base, shots) {
  if (shots) await mkdir(shots, { recursive: true })
  const port = String(portValue)
  const url = base || 'http://127.0.0.1:' + port + '/'
  const server = base
    ? null
    : spawn('bun', ['run', 'server.ts'], { env: { ...process.env, HOST: '127.0.0.1', PORT: port } })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
  const errors = []
  async function restore(mark, fx = false, codes = {}, speed = 100) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(6000)
    await p.addInitScript(
      ({ mark, fx, codes, speed }) =>
        localStorage.setItem(
          'raintrain-v1',
          JSON.stringify({
            auto: { mark, time: Date.now(), history: [mark] },
            codes,
            prefs: { speed, fx, muted: true, size: 135 },
          }),
        ),
      { mark, fx, codes, speed },
    )
    await p.goto(url, { timeout: 40000 })
    await p.getByText('继续故事', { exact: true }).click()
    await p.locator('.slot').first().click()
    await at(p, mark.i, mark.c)
    return p
  }
  const at = (p, i, c = 14) => p.locator('#stage[data-line="' + c + '.' + i + '"] .words').waitFor()
  async function next(p, i, c = 14) {
    await p.locator('.dialogue').click()
    await at(p, i, c)
  }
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
  async function check(p, name, selector, always = false) {
    const node = p.locator(selector).first()
    await node.waitFor()
    const art = await p.locator('#stage').getAttribute('data-shot')
    const twoPrints = existsSync(new URL('../public/portrait/' + art + '.webp', import.meta.url))
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      // A new portrait or landscape is decoded asynchronously. Wait for
      // the correct surface before measuring anchored text or SVGs.
      if (twoPrints) {
        const cut = width / height <= 0.6 ? '[data-portrait=true]' : ':not([data-portrait])'
        await p.locator('.shot-layer:last-child[data-art="' + art + '"]' + cut + ' img').waitFor()
      }
      const report = await node.evaluate(async (el) => {
        await document.fonts.ready
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const rect = el.getBoundingClientRect()
        const dialogs = [...document.querySelectorAll('.decision,.dialogue,.chapter-cue,.hud,.hand-action')]
        const hits = []
        for (const child of [el, ...el.querySelectorAll('button,p,small,th,td,footer,.mini-weights,svg')]) {
          const r = child.getBoundingClientRect()
          if (r.width < 1 || r.height < 1) continue
          const label = child.tagName + ':' + child.textContent.slice(0, 8)
          if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1)
            hits.push([label, 'bounds'])
          for (const d of dialogs) {
            if (d.contains(child)) continue
            const b = d.getBoundingClientRect()
            if (r.left < b.right - 2 && r.right > b.left + 2 && r.top < b.bottom - 2 && r.bottom > b.top + 2)
              hits.push([label, d.className, Math.round(r.top), Math.round(r.bottom)])
          }
        }
        return { y: Math.round(rect.top), h: Math.round(rect.height), hits }
      })
      if (shots && (report.hits.length || always || [320, 1280].includes(width)))
        await p.screenshot({ path: shots + '/' + name + '-' + width + '.png' })
      if (report.hits.length) errors.push([name, width, height, report])
    }
  }
  async function close() {
    if (errors.length) console.log('Layout issues', JSON.stringify(errors))
    await browser.close()
    server?.kill()
  }
  return { restore, check, at, next, errors, close }
}
