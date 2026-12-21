// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { projected, gapSlope } from '../src/content/projected'
import { tour, neighbors, hike, cost, stops } from '../src/content/whaleroad'
import { episodes } from '../src/content/lost'
import { leaves } from '../src/content/lost/cards'
import {
  chapters,
  endings,
  historyLimit,
  cue,
  following,
  source,
  route,
  tag,
  say,
  normalize,
  parseBackup,
  type Mark,
} from '../src/book'
import { gesture, roomAt } from '../src/direction'
import { openedLedger, witnesses } from '../src/content/replays'
import { earlierChoices } from '../src/content/recollections'

const originalLengths = [178, 178, 197, 218, 302, 315, 350, 142, 191, 150, 146, 205, 220, 302, 193, 96, 195]
const position = (r: number, i: number): Mark => ({ c: Math.min(r, 15), lap: r > 15 ? 2 : 1, i })
const next = (m: Mark) => following(m)!
test('every bookmark from before the lost property ledger has its old line ID, including both endings', () => {
  for (const [r, ch] of chapters.concat(endings).entries()) {
    const order = route.indices[r]
    expect([...order].sort((a, b) => a - b)).toEqual(ch.lines.map((_, i) => i))
    expect(order.filter((i) => !route.extra(position(r, i)))).toEqual(
      Array.from({ length: originalLengths[r] }, (_, i) => i),
    )
    const readings = ch.lines.reduce((n, line) => n + 1 + Number(!!line.echo) + Number(!!line.choices), 0)
    expect(readings).toBeLessThanOrEqual(historyLimit)
    for (const [index, i] of order.entries()) {
      const m = position(r, i)
      expect(route.ordinal(m)).toBe(index)
      expect(route.nextLine(m)).toBe(order[index + 1])
      expect(tag(m)).toBe((r < 15 ? r : 'e' + m.lap) + '.' + i + '.-.0')
      const result = next(m)
      if (index + 1 < order.length) expect((result?.echo ? next(result) : result)?.i).toBe(order[index + 1])
    }
  }
})
test('each insertion preserves cue continuity and may be imported at either seam or inside the new chapter', () => {
  const seen = new Set<string>()
  for (const ep of episodes) {
    const c = ep.chapter
    const entry = route.entry(c)!
    expect(entry.first).toBe(originalLengths[c])
    const first = position(c, entry.first)
    const last = position(c, entry.first + ep.lines.length - 1)
    const a = position(c, ep.after)
    const b = position(c, ep.after + 1)
    expect(next(a).i).toBe(first.i)
    expect(next(last).i).toBe(b.i)
    expect(cue(first)).toEqual({ art: ep.lines[0].art!, music: ep.score[0] })
    expect(source(b).art).toBeTruthy()
    let room = ep.rooms[0]
    for (const [offset, row] of ep.lines.entries()) {
      const m = position(c, entry.first + offset)
      expect(route.extra(m)?.offset).toBe(offset)
      expect(say(m).text).toBe(row.text)
      expect(roomAt(m)).toEqual((room = ep.rooms[offset] ?? room))
      expect(!!gesture(m)).toBe(!!ep.effects?.[offset])
      expect(row.text.length).toBeLessThanOrEqual(65)
      for (const choice of row.choices ?? []) expect(choice.reply.length).toBeLessThanOrEqual(65)
    }
    for (const set of [ep.score, ep.rooms, ep.effects ?? {}, ep.presence ?? {}, ep.minimum ?? {}])
      for (const k of Object.keys(set)) expect(ep.lines[+k]).toBeDefined()
    const ids = ep.lines.flatMap((x) => x.lab ?? [])
    expect(ids).toHaveLength(1)
    seen.add(ids[0])
    expect(leaves[ids[0]].lesson.length).toBe(4)
    expect(leaves[ids[0]].replies.length).toBe(leaves[ids[0]].hints.length - 1)
    for (const mark of [a, first, last, b]) {
      const oldSlot = { mark, time: 2, history: [mark] }
      const journal = normalize({ auto: oldSlot, saves: [oldSlot], read: [tag(mark)] })
      const restored = parseBackup(JSON.stringify({ format: 'raintrain-v1', progress: journal }))
      expect(restored.auto!.mark).toEqual(mark)
      expect(cue(restored.saves[0]!.mark)).toEqual(cue(mark))
      expect(tag(next(restored.saves[0]!.mark))).toBe(tag(next(mark)))
    }
  }
  expect([...seen].sort()).toEqual(Object.keys(leaves).sort())
})
test('a jump to the first ledger can bring a choice made over tea, never a later answer', () => {
  const page = route.entry(1)!
  const past = { ...position(1, 177), trail: '--12' }
  expect(earlierChoices(past, 1, page.first)).toBe('--1')
  expect(earlierChoices(past, 1)).toBeUndefined()
  const here = { ...past, i: page.first + 4 }
  expect(earlierChoices(here, 2)).toBe('--1')
  expect(earlierChoices(past, 2)).toBe('--12')
})
test('ledger flags follow actual lines in imports and histories, never a borrowed artwork', () => {
  const old = normalize({ read: ['4.215.-.0'] })
  expect(old.plates).toContain('paid')
  expect(openedLedger(old).has(4)).toBe(false)
  const first = route.entry(4)!.first
  const entered = position(4, first)
  const out = position(4, 217)
  for (const journal of [
    normalize({ read: [tag({ ...entered, i: first + 3 })] }),
    normalize({ auto: { mark: entered, time: 1, history: [entered] } }),
    normalize({ saves: [{ mark: out, time: 1, history: [entered, out] }] }),
  ])
    expect([...openedLedger(journal)]).toEqual([4])
})

