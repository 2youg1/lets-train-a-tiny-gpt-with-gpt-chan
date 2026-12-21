// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'

const shots = process.env.WORD_SHOTS
const { restore, close, errors, at } = await sceneTools(4853, process.env.WORD_URL, shots)
let trials = 0
try {
  const p = await restore({ c: 4, i: 260, lap: 1 })
  const shot = async (name) => {
    if (shots) await p.screenshot({ path: shots + '/' + name + '-' + p.viewportSize().width + '.png' })
  }
  const pause = () =>
    p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))))
  const size = async (width, height) => {
    await p.setViewportSize({ width, height })
    await pause()
  }
  const search = p.getByRole('searchbox', { name: '搜索术语' })
  const first = p.locator('.term-list article').first()
  const inspect = async (label) => {
    const failures = await p.locator('.glossary').evaluate((box) => {
      const bad = []
      for (const el of [
        box,
        ...box.querySelectorAll('.term-list,.term-search,.term-figure,.term-links'),
        box.closest('.panel'),
      ]) {
        if (el.scrollWidth - el.clientWidth > 1) bad.push([el.className, el.scrollWidth, el.clientWidth])
        if (el === box && el.scrollHeight - el.clientHeight > 2)
          bad.push(['overflow', el.scrollHeight, el.clientHeight])
        if (el.classList.contains('term-list') && el.clientHeight < 85)
          bad.push(['too short', el.clientHeight])
      }
      for (const svg of box.querySelectorAll('.word-paper svg')) {
        const vb = svg.viewBox.baseVal
        for (const t of svg.querySelectorAll('text')) {
          const r = t.getBoundingClientRect(),
            s = svg.getBoundingClientRect()
          if (r.x < s.x - 1 || r.right > s.right + 1 || r.y < s.y - 1 || r.bottom > s.bottom + 1)
            bad.push([
              t.textContent,
              vb.width,
              vb.height,
              Math.floor(r.x - s.x),
              Math.floor(r.right - s.right),
              Math.floor(r.bottom - s.bottom),
            ])
        }
      }
      return bad.slice(0, 4)
    })
    if (failures.length) errors.push([label, p.viewportSize(), failures])
  }
  await p.keyboard.press('d')
  await search.waitFor()
  assert.match(await p.locator('.term-near').innerText(), /这一句[\s\S]*旋转位置编码/)
  assert.equal(await first.getAttribute('data-term'), '旋转位置编码')
  const items = await p
    .locator('article:has(.term-illustrate)')
    .evaluateAll((es) => es.map((e) => e.dataset.term))
  assert.equal(new Set(items).size, items.length)
  assert(items.length >= 51)
  const chosen = {
    线性整流函数: 'relu',
    字节对编码: 'bpe',
    第九十五百分位: 'queue',
    旋转位置编码: 'rope',
    临界值: 'crit',
    '显著性检验的 p 值': 'value',
    候选分数: 'scores',
    消融实验: 'ablate',
    分页注意力: 'page',
    微平均: 'micro',
    推测解码: 'draft',
    矩阵迭代: 'muon',
    关键路径: 'time',
    分片归约: 'scatter',
    在末尾添加: 'append',
    混合精度: 'word',
    首词元延迟: 'tick',
  }
  const sizes = [
    [320, 568],
    [390, 844],
    [568, 320],
    [1280, 720],
  ]
  for (const [w, h] of sizes) {
    await size(w, h)
    await inspect('in context')
    await shot('context')
  }
  await p.locator('.term-near button').first().click()
  assert.equal(await search.inputValue(), '旋转位置编码')
  await search.fill('NotInTheBook180')
  await p.getByText('还没找到这个词。', { exact: false }).waitFor()
  for (const term of items) {
    await size(390, 844)
    await search.fill(term)
    assert.equal(await first.getAttribute('data-term'), term)
    await first.locator('.term-illustrate').click()
    await pause()
    const fig = first.locator('.term-figure')
    if (term === '旋转位置编码') {
      await fig.getByText('都往前拨两格').click()
      assert.match(await fig.locator('output').innerText(), /90°/)
      await fig.getByText('只拨蓝针', { exact: true }).click()
      assert.match(await fig.locator('output').innerText(), /120°/)
      trials += 2
    } else {
      const options = fig.locator('.term-keys button')
      const count = await options.count()
      assert(count >= 2)
      for (let k = 0; k < count; k++) {
        await options.nth(k).click()
        await fig.locator('button[aria-pressed=true]').waitFor()
        assert.equal(await options.nth(k).getAttribute('aria-pressed'), 'true')
        assert((await fig.locator('.term-reading').innerText()).trim().length > 0)
        await inspect(term + k)
        trials++
      }
    }
    for (const [w, h] of sizes) {
      await size(w, h)
      await inspect(term)
      if (chosen[term]) await shot(chosen[term])
    }
    await first.locator('.term-illustrate').click()
    assert.equal(await p.locator('.term-figure').count(), 0)
    if (trials % 10 < 4) console.log(term, trials, errors.length)
  }
  for (const [w, h] of sizes) {
    await size(w, h)
    await search.fill('kV')
    await p.locator('[data-term="键值缓存"] .term-practice').click()
    const lab = p.locator('.panel[data-page=lab]')
    const lamp = lab.getByRole('button', { name: '灯', exact: true })
    await lamp.click()
    assert.equal(await lamp.getAttribute('aria-pressed'), 'true')
    await p.keyboard.press('d')
    await search.waitFor()
    assert.equal(await first.getAttribute('data-term'), '键值缓存')
    assert.equal(await p.locator('.st-lab').isVisible(), false)
    await inspect('lab')
    await shot('lab')
    await search.click()
    await p.keyboard.type('decoder')
    assert.equal(await search.inputValue(), 'decoder')
    assert.equal(await first.getAttribute('data-term'), '解码器')
    await p.keyboard.press('Escape')
    await lamp.waitFor()
    assert.equal(await lamp.getAttribute('aria-pressed'), 'true')
    await pause()
    assert(await lamp.evaluate((el) => el === document.activeElement))
    await p.locator('.lab-lookup').click()
    await first.locator('.term-illustrate').click()
    await p.locator('.term-keys button').last().click()
    await shot('using')
    await p.locator('.lab-lookup').click()
    assert.equal(await lamp.getAttribute('aria-pressed'), 'true')
    await p.keyboard.press('Escape')
    await p.locator('.panel[data-page=library]').waitFor()
    assert.equal(await search.inputValue(), 'kV')
  }
  await p.keyboard.press('Escape')
  await p.locator('.panel').waitFor({ state: 'hidden' })
  await at(p, 260, 4)
  assert.equal(errors.length, 0)
  console.log(
    items.length,
    'interactive definitions,',
    trials,
    'settings, four widths, in-lab lookup and return OK',
  )
} finally {
  await close()
}
