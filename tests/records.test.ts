// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { chapters, experiments } from '../src/book'
import {
  bookAt,
  bookScenes,
  records,
  entry,
  comparePages,
  practiceTimes,
  walkTimes,
  startingTime,
  threshold,
  median,
} from '../src/content/recordBook'

test('the four walks, one more walk and five practice runs share a median convention', () => {
  expect(median(walkTimes)).toBe(19.5)
  expect(median([...walkTimes, 21])).toBe(20)
  expect(median([47, 18, 20, 19])).toBe(19.5)
  expect(median([0])).toBe(0)
  expect(median([0, 1])).toBe(0.5)
  expect(() => median([])).toThrow(RangeError)
  expect(practiceTimes).toEqual([132, 160, 130, 135, 131])
  expect(startingTime).toBe(132)
  expect(threshold).toBe(3.28)
})

test('official timings distinguish dated reruns and preserve displayed precision', () => {
  const labs = chapters.flatMap((_, c) => experiments(c))
  expect(new Set(records.map((r) => r.no)).size).toBe(21)
  expect(new Set(records.map((r) => r.key)).size).toBe(records.length)
  expect(records.filter((r) => r.rerun).map((r) => r.key)).toEqual(['21a', '21b'])
  for (const [i, r] of records.entries()) {
    expect(r.day).toMatch(/^20\d\d-\d\d-\d\d$/)
    if (i) expect(r.day >= records[i - 1].day).toBe(true)
    expect(r.seconds).toBeCloseTo(60 * Number(r.minutes), 6)
    expect(labs).toContain(r.lab)
  }
  expect(records.filter((r) => r.no === 21).map((r) => r.minutes)).toEqual(['2.933', '2.997', '3.014'])
  expect(entry('21b').day).toEqual(entry('22').day)
  expect(entry('22').minutes).toBe('2.990')
  expect(entry('1').seconds).toBe(2700)
  expect(entry('72').seconds).toBe(89.76)
  expect(entry('92').seconds).toBe(39.9)
})

test('open leaves follow the script. A reread can never keep the previous page', () => {
  const seen = new Set<string>()
  for (const [c, first, last, key] of bookScenes) {
    if (!['index', 'repeat', 'may'].includes(key)) expect(entry(key)).toBeDefined()
    for (let i = first; i <= last; i++) {
      expect(seen.has(c + '.' + i)).toBe(false)
      seen.add(c + '.' + i)
      expect(bookAt(c, i)).toBe(key)
    }
  }
  for (const [c, ch] of chapters.entries()) {
    let frame = ''
    for (const [i, l] of ch.lines.entries()) {
      frame = l.art || frame
      if (frame === 'insidefolder' || bookAt(c, i))
        expect(frame === 'insidefolder', c + '.' + i).toBe(seen.has(c + '.' + i))
    }
  }
})

test('a change of timing method is kept separate from a change of program', () => {
  expect(comparePages(entry('21'), entry('21b')).delta).toBe(4.86)
  expect(comparePages(entry('21b'), entry('22')).delta).toBe(-1.44)
  expect(comparePages(entry('1'), entry('92')).delta).toBe(-2660.1)
  for (const a of records)
    for (const b of records) {
      const f = comparePages(a, b),
        g = comparePages(b, a)
      expect(f.delta + g.delta).toBe(0)
      expect(f.context).toBe(g.context)
      expect(Number(f.ratio)).toBeCloseTo(a.seconds / b.seconds, 3)
    }
})
