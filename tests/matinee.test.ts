// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { firstShelter, fourthnap } from '../src/content/lost/fourthnap'
import { type Print, captions, film, foley, duration, files, upright } from '../src/matinee/score'
import { verticals } from '../src/content/frames'
import { tracks } from '../src/audio'

test('a licensed local copy contains exactly the art and recordings it needs', async () => {
  expect(tracks[23].duration).toBe(duration)
  expect(new Set(files).size).toBe(files.length)
  for (const f of files) expect(await Bun.file('public' + f).exists(), f).toBe(true)
  for (const f of upright) expect(verticals.has(f), f).toBe(true)
})

test('six prints: complete speaking roles, readable, ordered and aligned with the marked up script', () => {
  for (const shelter of [0, 1] as const)
    for (const ending of [0, 1, 2] as const) {
      const print: Print = { shelter, ending }
      const movie = film(ending)
      expect(movie[0].at).toBe(0)
      expect(movie.at(-1)?.art).toBe('playcredits')
      expect(movie.find((s) => s.line === 123)?.at).toBe(152.79)
      const lines = captions(print)
      for (let j = 0; j < lines.length; j++) {
        const { start, end, text, line, role } = lines[j]
        expect(start).toBeGreaterThanOrEqual(lines[j - 1]?.end ?? 0)
        expect(end).toBeLessThan(duration)
        expect(end - start).toBeGreaterThan(1)
        expect(text.length).toBeGreaterThan(0)
        expect(text.length / (end - start), line + ' ' + text).toBeLessThan(7)
        if (line === 142) {
          expect(role).toBe('小红')
          expect(start).toBe(209.15)
        }
      }
      const cast = (line: number) => lines.find((row) => row.line === line)?.role
      expect(cast(95)).toBe('我')
      expect(cast(110)).toBe('风车')
      expect(cast(124)).toBe('我')
      expect(cast(128)).toBe('我')
      const spoken = (i: number) =>
        lines
          .filter((s) => s.line === i)
          .map((s) => s.text)
          .join('')
      const play = fourthnap.lines
      for (let i = 81; i <= 142; i++) {
        if (play[i].who)
          expect(spoken(i)).toBe(i === 102 ? firstShelter[shelter] : play[i].text.replace(/^「|」$/g, ''))
      }
      expect(spoken(162)).toBe('……再来一场！')
      expect(spoken(163)).toBe(ending === 1 ? '' : '好！')
      for (const [i, f] of movie.entries()) {
        if (i) expect(f.at).toBeGreaterThan(movie[i - 1].at)
        expect(files.includes('/art/' + f.art + '.webp')).toBe(true)
        expect(files.includes('/portrait/' + f.art + '.webp')).toBe(true)
      }
      const sounds = foley(ending)
      expect(sounds.filter((v) => [126, 127].includes(v.line)).map((v) => v.at)).toEqual([162.98, 164.92])
      expect(sounds.find((v) => v.line === 164)?.at).toBe([218.65, 217.96, 221.26][ending])
      for (const s of sounds) {
        expect(s.at).toBeGreaterThanOrEqual(0)
        expect(s.at).toBeLessThan(duration)
        expect(files.includes(s.file)).toBe(true)
      }
    }
})
