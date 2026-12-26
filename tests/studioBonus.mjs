// SPDX-License-Identifier: MPL-2.0
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
const server = await createServer({
  server: { host: '127.0.0.1', port: 4286, watch: null }, logLevel: 'error',
  plugins: [{
    name: 'studio-bonus-fixture',
    configureServer(vite) {
      vite.middlewares.use('/__bonus-test__', (_req, res) => {
        res.setHeader('Content-Type', 'text/html')
        res.end(`<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
          <style>
            body{margin:16px auto!important;width:91%;max-width:880px;background:#12203a;font-family:sans-serif}
            main{max-height:65dvh;overflow:auto;padding:10px}
          </style>
          <body><script type="module" src="/tests/studioBonusFixture.tsx"></script>`)
      })
    },
  }],
})
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(4200)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text().slice(0, 360))
  })
  await page.goto(server.resolvedUrls.local[0] + '__bonus-test__', {timeout:45000})
  await page.waitForSelector('.bonus-lab')
  const button = name => page.getByRole('button', {name,exact:true})
  const click = name => button(name).click()
  const play = async (...names) => {
    for (const name of names) await click(name)
  }
  const spot = i => page.locator('[data-spot="' + i + '"]').click()
  const checkSize = async () => assert(await page.locator('#fixture').evaluate(el => el.scrollWidth <= el.clientWidth + 1))
  const screenshot = async label => {
    if (process.env.STUDIO_SHOTS) await page.screenshot({path: process.env.STUDIO_SHOTS + label + '.png'})
  }
  const solutions = {
    stack: async () => {
      await page.locator('.bonus-letters button').first().click()
      assert.match(await page.locator('.fl-feedback').innerText(), /最右/)
      for (let i = 0; i < 4; i++) await page.locator('.bonus-letters button').last().click()
      await play('再', '来', '吧', '。', '保留 3 个字')
      assert.match(await page.locator('.fl-feedback').innerText(), /夹到「别」/)
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('Enter')
      assert.match(await page.locator('.fl-feedback').innerText(), /用了 8 步/)
    },
    trie: async () => {
      await play('雨', '雨夜', '雨夜茶', '收下这个词', '退一格', '收下这个词', '茶', '茶馆', '收下这个词')
    },
    heap: async () => {
      await spot(1)
      await spot(0)
      await click('跳过这个字')
      await spot(0)
      await spot(2)
      await spot(0)
      await spot(1)
      await click('跳过这个字')
    },
    dag: async () => {
      await play('L', 's', 'b', 'w', 'a', 'w')
      await page.getByRole('spinbutton').fill('10')
      await click('交给白龙')
      await page.getByRole('spinbutton').fill('20')
      await click('交给白龙')
    },
    hash: async () => {
      for (const i of [0, 3, 0, 3, 2, 3]) await click('抽屉 ' + i)
      for (let i = 0; i < 2; i++) await play('7 · 雨', '3 · 茶', '11 · 星')
      await click('这条链里没有 15 号')
    },
  }
  for (const [width, height] of [[1280, 780], [320, 720]]) {
    await page.setViewportSize({ width, height })
    for (const [id, solve] of Object.entries(solutions)) {
      console.log(id, width)
      await page.locator('select').selectOption('bonus-' + id)
      await page.locator('[data-id="bonus-' + id + '"]').waitFor()
      await checkSize()
      await screenshot(id + width)
      await play('看提示', '示范一步', '从头来')
      if (width === 1280) await solve()
      else {
        for (let i = 0; i < 14 && await button('示范一步').isVisible(); i++) await click('示范一步')
      }
      await checkSize()
      await click('翻开手记')
      await checkSize()
      await click('收进手账')
      const code = await page.locator('output').textContent()
      assert(code.length > 100)
      const result = spawnSync('python3', ['-B', '-c', code], {encoding:'utf8'})
      assert.equal(result.status, 0, result.stderr)
      assert(result.stdout.length > 0)
    }
  }
  assert.deepEqual(errors, [])
  console.log('Five extra experiments passed: manual, auto, mobile, restart, Python notes.')
} finally {
  await browser.close()
  await server.close()
}
