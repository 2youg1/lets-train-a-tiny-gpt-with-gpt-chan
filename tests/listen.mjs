// SPDX-License-Identifier: MPL-2.0
// Verify the scene boundaries in the real player, including restored scenes,
// automatic reading, album consent and repeated keyboard advances.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'

const port = Number(process.env.LISTEN_PORT || 4764)
const url = 'http://127.0.0.1:' + port + '/'
const server = spawn('bun', ['run', 'server.ts'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
p.setDefaultTimeout(6500)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
const click = (t) => p.getByText(t, { exact: true }).first().click()
const title = () => p.locator('.sleevename h3').innerText()
const step = () => p.keyboard.press('ArrowRight')
const words = () => p.locator('.words').getAttribute('aria-label')
async function story(r, i, muted = false) {
  const m = { c: Math.min(r, 15), lap: r === 16 ? 2 : 1, i }
  await p.evaluate(
    ({ m, muted }) =>
      sessionStorage.setItem(
        'test-seed',
        JSON.stringify({
          auto: { mark: m, history: [m], time: 1000 },
          prefs: { fx: false, speed: 100, muted },
        }),
      ),
    { m, muted },
  )
  await p.reload()
  await click('继续故事')
  await p.locator('.slot').first().click()
  await p.locator('.words').waitFor()
}
const playing = (id, t = 0) =>
  p.waitForFunction(
    ({ id, t }) => {
      const s = streams.at(-1)
      return s?.src.endsWith('/' + String(id).padStart(2, '0') + '.mp3') && !s.paused && s.currentTime >= t
    },
    { id, t },
  )
try {
  for (let tick = 0; tick < 40; ++tick) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await pause(100)
  }
  await p.addInitScript(() => {
    const seed = sessionStorage.getItem('test-seed')
    if (seed) localStorage.setItem('raintrain-v1', seed)
    const NativeAudio = window.Audio
    window.streams = []
    window.cues = []
    window.Audio = class extends NativeAudio {
      constructor(...a) {
        super(...a)
        streams.push(this)
      }
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a) {
      if (!this.loop) cues.push({ rate: this.playbackRate.value, t: this.context.currentTime, when: a[0] })
      return start.apply(this, a)
    }
  })
  await p.goto(url)
  await click('特别鉴赏')
  const songs = p.locator('.playlist button')
  assert.equal(await songs.count(), 24)
  assert.equal(await p.locator('.playlist button[data-hidden]').count(), 2)
  assert.doesNotMatch(await p.locator('.album').innerText(), /等我|七点见|第十秒/)
  await songs.nth(23).click()
  await playing(23, 0.05)
  assert.equal(await title(), '第四觉')
  assert.equal(await p.locator('.matinee-open').count(), 0)
  await songs.nth(18).click()
  await p.getByLabel('下一曲', { exact: true }).click()
  assert.equal(await title(), '海灯里的电车')
  await p.getByLabel('上一曲', { exact: true }).click()
  assert.equal(await title(), '破晓的八颗星')
  await songs.nth(20).click()
  assert.match(await songs.nth(20).innerText(), /再按一次/)
  assert.equal(await title(), '破晓的八颗星')
  await songs.nth(20).click()
  await playing(20, 0.05)
  assert.equal(await title(), '等我')
  await p.keyboard.press('Escape')
  await click('特别鉴赏')
  assert.equal(await p.locator('.playlist button[data-hidden]').count(), 2)
  await p.keyboard.press('Escape')
  await story(5, 224)
  await playing(20, 6.33)
  await step()
  await playing(20, 8.07)
  await step()
  await p.waitForFunction(() =>
    document.querySelector('.words')?.getAttribute('aria-label').includes('备份完成'),
  )
  assert.ok(await p.evaluate(() => streams.at(-1).paused))
  await p.keyboard.press('ArrowLeft')
  await playing(20, 8.07)
  await step()
  await step()
  await step()
  assert.match(await words(), /不能单独/)
  await story(14, 156)
  await playing(18, 134.2)
  await click('自动')
  await playing(18, 232.1)
  await click('暂停')
  assert.match(await words(), /鼓掌/)
  const three = await p.evaluate(() => cues.filter((v) => v.rate > 0.93 && v.rate < 1.09))
  assert.deepEqual(
    three.map((v) => v.rate.toFixed(2)),
    ['0.94', '1.00', '1.08'],
  )
  for (let i = 0; i < 2; ++i) assert.ok(three[i + 1].t - three[i].t < 2.25)
  await p.keyboard.press('ArrowLeft')
  await p.waitForFunction(() => cues.filter((c) => Math.abs(c.rate - 1.08) < 0.01).length === 2)
  await p.getByRole('button', { name: '全部静音' }).click()
  const n = await p.evaluate(() => cues.length)
  await p.keyboard.press('ArrowLeft')
  await pause(250)
  assert.equal(await p.evaluate(() => cues.length), n)
  // Listening while muted or at a zero level affects only the album tab.
  for (const prefs of [{ muted: true }, { volume: 0 }, { score: 0 }]) {
    await p.evaluate(
      (prefs) =>
        sessionStorage.setItem(
          'test-seed',
          JSON.stringify({ prefs: { muted: false, volume: 56, score: 85, fx: false, ...prefs } }),
        ),
      prefs,
    )
    await p.setViewportSize({ width: 667, height: 375 })
    await p.reload()
    await click('特别鉴赏')
    await p.locator('.listen-note').waitFor()
    const visible = await p.locator('.playlist button').nth(3).boundingBox()
    assert.ok(visible && visible.y + visible.height <= 375)
    const getPrefs = () => p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')).prefs)
    const before = await getPrefs()
    await songs.nth(2).click()
    await playing(2, 0.1)
    assert.ok(await p.evaluate(() => streams.at(-1).volume > 0 && streams.at(-1).volume <= 0.3))
    assert.match(await p.locator('.listen-note').innerText(), /仅在本页试听/)
    await click('回忆画廊')
    await p.waitForFunction(() => streams.every((s) => s.paused || s.volume === 0))
    await p.keyboard.press('Escape')
    await pause(200)
    assert.ok(await p.evaluate(() => streams.every((s) => s.paused || s.volume === 0)))
    const after = await getPrefs()
    for (const key of ['muted', 'volume', 'score']) assert.equal(after[key], before[key])
  }
  await p.setViewportSize({ width: 390, height: 844 })
  // Unlock the film only after the envelope has been packed. A change
  // of print in the theatre must not overwrite the player's route.
  const trail = '-'.repeat(24) + '1' + '-'.repeat(9) + '2'
  await p.evaluate((trail) => {
    const mark = { c: 12, i: 413, lap: 1, trail }
    sessionStorage.setItem(
      'test-seed',
      JSON.stringify({
        plates: ['sentbysea', 'madelittle'],
        auto: { mark, time: 1000, history: [mark] },
        prefs: { muted: false, volume: 52, score: 91, fx: true },
      }),
    )
  }, trail)
  await p.reload()
  await click('特别鉴赏')
  await songs.nth(23).click()
  await playing(23, 0.1)
  await p.locator('.matinee-open').click()
  await p.locator('dialog[open].mt-theatre').waitFor()
  assert.deepEqual(await p.locator('.mt-option[aria-pressed=true]').allTextContents(), [
    '茶棚里',
    '再拍小矮凳',
  ])
  await p.waitForFunction(() => streams.every((s) => s.paused))
  const heard = await p.evaluate(() => streams.at(-1).currentTime)
  await click('我来答')
  await click('开演')
  await p.locator('.mt-reel').waitFor()
  await p.waitForFunction(() => +document.querySelector('.mt-seek').value > 0.1)
  assert.equal(await p.locator('.mt-status').textContent(), '')
  assert.ok(await p.evaluate(() => streams.every((s) => s.paused)))
  await p.keyboard.press('Escape')
  await playing(23, heard + 0.04)
  assert.equal(await p.locator('dialog.mt-theatre').count(), 0)
  assert.ok(await p.evaluate(() => streams.filter((s) => !s.paused).length === 1))
  await p.getByLabel('播放或暂停', { exact: true }).click()
  await p.locator('.matinee-open').click()
  assert.deepEqual(await p.locator('.mt-option[aria-pressed=true]').allTextContents(), [
    '茶棚里',
    '再拍小矮凳',
  ])
  await click('返回鉴赏')
  assert.ok(await p.evaluate(() => streams.every((s) => s.paused)))
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')).auto.mark.trail),
    trail,
  )
  await story(15, 95)
  await step()
  await playing(22, 0.1)
  assert.match(await p.locator('.closing').innerText(), /第九箱的星光/)
  await story(16, 154)
  for (let i = 0; i < 4; ++i) await step()
  assert.match(await words(), /半个音/)
  await playing(20, 8.06)
  assert.ok(await p.evaluate(() => streams.at(-1).currentTime < 9.5))
  await step()
  await p.keyboard.press('Escape')
  await click('特别鉴赏')
  // The path from the carriage precedes the actual harbor sunrise. Do not
  // reveal the two song titles until the player has seen that picture.
  assert.equal(await p.locator('.playlist button[data-hidden]').count(), 2)
  await p.keyboard.press('Escape')
  await p.locator('#stage[data-shot=goingbefore] .words').waitFor()
  await step()
  await step()
  await p.locator('.shot-layer[data-art=harbor] img').waitFor()
  await p.keyboard.press('Escape')
  await click('特别鉴赏')
  assert.equal(await p.locator('.playlist button[data-hidden]').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Album consent, five interrupted phrases, applause, mute, rewind, credits and reveal at sunrise OK.',
  )
} finally {
  await browser.close()
  server.kill()
}
