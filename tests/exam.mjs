// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.EXAM_PORT || 4839,
  process.env.EXAM_URL,
  process.env.EXAM_SHOTS,
)
const board = '.exam-paper .scale-sheet'
const screen = '[data-ink=study-pc] svg'
const ink = '[data-ink=exam-a] svg'
const art = (p, id) => p.locator('.shot-layer[data-art=' + id + '] img').waitFor()
const slide = (p, text) => p.locator(board).filter({ hasText: text }).waitFor()
async function choose(p, name, text) {
  await p.locator(board).getByRole('button', { name, exact: true }).click()
  await slide(p, text)
}
try {
  const p = await restore({ c: 13, i: 40, lap: 1 })
  await art(p, 'oldcommuter')
  for (let i = 41; i <= 94; i++) {
    await next(p, i, 13)
    if (i === 42) {
      await p.locator(screen).filter({ hasText: '100%' }).waitFor()
      await check(p, 'old', screen, true)
    }
    if (i === 44 || i === 47) {
      await p.locator(ink).waitFor()
      assert.equal(await p.locator(ink + ' [data-question]').count(), 0)
      await check(p, 'text' + i, '.dialogue', true)
    }
    if (i >= 49 && i <= 51) {
      const rows = p.locator(ink + ' [data-question]')
      assert.equal(await rows.count(), 3)
      assert.equal(await rows.filter({ hasText: '22:00' }).count(), 3)
      assert.equal(await p.locator(ink + ' [data-question="' + (i - 48) + '"] ellipse').count(), 1)
      if (i === 50) await check(p, 'three', ink, true)
    }
    if (i === 53) {
      await art(p, 'doorbellrang')
      await check(p, 'front', '.dialogue', true)
    }
    if (i === 56) {
      await art(p, 'whichline')
      await check(p, 'table', '.dialogue', true)
    }
    if (i === 60) {
      await slide(p, '只背旧时刻')
      const memory = p.locator(board + ' [data-mode=memorized]')
      assert.match(await memory.textContent(), /100 \/ 100/)
      await choose(p, '暑期表', '22:30')
      assert.match(await memory.textContent(), /22:000 \/ 100/)
      await choose(p, '换了城市', '23:07')
      await check(p, 'change', board, true)
    }
    if (i === 64) {
      await p.locator(screen).filter({ hasText: '我想知道' }).waitFor()
      await check(p, 'fill', screen, true)
    }
    if (i === 68) {
      await art(p, 'threedayslong')
      await check(p, 'meeting', '.dialogue', true)
    }
    if (i === 72) {
      await p.locator(ink).filter({ hasText: 'Baseline' }).waitFor()
      await check(p, 'terms', ink, true)
    }
    if (i === 75) {
      await slide(p, '白鹭两头')
      assert.equal(await p.locator(board + ' [data-cross=true]').count(), 1)
      await check(p, 'across', board, true)
      await choose(p, '留白鹭', '新问题')
      assert.equal(await p.locator(board + ' [data-cross=true]').count(), 0)
      assert.equal(await p.locator(board + ' [data-place=held]').count(), 3)
      await choose(p, '留舟山', '译文也')
      assert.equal(await p.locator(board + ' [data-place=held]').count(), 2)
    }
    if (i === 82) await art(p, 'othercity')
    if (i === 89) {
      await slide(p, '问号')
      assert.equal(await p.locator(board + ' [data-asof=no]').count(), 2)
      await check(p, 'features', board, true)
      await choose(p, '事后核对', '22:00')
      await check(p, 'after', board, true)
      await choose(p, '分月份', '前四个月')
      await check(p, 'months', board, true)
    }
    if (i === 94) await check(p, 'leak', '.decision', true)
  }
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'A perfect paper, 3 questions, alternate timetable, sources, two time cuts and lab entrance checked.',
  )
} finally {
  await close()
}
