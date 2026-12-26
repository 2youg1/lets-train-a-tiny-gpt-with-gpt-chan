// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { journalKey, normalize, type Slot } from '../src/book'
import { journalStorage, samePage } from '../src/journalStorage'
import { evaluate, practice } from '../src/study'

const page = (i: number, time = i): Slot => {
  const mark = { c: 0, i, lap: 1 as const }
  return { mark, history: [mark], time }
}
function tabs() {
  const values = new Map<string,string>()
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key,value) },
  } as Storage
  const open = () => journalStorage(() => store)
  return { values, open, store }
}
test('a settings pane opened before a save cannot roll back progress, slots or another preference', () => {
  const { open } = tabs()
  const a = open(), b = open()
  const left = a.load(), right = b.load()
  const auto = page(6), quick = page(4)
  const next = { ...left, auto, quick, read: ['0.4','0.6'], prefs: { ...left.prefs, volume: 15 } }
  next.saves = left.saves.map((s,i) => i === 2 ? page(5) : s)
  a.write(next)
  const result = b.write({ ...right, prefs: { ...right.prefs, speed: 10 } })
  expect(result?.conflict).toBe(false)
  const latest = open().load()
  expect(latest.auto).toEqual(auto)
  expect(latest.quick).toEqual(quick)
  expect(latest.saves[2]).toEqual(page(5))
  expect(latest.read).toEqual(next.read)
  expect(latest.prefs).toMatchObject({ speed: 10, volume: 15 })
})
test('separate edits are retained and a stale tab cannot overwrite a contested slot unseen', () => {
  const { open } = tabs()
  const a = open(), b = open()
  const left = a.load(), right = b.load()
  a.write({ ...left, saves: [page(4), ...left.saves.slice(1)], quick: page(3) })
  const result = b.write({ ...right, saves: [page(2), page(6), ...right.saves.slice(2)], quick: page(5) })
  expect(result?.conflict).toBe(true)
  expect(open().load().saves.slice(0,2)).toEqual([page(4), page(6)])
  expect(open().load().quick).toEqual(page(3))
  expect(b.write({ ...result!.journal, quick:page(8) })?.conflict).toBe(false)
  expect(open().load().quick).toEqual(page(8))
})
test('a full import is a boundary for other tabs and a failed overwrite leaves the original intact', () => {
  const { open, store, values } = tabs()
  const a = open(), b = open()
  a.load()
  const stale = b.load()
  const imported = normalize({ auto: page(3), read:['0.3'] })
  expect(a.write(imported,true)?.conflict).toBe(false)
  expect(b.write({ ...stale, auto:page(5) })).toBeNull()
  expect(open().load()).toEqual(imported)
  const before = values.get(journalKey)
  store.setItem = () => { throw Error('quota') }
  expect(() => a.write(normalize({}),true)).toThrow()
  expect(values.get(journalKey)).toBe(before)
})
test('a malformed journal survives both a storage failure and the first successful update', () => {
  const { open, store, values } = tabs()
  const raw = '{"auto":{"mark":'
  store.setItem(journalKey,raw)
  const disk = open(), book = disk.load()
  expect(disk.damaged()).toBe(raw)
  expect(disk.unavailable()).toBe(false)
  const write = store.setItem
  store.setItem = () => { throw Error('quota') }
  expect(() => disk.write(book)).toThrow()
  expect(store.getItem(journalKey)).toEqual(raw)
  store.setItem = write
  disk.write(book)
  expect(store.getItem(journalKey)).not.toEqual(raw)
  expect([...values.values()]).toContain(raw)
  const unavailable = journalStorage(() => { throw Error('storage disabled') })
  unavailable.load()
  expect(unavailable.unavailable()).toBe(true)
  expect(unavailable.damaged()).toBeNull()
})
test('a quick load at the same place preserves the return point but not across histories or routes', () => {
  const here = page(94)
  expect(samePage(here, page(94, 999))).toBe(true)
  expect(samePage(here, { ...here, history: [page(12).mark,here.mark] })).toBe(false)
  expect(samePage(here, { ...here, mark:{ ...here.mark, trail:'1' } })).toBe(false)
  expect(samePage(here, { ...here, mark:{ ...here.mark, lap:2 } })).toBe(false)
  expect(samePage(here, null)).toBe(false)
})
test('practice, favorites, notebook and witnessed lines can be updated from different windows', () => {
  const { open } = tabs()
  const a = open(), b = open()
  const left = a.load(), right = b.load()
  const turn = { id:'branch', side:0 as const }
  a.write({ ...left, read:['0.1'], codes:{branch:'a'}, favorites:['desk'],
    study: evaluate(practice('solo',{},turn.id),turn,true) })
  b.write({ ...right, read:['0.2'], codes:{loop:'b'}, favorites:['rain'],
    study: evaluate(practice('hint',{},turn.id),turn,true) })
  const latest = open().load()
  expect(latest.read).toEqual(['0.1','0.2'])
  expect(latest.favorites).toEqual(['desk','rain'])
  expect(latest.codes).toEqual({branch:'a',loop:'b'})
  expect(latest.study.branch.path).toBe('solo')
  expect(latest.study.branch.sides[0]?.attempts).toBe(2)
})
