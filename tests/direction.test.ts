// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { existsSync, readdirSync } from 'node:fs'
import {
  normalize,
  parseBackup,
  following,
  source,
  say,
  tag,
  chapters,
  endings,
  cue,
  type Mark,
} from '../src/book'
import {
  automaticDelay,
  delayedGesture,
  entranceAt,
  entrances,
  passage,
  gesture,
  score,
  route,
  presence,
  rooms,
  roomAt,
} from '../src/direction'
import { answer, moments, callbacks, cleanTrail } from '../src/content/recollections'

function position(c: number, i: number, echo = false): Mark {
  return { c: Math.min(15, c), i, lap: c === 15 ? 1 : 2, echo }
}
test('all alternative replies refer to a prior decision on this route, without changing old saves', () => {
  const used = new Set()
  for (const [when, setting] of Object.entries(callbacks)) {
    const [chapter, index, special] = when.split('.')
    const now = position(+chapter, +index, !!special)
    const [key, ...texts] = setting
    used.add(key)
    const [, c, i] = moments.find(([name]) => name === key)!
    const before = position(c, i)
    before.lap = now.lap
    expect(c < now.c || (c === now.c && route.ordinal(before) < route.ordinal(now))).toBe(true)
    expect(source(before).choices?.length).toBe(texts.length)
    if (now.echo) expect(source(now).echo).toBeTruthy()
    expect(say(now).text).toBe(now.echo ? source(now).echo! : source(now).text)
    const tags = new Set([tag(now)])
    expect(new Set(texts).size).toBe(texts.length)
    for (const [choice, text] of texts.entries()) {
      const reply = { ...before, choice }
      let after = following(reply)!
      if (after.echo) after = following(after)!
      expect(answer(after.trail, key)).toBe(choice)
      expect(answer(before.trail, key)).toBe(-1)
      const mark = { ...now, trail: after.trail }
      const slot = { mark, time: 100, history: [before, reply, mark] }
      const fork = normalize({ auto: slot, saves: [slot] })
      const again = parseBackup(JSON.stringify({ format: 'raintrain-v1', progress: fork }))
      expect(say(again.auto!.mark).text).toBe(text!)
      expect(say(again.saves[0]!.mark).text).toBe(text!)
      expect(say(again.saves[0]!.history[1]).text).toBe(source(before).choices![choice].reply)
      expect(text!.length).toBeLessThanOrEqual(65)
      tags.add(tag(mark))
    }
    expect(tags.size).toBe(texts.length + 1)
  }
  expect(used.size).toBe(moments.length)
  for (const raw of [false, '2'.repeat(60), {}, '3', '1.2', '-a', '']) expect(cleanTrail(raw)).toBeUndefined()
})
test('longer cues, line sound effects and two different cadences for the recording', () => {
  let occurrences = 0
  const clips = new Set<string>(['done'])
  for (const [r, chapter] of chapters.concat(endings).entries()) {
    expect(score[r][0]).toBeDefined()
    expect(rooms[r][0]).toBeDefined()
    for (const t of Object.keys(rooms[r])) expect(chapter.lines[Number(t)]).toBeDefined()
    let previous: number | undefined
    for (const i of route.indices[r]) {
      const m = position(r, i)
      const track = cue(m).music
      if (track !== previous) occurrences++
      previous = track
      expect(!!passage(m)).toBe(cue(m).music === 20)
      expect(presence(m)).toBeGreaterThanOrEqual(0)
      expect(presence(m)).toBeLessThanOrEqual(1)
      const [room, intensity] = roomAt(m)
      clips.add(room)
      expect(intensity > 0 && intensity <= 1).toBe(true)
      const fx = gesture(m)
      if (fx) {
        clips.add(fx[0])
        expect((fx[1].gain ?? 1) > 0 && (fx[1].gain ?? 1) <= 1).toBe(true)
        expect((fx[1].rate ?? 1) >= 0.8 && (fx[1].rate ?? 1) <= 1.3).toBe(true)
        expect(existsSync('public/sound/' + fx[0] + '.mp3')).toBe(true)
        const echo = gesture({ ...m, echo: true })
        const reply = gesture({ ...m, choice: 0 })
        if (r === 13 && i === 301) expect(echo).toEqual(['page', { gain: 0.37 }])
        else expect(echo).toBeUndefined()
        if (r === 13 && i === 282) expect(reply).toEqual(['nib', { gain: 0.62 }])
        else expect(reply).toBeUndefined()
      }
    }
  }
  expect(occurrences).toBeLessThan(route.indices.flat().length / 28)
  expect([...clips].sort()).toEqual(
    readdirSync('public/sound')
      .filter((n) => n.endsWith('.mp3'))
      .map((n) => n.slice(0, -4))
      .sort(),
  )
  expect(passage(position(0, 154))).toBe('first')
  expect(passage(position(5, 223))).toBe('first')
  expect(passage(position(5, 224))).toBe('climb')
  expect(passage(position(5, 225))).toBe('high')
  expect(passage(position(5, 226))).toBe('cut')
  expect(gesture(position(5, 226))?.[0]).toBe('backup')
  expect(passage(position(15, 92))).toBe('fragment')
  expect(passage(position(16, 157))).toBe('fragment')
  expect(passage(position(16, 158))).toBe('release')
})

