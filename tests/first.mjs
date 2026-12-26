// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({
  server: { host: '127.0.0.1', port: 4294 },
  logLevel: 'error',
  plugins: [{
    name: 'first-fixture',
    configureServer(vite) {
      vite.middlewares.use('/__first-test__', (_req, res) => {
        res.setHeader('Content-Type', 'text/html')
        res.end(`<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
          <style>
            body{width:min(91%,880px);margin:16px auto!important;background:#101e37}
            #fixture{max-height:65dvh;overflow:auto;padding:10px}
          </style>
          <body><script type="module" src="/tests/firstFixture.tsx"></script>`)
      })
    },
  }],
})
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const page = await browser.newPage()
  const errors = []
  page.setDefaultTimeout(4500)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text().slice(0, 400))
  })
  await page.goto(server.resolvedUrls.local[0] + '__first-test__', {timeout:45000})
  await page.waitForSelector('.fl-lab')
  const ids = await page.locator('option').allTextContents()
  assert.equal(ids.length, 24)
  const byName = name => page.getByRole('button', { name, exact: true })
  const click = name => byName(name).click()
  const notes = {}
  const choose = async id => {
    await page.locator('select').selectOption(id)
    await page.locator(`.fl-lab[data-lab="${id}"]`).waitFor()
  }
  const slide = (i, n) => page.locator('input[type=range]').nth(i).evaluate((el, value) => {
    el.value = value
    el.dispatchEvent(new Event('input', {bubbles: true}))
  }, String(n))
  async function solve(id) {
    switch (id) {
      case 'branch':
        for (const i of [0, 1, 2, 3]) {
          await page.locator('.weather-ticket').nth(i).click()
          await page.locator('.weather-seal').nth(i % 2).click()
        }
        break
      case 'loop':
        await click('接在末尾')
        await click('接在末尾')
        assert.equal(await page.getByRole('button',{name:'接在末尾',exact:true}).isDisabled(),true)
        await click('明天')
        await click('接在末尾')
        await click('播完剩下的')
        await page.getByText('录音带　读完了',{exact:true}).waitFor()
        break
      case 'token':
        for (const i of [0, 3, 4]) await page.locator('.fl-cuts button').nth(i).click()
        break
      case 'dict':
      case 'position':
        for (const [i, n] of (id === 'dict' ? [2, 0, 1] : [0, 1, 2]).entries())
          await page.locator('.fl-options').nth(i).locator('button').nth(n).click()
        break
      case 'bigram':
        for (const n of [0, 1, 2, 3]) {
          // The diagnostic has already picked up the first missing slip.
          const note = page.locator('.slip-note').nth(n)
          if (!n) assert.equal(await note.getAttribute('aria-pressed'), 'true')
          else await note.click()
          await page.locator('.slip-tray').nth(n === 2 ? 1 : 0).click()
        }
        break
      case 'list': await page.locator('.fl-strip button').nth(2).click(); await click('见'); break
      case 'queue': for (let i = 0; i < 3; i++) await page.locator('.fl-strip button').first().click(); break
      case 'tensor': await slide(0, 2); await slide(1, 3); break
      case 'embed':
        await page.locator('.fl-lookup button').nth(3).click()
        await click('对调两张票')
        assert.match(await page.locator('.picked-pair').innerText(), /伞[^]*雨/)
        break
      case 'split': await click('训练'); await slide(0, 8); break
      case 'loss': await slide(0, 80); break
      case 'gradient': await slide(0, 0.5); await page.getByRole('button', { name: /沿坡下一步/ }).click(); break
      case 'overfit': await slide(0, 4); break
      case 'mask':
        for (const i of [1, 2, 3, 6, 7, 11]) await page.locator('.fl-mask button').nth(i).click()
        break
      case 'attention': await slide(0, 3); break
      case 'residual': await click('原文 + 改动'); await slide(0, 1); await slide(1, 1); break
      case 'transformer':
        for (const i of [2, 3, 1, 0]) await page.locator('.fl-deck button').nth(i).click()
        break
      case 'generate':
        await slide(0, 0.5)
        await click('更大了')
        for (let i = 0; i < 7 && await byName('抽下一个字').isEnabled(); i++) await click('抽下一个字')
        break
      case 'train':
        await click('训练 120 步')
        await click('采样')
        assert.match(await page.locator('.fl-letters').innerText(), /雨停了就回家/)
        await page.getByText(/自己写开头/).click()
        await page.locator('.fl-custom input[type=text]').fill('山')
        assert(await byName('采样').isDisabled())
        await page.locator('.fl-custom input[type=text]').fill('。')
        await click('采样')
        assert.equal(await page.locator('.fl-letters strong').innerText(), '。')
        assert.match(await page.locator('.fl-letters').innerText(), /抽到了换行/)
        await page.locator('.fl-custom input[type=text]').fill('我想和你')
        await slide(0, 0.6)
        await click('采样')
        assert.match(await page.locator('.fl-letters strong').innerText(), /^我想和你/)
        break
      case 'today-sft':
        for (let i = 0; i < 4; i++) await page.locator('.today-mask button').nth(i).click()
        await slide(0, 5)
        break
      case 'today-dpo':
        await page.locator('.today-replies button').first().click()
        await slide(0, 90)
        break
      case 'today-rag':
        await click('本周六')
        await click('观星')
        await page.locator('.today-records button').filter({hasText:'20:00'}).click()
        await page.locator('.today-records button').filter({hasText:'15 分钟'}).click()
        await slide(0, 1185)
        break
      case 'today-verify':
        await slide(0, 5)
        await click('看完本组')
        await page.locator('.today-votes button').filter({hasText:'13 只'}).click()
        await page.getByRole('button',{name:/乙组/}).click()
        await click('看完本组')
        await click('全部退回')
        break
      default: throw new Error(id)
    }
  }

  for (const [width, height] of [[1280, 760], [320, 720]]) {
    await page.setViewportSize({width, height})
    for (const id of ids) {
      await choose(id)
      await click('检查结果')
      await page.waitForSelector('.fl-feedback p')
      assert(await page.locator('#fixture').evaluate(el => el.scrollWidth <= el.clientWidth), id)
      if (process.env.FIRST_SHOTS) await page.screenshot({path: process.env.FIRST_SHOTS + id + width + '.png'})
      if (width > 800) await solve(id)
      else await click('请她示范')
      await click('检查结果')
      await page.waitForSelector('.fl-result')
      assert(await page.locator('#fixture').evaluate(el => el.scrollWidth <= el.clientWidth), id)
      const letter=id==='generate'?(await page.locator('.fl-result strong').innerText()).split('·').at(-1).trim():null
      await click('收进手账')
      const note = await page.locator('output').textContent()
      assert(note.length > 30, id)
      notes[id + '-' + width] = note+(letter?'\nassert s == '+JSON.stringify(letter):'')
    }
  }
  assert.deepEqual(errors, [])
  if (process.env.FIRST_PYTHON) {
    const run = spawnSync(process.env.FIRST_PYTHON, ['-B', '-c', [
      'import sys, json, torch',
      'sys.path.insert(0, "public/python")',
      'torch.set_num_threads(1)',
      'for name, script in json.load(sys.stdin).items():',
      '    exec(compile(script, name, "exec"), {})',
    ].join('\n')], {input: JSON.stringify(notes), encoding:'utf8'})
    assert.equal(run.status, 0, run.stderr)
  }
  console.log('First volume and modern labs passed. All 24 manual solutions, mobile demos, feedback and notes.')
} finally {
  await browser.close()
  await server.close()
}
