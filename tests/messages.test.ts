// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { following, say, source, type Mark } from '../src/book'
import { correspondence, privateMessages } from '../src/content/messages'

test('the phone displays only messages up through the current line', () => {
  let m: Mark | null = { c: 0, i: 0, lap: 2 }
  let count = 0
  while (m) {
    const feed = correspondence(m)
    if (feed) {
      expect(say(m).who).toBe('终端')
      expect(feed.last.text).toBe(say(m).text.slice(feed.last.prefix))
      if (feed.kind === 'source') expect(feed.last.text).toContain(' print(')
      for (const row of feed.history) if (/^[0-9]+$/.test(row.key)) expect(+row.key).toBeLessThan(m.i)
      count++
    }
    m = following(m)
  }
  expect(count).toBe(30)
  const line = (i: number) => correspondence({ c: 0, i, lap: 1 })!
  expect(line(5).last.text).toBe(line(5).history[1].text)
  expect(line(4).history.length).toBe(2)
  expect(line(54).history.length).toBe(2)
  expect(line(176)).toBeUndefined()
  expect(privateMessages(175)).toHaveLength(1)
  expect(privateMessages(176)).toHaveLength(2)
  expect(privateMessages(176)[1].text).not.toBe(line(5).last.text)
})
test('a player can reread the exact message sent on their own route without another branch appearing', () => {
  const m: Mark = { c: 12, i: 9, lap: 1 }
  const options = source(m).choices!
  for (const [i, pair] of options.entries()) {
    const answer = { ...m, choice: i }
    const next = following(answer)!
    expect(correspondence(answer)!.last.text).toBe(pair.reply)
    const history = correspondence(next)!.history.map((e) => e.text)
    expect(history).toContain(pair.text)
    expect(history).toContain(pair.reply)
    expect(correspondence(m)!.history.some((e) => e.text === pair.text)).toBe(false)
    for (const other of options) if (other !== pair) expect(history).not.toContain(other.text)
  }
})
