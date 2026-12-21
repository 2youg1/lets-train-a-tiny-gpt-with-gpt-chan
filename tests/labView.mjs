// SPDX-License-Identifier: MPL-2.0
// Test the real LabRoom. The standalone lab fixtures can't detect an action
// disappearing beneath the modal or a code sheet changing an exported note.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const port = String(process.env.LAB_VIEW_PORT || 4852)
const server = spawn('bun', ['run', 'server.ts'], { env: { ...process.env, HOST: '127.0.0.1', PORT: port } })
const url = 'http://127.0.0.1:' + port + '/'
const out = process.env.LAB_VIEW_SHOTS
if (out) await mkdir(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage({
  hasTouch: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: 'reduce',
  permissions: ['clipboard-write', 'clipboard-read'],
})
const errors = []
const hit = (text) => p.getByText(text, { exact: true }).first().click()
p.setDefaultTimeout(6500)
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
const cases = [
  [320, 568],
  [568, 320],
  [1280, 720],
  [390, 844],
]
const inspect = new Set(['metric', 'speedrun', 'train', 'today-verify', 'bonus-trie', 'benchmark', 'bigram'])
let id,
  checks = 0,
  rounds = 0,
  copied = 0,
  scrollers = 0
async function settle() {
  await p.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
}
async function check(mode, sizes = cases) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await settle()
    const result = await p.evaluate(() => {
      const q = (s) => document.querySelector(s)
      const errors = []
      const box = (s) => q(s).getBoundingClientRect()
      const v = q('.lab-viewport')
      const btn = q('.lab-turn')
      const scrolled = v.scrollHeight > v.clientHeight + 2
      const pager = !!btn.offsetHeight
      if (scrolled !== pager) errors.push(['turn', v.scrollHeight, v.clientHeight, pager])
      if (v.clientHeight < 65) errors.push(['too short', v.clientHeight])
      const panel = box('.panel'),
        foot = box('.fl-footer,.st-actions')
      const view = box('.lab-viewport')
      if (view.bottom > foot.top + 1 || view.top < panel.top || view.bottom > panel.bottom)
        errors.push(['viewport', view.top, view.bottom])
      for (const e of document.querySelectorAll(
        '.panel,.panel-body,.lab-viewport,.lab-leaf,.lab-reply,.fl-footer,.st-actions,.lab-turn,.code-sheet[data-wrap=true] pre',
      )) {
        if (e.scrollWidth > e.clientWidth + 1)
          errors.push([e.className, 'width', e.scrollWidth - e.clientWidth])
        if (
          e.matches('.panel,.panel-body,.fl-footer,.st-actions,.code-sheet pre') &&
          e.scrollHeight > e.clientHeight + 2
        )
          errors.push([e.className, 'height', e.scrollHeight - e.clientHeight])
      }
      const reply = q('.lab-reply')
      if (reply?.offsetHeight) {
        const r = reply.getBoundingClientRect()
        if (r.top < view.bottom - 1 || r.bottom > foot.top + 1) errors.push(['feedback', r.top, r.bottom])
      }
      let last = 0
      for (const b of document.querySelectorAll('.fl-footer button,.st-actions button')) {
        const r = b.getBoundingClientRect()
        if (
          r.x < last - 1 ||
          r.bottom > innerHeight + 1 ||
          r.top < 0 ||
          r.height < 35 ||
          r.width < 60 ||
          r.right > innerWidth + 1 ||
          b.scrollWidth > b.clientWidth + 1
        )
          errors.push([b.textContent, r.x, r.y, r.width, r.height])
        const target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        if (!b.contains(target)) errors.push([b.textContent, 'blocked'])
        last = r.right
      }
      return { errors, pager }
    })
    checks++
    if (result.errors.length) errors.push([id, mode, width, result.errors])
    if (
      out &&
      (result.errors.length || (inspect.has(id) && ['step1', 'hint', 'step2', 'code', 'more'].includes(mode)))
    )
      await p.screenshot({ path: out + '/' + id + '-' + mode + '-' + width + '.png' })
    if (mode === 'step1' && result.pager && width === 568) {
      scrollers++
      await p.locator('.lab-turn').tap()
      await p.waitForFunction(() => document.querySelector('.lab-viewport').scrollTop > 1)
      await p.locator('.lab-viewport').evaluate((e) => (e.scrollTop = e.scrollHeight))
      await p.locator('.lab-turn').filter({ hasText: '回到开头' }).waitFor()
      await p.locator('.lab-turn').tap()
      await p.waitForFunction(() => document.querySelector('.lab-viewport').scrollTop <= 1)
    }
  }
}
async function solution() {
  await p.locator('.code-sheet .py-row').first().waitFor()
  await settle()
  assert.equal(
    await p.locator('.lab-viewport').evaluate((e) => e.scrollTop),
    0,
    id + ' result starts at the top',
  )
  const code = p.locator('.code-sheet code')
  const source = await code.textContent()
  assert(source.trim())
  assert.equal(await code.innerText(), source, id + ' rendered lines')
  assert(
    await code
      .locator('.py-row')
      .evaluateAll((rows) => rows.every((r) => r.clientHeight >= r.scrollHeight - 1)),
    id + ' gutter height',
  )
  const selection = await code.evaluate((e) => {
    const s = getSelection()
    s.selectAllChildren(e)
    const result = s.toString()
    s.removeAllRanges()
    return result
  })
  assert.equal(selection, source, id + ' manual selection')
  await p.locator('.code-tools button').nth(1).click()
  await p.getByText('已复制', { exact: true }).waitFor()
  const copiedCode = await p.evaluate(() => navigator.clipboard.readText())
  assert.equal(copiedCode, source, id + ' clipboard')
  copied++
  await p.locator('.code-tools button').first().tap()
  await p.locator('.code-sheet[data-wrap=false]').waitFor()
  assert.equal(await code.innerText(), source, id + ' single lines')
  await p.locator('.code-tools button').first().tap()
  await p.locator('.code-sheet[data-wrap=true]').waitFor()
  await code
    .locator('.py-row')
    .first()
    .evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await check('code')
  if (id === 'train') {
    await p.getByText('跳过参数 ↓', { exact: true }).tap()
    await p.locator('.py-row').filter({ hasText: 'print(complete(' }).waitFor()
    assert(await p.locator('.lab-viewport').evaluate((el) => el.scrollTop > el.scrollHeight * 0.9))
  }
  await hit('收进手账')
  await p.locator('.trial-grid button').first().waitFor()
  await p.waitForFunction(
    ({ id, source }) => JSON.parse(localStorage.getItem('raintrain-v1'))?.codes?.[id]?.endsWith(source),
    { id, source },
  )
}
try {
  for (let j = 0; j < 50; j++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await wait(100)
  }
  await p.goto(url, { timeout: 30000 })
  await hit('自由研究')
  const ids = []
  for (const section of ['上篇', '下篇', '番外']) {
    await hit(section)
    const labs = p.locator('.trial-grid button')
    const total = await labs.count()
    for (let j = 0; j < total; j++) {
      await labs.nth(j).click()
      await p.locator('.lab-viewport').waitFor()
      await p.locator('.panel').evaluate(async (el) => {
        await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {})))
      })
      id = await p.locator('.fl-lab,.st-lab').evaluate((e) => e.dataset.id || e.dataset.lab)
      ids.push(id)
      const bonus = id.startsWith('bonus-')
      await check('step1')
      await hit('看提示')
      await check('hint', cases.slice(0, 2))
      if (bonus) {
        for (let n = 0; n < 15 && (await p.getByText('示范一步', { exact: true }).count()); n++)
          await hit('示范一步')
        await check('complete', cases.slice(0, 2))
        await hit('翻开手记')
      } else {
        await hit('再说一点')
        await check('more', [cases[1], cases[3]])
        let step = 0
        while (true) {
          step++
          rounds++
          assert(step < 8)
          if (step > 1) {
            await settle()
            assert.equal(
              await p.locator('.lab-viewport').evaluate((e) => e.scrollTop),
              0,
              id + ' next step starts at top',
            )
            await check('step' + step)
          }
          await hit('请她示范')
          await hit('检查结果')
          await p.locator('.st-good,.st-solved,.fl-result').waitFor()
          if (await p.locator('.st-solved,.fl-result').count()) break
          await check('correct', cases.slice(0, 2))
          await hit('下一步')
        }
      }
      await solution()
      console.log(id, checks, errors.length)
    }
  }
  const expected = JSON.parse(
    execFileSync(
      'bun',
      [
        '-e',
        'import { lessons } from "./src/content/review"; console.log(JSON.stringify(Object.keys(lessons)))',
      ],
      { encoding: 'utf8' },
    ),
  )
  assert.deepEqual([...ids].sort(), expected.sort())
  assert.equal(copied, expected.length)
  assert(scrollers > 10)
  assert.deepEqual(errors, [])
  console.log({ checks, rounds, copied, scrollers })
} catch (e) {
  if (out) await p.screenshot({ path: out + '/error.png' })
  console.log(id, errors.slice(0, 8))
  throw e
} finally {
  await browser.close()
  server.kill()
}