test('a gallery quote follows reading order, across neither a cut nor a return to the old numbering', () => {
  const page = route.entry(1)!
  const early = position(1, 115),
    after = position(1, 116),
    inside = position(1, page.first + 1)
  const journal = normalize({ read: [early, after, inside].map(tag) })
  const peek = witnesses(journal)
  expect(peek([position(1, page.first)]).map((m) => m.i)).toEqual([inside.i])
  expect(peek([early]).map((m) => m.i)).toEqual([115])
  expect(peek([after]).map((m) => m.i)).toEqual([116])
})

test('the map, pencil marks, breadth-first line and the two different finishes agree', () => {
  expect(neighbors[1]).toEqual([0, 3, 4])
  expect(tour.rows.map((r) => r.at)).toEqual([0, 1, 2, 3, 4, 5])
  expect(tour.rows[1].waiting).toEqual([2, 3, 4])
  expect(tour.rows[2].added).toEqual([])
  expect(tour.distance.get(5)).toBe(3)
  expect(hike().filter((path) => path.length === 4)).toEqual([
    [0, 1, 4, 5],
    [0, 2, 4, 5],
  ])
  expect(
    hike()
      .filter((path) => cost(path) <= 4)
      .map((path) => path.map((n) => stops[n])),
  ).toEqual([['山顶', '樟树', '风车', '沙滩', '大海']])
  expect(cost([0, 2, 4, 5])).toBe(5)
  expect(cost([0, 1, 4, 5])).toBe(8)
  expect(cost([5, 4, 3, 1, 0])).toBe(4)
  expect(cost([0, 5])).toBe(Infinity)
})

test('puppet slider, shared parameter and its two gradients match a numerical derivative', () => {
  expect(gapSlope).toBe(4)
  expect(projected(0)).toEqual({
    bird: 66,
    moon: 70,
    gap: -4,
    loss: 16,
    incoming: -8,
    viaBird: -48,
    viaMoon: 16,
    gradient: -32,
  })
  const h = 1 / 1024
  for (let i = -4; i <= 12; i++) {
    const w = i / 4
    const r = projected(w)
    const numeric = (projected(w + h).loss - projected(w - h).loss) / (2 * h)
    expect(r.gradient).toBe(numeric)
    expect(projected(w - r.gradient / 32).loss).toBe(0)
    if (i !== 4) expect(projected(w - r.gradient / 16).gap).toBe(-r.gap)
  }
})

