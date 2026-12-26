// SPDX-License-Identifier: MPL-2.0
import { appearances, chapters, chapter, route, split, tag, type Journal, type Mark } from '../book'
import { callbacks, moments, remember } from './recollections'

export const volumeOf = (m: Mark) => (m.c < split ? 1 : m.c < chapters.length ? 2 : 3)
export function appearancesIn(id: string, filter: number) {
  const all = appearances.get(id) ?? []
  return filter < 1 || filter > 3 ? all : all.filter((m) => volumeOf(m) === filter)
}
const place = (m: Mark) => tag(m).split('.', 2).join('.')

// A read tag contains the reply/echo and the choice recalled on this line.
// Reconstruct only that local fact if the original bookmark has rolled out of
// history. Never borrow a later decision from a different playthrough.
function fromTag(mark: Mark, key: string) {
  const [, , choice, state] = key.split('.')
  const echo = state?.startsWith('1')
  const line = chapter(mark).lines[mark.i]
  const m = { ...mark }
  if (echo) {
    if (!line.echo) return
    m.echo = true
    m.lap = 2
  }
  if (choice !== '-') {
    if (!line.choices?.[Number(choice)]) return
    m.choice = Number(choice)
  }
  if (state?.length === 2) {
    const r = mark.c === 15 ? 14 + mark.lap : mark.c
    const rec = callbacks[r + '.' + mark.i + (echo ? '.echo' : '')]
    const pos = moments.findIndex(([name]) => name === rec?.[0])
    if (pos < 0 || !'012'.includes(state[1])) return
    m.trail = '-'.repeat(pos) + state[1]
  }
  return tag(m) === key ? m : undefined
}

// A chapter may reuse a shot seen before the ledger was added. Count
// a page only when one of its own lines has been read or saved.
export function openedLedger(journal: Journal) {
  const opened = new Set<number>()
  const visit = (m: Mark) => {
    const leaf = route.extra(m)
    if (leaf) opened.add(leaf.episode.chapter)
  }
  for (const s of [...journal.saves, journal.quick, journal.auto]) {
    if (!s) continue
    visit(s.mark)
    for (const m of s.history) visit(m)
  }
  for (const key of journal.read) {
    const [c, i] = key.split('.', 2).map(Number)
    if (!Number.isInteger(c) || !Number.isInteger(i) || opened.has(c)) continue
    const m: Mark = { c, i, lap: 1 }
    if (route.extra(m) && fromTag(m, key)) opened.add(c)
  }
  return opened
}

// Captions may only show a line the player has reached. Prefer the exact
// snapshot in the current save, particularly for choices and sampled text.
export function witnesses(journal: Journal) {
  const seen = new Map<string, Set<string>>()
  const saved = new Map<string, Mark>()
  function note(key: string, m?: Mark) {
    const position = key.split('.', 2).join('.')
    if (!seen.has(position)) seen.set(position, new Set())
    seen.get(position)!.add(key)
    if (m) saved.set(key, m)
  }
  const slot = (s: Journal['auto']) => {
    if (!s) return
    for (const m of s.history) note(tag(m), m)
    note(tag(s.mark), s.mark)
  }
  for (const s of journal.saves) slot(s)
  slot(journal.quick)
  for (const key of journal.read) {
    const result = journal.exposures[key]
    if (result && Object.hasOwn(journal.exposures, key)) {
      const [c, i] = key.split('.', 2).map(Number)
      note(key, { c, i, lap: 1, result })
    } else note(key)
  }
  slot(journal.auto)
  return (marks: Mark[]) =>
    marks.flatMap((m) => {
      const lines = chapter(m).lines,
        known: Mark[] = []
      let markAfter: string | undefined
      const order = route.itinerary(m)
      for (let n = route.ordinal(m); n < order.length; n++) {
        const i = order[n]
        if (i !== m.i && lines[i].art) break
        const mark = { ...m, i }
        const tags = seen.get(place(mark))
        if (!tags) continue
        const rows = Array.from(tags, (key) => saved.get(key) ?? fromTag(mark, key))
        let trail: string | undefined
        for (const row of rows) {
          if (!row) continue
          const held = remember(row)
          if (held) trail = held
          known.push(
            !row.trail && markAfter && rows.length === 1 && !saved.has(tag(row))
              ? { ...row, trail: markAfter }
              : row,
          )
        }
        // Preserve the exposure on the adjoining lines of the same take
        // if all that remains is a read tag for the choice.
        if (trail) markAfter = trail
      }
      return known
    })
}
