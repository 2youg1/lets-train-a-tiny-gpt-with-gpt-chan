// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.WAYBILL_SHOTS
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.WAYBILL_PORT || 4954,
  process.env.WAYBILL_URL,
  dir,
)
const open = (i, lap = 1) => restore({ c: 2, i, lap })
const to = (p, i) => next(p, i, 2)
const ink = '[data-ink=whale-path] svg'
const snap = async (p, id) => {
  if (dir) await p.screenshot({ path: dir + '/' + id + '.png' })
}
const page = async (p) => {
  await p.keyboard.press('z')
  const el = p.locator('.clear-page')
  await el.waitFor()
  const text = await el.innerText()
  await p.keyboard.press('Escape')
  await el.waitFor({ state: 'detached' })
  return text
}
try {
  const p = await open(172)
  const table = p.locator('[data-ink=lookup] tbody')
  await table.waitFor()
  assert.equal(await table.locator('[data-demo]').count(), 0)
  assert.doesNotMatch(await page(p), /已圈出/)
  await to(p, 173)
  await table.locator('tr[data-demo=true]').waitFor()
  assert.deepEqual(await table.locator('tr[data-demo=true]').allTextContents(), ['2雨0.60.2-0.5'])
  assert.match(await page(p), /已圈出/)
  await p.keyboard.press('ArrowLeft')
  await at(p, 172, 2)
  await table.locator('tr[data-demo=true]').waitFor({ state: 'detached' })
  await to(p, 173)
  await p.locator('.decision button').first().click()
  const a = p.locator('.picked-pair > div')
  await a.first().waitFor()
  assert.match(await a.first().textContent(), /雨.*0.6, 0.2, -0.5/)
  assert.match(await a.last().textContent(), /伞.*\?/)
  const row = p.locator('.fl-lookup button')
  await row.nth(2).click()
  assert.match(await a.last().textContent(), /0.6, 0.2, -0.5/)
  await p.getByText('检查结果', { exact: true }).click()
  assert.match(await p.locator('.fl-feedback').innerText(), /「雨」那一行.*两次/)
  await row.nth(3).click()
  const read = await a.allTextContents()
  assert.match(read[1], /伞.*0.1, 0.5, -0.2/)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.getByRole('button', { name: '对调两张票' }).click()
    assert.deepEqual(await a.allTextContents(), read.slice().reverse())
    await a.first().scrollIntoViewIfNeeded()
    const bad = await p
      .locator('.picked-pair,.picked-pair>div,.picked-pair code,.pair-actions')
      .evaluateAll((ns) =>
        ns
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => [el.className, el.scrollWidth, el.clientWidth]),
      )
    if (bad.length) errors.push(['tickets', width, bad])
    await snap(p, 'swap-' + width)
    await p.getByRole('button', { name: '换回原顺序' }).click()
    assert.deepEqual(await a.allTextContents(), read)
  }
  await p.getByText('检查结果', { exact: true }).click()
  await p.getByText('收进手账', { exact: true }).click()
  await at(p, 174, 2)
  await p.close()

  for (const choice of [0, 1]) {
    const q = await open(272, choice + 1)
    await to(q, 273)
    const map = q.locator(ink)
    await map.waitFor()
    assert.equal(await map.locator('[data-picked]').count(), 0)
    assert.equal(await map.locator('[data-numbered]').count(), 0)
    if (choice === 0) {
      await check(q, 'turn', ink, true)
      await check(q, 'ways', '.decision')
      assert.match(await page(q), /樟树、茶棚/)
    }
    await q.locator('.decision button').nth(choice).click()
    const path = map.locator('[data-picked]')
    await path.waitFor()
    assert.equal(await path.getAttribute('data-edge'), '0-' + (choice + 1))
    await to(q, 274)
    assert.equal(await path.getAttribute('data-edge'), '0-' + (choice + 1))
    assert.match(await q.locator('.words').innerText(), choice ? /茶棚/ : /樟树/)
    await to(q, 275)
    await map.locator('[data-picked]').nth(3).waitFor()
    await q.keyboard.press('ArrowLeft')
    await at(q, 274, 2)
    await map.locator('[data-picked]').nth(1).waitFor({ state: 'detached' })
    assert.equal(await path.getAttribute('data-edge'), '0-' + (choice + 1))
    await q.close()
  }
  const neutral = await open(274)
  await neutral.locator(ink).waitFor()
  for (const attr of ['picked', 'queue', 'numbered', 'minutes'])
    assert.equal(await neutral.locator(ink + ' [data-' + attr + ']').count(), 0)
  await neutral.close()
  const s = await open(297)
  const map = s.locator(ink)
  const marks = map.locator('[data-numbered]')
  await marks.first().waitFor()
  assert.deepEqual(await marks.allTextContents(), ['0', '1', '2', '3', '4', '5'])
  assert.match(await map.textContent(), /0 号的邻居.*1, 2/)
  await check(s, 'adjacency', ink)
  for (const [i, queue] of [
    [298, '0'],
    [299, '1,2'],
    [300, '2,3,4'],
    [301, '3,4'],
    [302, '3,4'],
    [303, '0'],
  ]) {
    await to(s, i)
    await map.locator('[data-queue="' + queue + '"]').waitFor()
    if (i === 300 || i === 303) await check(s, 'queue' + i, ink, true)
    if (i === 301) assert.doesNotMatch(await page(s), /队头.*茶棚/)
    assert.equal(await map.locator('[data-minutes]').count(), 0)
  }
  await s.close()
  const t = await open(305)
  await to(t, 306)
  const graph = t.locator(ink)
  await graph.locator('[data-minutes]').first().waitFor()
  assert.equal(await graph.locator('[data-minutes]').count(), 7)
  for (const [edge, time] of [
    ['1-3', '1'],
    ['3-4', '1'],
    ['1-4', '6'],
  ]) {
    assert.equal(await graph.locator('[data-minutes="' + edge + '"]').textContent(), time)
  }
  await check(t, 'minutes', ink, true)
  assert.match(await page(t), /沙滩 6 分钟/)
  await to(t, 307)
  await to(t, 308)
  await graph.waitFor({ state: 'detached' })
  await t.close()
  assert.deepEqual(errors, [])
  console.log(
    'Rain and umbrella, both starts, six numbered stops, all queue states, short detour and the minute map OK.',
  )
} finally {
  await close()
}
