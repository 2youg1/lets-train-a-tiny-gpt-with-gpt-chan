// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { largePrint } from '../src/content/largePrint'
import { cue, route } from '../src/book'
import { best, train, val } from '../src/content/learningExamples'
import { lettering } from '../src/lettering'

test('large print is in step with the printed ink and hides every unrevealed answer', () => {
  const count = new Map<string, number>()
  for (const [r, order] of route.indices.entries()) {
    for (const i of order) {
      const m = { c: Math.min(15, r), i, lap: r === 16 ? (2 as const) : (1 as const) }
      const id = cue(m).art
      const page = largePrint(id, i)
      if (!page) continue
      count.set(id, (count.get(id) ?? 0) + 1)
      expect(lettering(id, m)).toBeTruthy()
      if (id === 'register') {
        expect(page.circled).toBe(i > 174 ? best : undefined)
        expect(page.rows).toEqual(train.map((tr, k) => [String(k + 1), tr.toFixed(2), val[k].toFixed(2)]))
      }
      if (id === 'teapaper') {
        const ink = JSON.stringify(page)
        expect(ink.includes('第二把壶')).toBe(i >= 164)
        expect(ink.includes('前馈')).toBe(i > 164)
        expect(ink.includes('归一化')).toBe(i > 144)
        expect(ink.includes('禁止加水')).toBe(i > 154)
      }
      if (id === 'mynotes') {
        const copy = JSON.stringify(page)
        expect(copy.includes('错开一格')).toBe(i >= 21)
        expect(copy.includes('第二把壶')).toBe(i >= 24)
        expect(copy.includes('往回走')).toBe(i >= 28)
      }
    }
  }
  expect([...count.keys()].sort()).toEqual(
    [
      'mynotes',
      'eclipsebox',
      'tworeaders',
      'brokenline',
      'lightedbowl',
      'branchreply',
      'pocketfold',
      'mapofsleep',
      'uncovered',
      'pointcard',
      'drawerfloor',
      'pricetags',
      'bytedrawer',
      'twostacks',
      'present',
      'leftbythekettle',
      'teapaper',
      'saucerpage',
      'twoledgers',
      'register',
      'memory',
      'overcoat',
      'sketch',
      'tappedline',
    ].sort(),
  )
  expect(largePrint('lightedbowl', 47)?.paths?.[1].body).toBe('你好！有什么可以帮你的吗？')
  expect(largePrint('pocketfold', 172)?.paths).toHaveLength(1)
  expect(largePrint('pocketfold', 173)?.paths?.[1].body).toBe('记得吃饭再来。')
  expect(largePrint('branchreply', 175)?.paths).toHaveLength(1)
  expect(largePrint('branchreply', 176)?.paths?.[1].body).toBe('好。明天见。')
  for (const i of [323, 324, 325]) {
    const gift = JSON.stringify(largePrint('brokenline', i))
    expect(gift.includes('送给你们')).toBe(i >= 324)
    expect(gift.includes('每年都可以演')).toBe(i >= 325)
  }
  expect(largePrint('eclipsebox', 318)).toBeUndefined()
  expect(largePrint('eclipsebox', 319)?.paths?.[0].body).toContain('66 − 月亮 70 ＝ −4')
  expect(largePrint('eclipsebox', 319)?.paths?.[1].body).toContain('16')
  expect(largePrint('uncovered', 172)?.circled).toBeUndefined()
  expect(largePrint('uncovered', 173)?.circled).toBe(2)
  expect(largePrint('mapofsleep', 273)?.paths?.[0].body).toBe('樟树、茶棚')
  expect(largePrint('mapofsleep', 297)?.paths?.[1].body).toBe('0 山顶、3 风车、4 沙滩')
  expect(largePrint('mapofsleep', 300)?.aside).toContain('2 茶棚　3 风车　4 沙滩')
  expect(largePrint('mapofsleep', 301)?.aside).not.toContain('茶棚')
  expect(largePrint('mapofsleep', 306)?.paths?.[1].body).toContain('沙滩 6 分钟')
  expect(largePrint('mynotes', 19)).toBeUndefined()
  expect(largePrint('saucerpage', 98)?.aside).toEndWith('？')
  expect(largePrint('saucerpage', 99)?.aside).toEndWith('1.5')
  expect(largePrint('saucerpage', 101)?.aside).toBeUndefined()
  expect(largePrint('saucerpage', 102)?.aside).toEndWith('？')
  expect(largePrint('saucerpage', 103)?.aside).toEndWith('8 条')
  expect(largePrint('saucerpage', 106)?.aside).toEndWith('？')
  expect(largePrint('saucerpage', 108)?.aside).toEndWith('64 条')
  expect(largePrint('twoledgers', 54)?.paths).toHaveLength(1)
  expect(largePrint('twoledgers', 55)?.paths).toHaveLength(2)
  expect(largePrint('twoledgers', 58)?.aside).toBeUndefined()
})

test('the price card keeps its blanks until the player accounts for the whole sentence', () => {
  const paper = (i: number) => JSON.stringify(largePrint('pricetags', i))
  expect(paper(184)).not.toContain('8 元')
  expect(paper(187)).toContain('8 元')
  expect(paper(207)).not.toContain('扣 3 分')
  expect(paper(208)).toContain('扣 3 分')
  expect(paper(208)).not.toContain('比特')
  expect(paper(209)).toContain('比特')
  expect(paper(226)).not.toContain('12 字节')
  expect(paper(227)).toContain('12 字节')
  expect(paper(229)).toContain('0.67')
  expect(paper(230)).not.toContain('0.50')
  expect(paper(231)).toContain('0.50')
  expect(paper(231)).not.toContain('BPB')
  expect(paper(232)).toContain('BPB')
  expect(paper(244)).not.toContain('ln 2')
  expect(paper(245)).toContain('ln 2')
  expect(paper(245)).not.toContain('计分词元数')
  expect(paper(246)).toContain('计分词元数')
})
