// SPDX-License-Identifier: MPL-2.0
import {
  galleryOrder,
  chapters,
  chapter,
  route,
  plates,
  section,
  say,
  speaker,
  type Journal,
  type Mark,
} from '../book'
import { visibleSender } from './messages'
import { appearancesIn, witnesses } from './replays'

export const prints = galleryOrder.map((id, i) => ({ id, ordinal: String(i + 1).padStart(2, '0') }))
export const leaves = chapters.flatMap((_, c) => route.entry(c)?.episode ?? [])
const selector = (m: Mark) => (m.c < chapters.length ? 'c' + m.c : 'end' + m.lap)

function onShelf(m: Mark, shelf: string) {
  if (shelf.startsWith('lost')) {
    const leaf = route.extra(m)
    return !!leaf && (shelf === 'lost' || shelf === 'lost' + leaf.episode.chapter)
  }
  return shelf === selector(m)
}
function clean(q: string) {
  return (
    q
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\s+/gu, '')
      // Quotation marks can be dropped. A clock time and a decimal keep their
      // separators, even when they sit inside the title of a remembered line.
      .replace(/\p{P}/gu, (mark, i, line) =>
        /[.:/]/.test(mark) && /\d/.test(line[i - 1]) && /\d/.test(line[i + 1]) ? mark : '',
      )
  )
}

// Search only the lines this journal remembers, never an unseen reply or an
// imported save's unread neighbours. A hit carries the exact take, including
// its alternate painting, through to the filmstrip and the enlarged print.
export function catalogue(journal: Journal, part: number, shelf: string) {
  const known = witnesses(journal)
  const unlocked = new Set(journal.plates)
  const stars = new Set(journal.favorites)
  const here = new Map<string, Mark[]>()
  const cache = new Map<string, Mark[]>()
  const shots = (id: string) => here.get(id) ?? []
  const seen = (id: string) => {
    if (!cache.has(id)) cache.set(id, unlocked.has(id) ? known(shots(id)) : [])
    return cache.get(id)!
  }
  const rows = prints.filter(({ id }) => {
    if (part === 4 && !stars.has(id)) return false
    const all = appearancesIn(id, part)
    const matches = shelf ? all.filter((m) => onShelf(m, shelf)) : all
    if ((shelf || (part > 0 && part < 4)) && !matches.length) return false
    here.set(id, matches)
    return true
  })
  // Keep the archive number, but a page-specific roll plays its own shots
  // in story order. Shared drawings can predate the chapter by hundreds of cards.
  if (shelf)
    rows.sort((a, b) => {
      const m = shots(a.id)[0],
        n = shots(b.id)[0]
      return m.c - n.c || m.lap - n.lap || route.ordinal(m) - route.ordinal(n)
    })
  const words = new WeakMap<Mark, string>()
  const text = (m: Mark) => {
    if (!words.has(m)) {
      const line = say(m)
      words.set(m, [line.text, line.handset ?? '', visibleSender(m), speaker(m)].map(clean).join('\n'))
    }
    return words.get(m)!
  }
  const sections = new WeakMap<Mark, string>()
  const context = (m: Mark) => {
    if (sections.has(m)) return sections.get(m)!
    const leaf = route.extra(m)?.episode
    const entry = clean([section(m.c), chapter(m).title, leaf ? '失物簿' + leaf.title : ''].join(' '))
    sections.set(m, entry)
    return entry
  }
  const matches = (raw: string) => {
    const q = clean(raw)
    const focus = new Map<string, number>()
    const byNumber = /^#?\d+$/.test(raw.normalize('NFKC').trim())
    const filtered = q
      ? rows.filter(({ id, ordinal }) => {
          if (byNumber) return Number(q) === Number(ordinal)
          if (!unlocked.has(id)) return false
          const scenes = seen(id)
          const onLine = scenes.findIndex((m) => text(m).includes(q))
          if (onLine >= 0) {
            focus.set(id, onLine)
            return true
          }
          return clean(plates[id]).includes(q) || scenes.some((m) => context(m).includes(q))
        })
      : rows
    return { rows: filtered, focus }
  }
  return { shots, seen, matches, unlocked, stars }
}
