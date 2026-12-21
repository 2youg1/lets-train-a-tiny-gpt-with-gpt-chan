// SPDX-License-Identifier: MPL-2.0
// Browser checks for both last pages and the *specific* model in each slot.
// Run from the project root after bun run build.
import { chromium } from 'playwright-core'
import { spawn, execFileSync } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { readFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const [model, newer] = JSON.parse(
  execFileSync(
    'bun',
    [
      '-e',
      `
  import {RainModel} from './src/labs/firstModel'
  import {keepsake} from './src/labs/keepsake'
  const t=new RainModel()
  function slot(prompt){
    t.train(120)
    const sample=t.sample(prompt,0.8,118)
    return {note:keepsake(t,prompt,0.8,118,sample),sample,prompt}
  }
  console.log(JSON.stringify([slot('雨停了'),slot('晚安')]))
`,
    ],
    { encoding: 'utf8' },
  ),
)

const port = String(process.env.CLOSING_PORT || 4791)
const url = 'http://127.0.0.1:' + port + '/'
const server = spawn('bun', ['run', 'server.ts'], { env: { ...process.env, HOST: '127.0.0.1', PORT: port } })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
const screenshots = process.env.CLOSING_SHOTS
const errors = []
async function slot(mark, own = true, shared) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, acceptDownloads: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.setDefaultTimeout(5500)
  const slot = { mark, time: Date.now(), history: [mark], model: own ? model.note : undefined }
  const journal = {
    auto: slot,
    firstModel: newer.note,
    codes: { train: newer.note },
    prefs: { speed: 100, muted: true, fx: false },
  }
  await p.addInitScript((data) => localStorage.setItem('raintrain-v1', JSON.stringify(data)), journal)
  await p.goto(url)
  await p.getByText('继续故事', { exact: true }).click()
  if (shared) {
    await p.locator('input[type=file]').setInputFiles(shared)
    await p.getByLabel('存入位置').selectOption('2')
    await p.getByText('存入 03', { exact: true }).click()
    await p.getByText(/已存入 03/).waitFor()
    await p.getByText('从这里继续', { exact: true }).click()
  } else await p.locator('.slot').first().click()
  await p.waitForFunction(
    () => document.querySelector('.shot-layer')?.dataset.art !== 'title' && document.querySelector('.words'),
  )
  return p
}
async function snap(p, name) {
  if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.png' })
}
try {
  for (let attempt = 0; attempt < 50; attempt++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await wait(80)
  }
  if (screenshots) await mkdir(screenshots, { recursive: true })
  const viewportSizes = [
    [320, 568],
    [360, 640],
    [390, 844],
    [768, 1024],
    [720, 720],
    [568, 320],
    [667, 375],
    [1024, 768],
    [1280, 720],
    [1920, 810],
  ]
  for (const lap of [1, 2]) {
    const mark = { c: 15, i: lap === 1 ? 95 : 194, lap }
    const p = await slot(mark)
    const button = (name) => p.getByRole('button', { name, exact: true })
    const tap = (name) => button(name).click()
    await p.keyboard.press('ArrowRight')
    await p.locator('.closing').waitFor()
    assert.equal(await p.locator('.closing h2').innerText(), lap === 1 ? '雨的另一端' : '七点见')
    assert.equal(
      await p.locator('.closing small').first().textContent(),
      lap === 1 ? 'Normal End' : 'True End',
    )
    assert.equal(await p.locator('.end-song').innerText(), lap === 1 ? '第九箱的星光' : '等我')
    await p.evaluate(() => document.fonts.ready)
    for (const [width, height] of viewportSizes) {
      await p.setViewportSize({ width, height })
      await p.waitForFunction(
        () =>
          document.querySelector('#backdrop .shot-layer:last-child')?.hasAttribute('data-portrait') ===
          innerWidth <= innerHeight,
      )
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      const missed = await p.locator('.end-card button,.end-card h2,.end-song').evaluateAll((rows) =>
        rows
          .filter((el) => {
            const { x, y, right, bottom } = el.getBoundingClientRect()
            return x < -0.5 || y < -0.5 || right > innerWidth + 0.5 || bottom > innerHeight + 0.5
          })
          .map((el) => el.innerText),
      )
      await snap(p, 'last-' + lap + '-' + width)
      assert.deepEqual(missed, [], lap + ' ' + width + ' ' + JSON.stringify(missed))
      await tap('看尾图')
      await p.locator('.bare-end').waitFor()
      assert.equal(await p.locator('.closing').evaluate((el) => getComputedStyle(el).backgroundImage), 'none')
      assert.equal(
        await p
          .locator('.photo')
          .last()
          .evaluate((el) => getComputedStyle(el).objectFit),
        'contain',
      )
      await snap(p, 'bare-' + lap + '-' + width)
      if (width === 320) await p.locator('.bare-end').click()
      else await p.keyboard.press('Escape')
      await button('看尾图').waitFor()
      if ([320, 667, 1280].includes(width)) {
        await tap('制作与许可')
        const dialog = p.getByRole('dialog')
        assert.match(await dialog.innerText(), /ZipZipPipe/)
        await snap(p, 'credits-' + lap + '-' + width)
        await p.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        await tap('那行字')
        const text = await dialog.innerText()
        assert.ok(
          text.includes(model.sample) &&
            text.includes('「' + model.prompt + '」') &&
            !text.includes(newer.sample),
          text,
        )
        await snap(p, 'letter-' + lap + '-' + width)
        const [file] = await Promise.all([
          p.waitForEvent('download'),
          dialog.getByText(/带走这晚的模型/).click(),
        ])
        assert.equal(file.suggestedFilename(), 'raintrain.py')
        assert.equal(await readFile(await file.path(), 'utf8'), model.note)
        await tap('合上')
        await dialog.waitFor({ state: 'hidden' })
      }
    }
    await p.keyboard.press('h')
    await p.locator('.bare-end').waitFor()
    await p.keyboard.press('h')
    await tap(lap === 1 ? '重逢之夜' : '返回标题')
    await p.locator(lap === 1 ? '#stage[data-line="0.0"]' : '.routes').waitFor()
    await p.close()

    // An imported position must not read an unrelated local training note.
    const sender = await slot(mark)
    await sender.getByText('读档', { exact: true }).click()
    await sender.getByText('导出存档', { exact: true }).click()
    const [packet] = await Promise.all([
      sender.waitForEvent('download'),
      sender.getByText('下载单个存档', { exact: true }).click(),
    ])
    const path = await packet.path()
    const slotData = JSON.parse(await readFile(path, 'utf8')).slot
    assert.ok(!('model' in slotData))
    assert.deepEqual(slotData.mark, mark)
    const friend = await slot({ c: 1, i: 5, lap: 1 }, true, path)
    await sender.close()
    await friend.keyboard.press('ArrowRight')
    await friend.locator('.closing').waitFor()
    assert.equal(await friend.getByText('那行字', { exact: true }).count(), 0)
    await friend.close()
  }
  for (const own of [true, false]) {
    const p = await slot({ c: 14, i: 187, lap: 1 }, own)
    const crt = await p.locator('.crt').innerText()
    assert.equal(crt.includes(model.sample), own, crt)
    assert.ok(!crt.includes(newer.sample))
    await snap(p, 'shutdown-' + own)
    await p.close()
  }
  // Raising the light is optional. Pointer drag, click and keys must all
  // advance exactly one line, without treating a gesture as a choice.
  for (const [c, i, lap, act] of [
    [2, 124, 1, '把纸袋挪到膝上'],
    [2, 187, 1, '替她留座'],
    [4, 4, 1, '改掉这两个字'],
    [4, 15, 1, '接过纸条'],
    [4, 64, 1, '按下快门'],
    [4, 65, 1, '再拍一张'],
    [4, 66, 1, '最后一张'],
    [4, 124, 1, '把纸签挪开'],
    [4, 272, 1, '接住海灯'],
    [4, 294, 1, '举起手'],
    [15, 88, 1, '捎一句话'],
    [15, 46, 2, '握住她的手'],
    [15, 143, 2, '举起手'],
    [15, 187, 2, '举起手'],
    [15, 192, 2, '等她说完'],
  ]) {
    const p = await slot({ c, i, lap })
    await p.setViewportSize({ width: 390, height: 844 })
    const button = p.getByRole('button', { name: act })
    await button.waitFor()
    await snap(p, 'act-' + lap + '-' + i)
    if (act === '举起手' || act === '接住海灯') {
      const { x, y, width, height } = await button.boundingBox()
      const a = x + width / 2,
        b = y + height / 2
      await p.mouse.move(a, b)
      await p.mouse.down()
      await p.mouse.move(a, b - 65, { steps: 4 })
      assert.ok(await button.evaluate((e) => parseFloat(e.style.getPropertyValue('--raise')) > 55))
      await p.mouse.up()
    } else await button.click()
    await p.locator('#stage[data-line="' + c + '.' + (i + 1) + '"]').waitFor()
    await p.keyboard.press('ArrowLeft')
    await button.waitFor()
    await p.keyboard.press('Enter')
    await p.locator('#stage[data-line="' + c + '.' + (i + 1) + '"]').waitFor()
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    'Both end cards at 10 sizes, artwork view, credits, exact per-slot downloads, shared slots, last CRT and gesture cut-ins OK.',
  )
} finally {
  server.kill()
  await browser.close()
}
