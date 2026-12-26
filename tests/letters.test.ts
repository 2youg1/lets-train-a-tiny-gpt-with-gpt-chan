// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { following, say } from '../src/book'
import { cleanResult } from '../src/content/results'
import { sampleLetter, candidates, phrases } from '../src/labs/firstSampling'
import { singleSave, parseTransfer } from '../src/savefiles'

test('changing temperature alters the distribution but never invents a prefix', () => {
  expect(candidates('晚安', 1).map((v) => v.prob)).toEqual([5 / 8, 2 / 8, 1 / 8])
  let baseline = 1
  for (let n = 3; n <= 20; n++) {
    const p = candidates('晚安', n / 10)[0].prob
    expect(p).toBeLessThan(baseline)
    baseline = p
    expect(candidates('晚安啦', n / 10)).toEqual([{ ch: '。', prob: 1 }])
  }
  const outcomes = new Set<string>()
  for (let j = 0; j < 160; j++) {
    const temp = [0.5, 0.9, 1.5, 2][j % 4],
      seed = 1782961 * j
    const { text, trace } = sampleLetter(seed, temp)
    // Each visible needle lands in precisely the interval the model used.
    let prefix = '晚安'
    for (const step of trace) {
      const list = candidates(prefix, temp)
      const index = list.findIndex(v => v.ch === step.ch)
      expect(index).toBeGreaterThanOrEqual(0)
      const left = list.slice(0, index).reduce((sum, v) => sum + v.prob, 0)
      expect(step.draw).toBeGreaterThanOrEqual(left)
      expect(step.draw).toBeLessThan(left + step.prob)
      prefix += step.ch
    }
    outcomes.add(text)
    expect('晚安' + trace.map((draw) => draw.ch).join('')).toBe(text)
    expect(phrases).toContain(text)
    const mark = following(
      { c: 5, i: 270, lap: 1 },
      '# 一封信\nseed = ' + seed + '\ntemperature = ' + temp.toFixed(1) + '\n',
    )!
    expect(mark.result).toEqual({ type: 'letter', seed, tenths: temp * 10 })
    const data = parseTransfer(singleSave({ time: 17, mark, history: [mark] }))
    if (data.kind !== 'page') throw Error()
    expect(say(data.slot.mark).text).toContain(text)
    let m = mark
    for (let i = 272; i <= 276; i++) {
      m = following(m)!
      expect(m.result).toEqual(mark.result)
    }
    expect(following(m)?.result).toBeUndefined()
  }
  expect(outcomes.size).toBe(4)
})
test('a malformed or misplaced letter cannot add freeform text to the story', () => {
  for (const [seed, tenths] of [
    [-1, 8],
    [2 ** 32, 8],
    [1, 8.2],
    [2, 2],
    [3, 21],
    [Infinity, 19],
  ]) {
    expect(cleanResult(5, 271, { type: 'letter', seed, tenths })).toBeUndefined()
  }
  expect(cleanResult(6, 216, { type: 'letter', seed: 4177, tenths: 8 })).toBeUndefined()
})
