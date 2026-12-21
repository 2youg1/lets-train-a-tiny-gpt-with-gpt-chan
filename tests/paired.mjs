// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, next, errors, close } = await sceneTools(
  process.env.PAIRED_PORT || 4841,
  process.env.PAIRED_URL,
  process.env.PAIRED_SHOTS,
)
const board = '.exam-paper .scale-sheet',
  display = '[data-ink=run-logs] svg',
  paper = '[data-ink=two-cards] svg'
async function choose(p, n, match) {
  await p.locator(board).getByRole('button', { name: n, exact: true }).click()
  await p.locator(board).filter({ hasText: match }).waitFor()
}
try {
  const p = await restore({ c: 13, i: 150, lap: 1 })
  const art = {
    150: 'packedbynight',
    151: 'tooembarrassing',
    155: 'incarryon',
    159: 'threeseconds',
    163: 'cherrypicking',
    170: 'equalchance',
    180: 'hidethepraise',
    192: 'notatomorrow',
    203: 'tenthinfog',
  }
  for (let i = 150; i <= 206; i++) {
    if (i > 150) await next(p, i, 13)
    if (art[i]) {
      await p.locator('.shot-layer[data-art=' + art[i] + '] img').waitFor()
      await check(p, art[i], '.dialogue', true)
    }
    if (i === 158 || i === 161 || i === 166) {
      await p.locator(display).waitFor()
      assert.equal(await p.locator(display + ' [data-deleted]').count(), i === 158 ? 0 : 1)
      if (i !== 158)
        await p
          .locator(display + ' [data-deleted=' + String(i < 166) + ']')
          .filter({ hasText: '140 秒' })
          .waitFor()
      await check(p, 'deleted' + i, display, true)
    }
    if (i === 177) {
      await p.locator(display).filter({ hasText: '130 秒' }).waitFor()
      await check(p, 'start', display, true)
    }
    if (i === 181) await check(p, 'cards', paper, true)
    if (i === 184) await choose(p, '减均值', '−20')
    if (i === 185) {
      await check(p, 'degrees', board, true)
      await choose(p, '平方', '400')
      await choose(p, '开方', '28.28')
      await check(p, 'dispersion', board, true)
    }
    if (i === 187) {
      await choose(p, '16 对', '0.50 秒')
      await check(p, 'stderr', board, true)
    }
    if (i === 188) {
      await p.locator(display + ' [data-open=true]').waitFor()
      await check(p, 'extent', display, true)
      // The pilot worksheet is inserted here; old saves keep 189 as the
      // return to the computer.
      for (let j = 302; j <= 347; j++) await next(p, j, 13)
    }
    if (i === 189) {
      await choose(p, '一倍', '左端到 0.72 秒')
      await choose(p, '两倍', '左端到 0.04 秒')
      await choose(p, '三倍', '左端到 −0.63 秒')
      await check(p, 'amount', board)
    }
    if (i === 190) {
      await p.locator(board).filter({ hasText: '选哪一列' }).waitFor()
      assert.equal(await p.locator(board + ' [data-critical]').count(), 0)
      for (const [level, score, tail] of [
        ['90%', '2.132', '5%'],
        ['99%', '4.604', '0.5%'],
        ['95%', '2.776', '2.5%'],
      ]) {
        await choose(p, level, '每侧留 ' + tail)
        await p
          .locator(board + ' [data-critical]')
          .filter({ hasText: score })
          .waitFor()
      }
      await check(p, 'lookup', board)
    }
    if (i === 191) {
      await p.locator(display).filter({ hasText: '2.776' }).waitFor({ state: 'attached' })
      await choose(p, '查 t 表', '自由度四')
      await choose(p, '算长度', '每边约 1.88 秒')
      await check(p, 'width', board)
      await choose(p, '看两端', '−0.48')
      await p.locator(board).filter({ hasText: '3.28' }).waitFor()
      await check(p, 'bothEnds', board)
    }
    if (i === 194) {
      for (const [n, ct] of [
        ['第一批', 96],
        ['第二批', 95],
        ['第三批', 94],
        ['第四批', 95],
      ]) {
        await choose(p, n, ct + ' / 100')
        assert.equal(await p.locator(board + ' [data-hit=true]').count(), ct)
        assert.equal(await p.locator(board + ' [data-hit=false]').count(), 100 - ct)
      }
      await check(p, 'coverage', board, true)
    }
    if (i === 196) {
      await p.locator(display).filter({ hasText: '95 / 100' }).waitFor({ state: 'attached' })
      await p.locator(board).filter({ hasText: '95 / 100' }).waitFor()
    }
    if (i === 198) {
      await p.locator(display + ' .axis-pencil').waitFor()
      await check(p, 'zero', display, true)
    }
    if (i === 199) {
      await p.locator(display).filter({ hasText: '4.28' }).waitFor({ state: 'attached' })
      await check(p, 'side', board, true)
      await choose(p, '都在左边', '−4.28')
      await choose(p, '试跑', '−0.48')
      await check(p, 'unclear', board, true)
    }
    if (i === 206) await check(p, 'again', '.decision', true)
  }
  await p.close()
  const q = await restore({ c: 13, i: 207, lap: 1 })
  await q.locator(display).filter({ hasText: '2.44' }).waitFor()
  await check(q, 'done', display, true)
  for (let i = 208; i <= 214; i++) {
    await next(q, i, 13)
    if (i === 208) await check(q, 'tea', '.dialogue', true)
    if (i >= 210 && i <= 213) {
      const expected = ['0.2593', '0.2593', '0.0237', '0.0024'][i - 210]
      await q.locator(board).filter({ hasText: expected }).waitFor()
      await q.locator(display).filter({ hasText: expected }).waitFor({ state: 'attached' })
    }
    if (i === 210) {
      await q.locator(board).filter({ hasText: '0.2593' }).waitFor()
      await choose(q, '收紧', '0.0237')
      await choose(q, '更集中', '0.0024')
      await check(q, 'loss', board, true)
    }
  }
  await q.close()
  assert.deepEqual(errors, [])
  console.log(
    'Two books, the missing run, dispersion, t intervals, 400 coverage trials, direction, ten new pairs and three p values checked.',
  )
} finally {
  await close()
}
