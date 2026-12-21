// SPDX-License-Identifier: MPL-2.0
import { chapter, type Mark } from '../book'
import { exchange } from './messages'

export interface Chat {
  typing: boolean
  draft: string
  rows: { me: boolean; text: string }[]
}

// Both drafts disappear before the first message. Keep the thread on the
// same phone through the pause, the choice and the second question.
export function railChat(m: Mark): Chat {
  const { c, i } = m
  if (c === 11) {
    const text = chapter(m).lines[i].text
    return { rows: [], typing: i === 203, draft: i === 199 || i === 201 ? text.slice(1, -1) : '' }
  }
  const rows = exchange(m).map(({ mine, text }) => ({ me: mine, text }))
  return { rows, draft: '', typing: i === 1 || i === 7 }
}
