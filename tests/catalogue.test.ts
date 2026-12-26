// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { normalize, galleryOrder, cue, route, say, tag, type Mark } from '../src/book'
import { catalogue, leaves, prints } from '../src/content/catalogue'
import { edition } from '../src/content/memoryArt'
import { singleSave, parseTransfer } from '../src/savefiles'
const opening: Mark = { c: 15, i: 176, lap: 2 }
const gate: Mark = { ...opening, trail: '----1' }
const marble: Mark = { ...opening, trail: '----0' }

test('gallery title, number and line search respect unread replies and old journals', () => {
  const fresh = catalogue(normalize({}), 0, '')
  const ticket = prints.find((s) => s.id === 'shop')!
  expect(fresh.matches('靠海的小茶室').rows.length).toBe(0)
  expect(fresh.matches('七点就坐在窗边').rows.length).toBe(0)
  expect(fresh.matches('＃００１').rows.map((r) => r.id)).toEqual(['title'])
  expect(fresh.matches(ticket.ordinal).rows.map((r) => r.id)).toEqual(['shop'])
  expect(fresh.unlocked.has('shop')).toBe(false)
  const old = catalogue(normalize({ plates: ['shop'] }), 0, '')
  expect(old.matches('靠海的小茶室').rows).toEqual([ticket])
  expect(old.matches('抄近路').rows.length).toBe(0)
  expect(old.matches('开张了').rows.length).toBe(0)
  expect(old.matches('小 茶 室').rows).toEqual([ticket])
})
test('numeric punctuation in a quotation searches witnessed words, never an archive number', () => {
  const clock: Mark = { c: 13, i: 247, lap: 1 }
  const fraction: Mark = { c: 9, i: 43, lap: 1 }
  const ids = ['questionone', 'tinyplaces', prints[14].id]
  const blank = catalogue(normalize({ plates: ids }), 0, '')
  for (const term of ['1.5', '１．５', '19:00', '「１９：００」'])
    expect(blank.matches(term).rows).toEqual([])
  const complete = catalogue(normalize({ plates: ids, read: [tag(clock), tag(fraction)] }), 0, '')
  for (const term of ['1.5', '１．５', '1.5 怎', '「１．５」']) {
    expect(complete.matches(term).rows.map((r) => r.id)).toEqual(['tinyplaces'])
  }
  for (const term of ['19:00', '１９：００', '「19 : 00」']) {
    const hit = complete.matches(term)
    expect(hit.rows.map((r) => r.id)).toEqual(['questionone'])
    expect(complete.seen('questionone')[hit.focus.get('questionone')!].i).toBe(247)
  }
  for (const term of ['15', '＃０１５', ' 15 ']) expect(complete.matches(term).rows).toEqual([prints[14]])
})

test('search locates the exact remembered line and illustration across two shared slots', () => {
  const slot = (m: Mark) => {
    const out = parseTransfer(singleSave({ mark: m, history: [m], time: 123 }))
    if (out.kind !== 'page') throw new Error()
    return out.slot
  }
  const journal = normalize({ saves: [slot(gate)], plates: ['shop'] })
  const r = catalogue(journal, 0, '')
  expect(r.matches('蓝色的只有一颗').rows).toEqual([])
  expect(r.matches('抄近路').rows[0].id).toBe('shop')
  const both = catalogue(
    normalize({ saves: [slot(gate), slot(marble)], read: [tag(gate), tag(marble)] }),
    3,
    'end2',
  )
  for (const [term, name] of [
    ['「抄 近 路」', 'sidepath'],
    ['玻璃球', 'oneblue'],
  ]) {
    const match = both.matches(term)
    const m = both.seen('shop')[match.focus.get('shop')!]
    expect(edition('shop', false, m)).toBe('/memory/' + name + '.webp')
    expect(edition('shop', true, m)).toBe('/portrait/' + name + '.webp')
  }
  expect(both.matches('三棵榕树').rows.some((row) => row.id === 'shop')).toBe(false)
  expect(catalogue(journal, 3, 'end1').matches('靠海的小茶室').rows).toEqual([])
})
test('all ledger and chapter selections keep the original ordinal and local captions', () => {
  const journal = normalize({ plates: galleryOrder, favorites: ['shop', 'monitor'] })
  expect(leaves.length).toBe(14)
  for (const e of leaves) {
    const c = e.chapter
    const j = catalogue(journal, 0, 'lost' + c)
    const ids = j.matches('').rows.map((row) => row.id)
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) {
      expect(j.shots(id).every((m) => route.extra(m)?.episode.chapter === c)).toBe(true)
    }
    expect(ids).toEqual([...new Set(e.lines.flatMap((line) => line.art ?? []))])
    for (const row of j.matches('').rows) expect(Number(row.ordinal)).toBe(galleryOrder.indexOf(row.id) + 1)
  }
  expect(
    catalogue(journal, 4, 'end2')
      .matches('')
      .rows.map((r) => r.id),
  ).toEqual(['monitor', 'shop'].filter((id) => catalogue(journal, 3, 'end2').shots(id).length > 0))
  const first = route.entry(12)!.first
  const m: Mark = { c: 12, i: first, lap: 1 }
  const selected = catalogue(normalize({ read: [tag(m)] }), 2, 'lost12')
  expect(selected.matches('第四觉').rows.map((r) => r.id)).toContain(cue(m).art)
  expect(selected.matches(say(m).text).rows.map((r) => r.id)).toContain(cue(m).art)
})

test('search includes the sender shown over a witnessed program listing and its terminal alias', () => {
  const m: Mark = { c:0, i:54, lap:1 }
  const print = cue(m).art
  const hidden = catalogue(normalize({ plates:[print] }), 0, '')
  expect(hidden.matches('候车室.py').focus.has(print)).toBe(false)
  const seen = catalogue(normalize({ plates:[print], read:[tag(m)] }), 0, '')
  for (const q of ['候车室.py', '终端']) {
    const hit = seen.matches(q)
    expect(seen.seen(print)[hit.focus.get(print)!]?.i).toBe(54)
  }
})
