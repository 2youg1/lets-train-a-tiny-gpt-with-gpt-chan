// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { newTray, putBack, turnUp } from '../src/content/eveningDraw'
import { cue, say } from '../src/book'
import { printInk } from '../src/galleryPrint'
import { eveningSlips, terminal } from '../src/content/monitor'
import { closeTo } from '../src/content/glossary'

test('a fair shuffle gives each position six winds out of 24 paths, including after a wind', () => {
  const count = [0, 0, 0, 0]
  const held = turnUp(
    newTray(() => 0.99),
    2,
  )
  expect(held.wind).toBe(1)
  expect(turnUp(held, 2)).toBe(held)
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 3; b++)
      for (let c = 0; c < 2; c++) {
        const stream = [(a + 0.5) / 4, (b + 0.5) / 3, (c + 0.5) / 2]
        const returned = putBack(held, () => stream.shift()!)
        expect(returned.pile.slice().sort()).toEqual(eveningSlips.slice().sort())
        expect(putBack(returned)).toBe(returned)
        expect(turnUp(returned, -1)).toBe(returned)
        for (let j = 0; j < 4; j++) {
          const next = turnUp(returned, j)
          count[j] += Number(next.wind === 2)
          expect(next.draws).toBe(2)
          expect(next.recent[0]).toBe('风')
        }
      }
  expect(count).toEqual([6, 6, 6, 6])
  let onlyGoodnight = newTray(() => 0.99)
  for (let k = 0; k < 40; k++) onlyGoodnight = putBack(turnUp(onlyGoodnight, 0), () => 0.99)
  expect(onlyGoodnight.draws).toBe(40)
  expect(onlyGoodnight.wind).toBe(0)
  expect(onlyGoodnight.recent).toEqual(['安', '安', '安', '安'])
})
test('four paper slips are a fresh start on 晚, she picks out the wind by hand before following its row', () => {
  const m = (i: number) => ({ c: 1, i, lap: 1 as const })
  for (let i = 141; i <= 145; i++) {
    expect(terminal(m(i))).toBeUndefined()
    expect(cue(m(i)).art).toBe('drawatray')
    expect(printInk('drawatray', m(i))).toBe('closed')
    expect(closeTo(m(i)).items[0][0]).toBe('采样')
  }
  expect(terminal(m(140))?.at(-1)).toContain('3 / 4')
  expect(terminal(m(146))?.at(-1)).toBe('风 → ？')
  expect(say(m(146)).text).toContain('晚风')
  for (const [i, id] of [
    [101, 'tinyplate'],
    [103, 'sleevecake'],
    [104, 'paperstar'],
    [110, 'jam'],
    [111, 'redtoner'],
    [115, 'stillblank'],
    [126, 'lastfold'],
    [129, 'revealed'],
    [192, 'seconddrawer'],
    [222, 'silhouettes'],
    [267, 'threecopies'],
    [270, 'printstwo'],
    [271, 'blankclaim'],
  ] as const)
    expect(cue(m(i)).art).toBe(id)
})

test('the new row has no observations, a stop token is a possible successor and each option gets the same prior', () => {
  const m = (i: number) => ({ c: 1, i, lap: 1 as const })
  expect(terminal(m(148))).toEqual([
    '添上结束标记',
    '晚 → 安 → 终  × 3',
    '晚 → 风 → 终  × 1',
    '抽到「终」就停',
  ])
  expect(terminal(m(149))?.at(-1)).toContain('不能除')
  expect(terminal(m(150))?.at(-1)).toContain('1 / 5')
  for (const [i, key] of [
    [146, '二元模型'],
    [148, '结束标记'],
    [150, '加法平滑'],
    [255, '频数表'],
  ] as const)
    expect(closeTo(m(i)).items[0][0]).toBe(key)
})
