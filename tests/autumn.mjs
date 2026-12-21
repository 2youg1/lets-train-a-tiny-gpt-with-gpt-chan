// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close, next } = await sceneTools(
  process.env.AUTUMN_PORT || 4825,
  process.env.AUTUMN_URL,
  process.env.AUTUMN_SHOTS,
)
const open = (i, lap = 1) => restore({ c: 9, i, lap })
const step = async (p, a, b = a) => {
  for (let k = a; k <= b; k++) await next(p, k, 9)
}
const art = async (p, key) => p.locator('.shot-layer[data-art=' + key + '] img').waitFor()
const read = (p, text) => p.locator('.scale-sheet svg').filter({ hasText: text }).waitFor()
const change = (p, name) => p.getByRole('button', { name, exact: true }).click()
const sheet = '.scale-sheet'
const still = '[data-ink=precision] svg'
try {
  const before = await open(26)
  await art(before, 'nineteennights')
  assert.equal(await before.locator('[data-ink=onwrist]').count(), 0)
  await before.close()
  const p = await open(0, 2)
  const cuts = {
    0: 'firstautumn',
    2: 'bothhands',
    8: 'notagain',
    11: 'corridorrun',
    12: 'shutstill',
    18: 'saywho',
    22: 'ourknot',
    26: 'nineteennights',
    27: 'snacks',
    28: 'winterquilt',
    29: 'fractions',
    38: 'onepernotch',
    41: 'focus',
    42: 'tinyplaces',
  }
  for (let i = 0; i <= 42; i++) {
    if (i) await step(p, i)
    if (cuts[i]) await art(p, cuts[i])
    if (i === 26) {
      await p.locator('.dialogue').click()
      await p.locator('[data-ink=onwrist]').filter({ hasText: '还有十九夜' }).waitFor()
      await check(p, 'wrist', '[data-ink=onwrist]>span', true)
    }
    if (i === 38) await check(p, 'scale', '[data-ink=thermometer] svg', true)
  }
  await check(p, 'raw', still)
  await step(p, 43)
  await read(p, '4,000,000')
  await change(p, 'FP16')
  await read(p, '2,000,000')
  await step(p, 44, 47)
  await read(p, 'FP16')
  await check(p, 'bytes', sheet, true)
  await step(p, 48, 52)
  const s = p.getByRole('slider', { name: '小数点向左移动的位数' })
  assert.equal(await s.inputValue(), '9')
  await s.fill('0')
  await read(p, '10⁰')
  await s.fill('4')
  await read(p, '10⁻⁴')
  await check(p, 'decimal', sheet)
  await step(p, 53, 55)
  await read(p, '指数 5 位')
  await change(p, 'BF16')
  await read(p, '小数 7 位')
  await change(p, 'FP32')
  await read(p, '小数 23 位')
  await check(p, 'full', sheet, true)
  await step(p, 56, 59)
  await read(p, '9.968e−10')
  await change(p, '十万')
  await read(p, '溢出')
  await change(p, '1.001')
  await read(p, '1.00097656')
  await step(p, 60, 66)
  await change(p, '1000 次')
  await read(p, '1.10001659')
  await check(p, 'thousand', sheet, true)
  await step(p, 67, 71)
  await art(p, 'aircup')
  await check(p, 'ask', '.decision', true)
  await p.locator('.decision button').nth(2).click()
  await p.locator('.words').filter({ hasText: '每次下雨' }).waitFor()
  await step(p, 72, 74)
  await read(p, '1.10001659')
  await step(p, 75, 78)
  await check(p, 'task', still, true)
  await p.close()
  const q = await open(79)
  await step(q, 80, 81)
  await read(q, '1.490e−8')
  await change(q, '先存小数')
  await read(q, 'FP16　→　0')
  await step(q, 82)
  await change(q, '先放大')
  await check(q, 'protect', sheet, true)
  await step(q, 83, 86)
  await q.locator('[data-ink=blue-page]').filter({ hasText: 'FP8' }).waitFor()
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Nineteen nights, thermometer, bit layout, exponent, small updates, scaling order and precision records across ten sizes.',
  )
} finally {
  await close()
}
