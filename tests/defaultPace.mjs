// SPDX-License-Identifier: MPL-2.0
// Long run. Leave the default text, pause, score and scene timings untouched.
// The driver may press Auto, answer the first choice, ask for a lab demo,
// check it and turn the page. It may never reveal or advance regular text.
// Set PACE_OUTPUT to a fresh output folder. PACE_BUILD can point at a
// frozen copy of server.ts + dist for measurements during development.
import { chromium } from 'playwright-core'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const port = process.env.PACE_PORT || 4978
const base = 'http://127.0.0.1:' + port + '/'
const build = resolve(process.env.PACE_BUILD || '.')
const dir = resolve(process.env.PACE_OUTPUT || 'pace-report')
mkdirSync(dir, { recursive: true })
const file = (n) => join(dir, n)
const eventFile = file('events.ndjson')
if (existsSync(eventFile)) throw Error('Please choose a fresh output folder for this run.')
const source = existsSync(join(build, 'lines.json'))
  ? readFileSync(join(build, 'lines.json'), 'utf-8')
  : execFileSync(
      'bun',
      [
        '-e',
        `import {route,chapters,endings} from './src/book'
console.log(JSON.stringify(chapters.concat(endings[0]).flatMap((ch,c)=>route.indices[c].map(i=>[c+'.'+i,ch.lines[i].lab||'',ch.lines[i].choices?.length||0]))))`,
      ],
      { encoding: 'utf-8' },
    )
const expected = JSON.parse(source)
const server = spawn('bun', ['run', 'server.ts'], {
  cwd: build,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
})
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--mute-audio'],
})
const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const issues = []
const record = (event) => appendFileSync(eventFile, JSON.stringify(event) + '\n')
const problem = (error) => {
  const message = String(error).slice(0, 340)
  issues.push(message)
  record({ error: message, ts: new Date().toISOString() })
}
p.on('pageerror', problem)
p.on('response', (r) => {
  if (r.status() >= 400) problem(r.status() + ' ' + r.url())
})
p.on('console', (m) => {
  if (m.type() === 'error') problem(m.text())
})
p.on('crash', () => problem('page crashed'))
const press = async (name) => p.getByText(name, { exact: true }).first().click()
const observed = [],
  choices = [],
  labs = []
let t0,
  chapter,
  changed = 0,
  mostRecent = 0,
  reading
