// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { chapters, following, say, speaker, tag, type Mark } from '../src/book'
import { railChat } from '../src/content/lastTrain'
import { earlierChoices } from '../src/content/recollections'
const chat = (i: number, c = 12) => railChat({ c, i, lap: 1 })
test('Both unsent drafts are erased without creating a message', () => {
  expect(chat(199, 11).draft).toBe('那你呢？')
  expect(chat(201, 11).draft).toBe('我还没有问你，想住在哪里。')
  for (const i of [198, 200, 202, 203, 204]) {
    const v = chat(i, 11)
    expect(v.draft).toBe('')
    expect(v.typing).toBe(i === 203)
    expect(v.rows).toHaveLength(0)
  }
  expect(chat(1).rows).toHaveLength(0)
  expect(chat(2).rows).toEqual([{ me: false, text: '你想问我以后住哪里。' }])
  expect(chat(14).rows.filter((v) => v.text === '还有别的吗？')).toHaveLength(2)
})
test('Choice and response stay on the phone and enter only this playthrough', () => {
  const m = { c: 12, i: 9, lap: 1 } as Mark
  const first = railChat(m)
  const options = chapters[12].lines[9].choices!
  for (const [choice, opt] of options.entries()) {
    const chosen = { ...m, choice }
    expect(speaker(chosen)).toBe('终端 · GPT酱')
    expect(say(chosen).text).toBe(opt.reply)
    const latest = [
      { me: true, text: opt.text },
      { me: false, text: opt.reply },
    ]
    expect(railChat(chosen).rows.slice(-2)).toEqual(latest)
    const next = following(chosen)!
    expect(railChat(next).rows.slice(-3, -1)).toEqual(latest)
    expect(railChat({ ...m, trail: earlierChoices(next, 12) })).toEqual(first)
    expect(chat(10).rows).not.toContainEqual(latest[1])
  }
})
test('Read the first answer in the light of the old letter', () => {
  const versions = new Set<string>()
  for (const choice of [0, 1, 2]) {
    const { trail } = following({ c: 0, i: 119, lap: 1, choice })!
    const mark = { c: 11, i: 178, trail, lap: 1 } as Mark
    expect(say(mark).text).toContain(['右边那一列', '标点', '茶盘'][choice])
    versions.add(tag(mark))
  }
  expect(versions.size).toBe(3)
})
