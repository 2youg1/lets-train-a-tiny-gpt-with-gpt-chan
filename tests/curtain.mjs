// SPDX-License-Identifier: MPL-2.0
import { sceneTools } from './sceneTools.mjs'
import assert from 'node:assert/strict'
const dir = process.env.CURTAIN_SHOTS
const { restore, check, next, at, errors, close } = await sceneTools(
  process.env.CURTAIN_PORT || 4957,
  process.env.CURTAIN_URL,
  dir,
)
const advance = (p, i) => next(p, i, 7)
async function frame(p, name) {
  if (dir) await p.screenshot({ path: dir + '/' + name + '.png' })
}
try {
  const screen = await restore({ c: 6, i: 321, lap: 1 })
  const crt = screen.locator('.shot-layer:last-child [data-ink=lastdraw]')
  assert.match(await crt.textContent(), /raintrain\.py/)
  assert.doesNotMatch(await crt.textContent(), /nanoGPT\.py/)
  await next(screen, 322, 6)
  assert.match(await crt.textContent(), /nanoGPT\.py/)
  await next(screen, 323, 6)
  assert.match(await crt.textContent(), /自由研究.*Python 练习本.*我的 nanoGPT/s)
  assert.doesNotMatch(await screen.locator('.words').textContent(), /存进手账/)
  await frame(screen, 'two-files')
  await screen.close()
  const b = await restore({ c: 7, i: 221, lap: 1 })
  const paper = b.locator('.shot-layer:last-child [data-ink=printing] svg')
  assert.equal(await paper.getAttribute('aria-label'), '焙')
  for (const i of [222, 223, 224]) {
    await advance(b, i)
    assert.equal(
      await paper
        .locator('text')
        .filter({ hasText: /^[01]$/ })
        .count(),
      24,
    )
    await b.keyboard.press('z')
    const text = b.locator('.clear-page')
    assert.deepEqual(await text.locator('dd').allTextContents(), ['11100111', '10000100', '10011001'])
    assert.equal((await text.innerText()).includes('八个格子'), i === 224)
    await b.keyboard.press('z')
  }
  await b.close()

  const bill = await restore({ c: 7, i: 244, lap: 1 })
  const price = bill.locator('.shot-layer:last-child [data-ink=printing] svg')
  let line = 244
  for (const i of [244, 245, 246, 245, 244]) {
    if (i < line) {
      await bill.keyboard.press('ArrowLeft')
      await at(bill, i, 7)
    } else if (i > line) await advance(bill, i)
    line = i
    await price.waitFor()
    const ink = await price.textContent()
    assert.match(ink, /3\.28/)
    assert.equal(ink.includes('ln 2'), i >= 245)
    assert.equal(ink.includes('计分词元数'), i >= 246)
    await bill.keyboard.press('z')
    const text = bill.locator('.clear-page')
    await text.waitFor()
    const copy = await text.innerText()
    assert.equal(copy.includes('ln 2'), i >= 245)
    assert.equal(copy.includes('计分词元数'), i >= 246)
    if (i === 246) {
      await bill.getByRole('button', { name: '再放大' }).click()
      assert.match(copy, /总损失 ÷ ln 2/)
      assert.match(copy, /比特数 ÷ 对应原文的字节数/)
      await frame(bill, 'per-byte')
    }
    await bill.keyboard.press('z')
  }
  await bill.close()

  for (const [choice, n] of [4, 2, 1].entries()) {
    const p = await restore({ c: 7, i: 169, lap: 1 })
    await p.locator('.decision button').nth(choice).click()
    await p
      .locator('.words')
      .filter({ hasText: ['慢一拍', '交给你', '赶不上车'][choice] })
      .waitFor()
    for (let i = 170; i <= 172; i++) await advance(p, i)
    const text = await p.locator('.words').innerText()
    assert.ok(text.includes(['写得下', '换一下', '先留着'][choice]))
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('raintrain-v1')).auto.mark.i === 172)
    const trail = await p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')).auto.mark.trail)
    assert.ok(trail)
    await p.close()
    const q = await restore({ c: 7, i: 251, lap: 1, trail })
    await advance(q, 252)
    const cards = q.locator('[data-ink=printing] svg')
    await q.locator('svg[data-pieces="' + n + '"]').waitFor()
    assert.equal(await cards.locator('g').count(), n)
    assert.equal(await cards.getAttribute('aria-label'), '小红回家')
    await q.setViewportSize({ width: 390, height: 844 })
    await q.locator('.shot-layer:last-child[data-portrait=true] svg[data-pieces]').waitFor()
    await frame(q, 'cut' + n)
    for (let i = 253; i <= 257; i++) {
      await advance(q, i)
      assert.equal(await cards.getAttribute('aria-label'), '小红回'.slice(0, i - 252))
    }
    for (let i = 257; i > 252; i--) await q.keyboard.press('ArrowLeft')
    await at(q, 252, 7)
    await q.locator('svg[data-pieces="' + n + '"]').waitFor()
    await q.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Two Python files, binary groups, all three opening choices, their saved trails and the missing fourth character OK',
  )
} finally {
  await close()
}