try {
  for (
    let i = 0;
    i < 100 &&
    !(await fetch(base).then(
      (r) => r.ok,
      () => false,
    ));
    i++
  )
    await delay(75)
  await p.goto(base, { waitUntil: 'domcontentloaded' })
  await press('系统设置')
  await press('本机计时')
  await p.keyboard.press('Escape')
  await press('开始故事')
  await p.locator('.dialogue').waitFor()
  t0 = performance.now()
  record({ start: new Date().toISOString(), expected: expected.length })
  for (;;) {
    const state = await p.evaluate(() => {
      const pick = (q) => document.querySelector(q)
      const line = pick('#stage')?.dataset.line
      if (pick('.closing')) return { line, action: 'end' }
      const lab = pick('.panel [data-id]')?.dataset.id
      const act = (b, action) => {
        if (!b || b.disabled) return { line, lab }
        b.click()
        return { line, lab, action }
      }
      if (pick('.panel')) {
        if (pick('[data-page=interval]')) return act(pick('.intermission button'), 'part')
        const buttons = [...document.querySelectorAll('.panel-body button')]
        const find = (t) => buttons.find((b) => b.textContent.trim() === t)
        if (find('收进手账')) return act(find('收进手账'), 'notebook')
        if (find('下一步')) return act(find('下一步'), 'next')
        if (
          find('检查结果') &&
          pick('.fl-feedback p,.st-feedback p,.fl-feedback [role=status],.st-feedback [role=status]')
        )
          return act(find('检查结果'), 'verify')
        if (find('请她示范')) return act(find('请她示范'), 'demo')
        return { line, lab, waiting: pick('.panel').dataset.page }
      }
      const option = pick('.decision button')
      if (option) return act(option, pick('.decision').dataset.kind === 'lab' ? 'experiment' : 'choice')
      const auto = [...document.querySelectorAll('.quick button')].find(
        (b) => b.textContent.trim() === '自动',
      )
      if (auto) return act(auto, 'auto')
      return { line }
    })
    const elapsed = Math.round(performance.now() - t0)
    const { line, action, lab } = state
    const newLine = line && line !== observed.at(-1)
    if (newLine) {
      observed.push(line)
      if (line !== expected[observed.length - 1]?.[0])
        throw Error('Expected ' + expected[observed.length - 1] + ' at ' + observed.length + ', saw ' + line)
      const r = Number(line.split('.')[0])
      if (chapter !== r) {
        chapter = r
        console.log(new Date().toISOString(), 'chapter', r, 'after', Math.round(elapsed / 1000), 's')
      }
      changed = elapsed
    }
    if (action === 'choice') choices.push(line)
    if (action === 'notebook') labs.push(lab)
    if (newLine || action) record({ ms: elapsed, n: observed.length, ...state })
    if (action === 'end') break
    if (elapsed - changed > 120000)
      throw Error('Stationary for two minutes at ' + line + '. Check the browser capture.')
    if (elapsed - mostRecent >= 30000) {
      mostRecent = elapsed
      const stats = await p.evaluate(() => ({
        time: JSON.parse(localStorage.getItem('raintrain-time-v1')),
        auto: JSON.parse(localStorage.getItem('raintrain-v1'))?.auto?.mark,
        heapMiB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576),
        prints: document.querySelectorAll('.shot-layer').length,
      }))
      writeFileSync(
        file('status.json'),
        JSON.stringify(
          {
            ts: new Date().toISOString(),
            elapsed,
            line,
            count: observed.length,
            completed: labs.length,
            choices: choices.length,
            errors: issues.length,
            ...stats,
          },
          null,
          2,
        ),
      )
      if (!reading || elapsed - reading > 300000) {
        reading = elapsed
        console.log(
          new Date().toISOString(),
          line,
          observed.length + '/' + expected.length,
          labs.length + ' labs',
          issues.length + ' issues',
          stats.heapMiB + ' MiB JS',
        )
        writeFileSync(file('checkpoint.json'), JSON.stringify(await p.evaluate(() => ({ ...localStorage }))))
      }
    }
    await delay(250)
  }
  const elapsed = Math.round(performance.now() - t0)
  await p.locator('.closing').waitFor()
  const result = await p.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('raintrain-v1'))
    return {
      endings: s.endings,
      codes: Object.keys(s.codes),
      timing: JSON.parse(localStorage.getItem('raintrain-time-v1')),
      prefs: s.prefs,
    }
  })
  result.end = new Date().toISOString()
  result.elapsed = elapsed
  result.issues = issues
  result.count = observed.length
  result.choices = choices.length
  result.labs = labs
  writeFileSync(file('result.json'), JSON.stringify(result, null, 2))
  await p.screenshot({ path: file('end.png') })
  assert.deepEqual(
    observed,
    expected.map((row) => row[0]),
  )
  assert.deepEqual(
    choices,
    expected.filter((row) => row[2]).map((row) => row[0]),
  )
  assert.deepEqual(labs, expected.map((row) => row[1]).filter(Boolean))
  assert.equal(result.codes.length, labs.length)
  assert.deepEqual(result.endings, [1])
  assert.deepEqual(issues, [])
  console.log(
    result.end,
    'First ending reached.',
    elapsed,
    'ms;',
    observed.length,
    'lines;',
    choices.length,
    'choices;',
    labs.length,
    'experiments.',
  )
} catch (e) {
  await p.screenshot({ path: file('blocked.png'), timeout: 8000 }).catch(() => {})
  throw e
} finally {
  await browser.close()
  server.kill()
}
