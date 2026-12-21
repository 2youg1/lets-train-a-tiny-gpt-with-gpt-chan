// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { episodes } from '../src/content/lost'
import { lessons } from '../src/content/review'
import { pointer } from '../src/content/help'
import { chapters, experiments, normalize } from '../src/book'
import {
  evaluate,
  itinerary,
  keyOf,
  normalizeStudy,
  orderOf,
  practice,
  question,
  stars,
  type Progress,
  type Turn,
} from '../src/study'

const ids = Object.keys(lessons)
const both = ids.flatMap((id) => [
  { id, side: 0 },
  { id, side: 1 },
]) as Turn[]
test('experiments each have two unique questions, three separate replies and six answer orders', () => {
  expect(ids).toHaveLength(48 + episodes.length)
  const main = chapters.flatMap((_, i) => experiments(i))
  expect(main).toHaveLength(39 + episodes.length)
  for (const id of main) expect(ids).toContain(id)
  for (const id of ids) expect(pointer(id).length).toBeGreaterThan(4)
  const seen = new Set<string>()
  for (const turn of both) {
    const q = question(turn)
    expect(new Set(q).size).toBe(7)
    expect(q.every((text) => text.trim().length)).toBe(true)
    seen.add(q[0])
    const orders = Array.from({ length: 6 }, (_, j) => orderOf(turn, j))
    for (const order of orders) expect([...order].sort()).toEqual([0, 1, 2])
    expect(new Set(orders.map((row) => row.join(''))).size).toBe(6)
  }
  expect(seen.size).toBe(2 * ids.length)
})
test('the queue has no locked prerequisites, gives missed cards a short rest and archives two correct attempts', () => {
  expect(itinerary({}, {})).toEqual([])
  const first: Turn = { id: 'branch', side: 0 }
  let scores: Progress = practice('solo', {}, 'loop')
  scores = practice('demo', scores, 'branch')
  const choose = () => itinerary(scores, {})
  expect(choose()[0]).toEqual(first)
  scores = evaluate(scores, first, false)
  expect(choose()[0]).not.toEqual(first)
  scores = evaluate(scores, choose()[0], true)
  expect(choose()[0]).not.toEqual(first)
  scores = evaluate(scores, choose()[0], true)
  expect(choose()[0]).toEqual(first)
  expect(itinerary(scores, {}, first)).not.toContainEqual(first)
  const prior = scores
  for (const turn of both) {
    scores = evaluate(scores, turn, true)
    scores = evaluate(scores, turn, true)
  }
  expect(prior.branch.sides[0]?.attempts).toBe(1)
  expect(choose()).toEqual([])
  expect(Object.values(scores).reduce((n, row) => n + stars(row), 0)).toBe(2 * ids.length)
  scores = evaluate(scores, first, false)
  expect(choose()).toEqual([first])
  expect(stars(scores.branch)).toBe(1)
})
test('journal preserves the strongest result, validates inputs and accepts pre-study journals', () => {
  let scores = practice('demo', {}, 'branch')
  scores = practice('hint', scores, 'branch')
  expect(practice('demo', scores, 'branch').branch.path).toBe('hint')
  scores = practice('solo', scores, 'branch')
  expect(practice('hint', scores, 'branch').branch.path).toBe('solo')
  scores = evaluate(scores, { id: 'branch', side: 0 }, true)
  expect(normalize(JSON.parse(JSON.stringify({ study: scores }))).study).toEqual(scores)
  expect(normalize({}).study).toEqual({})
  expect(itinerary({}, { loop: 'note' }).map(keyOf)).toEqual(['loop-0', 'loop-1'])
  const odd = JSON.parse(
    '{"unknown":1,"__proto__":{},"loop":{"path":"constructor","sides":[{"attempts":-4},{}]},"branch":{"path":"hint","sides":[{"attempts":2,"streak":400,"last":-9},null]}}',
  )
  expect(normalizeStudy(odd)).toEqual({
    branch: { path: 'hint', sides: [{ attempts: 2, streak: 2, last: 0 }, null] },
  })
})
