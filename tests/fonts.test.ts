// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { normalize } from '../src/book'
import { fontDefaults, fontStyle, parseStack } from '../src/fonts'

test('pre-font journals retain existing preferences and acquire safe defaults', () => {
  const old = JSON.parse('{"prefs":{"size":125,"muted":true,"volume":38}}')
  const prefs = normalize(old).prefs
  expect(prefs).toMatchObject({ ...fontDefaults, size: 125, muted: true, volume: 38 })
  expect(fontStyle(prefs)['--reading']).toBe('var(--ui)')
  expect(fontStyle(prefs)['--mono']).toBe('var(--sarasa)')
})

test('a backup can specify ordered font names but no CSS or out-of-range metrics', () => {
  const prefs = normalize({}).prefs
  const next = normalize({
    prefs: {
      ...prefs, readingFont: 'serif', uiFont: 'custom:Maple Mono，"更纱等宽 SC", monospace',
      codeFont: 'custom:url(https://example.org)', codeSize: 99, codeLeading: -1,
    },
  }).prefs
  expect(fontStyle(next)['--ui']).toBe('"Maple Mono", "更纱等宽 SC", monospace, var(--sarasa)')
  expect(fontStyle(next)['--reading']).toBe('serif, var(--sarasa)')
  expect(next.codeFont).toBe('sarasa')
  expect(next.codeSize).toBe(14)
  expect(next.codeLeading).toBe(1.6)
  for (const text of ['a; color:red', 'A,,B', '"A', 'var(--ui)', 'a'.repeat(241)]) {
    expect(parseStack(text)).toBeNull()
  }
})
