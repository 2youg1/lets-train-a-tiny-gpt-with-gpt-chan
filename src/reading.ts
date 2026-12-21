// SPDX-License-Identifier: MPL-2.0
import type { Chapter, Line } from './types'
import type { Cue, Effect } from './ambience'
import type { Bed } from './content/frames'

export type Sounding = readonly [Bed, number]
export type Stroke = Cue | [Cue, number | Effect]
type Cues<T> = Readonly<Record<number, T>>
export type Episode = {
  chapter: number
  after: number
  sender?: string
  title: string
  lines: Line[]
  score: Cues<number>
  presence?: Cues<number>
  minimum?: Cues<number>
  rooms: Cues<Sounding>
  effects?: Cues<Stroke>
}
type Folio = { episode: Episode; first: number; offset: number; room: Sounding; presence: number }
type Page = { c: number; i: number; lap: 1 | 2 }

// The file format, illustrations and older dialogue sheets all refer to the
// same permanent line IDs. Insert a scene in reading order, leaving every
// existing ID untouched. Only reader-facing ordinals use the new order.
export function bind(reels: Chapter[], episodes: Episode[]) {
  const indices = reels.map((ch) => ch.lines.map((_, i) => i))
  const folios = reels.map(() => new Map<number, Folio>())
  const inserted = new Set<string>()
  for (const episode of episodes) {
    const { chapter: c, after, lines, score, rooms } = episode
    const ch = reels[c]
    const slot = c + '.' + after
    if (
      !ch ||
      !ch.lines[after] ||
      !ch.lines[after + 1] ||
      inserted.has(slot) ||
      !lines[0]?.art ||
      score[0] === undefined ||
      !rooms[0]
    )
      throw new Error('Invalid story insertion at ' + slot)
    inserted.add(slot)
    const first = ch.lines.length
    // Resume the exact original shot, including when the next line used
    // to be in the middle of a longer take.
    const resume = ch.lines[after + 1]
    if (!resume.art) {
      for (let i = after; i >= 0 && !resume.art; i--) resume.art = ch.lines[i].art
    }
    let room = rooms[0],
      presence = 1
    for (const [offset, row] of lines.entries()) {
      room = rooms[offset] ?? room
      presence = episode.presence?.[offset] ?? presence
      folios[c].set(first + offset, { episode, first, offset, room, presence })
      ch.lines.push({ ...row, music: score[offset] ?? row.music })
    }
    const order = indices[c]
    order.splice(order.indexOf(after) + 1, 0, ...lines.map((_, i) => first + i))
  }
  const positions = indices.map((order) => {
    const ordinals: number[] = []
    order.forEach((line, number) => (ordinals[line] = number))
    return ordinals
  })
  const reel = (m: Page) => (m.c === reels.length - 2 ? m.c + m.lap - 1 : m.c)
  const ordinal = (m: Page) => positions[reel(m)][m.i]
  const itinerary = (m: Page) => indices[reel(m)]
  const nextLine = (m: Page) => itinerary(m)[ordinal(m) + 1]
  const extra = (m: Page) => folios[reel(m)]?.get(m.i)
  const entry = (c: number) => folios[c]?.values().next().value as Folio | undefined
  return { ordinal, itinerary, nextLine, extra, entry, indices }
}
