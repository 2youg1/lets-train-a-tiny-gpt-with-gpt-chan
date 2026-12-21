// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.GOODNIGHT_PORT || 4807,
  process.env.GOODNIGHT_URL,
  process.env.GOODNIGHT_SHOTS,
)
const start = (i, result) => restore({ c: 5, i, lap: 1, result })
const ink = '.preserve-name > span'
const choose = (p, name) => p.getByRole('button', { name, exact: true }).click()
try {
  const a = await start(233)
  await check(a, 'reverse', ink, true)
  const text = await a.locator(ink).textContent()
  assert.equal(text.split('\n').length, 3)
  assert.match(text, /if 话 == "你好"/)
  assert.match(text, /你好！有什么可以帮你的吗？/)
  await a.close()
  const b = await start(238)
  const scan = b.locator('.raw-scan input')
  assert.equal(await b.locator('.score-glyphs i').count(), 41)
  const out = b.locator('.raw-scores output')
  assert.doesNotMatch(await out.innerText(), /%/)
  await next(b, 239, 5)
  await next(b, 240, 5)
  assert.match(await out.innerText(), /2\.3%/)
  const base = await out.innerText()
  await choose(b, '我想')
  assert.notEqual(await out.innerText(), base)
  await at(b, 240, 5)
  await scan.fill('0')
  assert.match(await out.innerText(), /换行/)
  await check(b, 'scan', '.raw-scores', true)
  await scan.fill('40')
  assert.match(await out.innerText(), /和/)
  await b.close()
  const c = await start(242)
  await check(c, 'goodnight', ink, true)
  const notes = await c.locator(ink + ' > span').allTextContents()
  assert.equal(notes.length, 8)
  assert.equal(notes.filter((n) => n.startsWith('晚安，')).length, 5)
  assert.deepEqual(notes.slice(-2), ['晚安啦。', '晚安啦。'])
  await next(c, 243, 5)
  await next(c, 244, 5)
  await c.locator('.shot-layer[data-art=shushnote]').waitFor()
  for (let i = 245; i <= 247; i++) await next(c, i, 5)
  assert.deepEqual(await c.locator('.small-eight > span').allTextContents(), notes)
  await check(c, 'count', '.more-letters', true)
  const rates = c.locator('.next-letters > div > span:last-child')
  assert.deepEqual(await rates.allTextContents(), ['62.5%', '25.0%', '12.5%'])
  await choose(c, '晚安，')
  assert.deepEqual(await rates.allTextContents(), ['80.0%', '20.0%'])
  await choose(c, '晚安啦')
  assert.deepEqual(await rates.allTextContents(), ['100.0%'])
  for (let i = 248; i <= 253; i++) await next(c, i, 5)
  await c.locator('#counter-temp').fill('5')
  assert.deepEqual(await rates.allTextContents(), ['83.3%', '13.3%', '3.3%'])
  await check(c, 'temp', '.more-letters', true)
  await choose(c, '晚安啦')
  for (const n of [3, 9, 14, 20]) {
    await c.locator('#counter-temp').fill(String(n))
    assert.deepEqual(await rates.allTextContents(), ['100.0%'])
  }
  await c.close()
  const d = await start(257)
  await check(d, 'old', ink, true)
  assert.match(await d.locator(ink).innerText(), /末班车十点。/)
  for (let i = 258; i <= 263; i++) await next(d, i, 5)
  await d.locator('.summer-hour').waitFor()
  await check(d, 'new', ink, true)
  assert.match(await d.locator(ink).innerText(), /末班车十点半。/)
  await d.close()
  for (const [seed, expected] of [
    [0, '晚安，明天见。'],
    [128, '晚安，别熬夜。'],
    [1024, '晚安啦。'],
  ]) {
    const p = await start(271, { type: 'letter', seed, tenths: 14 })
    await p.locator(ink).waitFor()
    assert.equal(await p.locator(ink).innerText(), expected)
    assert((await p.locator('.words').textContent()).includes(expected))
    if (seed === 0) await check(p, 'sample', ink, true)
    await next(p, 272, 5)
    assert.equal(await p.locator(ink).innerText(), expected)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'The original three lines, 41 real logits, eight slips, two timetables and three archived endings agree.',
  )
} finally {
  await close()
}
