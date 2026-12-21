// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const folder = process.env.NAP_SHOTS
const { restore, next, errors, close } = await sceneTools(
  process.env.NAP_PORT || 4879,
  process.env.NAP_URL,
  folder,
)
const open = (i, fx = false, trail) => restore({ c: 12, i: 220 + i, lap: 1, trail }, fx)
const svg = (p, sel = '.little-play') => p.locator('.shot-layer:last-child ' + sel).last()
const beat = (p, n) => svg(p, '.little-play[data-beat="' + n + '"]')
async function advance(p, ...ints) {
  for (const i of ints) await next(p, 220 + i, 12)
}
async function snap(p, name) {
  if (!folder) return
  await p.evaluate(async () => {
    await document.fonts.ready
    await document.querySelector('.shot-layer:last-child img')?.decode()
    for (const a of document.getAnimations()) {
      if (!a.effect?.target?.closest('svg') && a.effect?.getComputedTiming().endTime < 4000) a.finish()
    }
  })
  await p.screenshot({ path: folder + '/' + name + '.png' })
}
const sample = (el, sel, ms) =>
  el.evaluate(
    async (root, [sel, ms]) => {
      await root.closest('.shot-layer').querySelector('img').decode()
      const animations = root.getAnimations({ subtree: true })
      for (const a of animations) {
        a.pause()
        a.currentTime = ms
      }
      const g = root.querySelector(sel)
      // Sample the local joint, independent of the size of the projection.
      const m = root.getScreenCTM().inverse().multiply(g.getScreenCTM())
      return { x: m.e, y: m.f, angle: Math.atan2(m.b, m.a), names: animations.map((a) => a.animationName) }
    },
    [sel, ms],
  )