import { collect, project, signs, tickets } from '../src/content/windmill'

test('heads can have the same average and different projections. Both theatre tasks have a unique setting', () => {
  const pair = collect(tickets)
  expect(pair).toEqual([3, 2])
  const matches = signs
    .flatMap((a) => signs.map((b) => project(pair, a, b)))
    .filter((t) => t.spin === 5 && t.wave === 1)
  expect(matches).toHaveLength(1)
  const down = []
  for (let x = 1; x < 4; x++)
    for (let y = 1; y < 4; y++) {
      const result = project(collect([x, y]))
      if (result.spin === 5 && result.wave === -1) down.push([x, y, result.mean])
    }
  expect(down).toEqual([[2, 1, matches[0].mean]])
})

import { circuit, toggles, oneLayer } from '../src/content/switchboard'
test('the four painted lamps and both paths agree on every arrangement', () => {
  const target = [0, 1, 1, 0]
  expect(toggles.map((t) => t.goal)).toEqual(target)
  expect(toggles.filter((t) => t.goal).map((t) => t.picture)).toEqual(['lefton', 'righton'])
  for (const [i, t] of toggles.entries()) {
    expect(t.goal).toBe(toggles[i ^ 3].goal)
    for (const side of [1, 2]) expect(t.goal).not.toBe(toggles[i ^ side].goal)
  }
  for (const l of [-1, 0, 1])
    for (const r of [-1, 0, 1])
      for (const b of [-1, 0, 1]) {
        const result = oneLayer(l, r, b)
        if (result.slice(0, 3).every((v, i) => v === target[i])) expect(result[3]).toBe(2)
        expect(result).not.toEqual(target)
      }
  for (const reverse of [true, false])
    for (const relu of [true, false])
      for (const add of [true, false]) {
        expect(circuit(reverse, relu, add).every((r) => r.correct)).toBe(reverse && relu && add)
      }
  expect(circuit().map((x) => x.value)).toEqual(target)
})

import {
  chimes,
  score,
  arrange,
  backup,
  birds,
  tide,
  footsteps,
  ripples,
  cost as updateCost,
} from '../src/content/chimes'
test('bell scores agree with script, rank-one updates and the cost of two strips', () => {
  const original = JSON.stringify(score)
  expect(chimes).toEqual(['goldSwallow', 'blueWave', 'roseSwallow', 'greenWave'])
  expect(arrange(ripples, tide)[2]).toEqual([0, 3, 0, 2])
  expect(arrange(footsteps, birds)).toEqual([
    [2, 0, 0, 0],
    [1, 0, 3, 0],
    [0, 1, 0, 0],
    [4, 0, 2, 0],
  ])
  // Every pair of added rows has proportional entries. No combination
  // of a single surround and a single cross strip can alternate two solos.
  let solutions = 0
  for (let i = 0; i < 81; i++)
    for (let j = 0; j < 16; j++) {
      const a = score.map((_, t) => Math.floor(i / 3 ** t) % 3)
      const b = chimes.map((_, k) => (j >> k) & 1)
      const diff = backup(a, b)
      if (JSON.stringify(arrange(a, b)) === JSON.stringify(arrange(footsteps, birds))) solutions++
      expect(diff[1][0] * diff[3][2]).toBe(diff[1][2] * diff[3][0])
    }
  expect(solutions).toBe(1)
  expect(JSON.stringify(score)).toBe(original)
  expect(updateCost(4, 4, 1)).toBe(8)
  expect(updateCost(4, 4, 2)).toBe(16)
  expect(updateCost(12, 12, 2)).toBe(48)
  expect(updateCost(8, 6, 2)).toBe(28)
})
