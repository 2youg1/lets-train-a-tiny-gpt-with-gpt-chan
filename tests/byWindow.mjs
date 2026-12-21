// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, next, check, errors, close } = await sceneTools(
  process.env.POTS_PORT || 4815,
  process.env.POTS_URL,
  process.env.POTS_SHOTS,
)
const open = (i, lap = 1, c = 6) => restore({ c, i, lap })
const ink = '.preserve-name > .from-memory'
const art = async (p, id) => {
  await p.locator('.shot-layer[data-art=' + id + '] .photo').waitFor()
}
const sheet = async (p) => p.locator(ink).innerHTML()
try {
  const old = await open(28)
  const homework = await sheet(old)
  assert.match(homework, /往回走/)
  await old.close()
  const p = await open(284, 2)
  await art(p, 'notnow')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('.shot-layer[data-portrait=true] .photo[data-art=notnow]').waitFor()
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.locator('.shot-layer:not([data-portrait]) .photo[data-art=notnow]').waitFor()
  const shots = {
    286: 'unanswered',
    288: 'notnow',
    292: 'windsheets',
    293: 'recognize',
    295: 'handscircling',
    296: 'ringback',
    300: 'turnedcup',
    305: 'knock',
    306: 'sign',
    307: 'fromabove',
    309: 'stillworks',
    311: 'twochairs',
    315: 'nodonce',
    316: 'sky',
    318: 'handstars',
    321: 'monitor',
    324: 'myturnfirst',
    326: 'booksafe',
    327: 'starfile',
    329: 'monitor',
    333: 'windonce',
    334: 'windonce',
    335: 'memory',
    336: 'sketch',
    337: 'memory',
    338: 'doorstepagain',
    340: 'onvelvet',
    343: 'overcoat',
    345: 'aired',
    346: 'homeplate',
  }
  for (let i = 285; i <= 349; i++) {
    await next(p, i, 6)
    if (shots[i]) await art(p, shots[i])
    if (i === 321) assert.doesNotMatch(await p.locator('.model-vars').innerText(), /PyTorch/)
    if (i === 322) {
      await p.locator('.model-vars').filter({ hasText: 'PyTorch' }).waitFor()
      await check(p, 'twofiles', '.model-vars')
    }
    if (i === 334) {
      assert.equal(await p.locator('.shot-layer[data-art=memory]').count(), 0)
      await p.locator('.dialogue').click()
      await p.locator('.words').filter({ hasText: '发条' }).waitFor()
      await art(p, 'windonce')
    }
    if (i === 335 || i === 336) assert.equal(await sheet(p), homework)
    if (i === 336) await check(p, 'kettleagain', ink, true)
  }
  await p.close()
  const finale = await open(78, 2, 15)
  await art(finale, 'sketch')
  assert.equal(await sheet(finale), homework)
  await next(finale, 79, 15)
  await art(finale, 'memory')
  assert.equal(await sheet(finale), homework)
  await finale.close()
  assert.deepEqual(errors, [])
  console.log(
    'Tea, first night, stars and paper: 66 beats, winding key echo, and the same two hand-drawn pots at both ends of the story.',
  )
} finally {
  await close()
}
