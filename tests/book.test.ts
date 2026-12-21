// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { existsSync } from 'node:fs'
import {
  chapters,
  split,
  endings,
  firstPage,
  following,
  tag,
  say,
  cue,
  normalize,
  parseBackup,
  experiments,
  plates,
  type Mark,
} from '../src/book'
import { episodes } from '../src/content/lost'
import { tracks } from '../src/audio'

test('each scene, audio cue, experiment and choice is reachable', () => {
  expect(split).toBe(7)
  expect(chapters.length).toBe(15)
  const available = new Set<string>(['title'])
  const usedTracks = new Set<number>()
  const ids = new Set<string>()
  for (const ch of [...chapters, ...endings]) {
    expect(ch.lines.length).toBeGreaterThan(50)
    expect(ch.lines[0].art).toBeTruthy()
    expect(ch.lines[0].music).toBeDefined()
    for (const l of ch.lines) {
      expect(l.text.trim().length).toBeGreaterThan(0)
      expect(l.text.length).toBeLessThanOrEqual(65)
      if (l.art) {
        expect(plates[l.art]).toBeTruthy()
        expect(existsSync('public/art/' + l.art + '.webp')).toBe(true)
        available.add(l.art)
      }
      if (l.music != null) {
        usedTracks.add(l.music)
        expect(existsSync('public' + tracks[l.music].url)).toBe(true)
      }
      if (l.lab) {
        expect(l.choices).toBeFalsy()
        expect(ids.has(l.lab)).toBe(false)
        ids.add(l.lab)
      }
      for (const choice of l.choices || []) expect(choice.text && choice.reply).toBeTruthy()
    }
  }
  expect(ids.size).toBe(39 + episodes.length)
  expect(experiments(13)).toEqual(['leak', 'metric', 'variance', 'benchmark'])
  expect(available.size).toBe(Object.keys(plates).length)
  expect(usedTracks.size).toBe(tracks.length)
  expect(tracks.reduce((time, t) => time + t.duration, 0)).toBeGreaterThan(3600)
})
for (const lap of [1, 2] as const) {
  test('no skip loops on route ' + lap, () => {
    const visited = new Set<string>()
    let echoCount = 0
    let m: Mark | null = { ...firstPage, lap }
    let final = ''
    while (m) {
      const id = tag(m)
      expect(visited.has(id)).toBe(false)
      visited.add(id)
      if (m.echo) echoCount++
      expect(plates[cue(m).art]).toBeTruthy()
      const page = say(m)
      final = page.text
      m = page.choices?.length ? { ...m, choice: page.choices.length - 1 } : following(m)
    }
    expect(echoCount).toBe(
      lap === 2
        ? chapters
            .concat(endings[1])
            .flatMap((c) => c.lines)
            .filter((l) => l.echo).length
        : 0,
    )
    expect(final).toBe(endings[lap - 1].lines.at(-1)!.text)
  })
}
test('save normalization and backup checks', () => {
  const state = normalize({ auto: { mark: firstPage, time: 100, history: [{ ...firstPage, c: 999 }] } })
  expect(state.auto?.history).toEqual([firstPage])
  expect(state.saves).toHaveLength(6)
  expect(parseBackup(JSON.stringify({ format: 'raintrain-v1', progress: state }))).toEqual(state)
  expect(() => parseBackup('{}')).toThrow()
  const invalid = { ...state.auto, mark: { ...firstPage, c: 999 } }
  for (const saves of [[], [invalid, null, null, null, null, null]]) {
    const backup = JSON.stringify({ format: 'raintrain-v1', progress: { ...state, saves } })
    expect(() => parseBackup(backup)).toThrow()
  }
})
