// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { cue, type Mark } from '../src/book'
import { remember } from '../src/content/choices'
import prints from '../src/content/lessonPrints.json'
import { printInk, printMark } from '../src/galleryPrint'

const scene = (c: number, i: number, choice = 0): Mark => ({
  c,
  i,
  lap: 1,
  trail: c === 6 && i >= 182 ? remember({ c: 6, i: 181, lap: 1, choice }) : undefined,
})
test('every classroom print belongs to its picture, line and choice', () => {
  const names = new Set<string>()
  for (const [id, frames] of Object.entries(prints)) {
    for (const [key, name] of Object.entries(frames)) {
      const [c, i, choice] = key.split('.').map(Number)
      const mark = scene(c, i, choice)
      expect(cue(mark).art).toEqual(id)
      expect(printInk(id, mark)).toBe('teaching|' + name)
      expect(printInk(id, { ...mark, echo: true })?.startsWith('teaching|')).toBeFalsy()
      names.add(name + '.webp')
    }
    expect(printInk(id)?.startsWith('teaching|')).toBeFalsy()
  }
  const files = readdirSync('public/memory')
    .filter((name) => name.startsWith('lesson-'))
    .sort()
  expect([...names].sort()).toEqual(files)
  for (const file of files) {
    const data = readFileSync('public/memory/' + file)
    expect(data.toString('ascii', 8, 16)).toBe('WEBPVP8L')
    const info = data.readUInt32LE(21)
    expect([1 + (info & 16383), 1 + ((info >>> 14) & 16383), (info >>> 28) & 1]).toEqual([1920, 1080, 1])
  }
})

test('the first mark on the board cannot disclose later answers', () => {
  for (const [id, c, moments] of [
    ['projector', 0, [133, 134, 136]],
    ['seaview', 2, [57, 58, 66, 68]],
    ['answers', 3, [56, 57, 58, 59, 60, 62, 63, 76, 77, 78]],
    ['slide', 3, [65, 67, 73]],
    ['fog', 3, [130, 131, 134, 137, 141, 142, 143, 144, 149]],
    ['writetop', 4, [141, 149, 170, 178, 188, 205, 251, 260]],
    ['cleardesk', 6, [140, 182, 184]],
    ['monitor', 5, [238, 240]],
  ] as const) {
    const seen: Mark[] = moments.map((i) => scene(c, i))
    const inks = seen.map((m) => printInk(id, m))
    expect(inks.every((s) => s?.startsWith('teaching|'))).toBe(true)
    expect(new Set(inks).size).toBe(moments.length)
    for (const [n, m] of seen.entries()) {
      expect(printMark(id, [m])).toEqual(m)
      if (id !== 'monitor') expect(printMark(id, seen.slice(0, n + 1))).toEqual(m)
    }
  }
  for (const [c, i, id] of [
    [0, 132, 'projector'],
    [3, 75, 'slide'],
    [4, 156, 'writetop'],
    [4, 256, 'writetop'],
    [6, 139, 'cleardesk'],
  ] as const)
    expect(printInk(id, scene(c, i))?.startsWith('teaching|')).toBeFalsy()
  expect(new Set([0, 1, 2].map((n) => printInk('cleardesk', scene(6, 182, n)))).size).toBe(3)
})
