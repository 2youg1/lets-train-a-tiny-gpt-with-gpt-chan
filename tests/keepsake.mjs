// SPDX-License-Identifier: MPL-2.0
// From the project root, after bun run build: node tests/keepsake.mjs
import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'

const host = '127.0.0.1'
const port = String(process.env.KEEPSAKE_TEST_PORT || 4785)
const url = `http://${host}:${port}/`
const title = '第一次训练 · 让它接着写'
const expected = '雨停了就回家。'
const server = spawn(process.env.BUN || 'bun', ['run', 'server.ts'], {
  env: { ...process.env, HOST: host, PORT: port },
  stdio: 'inherit',
})
let startupError
server.once('error', (error) => {
  startupError = error
})

async function waitForBuild() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (startupError) throw startupError
    assert.equal(server.exitCode, null, 'Production server exited before the test started')
    if (
      await fetch(url, { method: 'HEAD' }).then(
        (r) => r.ok,
        () => false,
      )
    )
      return
    await wait(100)
  }
  throw new Error(`Production server did not start on ${url}`)
}

let browser
try {
  await waitForBuild()
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 780 }, acceptDownloads: true })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(10000)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const library = () => page.getByText('自由研究', { exact: true }).first().click()

  await page.goto(url)
  await library()
  await click('Python 练习本')
  await click('我的 nanoGPT')
  await page.locator('.studio-info').filter({ hasText: '完成「第一次训练」' }).waitFor()
  assert.equal(await page.getByRole('button',{name:'下载 raintrain.py'}).count(),0)
  await click('上篇')
  await page.locator('.trial-grid').getByText(title, { exact: true }).click()
  await click('请她示范')
  await page.locator('.fl-letters strong').filter({ hasText: expected }).waitFor()
  await click('检查结果')
  const summary = await page.locator('.fl-result').innerText()
  assert.match(summary, /120\s*步/)
  assert(summary.includes(expected), summary)
  await click('收进手账')
  await page.locator('.experiment-list').waitFor()

  // Destroy the live training instance. Only the persisted journal may supply the weights.
  await page.reload()
  await library()
  await click('Python 练习本')
  await page.getByRole('button', { name: /^实验手账/ }).click()
  await page.getByLabel('选择手账记录').selectOption({ label: title })
  const note = await page.locator('.studio-code').textContent()
  assert(/^# Raintrain 2280\b/m.test(note), 'The training note has no bundled model marker')
  await click('在练习本打开')
  assert((await page.locator('.studio textarea').inputValue()) === note, 'The editor lost part of the model')

  await click('▶ 运行')
  const result = page.locator('.studio-result:is([data-state="done"], [data-state="error"])')
  await result.waitFor({ timeout: 75000 })
  const output = (await result.locator('pre').textContent()).trim()
  assert.equal(await result.getAttribute('data-state'), 'done', output)
  assert(output.includes(expected), `Unexpected browser inference: ${output}`)

  const [file] = await Promise.all([page.waitForEvent('download'), click('下载 .py')])
  assert.match(file.suggestedFilename(), /\.py$/i)
  const path = await file.path()
  assert((await readFile(path, 'utf8')) === note, 'Downloaded script differs from the saved note')

  // Isolated mode and no site packages ensure the download works with the standard library alone.
  const { stdout } = await promisify(execFile)(process.env.PYTHON || 'python3', ['-I', '-S', '-B', path], {
    encoding: 'utf8',
    timeout: 15000,
  })
  assert.equal(stdout.trim(), output, 'Browser and native Python produced different answers')
  await click('我的 nanoGPT')
  const [own] = await Promise.all([page.waitForEvent('download'), click('下载 raintrain.py')])
  assert.equal(own.suggestedFilename(), 'raintrain.py')
  assert.equal(await readFile(await own.path(), 'utf8'), note)
  assert.deepEqual(errors, [])
  console.log(
    `120-step keepsake passed. Training, journal, browser Python and local Python all returned ${expected}`,
  )
} finally {
  server.kill()
  await browser?.close()
}
