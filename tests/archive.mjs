// SPDX-License-Identifier: MPL-2.0
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const port = String(process.env.ARCHIVE_PORT || 4820)
const server = process.env.ARCHIVE_URL
  ? null
  : spawn('bun', ['run', 'server.ts'], { env: { ...process.env, HOST: '127.0.0.1', PORT: port } })
const shots = process.env.ARCHIVE_SHOTS
if (shots) await mkdir(shots, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage({ viewport: { width: 1280, height: 850 }, hasTouch: true })
const errors = []
p.setDefaultTimeout(5000)
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()])
})
const button = (name) => p.getByRole('button', { name, exact: true })
const click = (name) => button(name).click()
const text = (selector) => p.locator(selector).textContent()
const summary = () => text('.folio-summary strong')
const leaf = (side) => p.getByRole('combobox', { name: side + '页的纪录' })
const grab = async (name) => {
  await p.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
  if (shots) await p.screenshot({ path: shots + '/' + name + '.png' })
}
try {
  await p.goto(process.env.ARCHIVE_URL || 'http://127.0.0.1:' + port + '/')
  await p.getByText('自由研究', { exact: true }).first().click()
  await click('蓝皮夹')
  await p.locator('.folio-summary').waitFor()
  assert.equal(await leaf('甲').inputValue(), '21')
  assert.equal(await leaf('乙').inputValue(), '21b')
  assert.match(await summary(), /多用4.86 秒/)
  const dims = [
    [1280, 850],
    [320, 568],
    [390, 844],
    [568, 320],
    [570, 350],
    [412, 916],
    [667, 375],
    [820, 1180],
    [881, 770],
    [1024, 768],
    [1920, 860],
  ]
  for (const [width, height] of dims) {
    await p.setViewportSize({ width, height })
    await p.locator('.panel-body').evaluate((e) => (e.scrollTop = 0))
    await grab('top-' + width)
    const failures = await p.locator('.panel-body').evaluate((body) => {
      const bad = []
      const wide = (el) => el.scrollWidth > el.clientWidth + 2
      if (wide(body)) bad.push('body')
      for (const el of body.querySelectorAll(
        '.folio aside,.folio h4,article,.tabs,.tabs button,.folio-summary, .plot-header,.leaf-controls',
      )) {
        const r = el.getBoundingClientRect()
        if (wide(el) || r.width === 0 || r.left < -1 || r.right > innerWidth + 1)
          bad.push(el.tagName + ': ' + el.textContent.slice(0, 10))
      }
      const ticks = [...body.querySelectorAll('.plot-months span')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0)
      for (let i = 1; i < ticks.length; i++)
        if (ticks[i - 1].right > ticks[i].left - 1) bad.push('date labels')
      return bad
    })
    if (failures.length) errors.push([width, failures])
    await p.locator('.plot-grid').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await grab('timeline-' + width)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await click('同一天的两页')
  assert.equal(await leaf('乙').inputValue(), '22')
  assert.match(await summary(), /少用1.44 秒/)
  await click('互换两页')
  assert.match(await summary(), /多用1.44 秒/)
  await click('从第一张到最后')
  assert.match(await summary(), /少用2660.1 秒/)
  assert.equal(await button('下一条计时').isDisabled(), true)
  await click('等差')
  assert.equal(await p.locator('.plot-line').count(), 6)
  await click('对数')
  assert.equal(await p.locator('.plot-line').count(), 7)
  await click('在图上选甲页')
  const drag = p.getByRole('slider', { name: '沿时间轴翻动甲页' })
  await drag.fill('8')
  assert.equal(await leaf('甲').inputValue(), '21')
  await drag.press('ArrowRight')
  assert.equal(await leaf('甲').inputValue(), '21a')
  await drag.press('End')
  assert.match(await summary(), /用时相同/)
  await click('上一条计时')
  assert.equal(await leaf('甲').inputValue(), '84')
  await click('在图上选乙页')
  await p.locator('.plot-grid').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const box = await p.locator('.plot-grid').boundingBox()
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  assert.equal(await leaf('乙').inputValue(), '22')
  await leaf('乙').selectOption('72')
  assert.match(await text('.folio-spread article:nth-child(2)'), /89.76 秒/)
  await leaf('甲').selectOption('8')
  await p.locator('.folio aside button').first().click()
  await p.locator('.panel[data-page=lab]').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('.folio').waitFor()
  assert.equal(await leaf('甲').inputValue(), '8')
  assert.equal(await leaf('乙').inputValue(), '72')
  for (const option of await leaf('乙')
    .locator('option')
    .evaluateAll((nodes) => nodes.map((el) => el.value))) {
    await leaf('乙').selectOption(option)
    assert.ok((await text('.folio-notes aside:last-child button')).trim().length > 6)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Blue archive: 23 entries, 11 viewports, keyboard & touchscreen chart, two scales, same-day rerun, swap and lab round trip.',
  )
} finally {
  if (errors.length) console.log('Issues', errors)
  await browser.close()
  server?.kill()
}
