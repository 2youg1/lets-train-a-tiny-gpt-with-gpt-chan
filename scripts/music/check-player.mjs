// SPDX-License-Identifier: MPL-2.0
// Run via Node 24+. Serve imports and the album in a private Playwright route.
import { chromium } from 'playwright-core'
import { readFile, readdir } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import assert from 'node:assert/strict'

const local = (path) => new URL('../../' + path, import.meta.url)
const executablePath = process.env.CHROMIUM || '/usr/bin/chromium'
const browser = await chromium.launch({ executablePath, headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (x) => errors.push(x.message))
  const module = stripTypeScriptTypes(await readFile(local('src/audio.ts'), 'utf8'))
  const ambienceModule = stripTypeScriptTypes(await readFile(local('src/ambience.ts'), 'utf8'))
  await page.route('https://soundtrack.test/**', async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: `
      <button>播放</button>
      <script type="module">
      const NativeAudio = window.Audio;
      window.streams = [];
      window.voices = [];
      const original = AudioContext.prototype.createBufferSource;
      AudioContext.prototype.createBufferSource = function () {
        const source = original.call(this)
        const connect = source.connect.bind(source)
        source.connect = (node,...rest) => { source.trim = node.gain; return connect(node,...rest) }
        const start = source.start.bind(source)
        source.start = (t) => { source.scheduled = t; start(t) }
        source.addEventListener('ended', () => source.finished = true)
        window.voices.push(source)
        return source
      }
      window.Audio = class extends NativeAudio {
        constructor(...args) { super(...args); window.streams.push(this); }
      };
      import { player, tracks } from './audio.js'
      import { ambience } from './ambience.js'
      window.ambience = ambience
      window.player = player
      window.tracks = tracks
      document.querySelector('button').onclick = () => player.play(0)
      </script>`,
      })
    if (path === '/media')
      return route.fulfill({
        contentType: 'text/javascript',
        body: stripTypeScriptTypes(await readFile(local('src/media.ts'), 'utf8')),
      })
    if (path === '/audio.js') return route.fulfill({ contentType: 'text/javascript', body: module })
    if (path === '/ambience.js')
      return route.fulfill({ contentType: 'text/javascript', body: ambienceModule })
    if (/^\/sound\/\w+\.mp3$/.test(path)) {
      return route.fulfill({ contentType: 'audio/mpeg', body: await readFile(local('public' + path)) })
    }
    if (!/^\/audio\/\d{2}\.mp3$/.test(path)) return route.fulfill({ status: 404 })
    const body = await readFile(local('public' + path))
    const range = request.headers().range
    const start = range ? Number(range.match(/bytes=(\d+)-/)[1]) : 0
    const headers = range ? { 'Content-Range': `bytes ${start}-${body.length - 1}/${body.length}` } : {}
    return route.fulfill({
      headers,
      status: range ? 206 : 200,
      contentType: 'audio/mpeg',
      body: body.subarray(start),
    })
  })
  await page.goto('https://soundtrack.test/')
  assert.equal(await page.evaluate(() => streams.length), 0)
  await page.click('button')
  await page.waitForFunction(() => player.time() > 0.1)
  assert.ok(await page.evaluate(() => streams[0].loop && !player.paused()))
  await page.evaluate(() => {
    player.pause()
    player.seek(72)
    player.volume(0.31)
  })
  assert.ok(await page.evaluate(() => player.paused() && player.time() === 72 && streams[0].volume === 0.31))
  await page.evaluate(() => player.resume())
  await page.waitForFunction(() => player.time() > 72.1)
  await page.evaluate(() => {
    player.play(18)
    player.seek(122)
  })
  await page.waitForFunction(() => player.time() > 122.1 && streams[0].paused && streams[1].volume === 0.31)
  await page.evaluate(() => {
    player.play(19)
    player.play(7)
    player.play(11)
    player.pause()
    player.resume()
  })
  await page.waitForFunction(() => player.time() > 0.15)
  assert.ok(await page.evaluate(() => streams.filter((a) => !a.paused).length === 1))
  for (let i = 0; i < 24; i++) {
    await page.evaluate((i) => player.play(i), i)
    await page.waitForFunction(() => player.time() > 0.01)
    const [measured, expected] = await page.evaluate((i) => [streams.at(-1).duration, tracks[i].duration], i)
    assert.ok(Math.abs(measured - expected) < 0.1, `track ${i} length ${measured} vs. ${expected}`)
  }
  await page.evaluate(() => player.pause())
  assert.ok(await page.evaluate(() => streams.every((a) => a.paused)))
  await page.evaluate(() => player.play(20, 'first'))
  await page.waitForFunction(() => player.time() > 0.1)
  await page.evaluate(() => player.seek(6.25))
  await page.waitForFunction(() => player.held())
  assert.ok(await page.evaluate(() => player.paused() && Math.abs(player.time() - 6.32) < 0.05))
  await page.evaluate(() => player.play(20, 'first'))
  assert.ok(await page.evaluate(() => player.paused()))
  await page.evaluate(() => player.play(20, 'climb'))
  await page.waitForFunction(() => player.held())
  assert.ok(await page.evaluate(() => player.paused() && Math.abs(player.time() - 8.05) < 0.05))
  await page.evaluate(() => player.play(20, 'high'))
  await page.waitForFunction(() => player.held())
  assert.ok(await page.evaluate(() => player.paused() && Math.abs(player.time() - 9.46) < 0.05))
  await page.evaluate(() => {
    player.play(20, 'cut')
    player.play(20, 'cut')
  })
  assert.ok(await page.evaluate(() => player.paused()))
  await page.evaluate(() => player.play(20, 'fragment'))
  await page.waitForFunction(() => player.time() > 0.05 && player.time() < 1)
  await page.evaluate(() => {
    player.seek(9.39)
    player.background(true)
  })
  assert.ok(await page.evaluate(() => player.paused()))
  await page.evaluate(() => player.background(false))
  await page.waitForFunction(() => player.held())
  await page.evaluate(() => player.play(20, 'release'))
  await page.waitForFunction(() => player.time() > 9.8)
  await page.evaluate(() => {
    player.play(17)
    player.play(20, 'release')
  })
  await page.waitForFunction(() => player.time() > 8.1)
  assert.ok(await page.evaluate(() => player.time() < 9))
  await page.evaluate(() => {
    player.play(20, 'fragment')
    player.play(20, 'release')
  })
  await page.waitForFunction(() => player.time() > 8.1)
  assert.ok(await page.evaluate(() => player.time() < 9))
  await page.evaluate(() => player.play(18, undefined, 134.18))
  await page.waitForFunction(() => player.time() > 134.25)
  await page.evaluate(() => player.play(18, undefined, 232.07))
  await page.waitForFunction(() => player.time() > 232.18)
  assert.ok(
    await page.evaluate(() => {
      const t = player.time()
      player.play(18, undefined, 232.07)
      return t <= player.time() && t < 233
    }),
  )
  await page.evaluate(() => {
    player.pause()
    player.background(true)
    player.background(false)
  })
  assert.ok(await page.evaluate(() => player.paused()))
  await page.evaluate(() => {
    player.sequence(() => player.play(1))
    player.play(3)
    player.seek(tracks[3].duration - 0.2)
  })
  await page.waitForFunction(() => streams.at(-1).src.includes('01.mp3') && player.time() > 0.05)
  await page.evaluate(() => {
    player.sequence()
    player.shade(0.5)
  })
  await page.waitForFunction(() => Math.abs(streams.at(-1).volume - 0.155) < 0.001)
  await page.evaluate(() => {
    player.pause()
    ambience.set('rain', 0.6)
    ambience.strike('station', 0.6)
  })
  await page.waitForFunction(() => voices.length === 2)
  await page.evaluate(() => {
    ambience.set('rain', 0.6)
    ambience.set('rain', 0.7)
    ambience.set('rain', 0.7, 0.7, 0.43)
  })
  await page.waitForTimeout(340)
  assert.equal(await page.evaluate(() => voices.length), 2)
  const beds = ['study', 'train', 'fans', 'shore', 'breeze', 'motors']
  for (const scene of beds) {
    const before = await page.evaluate(() => voices.length)
    await page.evaluate((s) => ambience.set(s, 0.7), scene)
    await page.waitForFunction((n) => voices.length === n + 1, before)
  }
  const sounds = (await readdir(local('public/sound')))
    .filter((n) => n.endsWith('.mp3'))
    .map((n) => n.slice(0, -4))
    .sort()
  assert.ok(sounds.length >= 119)
  for (const name of sounds.filter((n) => !['rain', 'station', ...beds].includes(n))) {
    const before = await page.evaluate(() => voices.length)
    await page.evaluate((n) => ambience.strike(n, 0.65, { gain: n === 'stepfive' ? 0.71 : 0.36 }), name)
    await page.waitForFunction((n) => voices.length === n + 1, before)
    const note = await page.evaluate(() => {
      const source = voices.at(-1)
      return [source.playbackRate.value, source.trim.value]
    })
    assert.equal(note[0], 1, name)
    assert.ok(Math.abs(note[1] - (name === 'stepfive' ? 0.71 : 0.36)) < 1e-5, name)
  }
  await page.evaluate(() => {
    ambience.clear()
    ambience.strike('clap', 1, { rate: 0.94 })
    ambience.strike('clap', 1)
    ambience.strike('clap', 1, { rate: 1.08 })
  })
  await page.waitForFunction((n) => voices.length === n + 3, sounds.length)
  assert.ok(
    await page.evaluate(() => {
      const [a, b, c] = voices.slice(-3)
      return (
        b.scheduled - a.scheduled > 0.28 &&
        c.scheduled - b.scheduled > 0.28 &&
        Math.abs(a.playbackRate.value - 0.94) < 1e-5 &&
        Math.abs(c.playbackRate.value - 1.08) < 1e-5 &&
        b.trim.value === 1
      )
    }),
  )
  await page.evaluate(() => {
    ambience.set('rain', 1)
    ambience.set('train', 1)
    ambience.strike('clap', 1)
    ambience.set('rain', 0)
  })
  await page.waitForFunction(() => voices.every((v) => v.finished))
  assert.equal(await page.evaluate(() => voices.length), sounds.length + 3)
  console.log(sounds.length + ' distinct sounds, independent trims, rates, mute and cancellation OK')
  assert.deepEqual(errors, [])
  console.log('24 tracks, pause, held passages, interruption, release, skip, seek and sequencing OK')
} finally {
  await browser.close()
}
