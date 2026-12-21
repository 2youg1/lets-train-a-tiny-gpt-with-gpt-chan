// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { cue, following, normalize, route, say, tag, type Mark } from '../src/book'
import { answer, remember } from '../src/content/choices'
import { earlierChoices } from '../src/content/recollections'
import { postmark } from '../src/content/lost/postmark'
import { edition } from '../src/content/memoryArt'
import { appearancesIn, openedLedger, witnesses } from '../src/content/replays'
import { gesture, roomAt } from '../src/direction'
import { printInk, printMark } from '../src/galleryPrint'
import { singleSave, parseTransfer } from '../src/savefiles'

const trailFor = (lap: 1 | 2, choice?: number, pen?: number) => {
  const trail = remember({ c: 12, i: 391, lap, choice })
  return remember({ c: 13, i: 282, lap, choice: pen, trail })
}
test('the last leaf closes all three cuts and the no-choice route, independently of the score sheet', () => {
  const received = ['postvoice', 'postchild', 'postdrawing']
  for (const lap of [1, 2] as const)
    for (const choice of [undefined, 0, 1, 2])
      for (const pen of [undefined, 0, 1, 2]) {
        const trail = trailFor(lap, choice, pen)
        const first: Mark = { lap, c: 14, i: 1, trail }
        let m = following(first)!
        expect(m.i).toBe(193)
        expect(earlierChoices(first, 14, 193)).toBe(trail)
        const photo = choice == null ? '/art/postfromsea.webp' : '/memory/' + received[choice] + '.webp'
        expect(edition('postfromsea', false, m)).toBe(photo)
        expect(gesture(m)?.[0]).toBe(choice === 0 ? 'mittenOutside' : 'mailflap')
        const letter = normalize({ read: [tag(first), tag(m)] })
        expect([...openedLedger(letter)]).toEqual([14])
        const replay = witnesses(letter)(appearancesIn('postfromsea', 0))[0]
        expect(say(replay).text).toBe(say(m).text)
        expect(edition('postfromsea', false, replay)).toBe(photo)
        expect(!!printInk('postfromsea', replay)).toBe(choice == null)
        let hits = 0
        for (const [offset, line] of postmark.lines.entries()) {
          expect(m.i).toBe(193 + offset)
          expect(route.extra(m)?.offset).toBe(offset)
          expect(route.ordinal(m)).toBe(2 + offset)
          expect(cue(m).music).toBe(15)
          if (postmark.rooms[offset]) expect(roomAt(m)).toEqual(postmark.rooms[offset])
          expect(line.lab).toBeUndefined()
          expect(say(m).text.length).toBeLessThanOrEqual(65)
          if (gesture(m)?.[0] === 'thirdPlum') hits++
          if (m.i === 214 || m.i === 215) {
            const restored = parseTransfer(singleSave({ time: 111, mark: m, history: [m] }))
            if (restored.kind !== 'page') throw Error()
            expect(printInk('waitingstamp', restored.slot.mark)).toBe(m.i === 214 ? '' : 'sealed')
          }
          m = following(m)!
        }
        expect(hits).toBe(1)
        expect(m.i).toBe(2)
        expect(route.extra(m)).toBeUndefined()
        expect(cue(m).art).toBe('lastsheet')
        expect(answer(m.trail, 'letter')).toBe(pen ?? -1)
        expect(printInk('lastsheet', m)?.startsWith('add|' + pen + '|')).toBe(pen != null)
        expect(cue(following(m)!).art).toBe('freight')
      }
})
test('the album lets the reader press the seal again without anticipating the impression', () => {
  const before: Mark = { c: 14, i: 214, lap: 2 }
  const after = following(before)!
  for (const marks of [[before], [before, after]]) {
    const journal = normalize({ read: marks.map(tag) })
    const seen = witnesses(journal)(appearancesIn('waitingstamp', 0))
    expect(printInk('waitingstamp', printMark('waitingstamp', seen))).toBe(marks.length === 1 ? '' : 'sealed')
    expect(printInk('waitingstamp', seen[0])).toBe('')
  }
})
