// SPDX-License-Identifier: MPL-2.0
// End-to-end walkthrough of the actual production entry point. No application test hooks.
import { chromium } from 'playwright-core'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
const port = Number(process.env.TEST_PORT || 4753)
const url = 'http://127.0.0.1:' + port + '/'
const server = spawn('bun', ['run', 'server.ts'], {
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: 'inherit',
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const page = await browser.newPage({ viewport: { width: 1300, height: 760 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 260))
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
})
page.setDefaultTimeout(6000)
const tap = (name) => page.getByText(name, { exact: true }).first().click()
const words = () => page.locator('.words').getAttribute('aria-label')
const press = (key) => page.keyboard.press(key)
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
try {
  for (let tick = 0; tick < 40; tick++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await wait(100)
  }
  assert.equal((await fetch(url + 'audio/00.mp3', { headers: { range: 'bytes=0-1023' } })).status, 206)
  await page.goto(url)
  await tap('系统设置')
  await page.locator('.settings input').nth(1).press('End')
  await tap('静音')
  await press('Escape')
  await tap('开始故事')
  const first = await words()
  assert.match(first, /梅雨/)
  await press('ArrowRight')
  const second = await words()
  assert.notEqual(first, second)
  await tap('存档')
  await page.locator('.slot').first().click()
  await press('ArrowRight')
  await tap('回看')
  await page.locator('.history button').first().click()
  assert.equal(await words(), first)
  await tap('读档')
  await page.locator('.slot').nth(1).click()
  assert.equal(await words(), second)
  await press('h')
  assert.equal(await page.locator('.dialogue').count(), 0)
  await press('h')
  await press('ArrowRight')
  const third = await words()
  await page.reload()
  await tap('继续故事')
  await page.locator('.slot').first().click()
  assert.equal(await words(), third)
  await page.setViewportSize({ width: 390, height: 844 })
  await press('Escape')
  await tap('自由研究')
  await tap('番外')
  assert.equal(await page.locator('.trial-grid button').count(), 9)
  await press('Escape')
  console.log('Save, load, history, hide, auto-resume and research navigation OK.')
  // Accelerate reading with DOM gestures, retaining actual decision and lab UI.
  async function through(secondLap) {
    const result = await page.evaluate(async (revisit) => {
      const pick = (q) => document.querySelector(q)
      const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
      let clicks = 0,
        choices = 0,
        echoes = 0,
        completed = 0
      const ids = []
      const events = { sample: '', read: '', report: '', messages: 0, inserts: 0 }
      const inspect = () => {
        const label = pick('.words').getAttribute('aria-label')
        // A dissolving photograph can remain in the backdrop for up to
        // 820 ms, during which accelerated reading visits many other lines.
        if (
          pick('.messages') ||
          (/^12\.(?:[2-9]|1[0-2])$/.test(pick('#stage').dataset.line) &&
            pick('[data-ink=onplatform] [data-sender]'))
        )
          events.messages++
        if (pick('.insert')) events.inserts++
        const pair = pick('.two-lines .sample-line')
        if (pair) events.sample = pair.textContent
        const hand = pick('.finger-line .sample-line')
        if (hand) events.read = hand.textContent
        if (label.startsWith('天文台模拟赛')) events.report = label
      }
      async function walk() {
        while (clicks < 7000) {
          if (pick('.closing')) return
          if (pick('.panel')) {
            if (pick('[data-page=interval]')) pick('.intermission button').click()
            else {
              const buttons = [...document.querySelectorAll('.panel-body button')]
              const find = (label) => buttons.find((b) => b.textContent === label)
              if (find('收进手账')) {
                ids.push(pick('[data-id]').dataset.id)
                completed++
                find('收进手账').click()
              } else if (find('下一步')) find('下一步').click()
              else if (find('请她示范')) {
                find('请她示范').click()
                await frame()
                for (let k = 0; k < 500 && find('检查结果').disabled; k++) await pause(8)
                find('检查结果').click()
              } else throw Error('unstable panel ' + pick('.panel').textContent.slice(0, 90))
            }
            await frame()
          } else if (pick('.decision')) {
            if (pick('.decision .bypass') && revisit) pick('.bypass').click()
            else if (pick('.decision button')) {
              choices++
              pick('.decision button').click()
            }
            await frame()
          } else if (pick('.dialogue')) {
            // The illustrated phone, like the sampled sentence, waits for
            // the backdrop image to decode. Microtask-only clicks would race it.
            const focus = pick('#stage').dataset.line
            const literal =
              focus === '6.216'
                ? '.two-lines'
                : focus === '6.221'
                  ? '.finger-line'
                  : /^12\.(?:[2-9]|1[0-2])$/.test(focus)
                    ? '[data-ink=onplatform] [data-sender]'
                    : ''
            if (literal) {
              for (let k = 0; k < 150 && !pick(literal); k++) await frame()
              if (!pick(literal)) throw Error('No visible ink at ' + focus)
            }
            inspect()
            if (pick('.byline span').textContent === '回声') echoes++
            pick('.dialogue').click()
            if (clicks % 35 === 0) await frame()
            else await new Promise((r) => queueMicrotask(r))
          } else throw Error('no story')
          clicks++
        }
        throw Error('navigation stalled ' + document.body.innerText.slice(-200))
      }
      await walk()
      await pause(280)
      return { clicks, choices, completed, echoes, ids, events, end: pick('.closing small').textContent }
    }, secondLap)
    console.log(result)
    assert(result.events.messages >= 25)
    assert(result.events.inserts >= 60)
    assert(result.events.sample.length > 0)
    assert.equal(result.events.sample, result.events.read)
    assert.match(result.events.report, /(?:87\.36|89\.44|89\.60) 秒/)
    return result
  }
  await page.setViewportSize({ width: 1060, height: 690 })
  const firstRun = await through(false)
  const ids = JSON.parse(
    execFileSync(
      'bun',
      [
        '-e',
        'import { chapters, experiments } from "./src/book"; console.log(JSON.stringify(chapters.flatMap((_,c) => experiments(c))))',
      ],
      { encoding: 'utf8' },
    ),
  )
  assert(ids.length >= 40)
  assert.deepEqual(firstRun.ids, ids)
  assert(firstRun.end.includes('Normal End'))
  assert.deepEqual(Object.keys((await state()).codes).sort(), [...ids].sort())
  await tap('重逢之夜')
  const revisit = await through(true)
  assert(revisit.echoes > 12)
  assert(revisit.end.includes('True End'))
  assert.deepEqual((await state()).endings, [1, 2])
  await tap('返回标题')
  await tap('特别鉴赏')
  await tap('回忆画廊')
  await page.locator('.gallery-filter .missing').click()
  // Match the server's immutable build, even when the artist is preparing the next batch.
  const expected = readdirSync('dist/art')
    .filter((f) => f.endsWith('.webp'))
    .map((f) => f.slice(0, -5))
    .sort()
  const actual = await page
    .locator('.gallery button[data-art]')
    .evaluateAll((xs) => xs.map((x) => x.dataset.art).sort())
  assert.deepEqual(actual, expected)
  const locked = await page.locator('.gallery button:disabled').count()
  assert.equal(locked, 0)
  assert.deepEqual(errors, [])
  console.log('Both endings, all labs, album unlock and asset responses OK.')
} catch (error) {
  console.error('Page errors:', errors.slice(0, 4))
  console.error((await page.locator('body').innerText()).slice(-450))
  throw error
} finally {
  await browser.close()
  server.kill()
}
