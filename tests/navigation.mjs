// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const { restore, at, errors, close } = await sceneTools(4862, process.env.NAV_URL)
try {
  const p = await restore({ c: 0, i: 76, lap: 1 })
  const key = (k) => p.keyboard.press(k)
  const hit = (name) => p.getByRole('button', { name, exact: true }).click()
  const options = p.locator('.decision button')
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
  await key('ArrowRight')
  await options.first().waitFor()
  assert.equal(await options.count(), 3)
  await key('ArrowDown')
  await key('ArrowUp')
  assert(await options.nth(2).evaluate((el) => el === document.activeElement))
  await key('ArrowUp')
  await key('Enter')
  await p.locator('.decision').waitFor({ state: 'hidden' })
  const firstReply = await p.locator('.words').innerText()
  await key('ArrowRight')
  await at(p, 78, 0)
  await key('q')
  const quick = (await state()).quick
  assert.equal(quick.mark.i, 78)
  await key('ArrowLeft')
  await key('ArrowLeft')
  await options.first().waitFor()
  assert.deepEqual(await options.evaluateAll((els) => els.map((el) => el.hasAttribute('data-chosen'))),
    [false, true, false])
  await key('End')
  await at(p, 78, 0)
  await key('b')
  await hit('只看选择')
  const reply = p.locator('.history button').last()
  assert((await reply.innerText()).includes(firstReply))
  const search = p.getByLabel('搜索回看')
  await search.fill('毛巾')
  await p.locator('.ask-again mark').waitFor()
  for (const [width, height] of [[320, 568], [568, 320], [390, 844], [1280, 720]]) {
    await p.setViewportSize({ width, height })
    const metrics = await p.locator('.panel-body').evaluate((el) =>
      [el.scrollWidth - el.clientWidth, el.querySelector('input').offsetWidth])
    assert(metrics[0] <= 1 && metrics[1] >= 115, [width, ...metrics].join(' '))
  }
  await p.locator('.ask-again').click()
  await options.first().waitFor()
  await key('1')
  await p.locator('.decision').waitFor({ state: 'hidden' })
  assert.notEqual(await p.locator('.words').innerText(), firstReply)
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('raintrain-v1')).auto.mark.choice === 0)
  assert.equal((await state()).auto.mark.choice, 0)
  assert.deepEqual((await state()).quick, quick)
  const previous = (await state()).previous
  assert.deepEqual(previous.mark, quick.mark)
  assert.deepEqual(previous.history, quick.history)

  // A real second tab (no init fixture) reads auto and previous off disk.
  const again = await p.context().browser().newPage({ storageState: await p.context().storageState() })
  await again.goto(p.url(), { timeout: 40000 })
  await again.getByText('继续故事', { exact: true }).click()
  await again.locator('.slot[data-slot=auto]').click()
  await at(again, 77, 0)
  await again.keyboard.press('b')
  await again.getByRole('button', { name: '回到刚才' }).click()
  await at(again, 78, 0)
  await again.keyboard.press('ArrowLeft')
  await at(again, 77, 0)
  assert.equal(await again.locator('.words').innerText(), firstReply)
  await again.close()

  // Regression for long histories, literal queries and anchored backfill.
  const r = await restore({ c: 0, i: 0, lap: 1 })
  const q = await r.context().browser().newPage()
  const url = r.url()
  await r.close()
  await q.addInitScript(() => {
    const history = Array.from({ length: 490 }, (_, n) => ({ c: 0, i: n % 71, lap: 1 }))
    history[0] = { c: 0, i: 76, lap: 1 }
    localStorage.setItem('raintrain-v1', JSON.stringify({
      auto: { mark: history.at(-1), time: Date.now(), history },
      prefs: { muted: true, fx: false, speed: 100 },
    }))
  })
  await q.goto(url, { timeout: 40000 })
  await q.getByText('继续故事', { exact: true }).click()
  await q.locator('.slot').first().click()
  await q.locator('.words').waitFor()
  await q.keyboard.press('b')
  const lines = q.locator('.history button')
  await lines.last().waitFor()
  assert.equal(await q.locator('.log-tools output').innerText(), '490 句')
  assert((await lines.count()) < 100)
  const panel = q.locator('.panel-body')
  await panel.evaluate((el) => { el.scrollTop = 30 })
  await lines.nth(100).waitFor({ state: 'attached' })
  await q.waitForFunction(() => document.querySelector('.panel-body').scrollTop > 500)
  await q.getByLabel('搜索回看').fill('[')
  await q.getByLabel('搜索回看').fill('好梦')
  await q.locator('.history mark').first().waitFor()
  await q.getByRole('button', { name: '回到最新' }).click()
  await q.locator('.history button[aria-current=true]').waitFor()
  await q.keyboard.press('Escape')
  assert.deepEqual(errors, [])
  console.log('Answer keys, visited choices, return point after reload, filtered search and history backfill OK.')
} finally {
  await close()
}
