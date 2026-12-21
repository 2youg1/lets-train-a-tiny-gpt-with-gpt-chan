// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { cue, historyLimit, normalize, rememberScreen, tag, type Mark } from '../src/book'
import { appearancesIn, witnesses } from '../src/content/replays'
import { terminal } from '../src/content/monitor'
import { printInk, printMark } from '../src/galleryPrint'
import { allSaves, importSave, parseTransfer, singleSave } from '../src/savefiles'

const letter = { type: 'letter', seed: 123, tenths: 7 } as const
const sample = { type: 'sample', before: '雨', after: '明天', steps: 120 } as const
const race = { type: 'race', mask: 15, steps: 840 } as const
const seen: Mark[] = [
  { c: 5, i: 271, lap: 1, result: letter },
  { c: 6, i: 217, lap: 1, result: sample },
  { c: 6, i: 221, lap: 1, result: sample },
  { c: 14, i: 152, lap: 2, result: race },
]
const read = seen.map(tag)
const exposures = seen.reduce(rememberScreen, {})
const end: Mark = { c: 15, lap: 2, i: 10 }
const archive = normalize({
  read,
  exposures,
  auto: { mark: end, history: Array(historyLimit).fill(end), time: 123 },
})
const forArt = (name: string, journal = archive) => witnesses(journal)(appearancesIn(name, 0))
test('a full backup retains gallery results after the history window has rolled over', () => {
  const plan = parseTransfer(allSaves(archive))
  if (plan.kind !== 'journal') throw Error()
  const monitor = forArt('monitor', plan.journal)
  expect(monitor.map((m) => m.result)).toEqual([letter, sample, race])
  expect(printInk('monitor', printMark('monitor', monitor))).toContain('87.36')
  expect(printInk('monitor', monitor[1])).toBe('trained|雨|明天|120')
  expect(printInk('read', forArt('read', plan.journal)[0])).toBe('明天')
  expect(singleSave(plan.journal.auto!)).not.toContain('exposures')
  expect(singleSave(plan.journal.auto!)).not.toContain('明天')
})
test('never project notebook data or untrusted fields into a picture', () => {
  const j = normalize({
    read,
    exposures: {
      '5.271.-.0': race,
      '6.217.-.0': { ...sample, after: '<a>' },
      '6.221.-.0': { ...sample, steps: 99 },
      '6.222.-.0': sample,
      '14.152.-.0': { ...race, mask: 31 },
      '2.6.-.0': letter,
    },
  })
  expect(j.exposures).toEqual({})
  expect(forArt('monitor', j).map((m) => printInk('monitor', m)?.split('未留')[1])).toEqual([
    '短句',
    '回信',
    '成绩',
  ])
  expect(printInk('read', forArt('read', j)[0])).toBe('旧档未留回信')
  expect(rememberScreen(exposures, { c: 5, i: 274, lap: 1, result: letter })).toBe(exposures)
  expect(rememberScreen(exposures, { c: 6, i: 221, lap: 1, result: race })).toBe(exposures)
})
test('upgrade a genuine local snapshot but keep a friend’s slot separate', () => {
  const mark = { ...seen[2], result: { ...sample, after: '雨' } }
  const slot = { mark, history: [mark], time: 101 }
  const local = normalize({ read, auto: { mark: end, history: [seen[2], end], time: 120 } })
  expect(local.exposures).toEqual({ '6.221.-.0': sample })
  const brought = importSave(local, { index: 0, slot })
  expect(forArt('read', brought)[0].result).toEqual(sample)
  expect(forArt('read', normalize({ ...brought, auto: slot }))[0].result).toEqual(mark.result)
  expect(forArt('read', normalize({ saves: [slot] }))[0].result).toEqual(mark.result)
})
test('the album keeps each display in step with its caption', () => {
  for (const [c, start, last] of [
    [0, 82, 88],
    [1, 58, 67],
    [1, 133, 140],
    [1, 146, 151],
    [3, 150, 153],
    [6, 210, 215],
    [14, 149, 158],
    [14, 187, 191],
  ]) {
    for (let i = start; i <= last; i++) {
      const m: Mark = { c, i, lap: 1 }
      expect(cue(m).art).toBe('monitor')
      expect(terminal(m)?.length).toBeGreaterThan(0)
      expect(printInk('monitor', m)).toContain('screen|')
    }
  }
  expect(printInk('monitor', { c: 1, i: 135, lap: 1 })).not.toContain('3 / 4')
  expect(printInk('monitor', { c: 1, i: 138, lap: 1 })).toContain('3 / 4')
  for (const stop of [98, 99, 100, 101]) {
    const m = Array.from({ length: stop - 97 }, (_, n) => ({ c: 13, i: n + 98, lap: 1 as const }))
    const j = normalize({ read: m.map(tag) })
    expect(printMark('traininink', forArt('traininink', j))?.i).toBe(stop)
  }
})

test('Xiaoman’s map and the ticket page only show the most recent drawing the reader saw', () => {
  const at = (i: number): Mark => ({ c: 2, i, lap: 1 })
  const ink = (name: string, ...lines: number[]) => {
    const marks = lines.map(at)
    for (const m of marks) expect(cue(m).art).toBe(name)
    return printInk(name, printMark(name, marks))
  }
  expect(ink('mapofsleep', 273, 274)).toBe('77')
  expect(ink('mapofsleep', 274, 297)).toBe('100')
  expect(ink('mapofsleep', 297, 299, 300)).toBe('103')
  expect(ink('mapofsleep', 303, 306)).toBe('109')
  expect(ink('uncovered', 172)).not.toEqual(ink('uncovered', 172, 173))
})

test('the verdict on the loan stops at the crossed-out line until the next lines are read', () => {
  const name = 'brokenline'
  const runs = appearancesIn(name, 0)
  expect(runs.map((m) => m.i)).toEqual([323])
  const all = [323, 324, 325].map((i) => ({ ...runs[0], i }))
  for (let n = 0; n < all.length; n++) {
    const read = all.slice(0, n + 1)
    const opened = witnesses(normalize({ read: read.map(tag) }))(runs)
    expect(opened).toHaveLength(n + 1)
    expect(printInk(name, printMark(name, opened))).toBe(String(323 + n))
  }
})