try {
  const title = await open(77, true)
  for (let i = 77; i <= 80; i++) {
    if (i > 77) await advance(title, i)
    const cards = svg(title, '.nap-sign[data-beat="' + i + '"]')
    await cards.waitFor()
    assert.equal(await cards.locator(':scope > g:not(.empty-line,.cross-sign)').count(), Math.min(i - 76, 3))
    assert.equal(await cards.locator('.empty-line').count(), 1)
    assert.equal(await cards.locator('.cross-sign').count(), i === 80 ? 1 : 0)
    if (i < 80) assert.equal(await cards.locator('.fd-arrive').count(), 1)
    await snap(title, 'sign' + i)
  }
  const opening = svg(title, '.nap-sign')
  const right = await sample(opening, '.cross-sign .whale-part', 190)
  const left = await sample(opening, '.cross-sign .whale-part', 2500)
  assert(right.x > left.x)
  await snap(title, 'opening')
  await title.close()
  for (const choice of [undefined, 0, 1]) {
    const p = await open(102, false, choice === undefined ? undefined : '-'.repeat(24) + choice)
    const stop = beat(p, 102)
    await stop.waitFor()
    const tea = choice === 1
    assert.equal(await stop.getAttribute('data-route'), tea ? 'tea' : 'tree')
    assert.equal(await stop.locator('.tree').count(), +!tea)
    assert.equal(await stop.locator('.tea-shed').count(), +tea)
    assert.equal(await stop.locator('.spring-leaf').count(), +!tea)
    assert.equal(await stop.locator('.sugar-cube').count(), +tea)
    assert.match(
      await p.locator('.words').innerText(),
      choice === undefined ? /躲太阳/ : tea ? /大方糖/ : /樟树/,
    )
    await snap(p, tea ? 'tea' : 'tree')
    await advance(p, 103)
    assert.equal(await beat(p, 103).locator('.wind-walk').count(), 0)
    await p.close()
  }
  const turn = await open(111, true)
  const rotor = beat(turn, 111)
  await rotor.waitFor()
  const steps = []
  for (let i = 0; i <= 3100; i += 100) steps.push(await sample(rotor, '.fd-vanes', i))
  assert(steps[0].names.includes('wh-wind'))
  let spin = 0
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i].angle - steps[i - 1].angle
    spin += Math.atan2(Math.sin(a), Math.cos(a))
    assert(Math.hypot(steps[i].x - steps[0].x, steps[i].y - steps[0].y) < 0.01)
  }
  assert(Math.abs(spin - Math.PI * 2) < 0.001, 'windmill rotated ' + spin)
  await advance(turn, 112, 113, 114)
  assert.equal(await beat(turn, 114).textContent(), '12')
  await advance(turn, 115, 116)
  assert.equal(await beat(turn, 116).textContent(), '123')
  await advance(turn, 117, 118, 119, 120, 121, 122)
  assert.equal(await beat(turn, 121).locator('.last-card').count(), 0)
  await advance(turn, 123)
  const last = beat(turn, 123)
  assert.equal(await last.locator('.last-card').textContent(), '家')
  assert((await sample(last, '.last-card', 0)).y < (await sample(last, '.last-card', 970)).y)
  await snap(turn, 'home')
  await turn.close()
  const still = await open(111)
  assert.deepEqual((await sample(beat(still, 111), '.fd-vanes', 750)).names, [])
  await still.close()
  const sun = await open(135, true)
  const sleep = beat(sun, 135)
  const on = await sample(sleep, '.sun-drop', 0)
  const down = await sample(sleep, '.sun-drop', 430)
  const above = await sample(sleep, '.sun-drop', 1350)
  assert(on.y < above.y && above.y < down.y)
  await advance(sun, 136, 137, 138, 139, 140)
  assert.equal(await beat(sun, 140).locator('.peek-fin').count(), 0)
  await advance(sun, 141)
  const tip = beat(sun, 141)
  assert((await sample(tip, '.peek-fin', 0)).y > (await sample(tip, '.peek-fin', 1050)).y)
  await advance(sun, 142)
  assert.match(await sun.locator('.words').innerText(), /四/)
  await snap(sun, 'four')
  await sun.close()
  const pair = await open(172, true)
  const printed = svg(pair, '[data-ink="sea-tickets"] svg')
  await printed.waitFor()
  assert.match(await printed.getAttribute('aria-label'), /画满了星星/)
  assert.equal(await printed.locator('.tear-line').count(), 1)
  assert.equal(await printed.locator('.sky-pencil').count(), 0)
  assert.equal(await pair.locator('#stage').getAttribute('data-shot'), 'twokept')
  await snap(pair, 'on-my-knee')
  await advance(pair, 173)
  await pair.setViewportSize({ width: 390, height: 844 })
  const vertical = pair.locator('.shot-layer:last-child[data-portrait=true] [data-ink="sea-tickets"] svg')
  await vertical.waitFor()
  // A straight vertical path has no bounding box width, including when painted.
  assert((await vertical.locator('.tear-line').evaluate((p) => p.getTotalLength())) > 100)
  assert.equal(await vertical.locator('.sky-pencil').count(), 0)
  await snap(pair, 'checked-in')
  await pair.close()

  const crt = await open(176, true)
  assert.equal(await svg(crt, '.seat-show').count(), 0)
  await advance(crt, 177)
  const lit = svg(crt, '.seat-show.red-curtain')
  await lit.waitFor()
  assert.equal(await lit.locator('.film-sign').count(), 0)
  await sample(lit, 'rect', 930)
  await snap(crt, 'curtain')
  await advance(crt, 178, 179, 180, 181)
  const film = svg(crt, '.seat-show')
  await film.waitFor()
  assert.equal(await film.locator('.whale-part').count(), 1)
  assert.equal(await film.locator('.film-sign > g').count(), 4)
  const xs = []
  for (const t of [0, 910, 2440]) xs.push((await sample(film, '.across-screen .whale-part', t)).x)
  assert(xs[0] > xs[1] && xs[1] > xs[2], 'Whale screen positions ' + xs.join(', '))
  await snap(crt, 'crt')
  await crt.close()
  assert.deepEqual(errors, [])
  console.log(
    'Three separate title cards, same whale from right to left in both shots, both stops plus legacy bookmark, fixed pivot, one revolution, last card, sun dips, fourth fin, reduced motion, restored cuts.',
  )
} finally {
  await close()
}
