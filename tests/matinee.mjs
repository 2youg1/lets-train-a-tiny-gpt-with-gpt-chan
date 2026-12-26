// SPDX-License-Identifier: MPL-2.0
import pkg from '../package.json' with { type: 'json' }
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const html = await readFile(`release/v${pkg.version}/Raintrain-matinee.html`)
const server = createServer((req, res) => {
  if (req.url !== '/') return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(html)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const home = 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage()
const issues = []
p.on('pageerror', (e) => issues.push(e.message))
p.on('request', (r) => {
  const url = r.url()
  if (!/^(data|blob):/.test(url) && url !== home) issues.push(url.slice(0, 127))
})
p.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text().slice(0, 180))
})
const dir = process.env.MATINEE_SHOTS
if (dir) await mkdir(dir, { recursive: true })
const check = async (key) => {
  const problems = await p.evaluate(async () => {
    await document.fonts.ready
    const errors = []
    const rect = (el) => el.getBoundingClientRect()
    const controls = [
      ...document.querySelectorAll('button,input,.mt-name,.mt-venue,.mt-brand,.mt-tagline,.mt-caption'),
    ].filter((el) => el.offsetWidth && !el.closest('[inert]'))
    for (const el of controls) {
      const b = rect(el)
      if (b.left < -0.5 || b.top < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5)
        errors.push([el.className, JSON.stringify(b)])
      if (el.matches('button,input')) {
        const x = b.x + b.width / 2,
          y = b.y + b.height / 2
        if (!el.contains(document.elementFromPoint(x, y))) errors.push(['blocked', el.className])
      }
    }
    const phrase = document.querySelector('.mt-caption')
    if (phrase.offsetWidth) {
      if (rect(phrase).bottom > rect(document.querySelector('.mt-controls')).top + 0.5)
        errors.push('subtitle vs progress')
    }
    return errors
  })
  if (problems.length) issues.push([key, problems])
  if (dir) await p.screenshot({ path: dir + '/' + key + '.png' })
}
const at = async (t) =>
  p.evaluate(async (t) => {
    const progress = document.querySelector('.mt-seek')
    progress.value = String(t)
    progress.dispatchEvent(new Event('input'))
    const img = document.querySelector('.mt-art')
    await img.decode()
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return document.querySelector('.mt-picture').dataset.art
  }, t)
