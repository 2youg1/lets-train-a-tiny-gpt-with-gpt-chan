// SPDX-License-Identifier: MPL-2.0
import { chapter, say, speaker, type Mark } from '../book'
import { answer } from './recollections'

type Entry = { key: string; text: string; mine: boolean; prefix: number }
export type EntryBook = {
  kind: 'phone' | 'source'
  name: string
  local: boolean
  low: boolean
  history: Entry[]
  last: Entry
}

// These are the messages actually exchanged on this night. Looking back
// rebuilds the thread from the bookmark, never from the end of the chapter.
const calls: Record<number, number[][]> = {
  0: [[2, 3, 4, 5], [52, 53, 54], [118], [175, 176]],
  1: [[170, 173, 176]],
  2: [[0, 1, 2]],
  4: [[105]],
  5: [[311, 313]],
  12: [[2, 3, 4, 5, 6, 9, 10, 11, 12]],
  13: [[44, 45, 46, 47]],
}
export function correspondence(m: Mark): EntryBook | undefined {
  if (m.echo || chapter(m).lines[m.i]?.handset) return
  const cycle = calls[m.c]?.find((ids) => ids.includes(m.i))
  if (!cycle) return
  const source = m.c === 0 && cycle[0] === 52
  const local = m.c === 0 && cycle[0] !== 118
  const entries = exchange(m, cycle)
  const last = entries.pop()!
  return {
    kind: source ? 'source' : 'phone',
    name: source ? '候车室.py' : local ? '等车小程序' : 'GPT酱',
    low: m.c === 0 && cycle[0] === 2,
    local,
    history: entries.slice(m.c === 12 && m.i === 9 && m.choice == null ? -1 : -3),
    last,
  }
}
// Chapter 12 keeps a separate phone in the painting. Its dialogue box
// uses the normal story byline even when the phone has messages of its own.
export function visibleSender(m: Mark) {
  return (m.c !== 12 && correspondence(m)?.name) || speaker(m)
}

// The phone in the painting can stay on a pause between two messages.
export function exchange(m: Mark, cycle = calls[m.c]?.[0] ?? []) {
  const entries: Entry[] = []
  const lines = chapter(m).lines
  const add = (key: string, value: string, mine = false) => {
    const token = /^(我|GPT酱|程序)　+/.exec(value)
    const prefix = token?.[0].length ?? 0
    entries.push({ key, text: value.slice(prefix), mine: mine || token?.[1] === '我', prefix })
  }
  for (const id of cycle) {
    if (id > m.i) break
    if (m.c === 1 && id === 176) add('reply', '晚安。', true)
    add(String(id), lines[id].handset ?? lines[id].text)
    if (m.c === 12 && id === 9) {
      const index = id === m.i ? m.choice : answer(m.trail, 'home')
      const branch = index != null ? lines[id].choices?.[index] : undefined
      if (branch) {
        add('question' + index, branch.text, true)
        add('reply' + index, id === m.i ? say(m).text : branch.reply)
      }
    }
  }
  return entries
}

export const mountainNote = ['三个插座都能用。', '记得吃饭再来。'] as const
export function privateMessages(i: number) {
  return exchange({ c: 0, i, lap: 1 }, i === 47 ? [4, 5] : [175, 176])
}
