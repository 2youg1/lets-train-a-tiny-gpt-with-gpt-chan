// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const shots = process.env.PRINT_SHOTS
const { restore, next, close, errors } = await sceneTools(4900, undefined, shots)
try {
  const sample = { type: 'sample', steps: 120, before: '雨', after: '明天' }
  const t = await restore({ lap: 1, c: 6, i: 216, result: sample })
  for (let i = 217; i <= 223; i++) await next(t, i, 6)
  await t.waitForFunction(() => JSON.parse(localStorage.getItem('raintrain-v1')).exposures?.['6.222.-.0'])
  const journal = await t.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
  for (let i = 216; i <= 222; i++) assert.deepEqual(journal.exposures['6.' + i + '.-.0'], sample)
  const page = await t.context().browser().newPage()
  page.on('pageerror', (err) => errors.push(err.message))
  const url = t.url()
  await t.close()
  const p = page
  p.setDefaultTimeout(10000)
  const click = (label) => p.getByText(label, { exact: true }).first().click()
  const key = (label) => p.getByLabel(label, { exact: true }).click()
  const tab = async () => {
    await click('特别鉴赏')
    await click('回忆画廊')
  }
  const snap = async (name) => {
    if (!shots) return
    await p.waitForTimeout(470)
    await p.screenshot({ path: shots + '/' + name + '.png' })
  }
  const card = (id) => p.locator('.gallery button[data-art="' + id + '"]')
  const focus = async (id) => {
    await card(id).scrollIntoViewIfNeeded()
    await card(id)
      .locator('img[src]')
      .evaluate((img) => img.decode())
  }
  await p.goto(url)
  await tab()
  await click('显示空位')
  const keys = await p.locator('.gallery button').evaluateAll((nodes) => nodes.map((b) => b.dataset.art))
  assert(keys.length >= 1000)
  const race = { type: 'race', mask: 15, steps: 840 }
  const read = [
    '0.82.-.0',
    '0.88.-.0',
    '1.58.-.0',
    '1.66.-.0',
    '1.135.-.0',
    '1.138.-.0',
    '1.146.-.0',
    '3.150.-.0',
    '5.269.-.0',
    '5.271.-.0',
    '6.217.-.0',
    '6.221.-.0',
    '6.222.-.0',
    '14.152.-.0',
    '13.98.-.0',
    '13.101.-.0',
    '12.331.-.0',
    '5.270.-.0',
    '14.191.1.0',
  ]
  const mark = { c: 15, i: 15, lap: 2 }
  const data = {
    ...journal,
    read,
    plates: keys,
    auto: { mark, time: 12, history: Array(512).fill(mark) },
    exposures: {
      ...journal.exposures,
      '5.271.-.0': { type: 'letter', seed: 123, tenths: 7 },
      '14.152.-.0': race,
    },
  }
  await p.addInitScript(() => {
    if (sessionStorage.pending) localStorage.setItem('raintrain-v1', sessionStorage.pending)
  })
  const load = async (value) => {
    await p.evaluate((x) => sessionStorage.setItem('pending', JSON.stringify(x)), value)
    await p.reload()
    await tab()
  }
  await load(data)
  assert.equal(await p.locator('.gallery button').count(), keys.length)
  await focus('traininink')
  await card('traininink').locator('[data-dragon=third]').waitFor()
  await snap('wall')
  await card('traininink').click()
  const dragon = p.locator('.lightbox [data-dragon=third]')
  await dragon.waitFor()
  await p.locator('.filmstrip [aria-pressed=true] [data-dragon=third]').waitFor()
  await click('当时的对白')
  await dragon.waitFor({ state: 'detached' })
  await key('下一处')
  await dragon.waitFor()
  await key('关闭大图')
  for (const [id, ink] of [
    ['slipbed', '[data-ink=eight]'],
    ['turnonce', 'svg'],
    ['read', '.sample-line'],
  ]) {
    await focus(id)
    await card(id)
      .locator('.print-card ' + ink)
      .first()
      .waitFor()
  }
  await card('read').click()
  assert.equal(await p.locator('.lightbox .sample-line').innerText(), '明天')
  await snap('letter')
  await key('关闭大图')
  await focus('monitor')
  await card('monitor').click()
  const glass = p.locator('.lightbox .preserve-name')
  assert.match(await glass.innerText(), /87\.36/)
  await click('当时的对白')
  const jump = p.getByLabel('跳到已读对白')
  const values = [
    /明······/,
    /7 \/ 7/,
    /dict/,
    /取回字/,
    /第一张/,
    /3 \/ 4/,
    /风 → ？/,
    /36/,
    /。/,
    /明天/,
    /87\.36/,
    /已交给/,
  ]
  assert.equal(await jump.locator('option').count(), values.length)
  for (let i = 0; i < values.length; i++) {
    if (i > 0) await jump.selectOption(String(i))
    assert.match(await glass.innerText(), values[i], String(i))
    if ([5, 8, 9, 10].includes(i)) await snap('frame' + i)
  }
  await key('上一处')
  assert.equal(await jump.inputValue(), '10')
  const checkSides = async () => {
    const previous = await p.locator('.previous-photo').boundingBox()
    const next = await p.locator('.next-photo').boundingBox()
    const { width } = p.viewportSize()
    assert(previous.x + previous.width < width * 0.2)
    assert(next.x > width * 0.8)
    for (const arrow of ['.next-photo', '.previous-photo']) {
      await p.locator(arrow).click({ trial: true })
    }
  }
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
    [320, 568],
    [568, 320],
    [844, 390],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height })
    if (width < height) await checkSides()
    await snap('caption-' + width)
    await key('上移对白')
    if (width < height) await checkSides()
    await snap('above-' + width)
    await key('下移对白')
  }
  await key('关闭大图')
  await p.setViewportSize({ width: 568, height: 320 })
  await focus('dawn')
  await card('dawn').click()
  await p.setViewportSize({ width: 390, height: 844 })
  const atFile = (file) => p.locator('.lightbox img[src*="/' + file + '/dawn"]').waitFor()
  await atFile('portrait')
  await p.setViewportSize({ width: 1280, height: 720 })
  await atFile('art')
  await p.waitForFunction(() => {
    const f = document.querySelector('.filmstrip')
    const v = f.querySelector('[aria-pressed=true]').getBoundingClientRect()
    return v.left >= f.getBoundingClientRect().left && v.right <= f.getBoundingClientRect().right
  })
  await click('看竖版')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.setViewportSize({ width: 1280, height: 720 })
  await atFile('portrait')
  await key('关闭大图')
  await load({ ...data, plates: ['read', 'monitor'], read: ['6.221.-.0', '14.152.-.0'], exposures: {} })
  for (const [id, copy] of [
    ['read', /旧档未留回信/],
    ['monitor', /旧档未留成绩/],
  ]) {
    await card(id).click()
    assert.match(await glass.innerText(), copy)
    await key('关闭大图')
  }
  assert.deepEqual(errors, [])
  console.log(
    'First training, 512 lines later, every gallery display, choice of caption, rotating and locked crops, completed drawings and legacy backups OK.',
  )
} finally {
  await close()
}
