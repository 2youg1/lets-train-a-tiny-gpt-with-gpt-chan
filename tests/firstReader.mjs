// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.READER_PORT || 4813,
  process.env.READER_URL,
  process.env.READER_SHOTS,
)
const open = (i, result) => restore({ c: 6, i, lap: 1, result })
const read = (p, where) => p.locator(where + ' .sample-line').textContent()
const move = async (p, a, b) => {
  for (let i = a; i <= b; i++) await next(p, i, 6)
}
const max = '晚安明天一起回家吧我等你'
try {
  for (const [k, after] of ['我想和你一起走。', max, '我'].entries()) {
    const p = await open(216, { type: 'sample', before: max, after, steps: 120 * (k + 1) })
    assert.equal(await read(p, '.two-lines'), after)
    if (k === 1) await check(p, 'compare', '.two-lines', true)
    await move(p, 217, 221)
    assert.equal(await read(p, '.finger-line'), after)
    if (k !== 2) await check(p, 'hand' + k, '.finger-line', true)
    await next(p, 222, 6)
    assert.equal(await read(p, '.finger-line'), after)
    await next(p, 223, 6)
    await p.locator('.decision button').last().waitFor()
    await p.locator('.finger-line').waitFor({ state: 'detached' })
    if (k === 0 && process.env.READER_SHOTS)
      for (const [width, height] of [
        [568, 320],
        [1280, 720],
        [390, 844],
      ]) {
        await p.setViewportSize({ width, height })
        await p.locator('.shot-layer[data-art=waitingforwords]').waitFor()
        await p.screenshot({ path: process.env.READER_SHOTS + '/turn-' + width + '.png' })
      }
    await p.close()
  }
  const old = await open(221)
  await old.locator('img[data-art=read]').waitFor()
  assert.equal(await old.locator('.finger-line').count(), 0)
  await old.close()
  assert.deepEqual(errors, [])
  console.log(
    'Training before/after and her fingertip read the exact saved sentence through a dozen characters. No proxy for older saves.',
  )
} finally {
  await close()
}
