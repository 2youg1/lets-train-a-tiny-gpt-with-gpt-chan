// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const { restore, close, errors } = await sceneTools(4987)
try {
  const story = await restore({ c: 0, i: 0, lap: 1 })
  const p = await story.context().browser().newPage({ viewport: { width: 1280, height: 860 } })
  p.setDefaultTimeout(6000)
  p.on('pageerror', (error) => errors.push(error.message))
  const tap = (text) => p.getByText(text, { exact: true }).first().click()
  const field = (name) => p.getByLabel(name, { exact: true })
  const open = async () => {
    await tap('系统设置')
    await tap('字体与排版')
  }
  const style = (selector) => p.locator(selector).first().evaluate((el) => {
    const { fontFamily, fontSize, lineHeight, fontVariantLigatures } = getComputedStyle(el)
    return [fontFamily, fontSize, lineHeight, fontVariantLigatures]
  })
  await p.goto(story.url())
  await story.close()
  await p.evaluate(() => {
    window.fontCalls = 0
    window.queryLocalFonts = async () => {
      if (++window.fontCalls === 1) throw new DOMException('Denied', 'NotAllowedError')
      return [{ family: 'A Local Font' }, { family: 'A Local Font' }, { family: 'Second Face' }]
    }
  })
  await open()
  assert.equal(await p.evaluate(() => window.fontCalls), 0)
  assert.match((await style('.font-sample pre'))[0], /^"Sarasa Mono SC"/)
  assert.equal((await style('.font-sample pre'))[3], 'none')
  const widths = await p.evaluate(async () => {
    const font = '20px "Sarasa Mono SC"'
    const faces = await document.fonts.load(font, '等宽0')
    const c = document.createElement('canvas').getContext('2d')
    c.font = font
    return [faces.length, ...['i', 'W', '中'].map((s) => c.measureText(s).width)]
  })
  assert.equal(widths[0], 1)
  assert.equal(widths[1], widths[2])
  assert(Math.abs(widths[3] - 2 * widths[1]) < 0.01)
  await tap('读取本机字体')
  await p.getByText(/未能读取/).waitFor()
  await tap('读取本机字体')
  await p.getByText(/已找到 2 种/).waitFor()
  assert.equal(await p.locator('#local-fonts option').count(), 2)
  await field('界面字体').selectOption('sans-serif')
  assert.match((await style('.dialogue-sample'))[0], /^sans-serif/)
  await field('正文字体').selectOption('serif')
  await field('代码字体').selectOption('custom:')
  const stack = field('代码字体自定义字体栈')
  await stack.pressSequentially('A Local Font, monospace')
  await field('代码字号').press('ArrowRight')
  await field('代码行高').press('ArrowRight')
  await tap('编程连字')
  assert.match((await style('.dialogue-sample'))[0], /^serif/)
  const sample = await style('.font-sample pre')
  assert.match(sample[0], /^"A Local Font", monospace/)
  assert.deepEqual(sample.slice(1), ['15px', '25.5px', 'normal'])
  for (const [width, height] of [[320, 568], [568, 320], [390, 844], [1280, 860]]) {
    await p.setViewportSize({ width, height })
    assert(await p.locator('.panel-body').evaluate((el) => el.scrollWidth <= el.clientWidth + 1), 'overflow ' + width)
  }
  await p.waitForFunction(() => localStorage.getItem('raintrain-v1')?.includes('"ligatures":true'))
  assert(!await p.evaluate(() => localStorage.getItem('raintrain-v1').includes('Second Face')))
  await p.reload()
  await tap('自由研究')
  await tap('Python 练习本')
  for (const [width, height] of [[1280, 860], [390, 844]]) {
    await p.setViewportSize({ width, height })
    assert.deepEqual(await style('.studio textarea'), sample)
    assert.deepEqual(await style('.studio-editor pre'), sample)
    await field('Python 练习本').fill('print("中文")\n'.repeat(60))
    await p.locator('.studio textarea').evaluate((el) => { el.scrollTop = el.scrollHeight })
    await p.waitForFunction(() => {
      const editor = document.querySelector('.studio textarea')
      return editor.scrollTop > 0 && editor.scrollTop === document.querySelector('.studio-editor pre').scrollTop
    })
  }
  await tap('我的 nanoGPT')
  await p.locator('.code-sheet pre').waitFor()
  assert.deepEqual(await style('.code-sheet pre'), sample)
  await p.keyboard.press('Escape')
  await p.evaluate(() => { window.queryLocalFonts = undefined })
  await open()
  await p.getByText(/此浏览器无法列出/).waitFor()
  assert.equal(await stack.inputValue(), 'A Local Font, monospace')
  await stack.fill('bad; color:red')
  await p.getByRole('alert').waitFor()
  assert.deepEqual(await style('.font-sample pre'), sample)
  await tap('恢复默认字体与排版')
  assert.equal(await field('代码字体').inputValue(), 'sarasa')
  assert.equal(await field('正文字体').inputValue(), 'follow')
  assert.equal(await field('代码字号').inputValue(), '14')
  assert.deepEqual(errors, [])
  console.log('Embedded CJK, local access, previews, persistence, editor and code sheet OK')
} finally {
  await close()
}