test('continuous locations, answered knocks and gesture-specific cuts', () => {
  for (const [r, start, end, room] of [
    [4, 56, 96, 'shore'],
    [6, 329, 349, 'fans'],
    [11, 3, 37, 'motors'],
    [16, 49, 104, 'shore'],
  ] as const) {
    for (let i = start; i <= end; i++) expect(roomAt(position(r, i))[0]).toBe(room)
  }
  expect([6, 7, 9].map((i) => gesture(position(11, i))?.[0])).toEqual(['knock', 'belowTwo', 'below'])
  for (const [r, i, key] of [
    [5, 9, 'halfRing'],
    [5, 26, 'gatefall'],
    [5, 35, 'plums'],
    [5, 72, 'faucet'],
    [5, 74, 'splash'],
    [5, 232, 'jointap'],
    [5, 285, 'nib'],
    [5, 292, 'mailflap'],
    [5, 295, 'shoe'],
    [13, 291, 'ring'],
    [15, 35, 'ring'],
    [13, 95, 'tear'],
    [16, 120, 'truck'],
  ] as const) {
    expect(gesture(position(r, i))?.[0]).toBe(key)
  }
})
test('deliberate musical entries, quiet pickups and the three claps', () => {
  for (const [r, changes] of Object.entries(entrances)) {
    for (const [i, seconds] of Object.entries(changes)) {
      expect(score[+r][+i]).toBeDefined()
      expect(entranceAt(position(+r, +i))).toBe(seconds)
      expect(entranceAt(position(+r, +i + 1))).toBe(seconds)
    }
  }
  expect(entranceAt(position(14, 158))).toBe(134.18)
  expect(entranceAt(position(14, 159))).toBe(232.07)
  expect(entranceAt(position(14, 166))).toBe(0)
  expect(delayedGesture(position(1, 169))?.[0]).toBe('buzz')
  expect(automaticDelay(position(14, 157), 2.5, 3)).toBeLessThan(900)
  expect(automaticDelay(position(14, 158), 2.5, 13)).toBeGreaterThan(2500)
  expect(automaticDelay(position(5, 225), 0.25, 13)).toBeGreaterThanOrEqual(1410)
  expect(automaticDelay(position(5, 312), 0.25, 5)).toBeGreaterThanOrEqual(2000)
  expect(passage(position(6, 338))).toBeUndefined()
})

test('A softer cue leaves the duration of an illustrated action intact', () => {
  for (const [i, name, min] of [
    [49, 'stepthree', 1400],
    [53, 'stepfour', 1900],
    [55, 'stepfive', 2300],
    [136, 'inkbirds', 2900],
    [213, 'warmonce', 1700],
    [217, 'warmtwice', 1700],
  ] as const) {
    const fx = gesture(position(12, i))!
    expect(fx[0]).toBe(name)
    expect(fx[1].gain).toBeLessThan(1)
    expect(fx[1].rate).toBeUndefined()
    expect(automaticDelay(position(12, i), 0.1, 2)).toBeGreaterThan(min)
  }
  expect(gesture(position(14, 156))?.[1].rate).toBe(0.94)
  expect(gesture(position(14, 158))?.[1].rate).toBe(1.08)
  expect(gesture(position(12, 94))?.[1]).toEqual({ gain: 0.69 })
})
