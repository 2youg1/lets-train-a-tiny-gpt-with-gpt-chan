// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { cue, following, route, say, tag, normalize, type Mark } from '../src/book'
import { singleSave, parseTransfer } from '../src/savefiles'
import { egret } from '../src/content/lost/egret'
import { critical5, trial, repeat, pilot } from '../src/content/paired'
import {
  levels,
  tTable,
  tails,
  steps,
  variance,
  subtotal,
  total,
  rest,
  guesses,
  correct,
  egretSteps,
} from '../src/content/egretMath'
import { closeTo, mentions, searchTerms } from '../src/content/glossary'
import { appearancesIn, openedLedger, witnesses } from '../src/content/replays'
import { printMark, printInk } from '../src/galleryPrint'
import { grade } from '../src/content/protocol'

test('a visitor at the keyboard, both laps: all five readings return to the same monitor and keep their own ink', () => {
  for (const lap of [1, 2] as const) {
    const bookmark = (i: number): Mark => ({ c: 13, i, lap })
    let m = following(bookmark(188))!
    expect(egret.lines).toHaveLength(46)
    const seen: Mark[] = []
    const keys = new Set<string>()
    for (const [offset, line] of egret.lines.entries()) {
      expect(m.i).toBe(302 + offset)
      expect(route.extra(m)?.episode).toBe(egret)
      expect(route.ordinal(m)).toBe(189 + offset)
      expect(say(m).text.length).toBeLessThanOrEqual(65)
      expect(cue(m).music).toBe(16)
      expect(cue(m).art === 'egretpad').toBe(egretSteps(offset))
      if (line.art) keys.add(line.art)
      const next = following(m)!
      const backup = parseTransfer(singleSave({ time: 777, mark: m, history: [bookmark(188), m] }))
      if (backup.kind !== 'page') throw Error()
      expect(tag(following(backup.slot.mark)!)).toBe(tag(next))
      seen.push(m)
      const journal = normalize({ read: seen.map(tag) })
      expect([...openedLedger(journal)]).toEqual([13])
      if (egretSteps(offset)) {
        const shots = witnesses(journal)(appearancesIn('egretpad', 0))
        const mark = printMark('egretpad', shots)!
        expect(mark.i).toBe(m.i)
        expect(printInk('egretpad', mark)).toBe(String(offset))
      }
      m = next
    }
    expect(keys.size).toBe(7)
    expect(m.i).toBe(189)
    expect(cue(m).art).toBe('indigoreport')
    expect(route.ordinal(m)).toBe(235)
    expect(following(m)?.i).toBe(190)
  }
})

test('the five-pair interval uses an unrounded standard error and a two-sided multiplier', () => {
  expect(pilot).toEqual([2, 3, -1, 2, 1])
  expect(rest).toEqual([2, 3, 2, 1])
  expect(total).toBe(7)
  expect(subtotal).toBe(8)
  expect(guesses[correct] + subtotal).toBe(total)
  expect(trial.residuals.reduce((x, y) => x + y, 0)).toBeCloseTo(0, 12)
  expect(trial.squares.map((x) => x.toFixed(2))).toEqual(['0.36', '2.56', '5.76', '0.36', '0.16'])
  expect(trial.ss).toBeCloseTo(9.2, 12)
  expect(variance).toBeCloseTo(2.3, 12)
  expect(steps[2][1]).toContain('1.52')
  expect(steps[3][1]).toContain('0.678')
  expect(trial.se).toBeCloseTo(Math.sqrt(2.3 / 5), 12)
  expect(trial.margin).toBeCloseTo(1.88, 2)
  expect(trial.lower).toBeLessThan(0)
  expect(repeat.lower).toBeGreaterThan(0)
  expect(tTable[1].cells[1]).toBe(critical5)
  // Independently integrate the t density with t = sqrt(df) tan(theta).
  // The normalizing factor cancels. Compare all nine rounded table cells.
  for (const { df, cells } of tTable) {
    function integral(top: number) {
      const n = 2000,
        delta = top / n
      let sum = 0
      for (let k = 0; k < n; k++) sum += Math.cos((k + 0.5) * delta) ** (df - 1)
      return sum * delta
    }
    const central = (t: number) => integral(Math.atan(t / Math.sqrt(df))) / integral(Math.PI / 2)
    cells.forEach((value, i) => {
      const goal = (100 - 2 * tails(levels[i])) / 100
      expect(central(value - 0.00051)).toBeLessThan(goal)
      expect(central(value + 0.00051)).toBeGreaterThan(goal)
    })
  }
})

test('hearing her name does not summon a decoder; local terms follow the handwritten steps', () => {
  expect(mentions('GPT酱。')).toEqual([])
  expect(mentions('ＧＰＴ 酱……')).toEqual([])
  expect(mentions('GPT酱，那 GPT 是什么？').some(([key]) => key === '解码器')).toBe(true)
  for (const [i, term] of [
    [190, '临界值'],
    [248, '完全匹配'],
    [251, '评分标准'],
    [320, '自由度'],
    [326, '标准差与标准误'],
    [342, '临界值'],
    [344, '正态分布'],
  ] as const) {
    expect(closeTo({ c: 13, i, lap: 1 }).items[0][0]).toBe(term)
  }
  expect(searchTerms('t 表')[0][0]).toBe('临界值')
  expect(searchTerms('df')[0][0]).toBe('自由度')
  expect(grade('\n１９：００\t', 2, true)).toBe(true)
  expect(grade('\n不是 19:00\t', 2, true)).toBe(false)
  expect(grade('不是 19:00', 2, false)).toBe(true)
})
