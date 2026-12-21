// SPDX-License-Identifier: MPL-2.0
// A desktop export is imported into a clean phone session without any shared storage.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { readFile } from 'node:fs/promises'

const port = String(process.env.PORTABLE_TEST_PORT || 4798)
const host = '127.0.0.1'
const url = 'http://' + host + ':' + port + '/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const server = spawn('bun', ['run', 'server.ts'], {
  env: { ...process.env, PORT: port, HOST: host },
  stdio: 'inherit',
})
const errors = []
const tap = (page, label) => page.getByText(label, { exact: true }).first().click()
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('raintrain-v1')))
const line = (page) => page.locator('.words').getAttribute('aria-label')
async function open(width, height, storage = true) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(7000)
  if (!storage)
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError')
      }
    })
  await page.goto(url)
  return page
}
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
  const desktop = await open(1280, 720)
  await tap(desktop, '系统设置')
  await desktop.locator('.settings input').nth(1).press('End')
  await tap(desktop, '静音')
  await desktop.keyboard.press('Escape')
  await tap(desktop, '开始故事')
  await desktop.keyboard.press('ArrowRight')
  const manualLine = await line(desktop)
  await tap(desktop, '存档')
  await desktop.locator('.slot').nth(5).click()
  await desktop.keyboard.press('ArrowRight')
  const autoLine = await line(desktop)
  assert.notEqual(manualLine, autoLine)
  await desktop.keyboard.press('Escape')
  await tap(desktop, '系统设置')
  for (const [width, height] of [
    [1280, 720],
    [320, 568],
    [568, 320],
    [390, 844],
  ]) {
    await desktop.setViewportSize({ width, height })
    await tap(desktop, '存档与备份')
    const ok = await desktop.locator('.exchange-bar').evaluate((el) => {
      const b = el.getBoundingClientRect()
      return (
        b.left >= 0 &&
        b.right <= innerWidth + 1 &&
        b.top >= 0 &&
        b.bottom <= innerHeight + 1 &&
        el.parentElement === document.activeElement
      )
    })
    assert(ok, 'Backup shortcut at ' + width + '×' + height)
  }
  await desktop.setViewportSize({ width: 1280, height: 720 })
  const [download] = await Promise.all([desktop.waitForEvent('download'), tap(desktop, '导出存档')])
  const file = await download.path()
  const data = JSON.parse(await readFile(file, 'utf8'))
  const phone = await open(320, 680)
  assert.equal(await state(phone), null)
  await tap(phone, '系统设置')
  const upload = phone.locator('input[type=file]')
  await upload.setInputFiles(file)
  await tap(phone, '恢复全部')
  await tap(phone, '替换本机进度')
  assert.equal(await state(phone), null, 'preview must not write to storage')
  await tap(phone, '确认恢复全部')
  await phone.getByText(/进度已导入/).waitFor()
  assert.deepEqual(await state(phone), data.progress)
  await tap(phone, '继续故事')
  await phone.locator('.slot').first().click()
  assert.equal(await line(phone), autoLine)
  await tap(phone, '读档')
  await phone.locator('.slot').last().click()
  assert.equal(await line(phone), manualLine)
  await phone.keyboard.press('d')
  const search = phone.getByLabel('搜索术语')
  await search.fill('kV')
  await tap(phone, '复用前缀的 KV 缓存')
  await phone.locator('[data-id=kv]').waitFor()
  await phone.keyboard.press('Escape')
  assert.equal(await search.inputValue(), 'kV')
  assert(await phone.evaluate(() => document.body.scrollWidth <= innerWidth))
  await phone.keyboard.press('Escape')
  assert.equal(await line(phone), manualLine)
  await phone.keyboard.press('Escape')
  await tap(phone, '系统设置')
  data.progress.saves[5].mark.c = 99999
  await upload.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)),
  })
  await phone.getByText(/无法导入/).waitFor()
  assert.equal((await state(phone)).saves[5].mark.c, 0)
  // A shareable save contains the selected page and history, never the whole journal.
  await desktop.keyboard.press('Escape')
  await tap(desktop, '读档')
  await tap(desktop, '导出存档')
  await desktop.getByLabel('选择进度').selectOption('1')
  const [one] = await Promise.all([desktop.waitForEvent('download'), tap(desktop, '下载单个存档')])
  const single = await one.path()
  const packet = JSON.parse(await readFile(single, 'utf8'))
  assert.deepEqual(Object.keys(packet).sort(), ['format', 'slot'])
  assert.deepEqual(packet.slot, (await state(desktop)).saves[5])
  const friend = await open(320, 680)
  await tap(friend, '继续故事')
  const receive = friend.locator('input[type=file]')
  await receive.setInputFiles(single)
  assert.equal(await state(friend), null)
  await friend.getByLabel('存入位置').selectOption('2')
  await tap(friend, '存入 03')
  await friend.getByText(/已存入 03/).waitFor()
  const shared = await state(friend)
  assert.deepEqual(shared.saves[2], packet.slot)
  assert.equal(shared.auto, null)
  assert.equal(shared.prefs.muted, false)
  assert.deepEqual(shared.codes, {})
  assert.equal(
    await friend.locator('.panel-body').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    true,
  )
  await tap(friend, '返回列表')
  await receive.setInputFiles(file)
  await friend.getByLabel('存入位置').selectOption('2')
  await tap(friend, '替换 03')
  await tap(friend, '取消')
  assert.deepEqual(await state(friend), shared)
  await friend.getByLabel('存入位置').selectOption('5')
  await tap(friend, '存入 06')
  await friend.getByText(/已存入 06/).waitFor()
  const extracted = await state(friend)
  assert.deepEqual(extracted.saves[5], (await state(desktop)).auto)
  assert.equal(extracted.auto, null)
  assert.deepEqual(extracted.saves[2], packet.slot)
  await tap(friend, '从这里继续')
  assert.equal(await line(friend), autoLine)
  await friend.reload()
  await tap(friend, '继续故事')
  assert.equal(
    await friend.locator('.panel-body').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    true,
  )
  await friend.locator('.slot').nth(3).click()
  assert.equal(await line(friend), manualLine)
  const restricted = await open(420, 750, false)
  await tap(restricted, '开始故事')
  await tap(restricted, '存档')
  await restricted.locator('.slot').first().click()
  await restricted.getByText(/仅保留在内存/).waitFor()
  assert.equal(await state(restricted), null)
  assert.deepEqual(errors, [])
  console.log(
    'Single save, friend import, extract from v1 backup, confirm/cancel, full restore, corrupt backup rejection, glossary return and storage failure OK.',
  )
} finally {
  await browser.close()
  server.kill()
}
