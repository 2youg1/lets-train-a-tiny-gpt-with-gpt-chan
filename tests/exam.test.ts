// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import {
  questions,
  compareTimetable,
  checkSnapshot,
  visibleAtSix,
  splitExamples,
  mixed,
  heldOut,
  onTime,
} from '../src/content/exam'
import { chapters } from '../src/book'

test('Same home timetable, 100 question wordings, two methods with one score', () => {
  const papers = chapters[13].lines
  expect(new Set(questions).size).toBe(100)
  for (let i = 0; i < 3; i++) expect(papers[49 + i].text.endsWith(questions[i]!)).toBe(true)
  expect(papers[53].text).toContain(questions[99]!.replace('？', ''))
  expect(questions.every((q) => !q.includes('沿海线'))).toBe(true)
  expect(compareTimetable(0)).toMatchObject({ lookup: 100, memory: 100 })
  for (const id of [1, 2]) expect(compareTimetable(id)).toMatchObject({ lookup: 100, memory: 0 })
})
test('Held-out sources and a time cut are separate constraints', () => {
  const [shuffle, bySource, another] = splitExamples
  expect(mixed('白鹭', shuffle)).toBe(true)
  expect([...bySource]).toEqual([0, 2, 5])
  for (const route of ['白鹭', '舟山', '风铃']) {
    expect(mixed(route, heldOut)).toBe(false)
    expect(mixed(route, another)).toBe(false)
  }
  let good = 0
  for (let month = 1; month <= 5; month++)
    for (let mask = 0; mask < 16; mask++) {
      const selected = visibleAtSix.flatMap((_, i) => (mask & (1 << i) ? [i] : []))
      if (!checkSnapshot(month, selected)) {
        expect(month).toBe(4)
        expect(selected).toEqual(onTime)
        good++
      }
    }
  expect(good).toBe(1)
  expect(checkSnapshot(4, [3])).toContain('到站')
  expect(checkSnapshot(4, [1])).toContain('十点')
  expect(checkSnapshot(4, [0])).toContain('上周')
  expect(checkSnapshot(4, [2])).toContain('五点')
})
