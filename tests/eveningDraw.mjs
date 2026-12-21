// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const shots = process.env.SLIPTRAY_SHOTS
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.SLIPTRAY_PORT || 4953,
  process.env.SLIPTRAY_URL,
  shots,
)
const to = (p, i) => next(p, i, 1)
try {
  const p = await restore({ c: 1, i: 140, lap: 1 })
  await p.locator('.crt table').waitFor()
  await to(p, 141)
  const deck = p.locator('.evening-tray')
  const cards = deck.locator('.evening-slip')
  const held = deck.locator('[data-up=true]')
  const button = deck.locator('.evening-controls button')
  const status = deck.locator('[role=status]')
  const record = deck.locator('.evening-last b')
  await deck.waitFor()
  assert.equal(await cards.count(), 4)
  assert.equal(await p.locator('.crt').count(), 0)
  assert.equal(await deck.locator('.evening-slip span').count(), 4)
  await check(p, 'folded', '.evening-tray', true)
  const history = []
  for (let k = 0; k < 8; k++) {
    if (k < 4) await cards.nth(k).click()
    else if (k === 4) {
      await button.focus()
      await p.keyboard.press('Enter')
    } else await button.click()
    assert.equal(await held.count(), 1)
    assert.equal(await deck.locator('button:disabled').count(), 3)
    assert.equal(await button.innerText(), '放回，摇匀')
    const latest = await held.textContent()
    assert.match(latest, /^晚[安风]$/)
    history.push(latest[1])
    assert.equal((await record.innerText()).replaceAll(/\s/g, ''), history.slice(-4).join(''))
    const wind = history.filter((c) => c === '风').length
    assert(
      (await status.innerText())
        .replaceAll(/\s/g, '')
        .includes('共' + history.length + '次安' + (history.length - wind) + '风' + wind),
    )
    if (k === 0) {
      await to(p, 142)
      assert.equal(await held.textContent(), latest)
      await p.keyboard.press('h')
      await p.locator('#stage[data-full=true]').waitFor()
      assert(!(await deck.isVisible()))
      await p.locator('[data-ink=folded-signs] .evening-slip').first().waitFor()
      assert.equal(await p.locator('[data-ink=folded-signs] .evening-slip').count(), 4)
      await p.keyboard.press('h')
      await deck.waitFor()
      assert.equal(await held.textContent(), latest)
    }
    if (k === 1) await to(p, 143)
    if (k === 2) await to(p, 144)
    if (k === 3) await to(p, 145)
    if (k === 5) await check(p, 'held', '.evening-tray', true)
    if (k % 2) await held.click()
    else await button.click()
    assert.equal(await held.count(), 0)
    assert.equal(await deck.locator('button:disabled').count(), 0)
    assert.match(await status.textContent(), /安 3\/4.*风 1\/4/)
  }
  await at(p, 145, 1)
  await to(p, 146)
  await p.locator('.crt table').waitFor()
  assert.equal(await deck.count(), 0)
  assert.match(await p.locator('.words').innerText(), /晚风/)
  assert.match(await p.locator('.crt em').innerText(), /风 → ？/)
  assert.deepEqual(await p.locator('.crt tr[data-lit=true] td').allInnerTexts(), ['0', '0', '0'])
  await to(p, 147)
  await to(p, 148)
  const zoom = p.locator('.crt.new-row')
  await zoom.waitFor()
  assert.deepEqual(
    (await zoom.locator('span').allTextContents()).map((s) => s.replace(/\s+/g, ' ')),
    ['晚 → 安 → 终 × 3', '晚 → 风 → 终 × 1'],
  )
  await check(p, 'eos', '.crt.new-row')
  await to(p, 149)
  assert.deepEqual(await zoom.locator('tbody td').allTextContents(), Array(5).fill('0'))
  assert.match(await zoom.innerText(), /不能除/)
  await to(p, 150)
  assert.deepEqual(await zoom.locator('tbody td').allTextContents(), Array(5).fill('1'))
  assert.match(await zoom.innerText(), /1 \/ 5/)
  await check(p, 'smooth', '.crt.new-row', true)
  await p.keyboard.press('ArrowLeft')
  await at(p, 149, 1)
  assert.deepEqual(await zoom.locator('tbody td').allTextContents(), Array(5).fill('0'))
  await p.close()
  const r = await restore({ c: 1, i: 145, lap: 2 })
  assert.equal(await r.locator('.evening-slip[data-up=true]').count(), 0)
  await to(r, 146)
  assert.match(await r.locator('.words').innerText(), /晚风/)
  await r.close()
  assert.deepEqual(errors, [])
  console.log(
    'Repeated returns from all four positions, keyboard shortcut, full image, next row, counts, short screens and both laps OK.',
  )
} finally {
  await close()
}
