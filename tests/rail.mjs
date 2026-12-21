// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.RAIL_PORT || 4832,
  process.env.RAIL_URL,
  process.env.RAIL_SHOTS,
)
const sheet = '[data-ink=onplatform] svg'
const turns = sheet + ' [data-sender]'
const draft = sheet + ' [data-writing]'
const get = (p, s) => p.locator(sheet).filter({ hasText: s }).waitFor()
const shot = (p, name) => p.locator('.shot-layer[data-art=' + name + '] img').waitFor()
try {
  const p = await restore({ c: 11, i: 197, lap: 1 })
  await shot(p, 'refilllight')
  await next(p, 198, 11)
  await p.locator(sheet).waitFor()
  for (let i = 199; i <= 203; i++) {
    await next(p, i, 11)
    const writing = i === 199 ? '那你呢？' : i === 201 ? '我还没有问你，想住在哪里。' : ''
    if (writing) await get(p, writing)
    else await p.locator(draft).waitFor({ state: 'detached' })
    assert.equal(await p.locator(turns).count(), 0)
    if (i === 201 || i === 203) await check(p, 'unsent' + i, sheet, true)
  }
  await get(p, '对方正在输入')
  await next(p, 204, 11)
  await shot(p, 'refilllight')
  await p.close()
  for (let index = 0; index < 3; index++) {
    const q = await restore({ c: 12, i: index === 0 ? 0 : 9, lap: 1 })
    if (index === 0) {
      for (let i = 1; i <= 9; i++) {
        await next(q, i, 12)
        if (i === 1) await get(q, '对方正在输入')
        if (i === 2) await get(q, '你想问我以后住哪里')
        if (i === 6) await check(q, 'chat', sheet, true)
        if (i === 8) await check(q, 'pause', sheet)
      }
      await check(q, 'choices', sheet, true)
      await check(q, 'buttons', '.decision')
    }
    await get(q, '还有别的吗')
    assert.equal(await q.locator('.message-frame').count(), 0)
    const btn = q.locator('.decision button').nth(index)
    const msg = (await btn.textContent()).trim()
    await btn.click()
    await q.locator('.byline').filter({ hasText: '终端 · GPT酱' }).waitFor()
    await get(q, msg)
    const reply = await q.locator('.words').getAttribute('aria-label')
    assert.equal(await q.locator(turns).last().textContent(), reply)
    assert.equal(await q.locator(turns).last().getAttribute('data-sender'), 'her')
    if (index === 0) await check(q, 'reply', sheet, true)
    await next(q, 10, 12)
    await get(q, '第九箱')
    if (index === 0) await check(q, 'new', sheet, true)
    if (index === 2) {
      for (let i = 11; i <= 17; i++) {
        await next(q, i, 12)
        if (i === 12) await get(q, '还有别的吗')
        if (i === 14) await shot(q, 'latetrain')
      }
      await shot(q, 'slowwalker')
      await check(q, 'behind', '.dialogue', true)
    }
    await q.close()
  }
  assert.deepEqual(errors, [])
  console.log('Two discarded drafts, three branches on one handset, second question and late train checked.')
} finally {
  await close()
}
