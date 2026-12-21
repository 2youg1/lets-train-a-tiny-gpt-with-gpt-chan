// SPDX-License-Identifier: MPL-2.0
// Run from the workspace root with "node tests/studio.mjs".
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const server = await createServer({
  server: { host: '127.0.0.1', port: 4285, watch: null }, logLevel: 'error',
  plugins: [{
    name: 'studio-fixture',
    configureServer(vite) {
      vite.middlewares.use('/__studio-test__', (_req, res) => {
        res.setHeader('Content-Type', 'text/html')
        res.end(`<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
          <style>body{margin:16px auto;width:92%;max-width:1000px;background:#12203a;font-family:sans-serif}</style>
          <body><script type="module" src="/tests/studioFixture.tsx"></script>`)
      })
    },
  }],
})
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const page = await browser.newPage()
  const errors = []
  const requests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text().slice(0, 500))
  })
  page.on('request', req => { if (req.url().startsWith('http')) requests.push(req.url()) })
  const base = server.resolvedUrls.local[0]
  await page.goto(base + '__studio-test__')
  const editor = page.locator('.studio textarea')
  const result = page.locator('.studio-result')
  const byText = text => page.getByText(text, {exact: true})
  const wait = async state => {
    // Every run starts an isolated interpreter. Allow the engine's 60 s for
    // setup and 10 s for execution, but report any unexpected result at once.
    const states = ['done', 'error', 'stopped']
    if (state === 'running') states.push('running')
    const selector = states.map(value => '.studio-result[data-state=' + value + ']').join(', ')
    await page.waitForSelector(selector, {timeout: state === 'stopped' ? 5000 : 75000})
    assert.equal(await result.getAttribute('data-state'), state, await result.innerText())
  }
  const run = async () => byText('▶ 运行').click()
  await editor.waitFor({timeout: 7000})
  assert(!requests.some(url => url.includes('/python/')))
  for (const [width, height] of [[1280, 760], [360, 760], [780, 360]]) {
    await page.setViewportSize({ width, height })
    assert(await page.locator('.studio').evaluate(el => el.scrollWidth <= el.clientWidth))
    if (process.env.STUDIO_SHOTS) await page.screenshot({path: process.env.STUDIO_SHOTS + width + '.png'})
  }
  await page.setViewportSize({width:1280, height:760})
  for (const [i, wanted] of ['雨天 50%', '喝茶', 'x=1.00', '雾 0.0%', '平均交叉熵'].entries()) {
    await page.locator('.studio select').selectOption(String(i))
    await run()
    await wait('done')
    assert((await result.innerText()).includes(wanted))
  }
  await page.locator('.studio select').selectOption("5")
  await editor.fill('for i in range(3):')
  await editor.press('End')
  await editor.press('Enter')
  await editor.pressSequentially('print(i)')
  assert.equal(await editor.inputValue(), 'for i in range(3):\n    print(i)')
  await page.locator('.studio select').selectOption("4")
  await editor.fill('print(1/0)')
  await editor.press('Control+Enter')
  await wait('error')
  assert.match(await result.innerText(), /ZeroDivisionError/)
  assert.match(await result.innerText(), /除数变成/)
  await editor.fill('while True: pass')
  await run()
  await wait('running')
  await byText('■ 停止').click()
  await wait('stopped')
  assert.equal(await page.locator('iframe').count(), 0)
  await byText('还原').click()
  assert.match(await editor.inputValue(), /from math/)
  await byText('撤销还原').click()
  assert.equal(await editor.inputValue(), 'while True: pass')
  await page.locator('.studio-nav button').nth(1).click()
  await page.locator('.studio select').selectOption('雨夜')
  assert.match(await page.locator('.studio-code').innerText(), /下雨了/)
  await byText('在练习本打开').click()
  assert.equal(await editor.inputValue(), 'print("下雨了")')
  assert.equal(await page.locator('.studio select').inputValue(), '7')
  await run()
  await wait('done')
  assert.match(await result.innerText(), /下雨了/)
  await editor.fill('print("修改副本")')
  await page.locator('.studio-nav button').nth(1).click()
  assert.match(await page.locator('.studio-code').innerText(), /下雨了/)
  await byText('我的 nanoGPT').click()
  await page.waitForFunction(() => document.querySelector('.studio-code')?.textContent.includes('import torch'), null, { timeout: 3000 })
  const download = page.waitForEvent('download')
  await byText('下载 nanoGPT.py').click()
  assert.equal((await download).suggestedFilename(), 'nanoGPT.py')
  assert(requests.every(url => url.startsWith(base)))
  assert.equal(requests.filter(url => url.endsWith('/pyodide.asm.wasm')).length, 1)
  assert.deepEqual(errors, [])
  console.log('Studio passed. Local examples, UI, errors, stop, notes and download.')
} finally {
  await browser.close()
  await server.close()
}
