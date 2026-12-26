// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { cue, firstPage, normalize, source, tag, type Mark, type Slot } from '../src/book'
import { cutAt, films, unlocked } from '../src/cinema'

const moments = [
  ['projector', '光柱'],
  ['cutthemoon', '金色的碎纸屑'],
  ['lamplitstrands', '电车开过一座桥'],
  ['wings', '白翅膀'],
]

test('each silent film stays attached to its original sentence, independent of lap', () => {
  expect(films).toHaveLength(moments.length)
  expect(new Set(films.map((film) => film.id)).size).toBe(films.length)
  films.forEach((film, index) => {
    const mark: Mark = { c: film.c, i: film.i, lap: 1 }
    expect(source(mark).text).toContain(moments[index][1])
    expect(cue(mark).art).toBe(moments[index][0])
    expect(cutAt(mark)).toBe(film)
    expect(cutAt({ ...mark, lap: 2 })).toBe(film)
    expect(cutAt({ ...mark, lap: 2, echo: true })).toBeUndefined()
    expect(cutAt({ ...mark, i: mark.i + 1 })).toBeUndefined()
  })
})

test('read markers and older slot histories unlock a film without revealing later ones', () => {
  for (const film of films) {
    const mark: Mark = { c: film.c, i: film.i, lap: 2 }
    const later = { ...mark, i: mark.i + 1 }
    const item: Slot = { mark: later, time: 1, history: [firstPage, mark, later] }
    const empty = normalize({})
    expect(unlocked(film, empty)).toBe(false)
    expect(unlocked(film, { ...empty, read: [tag(later)] })).toBe(false)
    for (const journal of [
      normalize({ read: [tag(mark)] }),
      normalize({ saves: [item] }),
      normalize({ quick: item }),
      normalize({ previous: item }),
      normalize({ auto: { ...item, mark, history: [] } }),
    ]) {
      expect(films.filter((f) => unlocked(f, journal))).toEqual([film])
    }
  }
})
