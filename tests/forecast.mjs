// SPDX-License-Identifier: MPL-2.0
import { sceneTools } from './sceneTools.mjs'
import assert from 'node:assert/strict'

const { restore, check, next, at, errors, close } = await sceneTools(
  process.env.BOARD_PORT || 4795,
  process.env.BOARD_URL,
  process.env.BOARD_SHOTS,
)
const start = (i, extra = {}) => restore({ c: 3, i, lap: 1, ...extra })
try {
  const p = await start(59)
  const table = p.locator('.blackboard')
  await check(p, 59, '.blackboard')
  const result = () => table.locator('[data-lit=true]').allTextContents()
  assert.deepEqual(await result(), ['51%'])
  await next(p, 60, 3)
  assert.deepEqual(await result(), ['51%', '99%'])
  await next(p, 61, 3)
  await next(p, 62, 3)
  await check(p, 62, '.blackboard', true)
  assert.deepEqual(await result(), ['49%', '1%'])
  await p.getByLabel('原文是雨').click()
  assert.deepEqual(await result(), ['51%', '99%'])
  await p.getByLabel('原文是雪').click()
  assert.deepEqual(await result(), ['49%', '1%'])
  await p.getByLabel('原文是雨').click()
  for (const i of [63, 64]) {
    await next(p, i, 3)
    assert.deepEqual(await result(), ['49%', '1%'])
    assert.equal(await table.locator('.tomorrow b').textContent(), '雪')
  }
  for (let i = 65; i <= 69; i++) await next(p, i, 3)
  assert.match(await p.locator('.paper-note').innerText(), /−ln\(p\)/)
  await check(p, 69, '.paper-note', true)
  await p.close()
  const q = await start(77)
  await check(q, 77, '.blackboard')
  assert.equal(await q.locator('.tracks [data-lit]').count(), 0)
  await next(q, 78, 3)
  await next(q, 79, 3)
  await check(q, 79, '.blackboard', true)
  for (const [k, ch] of [...'雨停了就回家'].entries()) {
    await q.locator('.tracks button').nth(k).click()
    assert.equal(await q.locator('.tracks button[aria-pressed=true]').innerText(), ch)
    assert.equal(await q.locator('.tracks [data-lit=true]').innerText(), '停了就回家。'[k])
    assert.equal(
      (await q.locator('.example-prefix').innerText()).replace(/\s+/g, ''),
      '雨停了就回家'.slice(0, k + 1) + '→' + '停了就回家。'[k],
    )
  }
  await q.close()
  const g = await start(134)
  const slider = g.getByLabel('移动玻璃上的点')
  await check(g, 134, '.frost-curve', true)
  const l = g.getByRole('button', { name: '左移一格' })
  const r = g.getByRole('button', { name: '右移一格' })
  const status = g.locator('.glass-walk [role=status]')
  await l.click()
  assert.equal(await slider.inputValue(), '-2')
  assert.match(await status.innerText(), /16 → 25/)
  await r.click()
  await r.click()
  assert.match(await status.innerText(), /16 → 9/)
  assert.equal(await slider.inputValue(), '0')
  await g.keyboard.press('h')
  await status.waitFor({ state: 'hidden' })
  await g.keyboard.press('h')
  await status.waitFor()
  assert.match(await status.innerText(), /16 → 9/)
  await l.click()
  await l.click()
  await l.click()
  await check(g, 'left', '.frost-curve', true)
  assert.ok(await l.isDisabled())
  assert.match(await status.innerText(), /25 → 36/)
  const screen = await g.locator('.frost-curve svg').boundingBox()
  await g.mouse.move(screen.x + screen.width * 0.1, screen.y + screen.height * 0.3)
  await g.mouse.down()
  assert.equal(await slider.inputValue(), '-3')
  await g.mouse.move(screen.x + screen.width * 0.9, screen.y + screen.height * 0.7, { steps: 12 })
  assert.equal(await slider.inputValue(), '9')
  await g.mouse.up()
  await slider.focus()
  for (const [key, value] of [
    ['Home', '往右试'],
    ['End', '往左试'],
    ['Home', '损失 36'],
  ]) {
    await slider.press(key)
    assert.match(await g.locator('.frost-curve [role=status]').innerText(), new RegExp(value))
  }
  for (let k = 0; k < 6; k++) await slider.press('ArrowRight')
  assert.match(await g.locator('.frost-curve [role=status]').innerText(), /到碗底了/)
  await slider.press('ArrowUp')
  await slider.press('ArrowLeft')
  assert.equal(await slider.inputValue(), '3')
  assert.equal(await g.locator('[role=dialog]').count(), 0)
  for (let k = 135; k <= 143; k++) await next(g, k, 3)
  const guess = g.locator('.glass-guess')
  await check(g, 143, '.glass-train', true)
  assert.equal(await guess.locator('[aria-pressed=true]').count(), 0)
  for (const [n, match] of [
    [3, /接到的/],
    [5, /乘三/],
    [6, /2 × 3 ＝ 6/],
  ]) {
    await guess.getByRole('button', { name: n + ' 倍' }).click()
    assert.equal(await guess.locator('[aria-pressed=true]').innerText(), n + ' 倍')
    assert.match(await guess.locator('[role=status]').innerText(), match)
    if (n === 5) await check(g, 'twice', '.glass-train', true)
    await at(g, 143, 3)
  }
  await g.keyboard.press('h')
  await guess.waitFor({ state: 'hidden' })
  await g.keyboard.press('h')
  await guess.waitFor()
  assert.equal(await guess.locator('[aria-pressed=true]').innerText(), '6 倍')
  await next(g, 144, 3)
  await guess.waitFor({ state: 'detached' })
  await check(g, 144, '.glass-train', true)
  const rewind = g.locator('.glass-train button')
  for (const word of ['1 × 3', '3 × 2', '从损失往回传']) {
    await rewind.click()
    assert.ok((await rewind.innerText()).includes(word))
  }
  await g.keyboard.press('ArrowLeft')
  await at(g, 143, 3)
  await guess.waitFor()
  assert.equal(await guess.locator('[aria-pressed=true]').count(), 0)
  await g.close()
  const memo = await start(181, { lap: 2 })
  for (let i = 182; i <= 186; i++) {
    await next(memo, i, 3)
    const rows = await memo.locator('[data-ink=may]').last().textContent()
    assert.equal(rows.includes('不要再问'), i === 186)
  }
  await next(memo, 187, 3)
  assert.match(await memo.locator('.words').innerText(), /翻过去/)
  await next(memo, 187, 3)
  await memo
    .getByText(/半个多世纪/)
    .last()
    .waitFor()
  await memo.close()
  const moon = await start(318)
  const chart = moon.locator('[data-gap-bowl="-4"]')
  assert.equal(await chart.count(), 0)
  await next(moon, 319, 3)
  await chart.waitFor()
  assert.match(await chart.textContent(), /损失.*高差.*16.*−4.*2 × 高差/)
  await check(moon, 'bowl', '[data-gap-bowl] text:last-child', true)
  await moon.keyboard.press('z')
  await moon.locator('.clear-page').waitFor()
  assert.match(await moon.locator('.clear-page').innerText(), /66 − 月亮 70 ＝ −4/)
  await moon.keyboard.press('Escape')
  await next(moon, 320, 3)
  await chart.waitFor({ state: 'detached' })
  await moon.close()
  for (const [i, selector] of [
    [103, '.shot-layer[data-art="fishline"] .photo'],
    [117, '.preserve-name > span'],
    [138, '.glass-knobs'],
    [150, '.insert .crt'],
    [151, '.insert .crt'],
    [155, '.preserve-name > span'],
    [168, '[data-ink=scores] table'],
    [174, '[data-ink=scores] table'],
    [175, '[data-ink=scores] table'],
    [186, '[data-ink=may] > span'],
  ]) {
    const k = await start(i)
    if (i !== 103) await check(k, i, selector)
    else await k.locator(selector).waitFor()
    if (i === 168 || i === 175) {
      assert.equal(await k.locator('[data-ink=scores] tbody tr').count(), 8)
      assert.equal(await k.locator('.circled').count(), i === 175 ? 1 : 0)
      if (i === 175) assert.equal(await k.locator('.circled td:last-child').innerText(), '1.44')
    }
    await k.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Changed the original to rain and snow. Each probability, the log loss and all six input-target pairs checked.',
  )
} finally {
  await close()
}
