// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { normalize, parseBackup } from '../src/book'
import { revealTimes } from '../src/typing'

test('old preferences default to read-only skipping and imported UI levels stay in range', () => {
  const prefs = normalize({}).prefs
  expect(prefs.skipUnread).toBe(false)
  expect(prefs.wheel).toBe(true)
  expect(prefs.swipes).toBe(true)
  expect(prefs.resumeAuto).toBe(true)
  expect(prefs.movies).toBe(true)
  expect(prefs.artBrightness).toBe(100)
  const progress = normalize({})
  const imported = (patch: object) => parseBackup(JSON.stringify({
    format: 'raintrain-v1', progress: { ...progress, prefs: { ...prefs, ...patch } },
  })).prefs
  expect(imported({ dialogueOpacity: 1, panelOpacity: 101, uiVolume: -1, skipUnread: 'false' })).toEqual(prefs)
  expect(imported({ artBrightness: 49, resumeAuto: 'yes', movies: 0 })).toEqual(prefs)
  const changes = {
    dialogueOpacity: 65, panelOpacity: 100, uiVolume: 0, hoverSounds: false,
    resumeAuto: false, artBrightness: 57, movies: false,
    pauses: false, skipUnread: true, wheel: false, swipes: false, rightClickMenu: true,
  }
  expect(imported(changes)).toEqual({ ...prefs, ...changes })
})
test('pauses follow the complete punctuation mark and never delay the end of a line', () => {
  expect(revealTimes('好，走。', 20, false, true)).toEqual([50, 100, 150, 200])
  expect(revealTimes('好，走。', 20, true)).toEqual([50, 100, 212, 262])
  expect(revealTimes('「好。」走', 20, true)).toEqual([50, 100, 150, 200, 378])
  expect(revealTimes('……嗯', 20, true)).toEqual([50, 100, 340])
  expect(revealTimes('雨', 20, true, true)[0]).toBeGreaterThan(50)
})
