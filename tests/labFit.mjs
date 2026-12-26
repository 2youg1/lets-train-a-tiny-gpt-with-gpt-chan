// SPDX-License-Identifier: MPL-2.0
// First impressions in Free Study. labView.mjs separately checks every page,
// hint, result, scroll control and step. Run against a built game.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const url = process.env.LAB_FIT_URL || 'http://127.0.0.1:4869/'
const out = process.env.LAB_FIT_OUT
const server = process.env.LAB_FIT_URL ? null :
  spawn('bun', ['run', 'server.ts'], { env: { ...process.env, HOST: '127.0.0.1', PORT: '4869' } })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const page = await browser.newPage({ hasTouch:true, viewport:{width:1280, height:720}, reducedMotion:'reduce' })
const errors = [], rows = []
page.setDefaultTimeout(15000)
page.on('pageerror', e => errors.push(e.message))
const click = name => page.getByText(name, {exact:true}).first().click()
const cases = [[320,568], [568,320], [390,844], [1280,720]]
async function inspect(width,height) {
  await page.setViewportSize({width,height})
  return page.locator('.lab-viewport').evaluate(async viewport => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const area = viewport.getBoundingClientRect()
    const board = viewport.querySelector('.st-console,.fl-board') ?? viewport
    const controls = [...board.querySelectorAll('button,select,input')]
      .filter(el => !el.closest('details:not([open])') && el.checkVisibility() && el.offsetHeight > 0)
    const label = el => el.ariaLabel || el.textContent.trim() || el.type
    const folded = [], clipped = [], tiny = []
    for (const el of controls) {
      const r = el.getBoundingClientRect()
      if (r.bottom > area.bottom + 1 || r.top < area.top - 1) folded.push(label(el))
      if (r.left < area.left - 1 || r.right > area.right + 1) clipped.push(label(el))
      if (Math.min(r.width,r.height) < 23.5) tiny.push(label(el))
    }
    return {
      controls:controls.length, folded, clipped, tiny,
      overflow:Math.max(0, viewport.scrollWidth-viewport.clientWidth),
      scroll:viewport.scrollHeight-viewport.clientHeight,
      visible:viewport.clientHeight,
    }
  })
}
try {
  if (out) await mkdir(out,{recursive:true})
  await page.addInitScript(() => {
    if (window === window.top) localStorage.setItem('raintrain-v1', JSON.stringify({ prefs:{fx:false, muted:true, speed:100} }))
  })
  await page.goto(url, {timeout:45000})
  await click('自由研究')
  for (const section of ['上篇','下篇','番外']) {
    await click(section)
    const grid = page.locator('.trial-grid button')
    const n = await grid.count()
    for (let i=0; i<n; i++) {
      await grid.nth(i).click()
      const id = await page.locator('.lab-viewport').evaluate(v => {
        const l = v.closest('.fl-lab,.st-lab')
        return l.dataset.id || l.dataset.lab
      })
      const row = {id, section}
      for (const [width,height] of cases) {
        const stats = row[width] = await inspect(width,height)
        const issue = stats.clipped.length || stats.overflow > 1 || stats.folded.length
        if (issue) errors.push({ id,width,...stats })
        if (out && (issue || width === 1280 || process.env.LAB_FIT_ALL))
          await page.screenshot({path:out+'/'+id+'-'+width+'.png',animations:'disabled'})
      }
      rows.push(row)
      if (out) await writeFile(out+'/layout.json', JSON.stringify(rows,null,2))
      console.log(id, ...cases.map(([w])=>w+' '+row[w].folded.length+'/'+row[w].controls))
      await page.keyboard.press('Escape')
      await grid.first().waitFor()
    }
  }
  for (const [w] of cases) {
    const count = name => rows.filter(row=>row[w][name].length).length
    console.log(w, 'folded', count('folded'), 'clipped',count('clipped'),'small targets',count('tiny'))
  }
  assert.equal(new Set(rows.map(r=>r.id)).size,60)
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  server?.kill()
}
