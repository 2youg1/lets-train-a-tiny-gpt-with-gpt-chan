// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.CATALOGUE_SHOTS
const { restore, close, errors } = await sceneTools(4906, undefined, dir)
try {
  const t = await restore({ c: 12, i: 220, lap: 1 })
  const url = t.url()
  const p = await t.context().browser().newPage()
  p.on('pageerror', (e) => errors.push(e.message))
  await t.close()
  p.setDefaultTimeout(9000)
  const button = (text) => p.getByRole('button', { name: text, exact: true }).first()
  const click = async (text) => button(text).click()
  const open = async () => {
    await p.goto(url)
    await p.getByText('特别鉴赏', { exact: true }).first().click()
    await p.getByText('回忆画廊', { exact: true }).first().click()
    await p.locator('.gallery-find input').waitFor()
  }
  const shot = async (name) => {
    if (!dir) return
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(520)
    await p.screenshot({ path: dir + '/' + name + '.png' })
  }
  const q = p.locator('.gallery-find input')
  const select = p.locator('.gallery-find select')
  const cards = p.locator('.gallery button')
  const arts = () => cards.evaluateAll((buttons) => buttons.map((b) => b.dataset.art))
  const card = (id) => p.locator('.gallery button[data-art="' + id + '"]')
  const term = async (value) => {
    await q.fill(value)
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  }
  await open()
  await shot('fresh')
  await click('显示空位')
  const keys = await arts()
  assert.ok(keys.length >= 1000)
  const number = keys.indexOf('shop') + 1
  await term('靠海的小茶室')
  assert.equal(await cards.count(), 0)
  await term('1.5')
  assert.equal(await cards.count(), 0)
  await term('＃' + number)
  assert.equal(await cards.count(), 1)
  assert.ok(await card('shop').isDisabled())
  assert.ok(!(await p.locator('.gallery').innerText()).includes('靠海的小茶室'))
  await p.keyboard.press('Escape')
  assert.equal(await q.inputValue(), '')
  assert.equal(await cards.count(), keys.length)
  await p.addInitScript((plates) => {
    const data = {
      plates,
      favorites: ['shop', 'sleepscript'],
      read: [
        'e2.176.-.01',
        'e2.176.-.00',
        'e2.70.-.0',
        'e2.71.-.0',
        '12.220.-.0',
        '12.331.-.0',
        '13.247.-.0',
        '9.43.-.0',
      ],
      prefs: { muted: true, speed: 100, size: 135, fx: false },
    }
    localStorage.setItem('raintrain-v1', JSON.stringify(data))
  }, keys)
  await open()
  await term('１９：００')
  assert.deepEqual(await arts(), ['questionone'])
  await card('questionone').click()
  await p.locator('.viewer-caption').filter({ hasText: '冒号' }).waitFor()
  await shot('time')
  await click('关闭大图')
  await term('1.5')
  assert.deepEqual(await arts(), ['tinyplaces'])
  await term('')
  await select.selectOption('lost12')
  assert.equal(await cards.count(), 41)
  assert.equal((await arts())[0], 'sleepscript')
  assert.equal(await card('shop').count(), 0)
  await shot('fourth')
  await card('sleepscript').click()
  await p.locator('.viewer').waitFor()
  assert.match(await p.locator('.photobar').innerText(), /第四觉/)
  await p.keyboard.press('ArrowLeft')
  const last = (await arts()).at(-1)
  await p.locator('.filmstrip [data-frame="' + last + '"][aria-pressed=true]').waitFor()
  await click('关闭大图')
  await card(last).waitFor()
  await p.waitForFunction((id) => document.activeElement?.dataset.art === id, last)
  assert.equal(await select.inputValue(), 'lost12')
  assert(
    await card(last).evaluate((b) => {
      const r = b.getBoundingClientRect()
      return (
        r.bottom <= innerHeight + 1 &&
        r.top > 0 &&
        b.contains(document.elementFromPoint(r.left + 5, r.top + 5))
      )
    }),
  )
  await shot('return')
  await click('清除筛选')
  assert.equal(await select.inputValue(), '')
  await term('抄近路')
  assert.deepEqual(await arts(), ['shop'])
  await p.keyboard.press('Enter')
  await p.locator('.lightbox img[src="/memory/sidepath.webp"]').waitFor()
  assert.match(await p.locator('.viewer-caption').innerText(), /抄近路/)
  await p.keyboard.press('Escape')
  await p.locator('.viewer').waitFor({ state: 'detached' })
  assert.equal(await q.inputValue(), '抄近路')
  await term('那三棵榕树，我们后来还是去拍了')
  assert.equal(await cards.count(), 0)
  await term('七点就坐在窗边')
  await card('atseven').click()
  assert.match(await p.locator('.viewer-caption').innerText(), /六十天/)
  await click('关闭大图')
  await click('清除筛选')
  await click('星标')
  assert.equal(await cards.count(), 2)
  await select.selectOption('end2')
  assert.deepEqual(await arts(), ['shop'])
  await term('玻璃球')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [800, 1280],
    [1024, 768],
    [1280, 720],
    [1920, 800],
  ]) {
    await p.setViewportSize({ width, height })
    await q.scrollIntoViewIfNeeded()
    const failed = await p.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const bad = []
      for (const n of document.querySelectorAll(
        '.gallery-filter,.gallery-find,.gallery-find input,.gallery-find select,.gallery-found,.panel-body,.gallery',
      )) {
        const r = n.getBoundingClientRect()
        if (r.left < -1 || r.right > innerWidth + 1 || n.scrollWidth > n.clientWidth + 2)
          bad.push([n.className || n.tagName, n.scrollWidth, n.clientWidth])
      }
      return bad
    })
    if (failed.length) errors.push([width, failed])
    if ([320, 390, 568, 1280].includes(width) || failed.length) await shot('found' + width)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await card('shop').click()
  await p.locator('.lightbox img[src="/portrait/oneblue.webp"]').waitFor()
  assert.match(await p.locator('.viewer-caption').innerText(), /蓝色的只有一颗/)
  await shot('oneblue')
  await click('关闭大图')
  await click('清空搜索词')
  assert.equal(await q.inputValue(), '')
  assert.equal(await select.inputValue(), 'end2')
  await click('上篇')
  assert.equal(await select.inputValue(), '')
  assert.equal(await select.locator('option[value=lost12]').count(), 0)
  await p.close()
} finally {
  await close()
}
assert.deepEqual(errors, [])
console.log(
  'Catalogue: four digits, hidden names, two remembered choices, precise caption, all ledger pages, filters, keyboard, return focus and eight sizes OK',
)
