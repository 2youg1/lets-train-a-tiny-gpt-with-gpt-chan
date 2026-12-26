// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { say, following, type Mark } from '../src/book'
import { cleanResult, souvenir } from '../src/content/results'
import { raceScore, raceAdvice, runTicket, compareRuns, takePatch } from '../src/labs/racePlan'
import { RainModel } from '../src/labs/firstModel'
import { keepsake, isTrainingNote } from '../src/labs/keepsake'
import { singleSave, parseTransfer } from '../src/savefiles'

test('a fifth patch previews a swap and every saved ticket can be replayed exactly', () => {
  for (const card of [0, 1, 2, 3, 4]) {
    const selected = [0, 1, 2, 3, 4].filter((n) => n !== card)
    const before = { items: selected, pending: -1 }
    const ticket = runTicket(before.items, 840)
    const waiting = takePatch(before, card)
    expect(waiting.pending).toBe(card)
    expect(runTicket(waiting.items, 840)).toEqual(ticket)
    expect(takePatch(waiting, card)).toEqual(before)
    for (const remove of selected) {
      const after = takePatch(waiting, remove)
      expect(after.pending).toBe(-1)
      expect(new Set(after.items)).toEqual(new Set([0, 1, 2, 3, 4].filter((i) => i !== remove)))
      expect(runTicket(takePatch(takePatch(after, remove), card).items, 840)).toEqual(ticket)
    }
    expect(before).toEqual({ items: ticket.items, pending: -1 })
  }
  const first = runTicket([0, 1, 2], 1000)
  const second = runTicket([0, 1, 2, 3], 840)
  expect(compareRuns(first, second)).toBe('每步多花 4 ms，合计省下 12.64 秒')
  expect(compareRuns(second, first)).toBe('每步省下 4 ms，合计多花 12.64 秒')
  expect(compareRuns(first, runTicket([2, 0, 1], 1000))).toBe('每步不变，合计不变')
})

test('all legal finishes retain their actual time in the story and the shared save', () => {
  const signatures: string[] = []
  for (let mask = 0; mask <= 31; mask++) {
    const changes = [0, 1, 2, 3, 4].filter((i) => (1 << i) & mask)
    for (let n = 700; n <= 1000; n += 20) {
      const score = raceScore(changes, n)
      const advice = raceAdvice(changes, n)
      if (changes.length > 4) expect(advice).toContain('只够四项')
      else if (score.stepMs * score.goal <= 90000) {
        if (score.goal > n) expect(advice).toContain('还差 ' + (score.goal - n) + ' 步')
        else if (score.seconds > 90) expect(advice).toContain('多跑的')
        else expect(advice).toBe('')
      } else {
        expect(advice).toContain(((score.stepMs * score.goal) / 1000).toFixed(2) + ' 秒')
        if (score.goal === 800) expect(advice).toContain('每一步更快')
        if (score.stepMs === 100) expect(advice).toContain('少走几步')
      }
      const flags = Array.from({ length: 5 }, (_, i) => +changes.includes(i))
      const note =
        '# 模拟赛\nbf16, flash, overlap, muon, tune = [' +
        flags.join(',') +
        ']\nsteps = ' +
        n +
        '\nstep_ms = 132'
      const mark = following({ lap: 1, c: 14, i: 151 }, note)!
      if (changes.length > 4 || score.seconds > 90 || score.loss > 3.28) {
        expect(mark.result).toBeUndefined()
        continue
      }
      const data = parseTransfer(singleSave({ mark, history: [mark], time: 17 }))
      if (data.kind !== 'page') throw new Error()
      const line = say(data.slot.mark).text
      expect(line).toContain(score.seconds.toFixed(2) + ' 秒')
      expect(line).toContain(score.loss.toFixed(3))
      signatures.push(score.seconds.toFixed(2))
      let sheet = mark
      for (let i = 153; i <= 158; i++) {
        sheet = following(sheet)!
        expect(sheet.result).toEqual(mark.result)
        const shared = parseTransfer(singleSave({ mark: sheet, history: [mark, sheet], time: 17 }))
        if (shared.kind !== 'page') throw new Error()
        expect(shared.slot.mark.result).toEqual(mark.result)
      }
      expect(following(sheet)?.result).toBeUndefined()
    }
  }
  expect(signatures.sort()).toEqual(['87.36', '89.44', '89.60'])
})
test('a first line stays on its own bookmark after a different temperature, reroll or retraining', () => {
  const model = new RainModel(),
    other = new RainModel()
  model.train(120)
  const sample = model.sample('明天', 1.1, 425)
  const first = keepsake(model, '明天', 1.1, 425, sample)
  const lab: Mark = { c: 6, i: 215, lap: 2 }
  let page = following(lab, first)!
  const result = { type: 'sample', before: other.sample('明天', 1.1, 425), after: sample, steps: 120 }
  expect(page.result).toEqual(result as typeof page.result)
  model.train(120)
  const second = keepsake(model, '我', 0.8, 118, model.sample('我', 0.8, 118))
  for (let i = 216; i <= 222; i++) {
    const message = singleSave({ mark: page, time: 10, history: [page] })
    expect(message).not.toContain('matrices')
    const data = parseTransfer(message)
    if (data.kind !== 'page') throw new Error()
    expect(data.slot.mark.result).toEqual(result as typeof page.result)
    page = following(page, second)!
  }
  expect(page.result).toBeUndefined()
  expect(souvenir(6, 216, second)).not.toEqual(result as typeof page.result)
  expect(isTrainingNote('# coding: custom\n# 备注\n' + first)).toBe(false)
  expect(souvenir(6, 216, second + ' ')).toBeUndefined()
  expect(
    cleanResult(6, 216, { type: 'sample', steps: 120, before: '雨', after: '我<script>' }),
  ).toBeUndefined()
  expect(cleanResult(14, 152, { type: 'race', steps: 800, mask: 31 })).toBeUndefined()
})

import { normalize, cleanSlot } from '../src/book'
import { allSaves } from '../src/savefiles'

test('the first model, the active notebook model and slot copies remain distinct and private', () => {
  const m = new RainModel()
  m.train(120)
  const first = keepsake(m, '明天', 0.8, 118, m.sample('明天', 0.8, 118))
  m.train(120)
  const second = keepsake(m, '雨', 1.3, 425, m.sample('雨', 1.3, 425))
  const mark = following({ lap: 1, c: 6, i: 215 }, first)!
  const slot = { mark, history: [mark], time: 33, model: first }
  const journal = normalize({
    firstModel: first,
    codes: { train: second },
    auto: { ...slot, model: second },
    saves: [slot],
  })
  const complete = parseTransfer(allSaves(journal))
  if (complete.kind !== 'journal') throw Error()
  expect(complete.journal.firstModel).toBe(first)
  expect(complete.journal.auto?.model).toBe(second)
  expect(complete.journal.saves[0]?.model).toBe(first)
  expect(complete.journal.codes.train).toBe(second)
  expect(cleanSlot({ ...slot, model: 'junk' }, true)?.model).toBeUndefined()
  expect(singleSave(slot)).not.toContain('matrices')
  const packet = parseTransfer(JSON.stringify({ format: 'raintrain-slot-v1', slot }))
  if (packet.kind !== 'page') throw Error()
  expect(packet.slot.model).toBeUndefined()
  expect(packet.slot.mark.result).toEqual(slot.mark.result)
  expect(normalize({ codes: { train: second } }).firstModel).toBe(second)
})
