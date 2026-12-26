// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.NAME_SHOTS
const { restore, next, check, at, errors, close } = await sceneTools(
  process.env.NAME_PORT || 4956,
  process.env.NAME_URL,
  dir,
)
const begin = (i, speed = 100) => restore({ c: 5, i, lap: 1 }, false, {}, speed)
const go = (p, i) => next(p, i, 5)
async function show(p, file) {
  const pic = p.locator('.shot-layer:last-child img.photo[src$="/' + file + '.webp"]')
  await pic.waitFor()
  await pic.evaluate((pic) => pic.decode())
}
const ink = '[data-ink=tower-ink] svg'
async function sheet(p, id) {
  await p.locator(ink + '[data-sheet="' + id + '"]').waitFor()
}
const key = (p, letter) => p.keyboard.press(letter)
async function photo(p, name) {
  if (dir) await p.screenshot({ path: dir + '/' + name + '.png' })
}
try {
  const a = await begin(93)
  const label = a.locator('[data-ink=number] > span')
  await show(a, 'lastnumber')
  assert.equal((await label.textContent()).trim(), '07-••••-7322')
  await go(a, 94)
  assert.match(await label.textContent(), /直接打来问/)
  assert.equal(await label.getAttribute('data-pressed'), 'false')
  await go(a, 95)
  await show(a, 'flatnumber')
  assert.equal(await label.getAttribute('data-pressed'), 'true')
  await key(a, 'ArrowLeft')
  await show(a, 'lastnumber')
  assert.equal(await label.getAttribute('data-pressed'), 'false')
  await a.close()

  const b = await begin(197)
  await show(b, 'present')
  await b.locator('[data-ink=sketch] svg').waitFor()
  await go(b, 198)
  await show(b, 'leftbythekettle')
  await key(b, 'z')
  assert.match(await b.locator('.clear-page').innerText(), /第二把壶/)
  await key(b, 'z')
  for (const i of [199, 200, 201]) {
    await go(b, i)
    await show(b, 'familiarhand')
    assert.match(await b.locator('[data-ink=plum]').textContent(), /是糖。是糖啊/)
  }
  await go(b, 202)
  await sheet(b, 202)
  assert.doesNotMatch(await b.locator(ink).textContent(), /编码器|Gute/)
  await go(b, 203)
  await sheet(b, 203)
  assert.match(await b.locator(ink).textContent(), /Gute …/)
  await go(b, 204)
  await sheet(b, 204)
  await check(b, 'tab', ' .tower-tabs', true)
  await b.setViewportSize({ width: 1280, height: 720 })
  assert.match(await b.locator(ink).textContent(), /查原文/)
  const [old, gpt] = await b.locator('.tower-tabs button').all()
  await gpt.click()
  await sheet(b, 206)
  await key(b, 'z')
  assert.match(await b.locator('.clear-page').innerText(), /我们的 GPT/)
  await key(b, 'z')
  await key(b, 'h')
  await sheet(b, 206)
  await key(b, 'h')
  await go(b, 205)
  await sheet(b, 205)
  await old.click()
  await sheet(b, 204)
  await key(b, 'z')
  assert.match(await b.locator('.clear-page').innerText(), /交叉注意力/)
  await key(b, 'z')
  await go(b, 206)
  await sheet(b, 206)
  assert.equal(await gpt.getAttribute('aria-pressed'), 'true')
  await old.click()
  await go(b, 207)
  await sheet(b, 'name0')
  await key(b, 'ArrowLeft')
  await at(b, 206, 5)
  await sheet(b, 206)
  assert.doesNotMatch(await b.locator(ink).textContent(), /查原文|编码器/)
  await check(b, 'write', ink, true)
  await go(b, 207)
  await sheet(b, 'name0')
  assert.equal(await b.locator('[data-initial]').count(), 3)
  assert.equal(await b.locator('[data-initial][data-read=true]').count(), 0)
  await key(b, 'z')
  assert.doesNotMatch(await b.locator('.clear-page').innerText(), /生成式/)
  await key(b, 'z')
  await go(b, 208)
  await sheet(b, 'name3')
  await check(b, 'fullname', ink, true)
  await b.setViewportSize({ width: 320, height: 568 })
  await key(b, 'z')
  const paper = b.locator('.clear-page')
  assert.match(await paper.innerText(), /Generative.*生成式/s)
  assert.equal(await paper.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true)
  await photo(b, 'clear')
  await key(b, 'z')
  await go(b, 209)
  await show(b, 'hearname')
  await b.close()

  // With a warm sheet and the slowest legal typing speed, stop the browser
  // clock at each initial. A slow screenshot must not skip the next stroke.
  const c = await begin(207, 10)
  await sheet(c, 'name0')
  await c.waitForFunction(() => document.querySelector('.unspoken')?.textContent === '')
  await c.clock.install({ time: new Date(2026, 5, 19, 20) })
  await c.clock.pauseAt(new Date(2026, 5, 19, 20, 1))
  await key(c, 'ArrowRight')
  await c.clock.runFor(55)
  await at(c, 208, 5)
  await sheet(c, 'name0')
  for (const [n, word] of ['Generative', 'Pre-trained', 'Transformer'].entries()) {
    // The default pauses put G, P and T at 100, 890 and 1680 ms.
    await c.clock.runFor(n === 0 ? 200 : 800)
    await sheet(c, 'name' + (n + 1))
    assert.equal(await c.locator('[data-initial][data-read=true]').count(), n + 1)
    assert.ok((await c.locator(ink).textContent()).includes(word))
    assert.equal(await c.locator('.paper-open').count(), n === 2 ? 1 : 0)
    await photo(c, 'heard' + (n + 1))
  }
  await c.close()
  assert.deepEqual(errors, [])
  console.log(
    'The printed number, both architectures, rewind, three timed initials and large print match the scene.',
  )
} finally {
  await close()
}