const play = p.locator('.mt-play')
const start = p.locator('.mt-admit')
const read = () => p.locator('.mt-caption').innerText()
const open = async () => {
  await start.click()
  await p.waitForFunction(() => +document.querySelector('.mt-seek').value > 0.17)
  await play.click()
  assert.equal(await p.locator('.mt-status').textContent(), '')
}
p.setDefaultTimeout(15000)
try {
  await p.addInitScript(() => {
    localStorage.setItem('raintrain-v1', 'do not disturb')
    window.strokes = []
    const begin = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (t, offset, ...rest) {
      window.strokes.push([t, offset, this.buffer?.duration])
      return begin.call(this, t, offset, ...rest)
    }
  })
  await p.goto(home)
  await p.locator('.mt-notices').click()
  assert.match(await p.locator('.mt-notice').innerText(), /ZipZipPipe/)
  await p.keyboard.press('Escape')
  await open()
  const notes = await p.evaluate(() => window.strokes)
  assert.ok(notes[0][2] >= 235)
  assert.equal(notes.length, 23)
  for (const t of [4.27, 6.06, 7.85, 152.77, 162.98, 164.92, 211.98, 218.65]) {
    assert.ok(
      notes.some(([when]) => Math.abs(when - notes[0][0] - t) < 0.005),
      String(t),
    )
  }
  assert.equal(await at(77.1), 'firstnap')
  assert.match(await read(), /樟树/)
  assert.equal(await p.locator('.tree').count(), 1)
  assert.equal(await at(217.6), 'littlelamp')
  assert.match(await read(), /好！/)
  assert.equal(await at(219.1), 'quietlens')
  assert.equal(await at(119.5), 'turnonce')
  assert.equal(await p.locator('.sail-2').evaluate((el) => getComputedStyle(el).opacity), '0')
  await at(119.51)
  assert.equal(await p.locator('.sail-2').evaluate((el) => getComputedStyle(el).opacity), '1')
  assert.equal(await at(125.51), 'turnonce')
  assert.equal(await p.locator('.count-sail').count(), 3)
  assert.equal(await at(152.78), 'turnonce')
  assert.equal(await p.locator('.last-card').count(), 0)
  await at(153.78)
  assert.equal(await p.locator('.last-card').count(), 1)
  assert.equal(await at(163.05), 'ringonce')
  assert.match(await read(), /叮/)
  assert.equal(await at(165.12), 'callonce')
  assert.match(await read(), /笃/)
  assert.equal(await at(209.15), 'afourthnight')
  assert.match(await read(), /四/)
  await at(109.05)
  const vane = () => p.locator('.vane-once').evaluate((el) => getComputedStyle(el).transform)
  const frozen = await vane()
  await p.waitForTimeout(170)
  assert.equal(await vane(), frozen)
  await at(110.65)
  assert.notEqual(await vane(), frozen)
  await at(109.05)
  assert.equal(await vane(), frozen)
  await p.keyboard.press('c')
  assert.ok(await p.locator('.mt-nosub').count())
  await p.keyboard.press('c')
  await p.keyboard.press('m')
  assert.equal(await p.locator('.mt-sound').getAttribute('aria-pressed'), 'false')
  await p.keyboard.press('m')
  await at(234.9)
  await p.keyboard.press('Space')
  await p.getByText('重放', { exact: true }).waitFor()
  await play.click()
  await p.waitForFunction(() => +document.querySelector('.mt-seek').value < 1.5)
  await p.locator('.mt-bill').click()
  await p.getByText('留给小满', { exact: true }).click()
  await open()
  assert.equal(await at(219.1), 'stillrunning')
  await at(217.46)
  assert.match(await read(), /再来一场/)
  await p.keyboard.press('Escape')
  await p.getByText('再拍小矮凳', { exact: true }).click()
  await p.getByText('茶棚里', { exact: true }).click()
  await open()
  assert.equal(await at(219.1), 'oldbench')
  await at(77.1)
  assert.match(await read(), /茶棚/)
  assert.equal(await p.locator('.tea-shed').count(), 1)
  await p.keyboard.press('Escape')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1920, 800],
  ]) {
    await p.setViewportSize({ width, height })
    await p.locator('.mt-cover img').evaluate((img) => img.decode())
    await check('poster-' + width)
  }
  await open()
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1920, 800],
  ]) {
    await p.setViewportSize({ width, height })
    for (const t of width === 1280 || width === 390
      ? [2, 12, 18, 27, 43, 63, 77, 87, 109, 120, 126, 141, 144, 155, 165, 172, 192, 210, 215, 229]
      : [27, 77, 155, 210, 229]) {
      await at(t)
      await check(t + '-' + width)
    }
  }
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await at(109.06)
  assert.equal(await p.locator('.mt-cast').evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
  await p.keyboard.press('ArrowLeft')
  assert.equal(+(await p.locator('.mt-seek').inputValue()), 104.06)
  await p.keyboard.press('Escape')
  assert.deepEqual(await p.evaluate(() => Object.entries(localStorage)), [['raintrain-v1', 'do not disturb']])
  assert.deepEqual(issues, [])
  console.log(
    'Fourth nap: 9 sizes, 3 edits, 2 journeys, labelled props, 23 synchronized sounds, motion, direct seek, pause, replay, captions and offline isolation OK',
  )
} finally {
  if (issues.length) console.log(JSON.stringify(issues).slice(0, 1000))
  await browser.close()
  server.close()
}
