// SPDX-License-Identifier: MPL-2.0
// Start in an old-style bookmark, follow the inserted story, solve each
// experiment by hand, and verify that the copy in the notebook really runs.
import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { sceneTools } from './sceneTools.mjs'
import { play } from './foundAnswers.mjs'
const folder = process.env.FOUND_SHOTS
const { restore, next, at, errors, close } = await sceneTools(
  process.env.FOUND_PORT || 4860,
  process.env.FOUND_URL,
  folder,
)
const index = JSON.parse(
  execFileSync(
    'bun',
    [
      '-e',
      `
  import { route, chapter, cue } from "./src/book"
  import { episodes } from "./src/content/lost"
  import { leaves } from "./src/content/lost/cards"
  console.log(JSON.stringify(episodes.map(e=>{
    const c=e.chapter, first=route.entry(c)!.first
    const id=e.lines.find(l=>l.lab)!.lab!
    return { c, first, id, after:e.after, art:e.lines[0].art, last:first+e.lines.length-1, lab:first+e.lines.findIndex(l=>l.lab), count:leaves[id].hints.length, decisions:e.lines.flatMap((l,j)=>l.choices?[first+j]:[]) }
  })))
`,
    ],
    { encoding: 'utf8' },
  ),
)
assert.deepEqual(Object.keys(play).sort(), index.map((x) => x.id).sort())
const selected = process.env.FOUND_IDS?.split(',')
const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
const shot = async (p, id, restoreTop = false) => {
  if (!folder) return
  for (const [width, height] of [
    [1280, 720],
    [320, 568],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(async (restoreTop) => {
      await document.fonts.ready
      if (restoreTop) document.querySelector('.lab-viewport').scrollTop = 0
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    }, restoreTop)
    if (restoreTop) {
      const overflow = await p
        .locator('.st-lab')
        .evaluate((lab) =>
          [...lab.querySelectorAll('.lab-viewport,button:not([disabled])')]
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => ({
              c: el.className,
              name: el.textContent.slice(0, 30),
              w: el.clientWidth,
              tw: el.scrollWidth,
              x: el.getBoundingClientRect().x,
            })),
        )
      assert.deepEqual(overflow, [], id + ' at ' + width + 'px ' + JSON.stringify(overflow))
    }
    await p.screenshot({ path: folder + '/' + id + '-' + width + '.png' })
  }
}
try {
  for (const { c, first, id, after, art, last, lab, count, decisions } of index) {
    if (selected && !selected.includes(id)) continue
    const p = await restore({ c, i: after, lap: 1 })
    const text = () => p.locator('.words').getAttribute('aria-label')
    const hit = (name) => p.getByRole('button', { name, exact: true }).first().click()
    const pick = (label, number) =>
      p.getByRole('group', { name: label, exact: true }).getByRole('button').nth(number).click()
    const move = async (n, x) =>
      p
        .locator('.st-console input[type=range]')
        .nth(n)
        .evaluate((input, v) => {
          input.value = String(v)
          input.dispatchEvent(new Event('input', { bubbles: true }))
        }, x)
    const still = async (name) => shot(p, id + '-' + name, true)
    const succeed = async () => {
      await hit('检查结果')
      await p.locator('.st-good').waitFor()
      await hit('下一步')
      await p.locator('.st-good').waitFor({ state: 'detached' })
    }
    const wrong = async (match) => {
      await hit('检查结果')
      await p.locator('.st-error').waitFor()
      assert.match(await p.locator('.st-error').textContent(), match)
    }
    if (c === 4) {
      await p.locator('.chapter-cue button').click()
      await hit('失物簿')
      await p.locator('.chapter-list [data-leaf="4"]').filter({ hasText: '未读' }).waitFor()
      await p.keyboard.press('Escape')
      await p.locator('.panel-body').waitFor({ state: 'detached' })
    }
    await next(p, first, c)
    const opening = await text()
    await p.locator('.shot-layer[data-art="' + art + '"] img').waitFor()
    await p.locator('.chapter-cue button').click()
    await hit('失物簿')
    const target = p.locator('.chapter-list [data-leaf="' + c + '"]')
    await target.filter({ hasText: '已翻开' }).waitFor()
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [1024, 768],
    ]) {
      await p.setViewportSize({ width, height })
      assert(await p.locator('.panel-body').evaluate((b) => b.scrollWidth <= b.clientWidth + 1))
    }
    if (c === 1) await shot(p, 'ledger')
    await target.click()
    await at(p, first, c)
    assert.equal(await text(), opening)
    await p.setViewportSize({ width: 390, height: 844 })
    // Check a physical return to the new IDs from a manual slot.
    await hit('存档')
    await p.locator('.slot').first().click()
    await next(p, first + 1, c)
    await hit('读档')
    await p.locator('.slot').nth(1).click()
    await at(p, first, c)
    assert.equal(await text(), opening)
    for (let i = first; i <= last; i++) {
      await at(p, i, c)
      if (i === lab) {
        await p.locator('.decision button').first().click()
        await p.locator('.st-lab[data-id=' + id + ']').waitFor()
        await p
          .locator('.st-kicker')
          .filter({ hasText: '步骤 1 · ' + count })
          .waitFor()
        await still('start')
        await play[id]({ p, hit, pick, move, succeed, wrong, still })
        await hit('检查结果')
        await p.locator('.st-solved').waitFor()
        await still('done')
        await hit('收进手账')
        await at(p, i + 1, c)
        await p.waitForFunction((id) => !!JSON.parse(localStorage.getItem('raintrain-v1'))?.codes[id], id)
        const j = await state(p)
        const note = j.codes[id]
        assert(note.includes('天文台模拟实验'))
        assert.equal(j.study[id].path, 'solo')
        const result = execFileSync('python3', ['-I', '-c', note], { encoding: 'utf8' })
        assert(result.trim().length > 0)
        console.log(id, result.trim().slice(-140))
      } else {
        if (decisions.includes(i)) {
          await p.locator('.decision button').first().click()
          await p.locator('.decision').waitFor({ state: 'detached' })
        }
        await p.keyboard.press('ArrowRight')
      }
    }
    await at(p, after + 1, c)
    await shot(p, id + '-return')
    await p.locator('.chapter-cue button').click()
    await hit('失物簿')
    await target.filter({ hasText: '已翻开' }).waitFor()
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Both story seams, contents jump, in-story saves, choices, solo trials, receipts and chapter return OK',
  )
} finally {
  await close()
}
