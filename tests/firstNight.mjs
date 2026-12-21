// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const dir = process.env.WELCOME_SHOTS
const { restore, at, next, errors, close } = await sceneTools(
  process.env.WELCOME_PORT || 4952,
  process.env.WELCOME_URL,
  dir,
)
const start = async (i, lap = 1) => restore({ c: 0, i, lap })
const step = (p, i) => next(p, i, 0)
const snap = async (p, name) => {
  if (!dir) return
  await p.screenshot({ path: dir + '/' + name + '.png' })
}
const art = async (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
const button = (p, name) => p.getByRole('button', { name, exact: true })
async function messages(p, cues) {
  const screen = p.locator('[data-ink=first-mobile] svg')
  await screen.locator('[data-cue="' + cues.at(-1)[0] + '"]').waitFor()
  assert.deepEqual(
    await screen
      .locator('g[data-cue]')
      .evaluateAll((ns) => ns.map((n) => [Number(n.dataset.cue), n.textContent])),
    cues,
  )
  assert.equal(await p.locator('.message-frame').count(), 0)
  await p.keyboard.press('z')
  const reader = p.locator('.clear-page')
  await reader.waitFor()
  assert.deepEqual(
    await reader.locator('dd').allTextContents(),
    cues.map((row) => row[1]),
  )
  await p.keyboard.press('Escape')
  await reader.waitFor({ state: 'detached' })
}
try {
  const p = await start(40)
  for (let i = 41; i <= 51; i++) {
    await step(p, i)
    if (i === 41) await art(p, 'pourathread')
    if (i === 42) await art(p, 'towel')
    if (i === 46) await art(p, 'coldfingertips')
    if (i === 47)
      await messages(p, [
        [4, '我想回家。'],
        [5, '你好！有什么可以帮你的吗？'],
      ])
  }
  await p.close()
  for (const method of ['walk', 'reduce', 'demo']) {
    const q = await start(82)
    if (method !== 'walk') {
      await q.emulateMedia({ reducedMotion: 'reduce' })
      await q.setViewportSize({ width: 320, height: 568 })
    }
    const tape = q.locator('.crt .letterpress')
    const hit = (name) => button(q, name).click()
    const output = () => q.locator('.tape-registers b').textContent()
    for (let i = 82; i <= 87; i++) {
      if (i > 82) await step(q, i)
      assert.equal(await tape.textContent(), '明······')
    }
    await q.locator('.decision button').first().click()
    await q.locator('.tape-lab').waitFor()
    assert.equal(await output(), '""')
    await hit('接在末尾')
    assert.equal(await output(), '"明"')
    await hit('接在末尾')
    assert.equal(await output(), '？')
    assert.equal(await q.locator('.tape-registers em').textContent(), '"还"')
    await snap(q, 'third-' + method)
    if (method === 'demo') await hit('请她示范')
    else {
      for (const [word, feedback] of [
        ['还', /在 ch 里/],
        ['明天还', /还没/],
      ]) {
        await hit(word)
        assert.match(await q.locator('.tape-ask output').innerText(), feedback)
        assert(await button(q, '接在末尾').isDisabled())
        await hit('检查结果')
        assert.match(await q.locator('.fl-feedback').innerText(), feedback)
      }
      await hit('明天')
      assert.equal(await output(), '"明天"')
      await hit('接在末尾')
      await hit('接在开头')
      const mistake = q.locator('.tape-wrong')
      assert.match(await mistake.innerText(), /第 4 轮.*ch \+ message/)
      await hit('播完剩下的')
      await q.locator('.tape-past').waitFor()
      await button(q, '检查结果').click({ trial: true })
      assert.equal(await output(), '"会明天还下雨吗"')
      assert.match(await mistake.textContent(), /「会明天还」/)
      await snap(q, 'wrong-' + method)
      await hit('检查结果')
      assert.match(await q.locator('.fl-feedback').innerText(), /会.*前面/)
      for (let j = 0; j < 5; j++) await hit('退一格')
      assert.equal(await output(), '？')
      assert(await button(q, '接在末尾').isDisabled())
      await hit('明天')
      await hit('接在末尾')
      await hit('播完剩下的')
      await q.locator('.tape-past').waitFor()
    }
    await hit('检查结果')
    assert.equal(await q.locator('.fl-result strong').innerText(), '明天还会下雨吗')
    await hit('收进手账')
    await at(q, 88, 0)
    assert.equal(await tape.textContent(), '明天还会下雨吗')
    await step(q, 89)
    await q.waitForFunction(() =>
      JSON.parse(localStorage.getItem('raintrain-v1')).codes?.loop?.includes('message = message + ch'),
    )
    await q.close()
  }
  const r = await start(161, 2)
  await r.setViewportSize({ width: 390, height: 844 })
  for (let i = 162; i <= 177; i++) {
    await step(r, i)
    if (i === 162) await art(r, 'gatheredrain')
    if (i === 166) await art(r, 'alreadyseated')
    if (i >= 171 && i <= 173) {
      const sheet = r.locator('[data-ink=tea-route] svg')
      await sheet
        .filter({ hasText: i === 171 ? '十六级' : i === 172 ? '三个插座都能用。' : '记得吃饭再来。' })
        .waitFor()
      const seen = await sheet.textContent()
      assert.equal(seen.includes('吃饭'), i === 173)
      assert.equal(seen.includes('樟树'), i === 171)
      await r.keyboard.press('z')
      const reader = r.locator('.clear-page')
      const text = await reader.innerText()
      assert.equal(text.includes('樟树'), i === 171)
      assert.equal(text.includes('记得吃饭再来'), i === 173)
      await r.keyboard.press('Escape')
      await reader.waitFor({ state: 'detached' })
    }
    if (i === 175) await messages(r, [[175, '我想回家。']])
    if (i === 176)
      await messages(r, [
        [175, '我想回家。'],
        [176, '好。明天见。'],
      ])
    if (i >= 171) await snap(r, 'train' + i)
  }
  await button(r, '回看').click()
  const line = r.locator('.history button').filter({ hasText: '好。明天见。' })
  assert.match(await line.innerText(), /按亮/)
  await r.locator('.history button').filter({ hasText: '连句号都没改' }).click()
  await at(r, 175, 0)
  await messages(r, [[175, '我想回家。']])
  await step(r, 176)
  await button(r, '回看').click()
  await line.click()
  await at(r, 176, 0)
  await messages(r, [
    [175, '我想回家。'],
    [176, '好。明天见。'],
  ])
  await r.close()
  assert.deepEqual(errors, [])
  console.log(
    'Tea, recharged phone, three ways through the tape, both wrong joins, map, paper reader, returned message and rewind OK.',
  )
} finally {
  await close()
}
