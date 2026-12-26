// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { sceneTools } from './sceneTools.mjs'

const choices = JSON.parse(execFileSync('bun', ['-e', `
  import { chapters, endings, route } from './src/book'
  console.log(JSON.stringify([...chapters, ...endings].flatMap((ch, reel) =>
    route.indices[reel].flatMap(i => {
      const picks = ch.lines[i].choices
      const mark = { c: Math.min(reel, chapters.length), i, lap: reel > chapters.length ? 2 : 1 }
      return picks?.length ? [{ mark, n: picks.length }] : []
    }))))
`], { encoding: 'utf8' }))
const dir = process.env.CHOICE_SHOTS
const { restore, close, at, errors } = await sceneTools(4867, process.env.CHOICE_URL, dir)
const sizes = [[320, 568], [390, 844], [568, 320], [667, 375], [844, 390],
  [768, 1024], [1024, 768], [1280, 720], [1920, 800]]
const issues = []
let checked = 0
try {
  const boot = await restore({ c: 0, i: 0, lap: 1 })
  const browser = boot.context().browser()
  const url = boot.url()
  await boot.close()
  for (let base = 0; base < choices.length; base += 6) {
    const chunk = choices.slice(base, base + 6)
    const p = await browser.newPage({ reducedMotion: 'reduce' })
    p.setDefaultTimeout(8000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.addInitScript((chunk) => {
      const saves = chunk.map(({ mark }) => ({ mark, time: Date.now(), history: [mark] }))
      localStorage.setItem('raintrain-v1', JSON.stringify({
        saves, prefs: { muted: true, speed: 100, size: 135, fx: false }
      }))
    }, chunk)
    await p.goto(url, { timeout: 40000 })
    await p.getByText('继续故事', { exact: true }).click()
    for (const [slot, { mark, n }] of chunk.entries()) {
      if (slot > 0) await p.keyboard.press('l')
      await p.locator('.slot[data-slot="' + slot + '"]').click()
      await at(p, mark.i, mark.c)
      await p.locator('.decision button').last().waitFor()
      await p.evaluate(() => document.fonts.ready)
      for (const [width, height] of sizes) {
        await p.setViewportSize({ width, height })
        const problems = await p.evaluate(async (count) => {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const found = []
          const buttons = [...document.querySelectorAll('.decision button')]
          if (buttons.length !== count) found.push('wrong number of answers')
          for (const btn of buttons.concat([...document.querySelectorAll('.quick button')])) {
            const r = btn.getBoundingClientRect()
            if (!r.width && btn.closest('.quick')) continue
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
            if (!btn.contains(hit) || r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 ||
              r.right > innerWidth + 1 || btn.scrollWidth > btn.clientWidth + 2 ||
              btn.scrollHeight > btn.clientHeight + 2)
              found.push([btn.innerText.trim(), hit?.className, Math.round(r.top), Math.round(r.bottom),
                btn.scrollWidth - btn.clientWidth, btn.scrollHeight - btn.clientHeight])
          }
          for (const name of ['.decision', '.dialogue', '.words']) {
            const el = document.querySelector(name)
            if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2)
              found.push([name, el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight])
          }
          return found
        }, n)
        checked++
        if (problems.length) {
          const id = [mark.c, mark.i, mark.lap, width].join('-')
          console.log(id, JSON.stringify(problems))
          if (dir && issues.length < 15) await p.screenshot({ path: dir + '/' + id + '.png' })
          issues.push(id)
        }
      }
    }
    await p.close()
    console.log('Checked', checked, 'layouts.')
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(issues, [])
  console.log(choices.length, 'decisions at maximum type size,', checked, 'layouts OK.')
} finally {
  await close()
}
