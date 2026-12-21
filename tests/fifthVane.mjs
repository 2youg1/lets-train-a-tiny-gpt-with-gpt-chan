// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const folder = process.env.VANE_SHOTS
const { restore, next, errors, close } = await sceneTools(
  process.env.VANE_PORT || 4878,
  process.env.VANE_URL,
  folder,
)
const open = (i, fx = false) => restore({ c: 10, i, lap: 1 }, fx)
const take = (p, i) => p.locator('.vane-theatre[data-take="' + (i - 146) + '"]').last()
async function pose(p, i, ms, still = false) {
  const el = take(p, i)
  await el.waitFor()
  const sample = await el.evaluate((el, ms) => {
    const anim = el.getAnimations({ subtree: true })
    for (const a of anim) {
      a.pause()
      a.currentTime = ms
    }
    const box = (selector) => {
      const parent = el.getBoundingClientRect()
      const g = el.querySelector(selector)
      const r = g.getBoundingClientRect()
      return {
        x: ((r.left + r.right) * 0.5 - parent.left) / parent.width,
        y: ((r.top + r.bottom) * 0.5 - parent.top) / parent.height,
        alpha: +getComputedStyle(g).opacity,
      }
    }
    const m = el.querySelector('.fd-vanes').getCTM()
    return {
      count: anim.length,
      pivot: [m.e, m.f],
      theta: Math.atan2(m.b, m.a),
      beam: box('.beam-pool'),
      vanes: box('.fd-vanes'),
      hands: [...el.querySelectorAll('.wind-hand')].map((h) =>
        box(h.classList.contains('hand-left') ? '.hand-left .wind-palm' : '.hand-right .wind-palm'),
      ),
      opacity: [...el.querySelectorAll('.wind-hand')].map((h) => +getComputedStyle(h).opacity),
    }
  }, ms)
  if (still && folder) {
    await p.evaluate(() =>
      document.getAnimations().forEach((a) => {
        if (!a.effect?.target?.closest('.vane-theatre') && a.effect?.getComputedTiming().endTime < 4000)
          a.finish()
      }),
    )
    await p.screenshot({ path: folder + '/take' + i + '-' + ms + '.png' })
  }
  return sample
}
async function through(p, a, b = a) {
  for (let i = a; i <= b; i++) await next(p, i, 10)
}
try {
  const page = await open(202)
  await through(page, 203)
  const grid = page.locator('svg[data-spot]')
  assert.match(await grid.textContent(), /直线长几格/)
  await page.keyboard.press('z')
  assert.doesNotMatch(await page.locator('.clear-page').innerText(), /7.07/)
  await page.keyboard.press('z')
  await through(page, 204)
  await page.locator('[data-art=stringtight] img').waitFor()
  assert.equal(await page.locator('.paper-open').count(), 0)
  await through(page, 205)
  assert.match(await grid.textContent(), /7.07/)
  assert.equal(await grid.locator('[data-walk]').count(), 25)
  await through(page, 206)
  await page.keyboard.press('z')
  assert.match(await page.locator('.clear-page').innerText(), /正方形/)
  await page.keyboard.press('z')
  await through(page, 207, 209)
  assert.match(await grid.textContent(), /方向变了/)
  await through(page, 210)
  assert.equal(await grid.locator('[data-walk]').count(), 0)
  await page.close()
  const testLamp = await open(249)
  await testLamp.locator('[data-art=holdtheloop] img').waitFor()
  await through(testLamp, 250)
  await testLamp.locator('[data-art=brushedtwice] img').waitFor()
  let beamY = 1
  for (const [i, n] of [
    [251, 105],
    [252, 106],
    [253, 109],
  ]) {
    await through(testLamp, i)
    const lamp = testLamp.locator('.vane-theatre[data-take="' + n + '"]')
    const height = await lamp.locator('.beam-pool').evaluate((el) => {
      const b = el.getBoundingClientRect(),
        parent = el.ownerSVGElement.getBoundingClientRect()
      return ((b.top + b.bottom) * 0.5 - parent.top) / parent.height
    })
    assert.ok(height < beamY && height > 0.31)
    beamY = height
  }
  const sameBeam = await testLamp.locator('.vane-theatre').elementHandle()
  await through(testLamp, 254, 255)
  assert.ok(await sameBeam.evaluate((el) => el.isConnected))
  await testLamp.close()
  const on = await open(173, true)
  const up = await pose(on, 173, 1280, true)
  assert(up.vanes.y < 0.36)
  assert((await pose(on, 173, 0)).vanes.y > 1)
  await through(on, 174, 176)
  const down = await pose(on, 176, 655, true)
  assert(down.vanes.y > 0.51 && down.vanes.y < 0.55)
  assert((await pose(on, 176, 0)).beam.y > down.beam.y)
  await through(on, 177, 179)
  assert((await pose(on, 179, 650, true)).beam.x >= 1.19)
  await on.close()
  const limit = await open(255, true)
  const final = await pose(limit, 255, 1000, true)
  assert(final.beam.y > 0.31 && final.beam.y < 0.33)
  assert(final.beam.x < 0.51 && final.beam.x > 0.49)
  await limit.close()
  const hands = await open(264, true)
  const initial = await pose(hands, 264, 1800, true)
  assert(initial.opacity[0] > 0.8 && initial.opacity[1] === 0)
  assert((await pose(hands, 264, 0)).hands[0].y > initial.hands[0].y)
  await hands.close()
  const paired = await open(278, true)
  const handover = await pose(paired, 278, 1220, true)
  assert(handover.opacity.every((a) => a > 0.7))
  await through(paired, 279)
  // Settle the dialogue height and the enclosing camera before measuring
  // pixels. Capturing the first still will also finish these transitions.
  await take(paired, 279).evaluate(async (svg) => {
    await document.fonts.ready
    for (const a of document.getAnimations()) {
      if (!svg.contains(a.effect?.target) && a.effect?.getComputedTiming().endTime < 4000) a.finish()
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
  const spans = []
  for (let ms = 0; ms <= 4050; ms += 75)
    spans.push(await pose(paired, 279, ms, [0, 225, 450, 2025, 4050].includes(ms)))
  let rotation = 0
  for (let n = 1; n < spans.length; n++) {
    const angle = spans[n].theta - spans[n - 1].theta
    rotation += Math.atan2(Math.sin(angle), Math.cos(angle))
    spans[n].pivot.forEach((coord, k) => assert(Math.abs(coord - spans[0].pivot[k]) < 0.01))
    // Between cues the stage remains legible and at least one hand is on duty.
    assert(Math.max(...spans[n - 1].opacity) > 0.25, 'A gap at ' + (n - 1) * 75)
  }
  assert(Math.abs(rotation - 6 * Math.PI) < 0.001, 'windmill rotated ' + rotation + ' radians')
  await through(paired, 280)
  const bow = await pose(paired, 280, 955, true)
  assert(bow.hands[0].y > (await pose(paired, 280, 1910, true)).hands[0].y)
  await paired.close()
  const off = await open(279)
  const still = await pose(off, 279, 750, true)
  assert.equal(still.count, 0)
  assert(still.opacity.every((a) => a > 0.7))
  await off.close()
  assert.deepEqual(errors, [])
  console.log(
    'Light passes the flyaway vane and stops at the rim, two hands turn three times around a fixed pin, bow and hold in reduced motion.',
  )
} finally {
  await close()
}
