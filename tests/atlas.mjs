// SPDX-License-Identifier: MPL-2.0
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'

const port = Number(process.env.ATLAS_PORT || 4780)
const url = 'http://127.0.0.1:' + port + '/'
const server = spawn('bun', ['run', 'server.ts'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
p.setDefaultTimeout(5000)
const click = (t) => p.getByText(t, { exact: true }).first().click()
const open = async () => {
  await click('自由研究')
  await click('复习星图')
  await p.locator('.atlas-head').waitFor()
}
const problem = async (t) => {
  const box = p.locator('.review-question')
  await box.waitFor()
  const keys = await box.locator('.review-choices button span').allTextContents()
  assert.equal(await box.locator('h4').textContent(), t[0])
  assert.deepEqual([...keys].sort(), [t[1], t[3], t[5]].sort())
  for (const answer of [3, 5, 1]) {
    const button = box.locator('.review-choices button').nth(keys.indexOf(t[answer]))
    await button.evaluate((b) => b.click())
    await box
      .locator('[data-state="' + (answer === 1 ? 'right' : 'wrong') + '"]')
      .first()
      .waitFor()
    await p.waitForFunction(
      (text) => document.querySelector('.review-reply')?.textContent.includes(text),
      t[answer + 1],
    )
    assert(await button.isDisabled())
  }
  assert.equal(await box.locator('button:enabled').count(), 0)
}
try {
  for (let n = 0; n < 50; n++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await pause(120)
  }
  const questions = JSON.parse(
    execFileSync(
      'bun',
      ['-e', 'import {lessons} from "./src/content/review";console.log(JSON.stringify(lessons))'],
      { encoding: 'utf8' },
    ),
  )
  await p.goto(url)
  await open()
  const ids = new Set()
  for (let g = 0; g < 17; g++) {
    const tab = p.locator('[data-group="' + g + '"]')
    await tab.click()
    await p.locator('[data-group="' + g + '"][aria-pressed=true]').waitFor()
    const concepts = await p
      .locator('.atlas [data-concept]')
      .evaluateAll((nodes) => nodes.map((n) => n.dataset.concept))
    assert(concepts.length > 0)
    for (const id of concepts) {
      assert(!ids.has(id))
      ids.add(id)
      for (const side of [0, 1]) {
        const card = p.locator('[data-concept="' + id + '"] [data-side="' + side + '"]')
        await card.evaluate((e) => e.click())
        await problem(questions[id][2 + side])
        await p.locator('.review-route .action').evaluate((e) => e.click())
        await p.locator('.session-result').waitFor()
        assert.match(await p.locator('.atlas-session article').innerText(), /0 \/ 1 题/)
        await p
          .locator('.review-route button')
          .first()
          .evaluate((e) => e.click())
        await card.waitFor()
        assert.match(await card.innerText(), /再想想/)
      }
    }
  }
  assert.deepEqual([...ids].sort(), Object.keys(questions).sort())
  await p.getByText('复习 5 题', { exact: true }).click()
  for (let i = 0; i < 5; i++) {
    const item = p.locator('.review-question')
    await item.waitFor()
    const which = await item.getAttribute('data-question')
    const q = questions[which.slice(0, -2)][2 + Number(which.at(-1))]
    await item.getByText(q[1], { exact: true }).click()
    await p.locator('.review-route .action').click()
  }
  await p.locator('.session-result').first().waitFor()
  assert.match(await p.locator('.atlas-session article').innerText(), /5 \/ 5 题/)
  await click('回星图')
  await p.locator('[data-group="0"]').click()
  const openBranch = () => p.locator('[data-concept=branch] .atlas-actions button').first().click()
  const manual = async () => {
    for (const n of [0, 1, 2, 3])
      await p
        .locator('.fl-weather section')
        .nth(n)
        .locator('button')
        .nth(n % 2)
        .click()
    await click('检查结果')
  }
  for (const [index, tag] of ['demo', 'hint', 'solo', 'demo'].entries()) {
    await openBranch()
    if (tag === 'hint') {
      await click('看提示')
      await click('再说一点')
      await manual()
    } else if (tag === 'solo') await manual()
    else {
      await click('请她示范')
      await click('检查结果')
    }
    await p.locator('.review-after[data-path="' + tag + '"]').waitFor()
    if (index === 0) {
      await click('再问我一道')
      await problem(questions.branch[2])
      await click('换个情境试试')
      await problem(questions.branch[3])
    }
    await click('收进手账')
    await p.locator('.atlas-head').waitFor()
  }
  await pause(400)
  await p.reload()
  await open()
  await p.locator('[data-group="0"]').click()
  assert.match(await p.locator('[data-concept=branch]').innerText(), /独立完成/)
  const j = await p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
  const sides = Object.values(j.study).flatMap((item) => item.sides)
  assert.equal(sides.length, 2 * ids.size)
  assert.equal(
    sides.reduce((n, s) => n + s.attempts, 0),
    2 * ids.size + 7,
  )
  assert.equal(Object.keys(j.codes).length, 1)
  assert.equal(j.study.branch.path, 'solo')
  assert.deepEqual(errors, [])
  console.log(
    `Played all ${sides.length} cards, checked ${sides.length * 3} responses, 5-card queue, lab recap, hint and demo paths, reload and records.`,
  )
} finally {
  await browser.close()
  server.kill()
}
