// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.HOURS_SHOTS
const { restore, at, errors, close } = await sceneTools(
  process.env.HOURS_PORT || 4962,
  process.env.HOURS_URL,
  dir,
)
const name = 'raintrain-time-v1'
const time = (p) => p.evaluate((name) => JSON.parse(localStorage.getItem(name)), name)
const tap = (p, text) => p.getByText(text, { exact: true }).first().click()
const keys = (p, key = 'Escape') => p.keyboard.press(key)
const settings = async (p) => {
  await keys(p)
  await tap(p, '系统设置')
  await tap(p, '存档与备份')
  await p.locator('.hours-head').waitFor()
}
async function downloaded(p, title) {
  const [file] = await Promise.all([p.waitForEvent('download'), tap(p, title)])
  return readFile(await file.path(), 'utf-8')
}
try {
  const p = await restore({ c: 0, i: 71, lap: 1 })
  assert.equal(await time(p), null)
  await settings(p)
  const toggle = p.getByRole('switch', { name: '本机计时' })
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  await p.clock.install({ time: new Date(2026, 3, 17, 8) })
  const advance = (ms) => p.clock.fastForward(ms)
  await toggle.click()
  await advance(60000)
  assert.deepEqual((await time(p)).rows, {})
  await keys(p)
  await advance(13000)
  await keys(p, 'h')
  await advance(240000)
  await keys(p, 'h')
  await advance(1500)
  await p.locator('.decision button').first().click()
  await advance(4000)
  await tap(p, '看提示')
  await advance(1600)
  await tap(p, '请她示范')
  await advance(13600)
  await tap(p, '检查结果')
  await tap(p, '收进手账')
  await at(p, 72, 0)
  await advance(168000)
  await settings(p)
  let entry = (await time(p)).rows['1.0']
  assert.ok(entry.read >= 104000 && entry.read < 112000, JSON.stringify(entry))
  assert.ok(entry.work >= 5500 && entry.work < 11000, JSON.stringify(entry))
  assert.ok(entry.demo >= 13500 && entry.demo < 20000, JSON.stringify(entry))
  await keys(p)
  await keys(p)
  await tap(p, '自由研究')
  await advance(30100)
  await tap(p, '番外')
  await advance(4400)
  await p.locator('.trial-grid button').first().click()
  await advance(2300)
  await tap(p, '示范一步')
  await advance(3100)
  await keys(p)
  await keys(p)
  await settings(p)
  const record = await time(p)
  assert.ok(record.rows.library.read > 30000)
  assert.ok(record.rows.extra.read > 4200)
  assert.ok(record.rows.extra.work > 2200)
  assert.ok(record.rows.extra.demo > 3000)
  const backup = await downloaded(p, '导出存档')
  assert.ok(!backup.includes('raintrain-time') && !backup.includes('hours') && !backup.includes('"1.0":{'))
  assert.ok(JSON.parse(backup).progress.codes.branch)
  await p.locator('.hours-book>summary').click()
  await p.locator('.hours-chapters>summary').click()
  const tsv = await downloaded(p, '导出计时表')
  assert.match(tsv, /初读 · 上篇 · 序章/)
  assert.match(tsv, /番外/)
  assert.match(tsv, /自由研究/)
  assert.equal(tsv.trim().split('\n').length, 4)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [800, 1280],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.locator('.hours-book>summary').evaluate((el) => el.scrollIntoView({ block: 'start' }))
    const report = await p.locator('.hours').evaluate((el) => {
      const b = el.getBoundingClientRect()
      return [el.clientWidth, el.scrollWidth, b.left, b.right]
    })
    assert.ok(
      report[1] <= report[0] + 1 && report[2] >= 0 && report[3] <= width + 1,
      JSON.stringify([width, report]),
    )
    if (dir) await p.screenshot({ path: dir + '/time-' + width + '.png' })
  }
  await toggle.click()
  assert.equal((await time(p)).enabled, false)
  await tap(p, '清空计时')
  await tap(p, '取消')
  assert.equal((await time(p)).rows.extra.demo, record.rows.extra.demo)
  await tap(p, '清空计时')
  await tap(p, '确认清空')
  assert.deepEqual((await time(p)).rows, {})
  await keys(p)
  await at(p, 72, 0)
  assert.ok(await p.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')).codes.branch))
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Opt-in local timing, idle and hidden stops, experiments and demos, separate TSV, responsive layout, export and reset passed.',
  )
} finally {
  await close()
}
