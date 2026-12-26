// SPDX-License-Identifier: MPL-2.0
import pkg from '../package.json' with { type: 'json' }
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { createReadStream, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const file = new URL(`../release/v${pkg.version}/Raintrain.html`, import.meta.url)
const folder = process.argv.includes('--folder')
const direct = process.argv.includes('--file')
const requests = []
const temp = mkdtempSync(join(tmpdir(), 'raintrain-'))
const prefix = '/茶室 试读/'
const entry = folder ? prefix + 'Raintrain.html' : '/'
if (folder) {
  const pkg = new URL('Raintrain-portable.zip', file)
  execFileSync('python3', ['-m', 'zipfile', '-e', fileURLToPath(pkg), join(temp, prefix)])
  const clips = ['observatory', 'moon', 'crossing', 'tide', 'letter']
  assert.deepEqual(readdirSync(join(temp, prefix, 'media', 'cg')).sort(),
    clips.flatMap((id) => [id + '.webp', id + '.mp4']).sort())
}
const server = createServer((req, res) => {
  if (req.url === '/favicon.ico') {
    res.writeHead(204).end()
    return
  }
  const url = decodeURIComponent(req.url)
  requests.push(url)
  if (folder && url.startsWith(prefix)) {
    const name = url.slice(prefix.length)
    if (
      (name === 'Raintrain.html' ||
        /^media\/(art|thumb|memory|portrait|audio|cg)\/[a-zA-Z0-9_.-]+\.(mp3|mp4|webp)$/.test(name)) &&
      existsSync(join(temp, url))
    ) {
      res.writeHead(200, {
        'Content-Type': name.endsWith('mp3')
          ? 'audio/mpeg'
          : name.endsWith('webp')
            ? 'image/webp'
            : name.endsWith('.mp4') ? 'video/mp4' : 'text/html',
      })
      createReadStream(join(temp, url)).pipe(res)
      return
    }
  }
  if (folder || url !== '/') {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'Content-Type': 'text/html' })
  createReadStream(file).pipe(res)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    // The embedded Python editor has its own opaque origin.
    if (window !== window.top) return
    localStorage.setItem('raintrain-v1', JSON.stringify({ read: ['0.128.-.0'], prefs: { fx: true } }))
  })
  const errors = []
  page.on('requestfailed', (req) => {
    const failure = req.failure()?.errorText
    // The music player may release a media element while a later range
    // request is in flight. Still require the new track to actually play.
    if (failure === 'net::ERR_ABORTED' && req.resourceType() === 'media') {
      console.log('Media transfer cancelled on track change', req.url().slice(0, 160))
      return
    }
    errors.push([failure, req.resourceType(), req.url().slice(0, 160)])
  })
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 300))
  })
  const hit = (name) => page.getByText(name, { exact: true }).first().click({ timeout: 5000 })
  const origin = 'http://127.0.0.1:' + server.address().port
  const localFile = folder ? pathToFileURL(join(temp, entry)) : file
  await page.route(/^https?:/, (route) => {
    const url = route.request().url()
    if (direct || new URL(url).origin !== origin) {
      errors.push('Unexpected remote request ' + url)
      return route.abort()
    }
    return route.continue()
  })
  if (direct) await page.context().setOffline(true)
  // The single HTML carries about 1 GiB. Keep the title, lab and playback
  // checks independent of the time it takes to transfer that file.
  const started = Date.now()
  await page.goto(direct ? localFile.href : origin + entry, { timeout: folder ? 30000 : 180000 })
  console.log('Initial HTML load', Date.now() - started, 'ms')
  const trailing = await page.evaluate(() =>
    Array.from(document.body.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent.trim())
      .join(''),
  )
  assert.equal(trailing, '', 'Unexpected text outside the game or after the closing tag')
  if (!folder) await page.context().setOffline(true)
  await page.waitForFunction(() => document.querySelector('#backdrop img')?.naturalWidth > 0)
  assert(await page.locator('.logo').evaluate((el) => el.naturalWidth > 0))
  const fonts = await page.evaluate(async () => {
    const faces = await document.fonts.load('14px "Sarasa Mono SC"', '代码')
    return faces.map((face) => face.status)
  })
  assert.deepEqual(fonts, ['loaded'], 'Embedded Sarasa Mono SC must load offline')
  const ink = await page.evaluate(async () =>
    (await document.fonts.load('22px "Rain Letter"', '雨停了就回家。')).map((face) => face.status))
  assert.deepEqual(ink, ['loaded'])
  await hit('自由研究')
  await hit('Python 练习本')
  await hit('▶ 运行')
  await page.waitForSelector('.studio-result[data-state=done], .studio-result[data-state=error]', {
    timeout: 75000, // Allow the Python runner to report its own load or execution timeout.
  })
  const result = await page.locator('.studio-result').innerText()
  console.log(result)
  assert.match(result, /雨天 50%/)
  await page.keyboard.press('Escape')
  await hit('特别鉴赏')
  await hit('特殊 CG')
  const unlocked = page.locator('.film-tile:enabled')
  await unlocked.click()
  await page.waitForFunction(() => {
    const film = document.querySelector('.projection video')
    return film && film.muted && film.videoWidth === 1920 && film.currentTime > .1
  })
  await page.keyboard.press('Space')
  await page.getByLabel('放映进度').fill('3.92')
  await page.waitForFunction(() => {
    const film = document.querySelector('.projection video')
    return film.paused && !film.seeking && Math.abs(film.currentTime - 3.92) < .05
  })
  await page.keyboard.press('Escape')
  await page.locator('.projection').waitFor({ state: 'detached' })
  await hit('音乐鉴赏')
  await hit('雨落在第一个字上')
  await page.waitForFunction(
    () => {
      const bar = document.querySelector('input[aria-label="播放进度"]')
      return (
        bar &&
        Number(bar.value) > 0.6 &&
        document.querySelector('.sleeve')?.textContent.includes('雨落在第一个字上')
      )
    },
    undefined,
    { timeout: 7000 },
  )
  // This server intentionally ignores Range, like python -m http.server.
  const pause = page.getByLabel('播放或暂停')
  const bar = page.getByLabel('播放进度')
  await pause.click()
  await bar.fill('110')
  await page.waitForTimeout(650)
  assert(Math.abs(Number(await bar.inputValue()) - 110) < .2, 'Seeking while paused should hold the new position')
  await pause.click()
  await page.waitForFunction(() => Number(document.querySelector('input[aria-label="播放进度"]').value) > 110.3,
    undefined, { timeout: 7000 })
  await hit('白龙与海')
  await page.waitForFunction(() => {
    const bar = document.querySelector('input[aria-label="播放进度"]')
    return (
      bar && Number(bar.value) > 0.5 && document.querySelector('.sleeve')?.textContent.includes('白龙与海')
    )
  })
  await page.keyboard.press('Escape')
  await hit('开始故事')
  await page.waitForFunction(() => document.querySelector('#backdrop img[data-art=rainy]')?.naturalWidth > 0)
  assert.deepEqual(errors, [])
  if (direct) assert.deepEqual(requests, [])
  else if (folder) {
    assert.equal(requests[0], entry)
    for (const path of ['art/title.webp', 'art/rainy.webp', 'audio/00.mp3', 'audio/07.mp3',
      'cg/observatory.mp4', 'cg/observatory.webp'])
      assert(requests.includes(prefix + 'media/' + path), path)
    assert(requests.slice(1).every((path) => path.startsWith(prefix + 'media/')))
  } else assert.deepEqual(requests, ['/'])
  console.log('Offline package: title, scene, fonts, Python, silent CG and music OK.', { folder, direct })
} finally {
  await browser.close()
  server.close()
  rmSync(temp, { recursive: true, force: true })
}
