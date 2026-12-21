// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { duration, stopwatch, sumTime, summarize, idleMs, type Focus } from '../src/readingTime'

const scene: Focus = { row: '1.13', mode: 'read' }
function source(raw: string | null = null) {
  let t = 0
  let disk = raw
  const store = {
    now: () => t,
    get: () => disk,
    set: (s: string) => {
      disk = s
    },
  }
  const load = () => stopwatch(15, store)
  const wait = (s: number) => {
    t += s * 1000
  }
  return { store, wait, load }
}
test('local time starts off, separates the lab before and after help, and leaves saves alone', () => {
  const { wait, load, store } = source()
  const c = load()
  c.enter(scene)
  wait(32)
  c.flush()
  expect(store.get()).toBeNull()
  c.change(true)
  wait(21.9)
  c.enter({ ...scene, mode: 'work' })
  wait(23.01)
  c.enter({ ...scene, mode: 'demo' })
  wait(5.2)
  c.enter()
  wait(3600)
  expect(load().snapshot().rows['1.13']).toEqual({ read: 21900, work: 23010, demo: 5200 })
  c.enter({ row: '2.0', mode: 'read' })
  wait(13)
  c.enter({ row: 'extra', mode: 'work' })
  wait(77)
  c.change(false)
  wait(500)
  c.enter()
  const rows = load().snapshot().rows
  expect(summarize(rows, '1.')).toEqual(rows['1.13'])
  expect(sumTime(summarize(rows, '2.'))).toBe(13000)
  expect(sumTime(summarize(rows))).toBe(140110)
  expect(duration(sumTime(summarize(rows)))).toBe('00:02:20')
  expect(duration(128 * 3600e3 + 185000)).toBe('128:03:05')
  c.change(false, true)
  expect(load().snapshot().rows).toEqual({})
})
test('hidden time, idle gaps and late timer callbacks are excluded', () => {
  const { load, wait } = source()
  const c = load()
  c.change(true)
  c.enter(scene)
  wait(45)
  c.flush()
  wait(6000)
  c.flush()
  expect(c.snapshot().rows[scene.row].read).toBe(idleMs)
  c.active()
  wait(15)
  c.enter()
  wait(5400)
  c.enter(scene)
  wait(4)
  c.enter(scene)
  wait(89)
  c.active()
  wait(2)
  expect(c.snapshot().rows[scene.row].read).toBe(idleMs + 110000)
})
test('another tab does not overwrite time accrued or bring a cleared clock back', () => {
  const { wait, load } = source()
  const a = load()
  a.change(true)
  a.enter(scene)
  wait(7)
  const b = load()
  b.enter({ row: 'library', mode: 'read' })
  wait(5)
  b.flush()
  expect(sumTime(summarize(a.snapshot().rows))).toBe(17000)
  wait(3)
  a.enter() // Settings pauses the local reader while resetting the book.
  a.change(true, true)
  b.flush()
  expect(load().snapshot().rows).toEqual({})
  b.enter(scene)
  wait(12)
  b.flush()
  a.sync()
  expect(a.snapshot().rows[scene.row].read).toBe(12000)
})
test('time never trusts row labels or broken data and survives disabled storage', () => {
  const good = { read: 10, work: 7, demo: 0 }
  const { load } = source(
    JSON.stringify({
      revision: 2,
      enabled: true,
      rows: {
        '1.13': good,
        '2.16': good,
        '1.0': { ...good, work: -1 },
        '2.fake': good,
        '=1': good,
        extra: null,
        library: { read: 123 },
      },
    }),
  )
  expect(load().snapshot().rows).toEqual({ '1.13': good })
  expect(source('{').load().snapshot().enabled).toBe(false)
  const sim = source()
  sim.store.set = () => {
    throw Error('blocked')
  }
  const c = sim.load()
  c.change(true)
  c.enter(scene)
  sim.wait(2)
  c.flush()
  sim.wait(4)
  expect(c.snapshot().rows[scene.row].read).toBe(6000)
  expect(c.snapshot().temporary).toBe(true)
})
