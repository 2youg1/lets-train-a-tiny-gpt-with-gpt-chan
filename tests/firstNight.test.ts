// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { cue, tag, normalize, type Mark } from '../src/book'
import { cassette, message } from '../src/content/monitor'
import { exchange } from '../src/content/messages'
import { appearancesIn, witnesses } from '../src/content/replays'
import { printMark, printInk } from '../src/galleryPrint'
import { searchTerms } from '../src/content/glossary'

test('the first rain keeps the note and the new branch hidden until their lines, also on rereads', () => {
  for (const lap of [1, 2] as const) {
    const line = (i: number): Mark => ({ c: 0, i, lap })
    const shots = new Map([
      [41, 'pourathread'],
      [42, 'towel'],
      [46, 'coldfingertips'],
      [47, 'lightedbowl'],
      [162, 'gatheredrain'],
      [163, 'sign'],
      [166, 'alreadyseated'],
      [171, 'pocketfold'],
      [172, 'pocketfold'],
      [173, 'pocketfold'],
      [174, 'nighttrain'],
      [175, 'branchreply'],
      [176, 'branchreply'],
      [177, 'nighttrain'],
    ])
    const read: string[] = []
    for (const [i, id] of shots) {
      const m = line(i)
      read.push(tag(m))
      expect(cue(m).art).toBe(id)
      if (id === 'pocketfold' || id === 'branchreply' || id === 'lightedbowl') {
        const journal = normalize({ read })
        const seen = witnesses(journal)(appearancesIn(id, 0))
        expect(printInk(id, printMark(id, seen))).toBe(String(i))
      }
    }
    const opening = exchange(line(47), [4, 5])
    expect(opening.map((r) => r.text)).toEqual(['我想回家。', '你好！有什么可以帮你的吗？'])
    expect(exchange(line(175), [175, 176]).map((r) => r.text)).toEqual([opening[0].text])
    expect(exchange(line(176), [175, 176]).map((r) => r.text)).toEqual([opening[0].text, '好。明天见。'])
  }
})
test('the seven character tape is turned face up by the lab', () => {
  for (let i = 82; i <= 88; i++) {
    const m = { c: 0, i, lap: 1 } as const
    expect(cue(m).art).toBe('monitor')
    expect(cassette(i)).toBe(i === 88 ? message : '明······')
    expect(printInk('monitor', m)).toContain(cassette(i))
    if (i < 88) expect(printInk('monitor', m)).not.toContain(message)
  }
  for (const term of ['message', 'ch', '赋值']) expect(searchTerms(term)[0][0]).toBe('变量')
})
