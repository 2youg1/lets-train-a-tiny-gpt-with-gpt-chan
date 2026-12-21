// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const dir = process.env.TRAY_SHOTS
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.TRAY_PORT || 4961,
  process.env.TRAY_URL,
  dir,
)
const open = (i) => restore({ c: 11, i, lap: 1 })
const take = (i) => '[data-ink=expert-tray] svg[data-trip="' + i + '"]'
const shot = async (p, id) => p.locator('.shot-layer:last-child[data-art=' + id + '] .photo').waitFor()
const paper = async (p) => {
  await p.keyboard.press('z')
  const text = await p.locator('.clear-page').innerText()
  await p.keyboard.press('z')
  return text
}
try {
  const p = await open(281)
  await shot(p, 'downnumbers')
  await next(p, 282, 11)
  const moves = [
    ['回task下楼', '把「回」送下楼'],
    ['回答上楼 家task上楼', '两封一起上楼'],
    ['回答收到 家task甲桌', '翻过星星信'],
    ['家答下楼', '送回答卷'],
    ['回答收到 家答收到', '试试同时送'],
    ['回task下楼 家task上楼', '交换答卷'],
    ['回答上楼 家答下楼'],
    ['回答收到 家答收到'],
  ]
  for (const [index, [expected, act]] of moves.entries()) {
    const i = index + 282
    await at(p, i, 11)
    const selector = take(i)
    const svg = p.locator(selector)
    await svg.waitFor()
    const current = await svg
      .locator('g[data-mail]')
      .evaluateAll((els) =>
        els
          .map(
            (el) =>
              el.dataset.mail +
              (el.dataset.side === 'reply' ? '答' : 'task') +
              el.lastElementChild.textContent,
          )
          .join(' '),
      )
    assert.equal(current, expected)
    const title = await paper(p)
    if (i === 282) assert.doesNotMatch(title, /答卷|星星/)
    if (i === 284) assert.doesNotMatch(title, /第三趟|送回楼下/)
    if (i === 289) assert.match(title, /两轮/)
    if (i === 283 || i === 284 || i === 287 || i === 289) await check(p, 'mail' + i, selector, true)
    if (i === 284) {
      await p.keyboard.press('h')
      await svg.waitFor()
      await p.keyboard.press('h')
      await p.keyboard.press('ArrowLeft')
      await p.locator(take(i - 1)).waitFor()
      await p.keyboard.press('ArrowRight')
      await svg.waitFor()
    }
    if (act) await p.getByRole('button', { name: act, exact: true }).click()
    else await next(p, i + 1, 11)
  }
  await shot(p, 'heapsortmail')
  assert.equal(await p.locator('.paper-open').count(), 0)
  await p.close()
  const fruit = await open(307)
  await shot(fruit, 'upperbell')
  await next(fruit, 308, 11)
  await shot(fruit, 'sentfruit')
  await next(fruit, 309, 11)
  await shot(fruit, 'adrift')
  await fruit.close()
  const sea = await open(318)
  for (const [i, id] of [
    [319, 'oursbelow'],
    [320, 'oursbelow'],
    [321, 'fivepieces'],
  ]) {
    await next(sea, i, 11)
    await shot(sea, id)
  }
  await sea.close()
  const movesTogether = await restore({ c: 11, i: 287, lap: 1 }, true)
  const direction = async () =>
    movesTogether
      .locator(take(287) + ' g[data-mail]')
      .evaluateAll((letters) => letters.map((g) => getComputedStyle(g).animationName))
  await movesTogether.locator(take(287)).waitFor()
  assert.deepEqual(await direction(), ['to-lower-floor', 'to-upper-floor'])
  await movesTogether.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await direction(), ['none', 'none'])
  await movesTogether.close()
  assert.deepEqual(errors, [])
  console.log(
    'One tray takes three trips. Parallel dispatch and return take two rounds. All letters, the bell and orange boat arrived.',
  )
} finally {
  await close()
}
