// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, at, next, check, errors, close } = await sceneTools(
  process.env.WINDOW_PORT || 4808,
  process.env.WINDOW_URL,
  process.env.WINDOW_SHOTS,
)
const start = (i) => restore({ c: 5, i, lap: 1 })
const ink = '.preserve-name > span'
const bodyText = async (p) => (await p.locator(ink).textContent()).replace(/[　\n]/g, '')
try {
  const clock = await start(225)
  await check(clock, 'hold', '.backing-up', true)
  assert.equal(await bodyText(clock), '正在备份98%')
  await next(clock, 226, 5)
  await clock.locator('.backing-up').filter({ hasText: '完成' }).waitFor()
  assert.equal(await bodyText(clock), '备份完成100%')
  await clock.close()
  const p = await start(279)
  await p.locator('.shot-layer[data-art=peekingglass]').waitFor()
  await next(p, 280, 5)
  await p.locator('.shot-layer[data-art=tipoff]').waitFor()
  for (let i = 281; i <= 283; i++) await next(p, i, 5)
  await p.locator('.shot-layer[data-art=hushletter]').waitFor()
  assert.equal(await bodyText(p), '久疏问候。')
  await next(p, 284, 5)
  await p.locator(ink).filter({ hasText: '想念那碗汤' }).waitFor()
  assert.doesNotMatch(await bodyText(p), /也想念/)
  await next(p, 285, 5)
  await p.locator('.last-four').filter({ hasText: '也想念你' }).waitFor()
  assert.equal(await p.locator('.extra-slip').count(), 0)
  await check(p, 'four', ink, true)
  for (let i = 286; i <= 290; i++) await next(p, i, 5)
  await p.locator('.extra-slip').waitFor()
  assert.equal((await p.locator('.extra-slip').textContent()).trim(), '')
  await next(p, 291, 5)
  await p.locator('.extra-slip').filter({ hasText: '不用急着回' }).waitFor()
  assert.equal(
    await bodyText(p),
    '久疏问候。离上一次见到你，已经过了足足两分钟。窗外很凉，我想念那碗汤。也想念你。这句话，不用急着回。',
  )
  await check(p, 'slip', '.extra-slip', true)
  await p.keyboard.press('ArrowLeft')
  await at(p, 290, 5)
  await p.locator('.extra-slip').filter({ hasText: '不用急着回' }).waitFor({ state: 'detached' })
  await next(p, 291, 5)
  await next(p, 292, 5)
  await p.locator('.shot-layer[data-art=waitinghands]').waitFor()
  let here = 292
  for (const [i, art] of [
    [294, 'aboutto'],
    [295, 'taptoe'],
    [297, 'asksfirst'],
    [305, 'tomyheart'],
    [310, 'lightup'],
  ]) {
    while (here < i) await next(p, ++here, 5)
    await p.locator('.shot-layer[data-art=' + art + ']').waitFor()
  }
  await p.close()
  const train = await start(311)
  assert.equal(await train.locator('.messages .bubble').count(), 1)
  assert(!(await train.locator('.messages').innerText()).includes('计数器'))
  await next(train, 312, 5)
  await next(train, 313, 5)
  const pair = train.locator('.messages .bubble')
  assert.deepEqual(await pair.allTextContents(), ['晚安啦。', '请勿转交计数器。'])
  await next(train, 314, 5)
  await train.locator('.messages').waitFor({ state: 'detached' })
  await train.locator('.shot-layer[data-art=nighttrain]').waitFor()
  await train.close()
  assert.deepEqual(errors, [])
  console.log('Held note, hidden last four characters, postscript, railway text and rewind are in sync.')
} finally {
  await close()
}
