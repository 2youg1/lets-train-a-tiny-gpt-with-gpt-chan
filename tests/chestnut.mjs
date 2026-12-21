// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.NUT_PORT || 4828,
  process.env.NUT_URL,
  process.env.NUT_SHOTS,
)
const open = (i, fx = false) => restore({ c: 10, i, lap: 1 }, fx)
const step = async (p, a, b = a) => {
  for (let i = a; i <= b; i++) await next(p, i, 10)
}
const art = async (p, key) => p.locator('.shot-layer[data-art=' + key + '] img').waitFor()
const nut = '[data-nut]'
try {
  const on = await open(42, true)
  await on.locator(nut).waitFor()
  const trace = await on.locator(nut).evaluate(async (el) => {
    const xs = []
    const anim = el.getAnimations({ subtree: true })
    anim.forEach((a) => a.pause())
    for (const n of [0, 0.27, 0.49, 0.67, 0.79, 0.89, 1]) {
      for (const a of anim) a.currentTime = 290 + 2250 * n
      const r = el.getBoundingClientRect()
      xs.push([r.x, r.y])
    }
    return xs
  })
  for (let i = 0; i < 5; i++) assert((trace[i][0] - trace[6][0]) * (trace[i + 1][0] - trace[6][0]) < 0)
  assert(trace[0][1] < trace[6][1])
  await on.close()
  const off = await open(42)
  await off.locator(nut).waitFor()
  assert.equal(await off.locator(nut).evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
  await check(off, 'valley', nut, true)
  await step(off, 43, 51)
  await art(off, 'crackone')
  await step(off, 52, 62)
  await check(off, 'ledgers', '[data-ink=spending] svg', true)
  await off.close()
  const p = await open(63)
  await art(p, 'brokenshell')
  await step(p, 64)
  await art(p, 'notasingle')
  await step(p, 65, 67)
  const sheet = '.turnings .scale-sheet'
  const read = (t) =>
    p
      .locator(sheet + ' svg')
      .filter({ hasText: t })
      .waitFor()
  await read('0.99')
  await p.getByRole('button', { name: '系数 0.2' }).click()
  await read('0.98')
  await read('0.90')
  await check(p, 'adamw', sheet, true)
  await step(p, 68, 69)
  await art(p, 'hiddenhalf')
  await step(p, 70, 73)
  await art(p, 'inyourhalf')
  await step(p, 74, 76)
  await art(p, 'perfecthalves')
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Rolling shell and stationary alternative, first and last chestnuts, two books and decoupled decay in ten layouts.',
  )
} finally {
  await close()
}
