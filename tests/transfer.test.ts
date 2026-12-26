// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { normalize, say, firstPage, type Slot, type Mark } from '../src/book'
import { parseTransfer, allSaves, singleSave, importSave } from '../src/savefiles'
const bookmark: Mark = { c: 1, i: 10, lap: 2, trail: '1' }
const slot: Slot = { mark: bookmark, time: 9876501, history: [{ ...firstPage, lap: 2 }, bookmark] }
test('the quick slot is independent of the six manual slots and optional in older backups', () => {
  const current = normalize({ quick: slot })
  expect(current.auto).toBeNull()
  expect(current.saves).toEqual(Array(6).fill(null))
  expect(parseTransfer(allSaves(current))).toEqual({ kind: 'journal', journal: current })
  const old = { ...current, quick: undefined }
  const imported = parseTransfer(JSON.stringify({ format: 'raintrain-v1', progress: old }))
  if (imported.kind !== 'journal') throw Error()
  expect(imported.journal.quick).toBeNull()
  expect(importSave(current, { slot, index: 2 }).quick).toEqual(slot)
  const bad = { ...slot, mark: { ...bookmark, i: -1 } }
  expect(() => parseTransfer(allSaves({ ...current, quick: bad }))).toThrow()
})
test('sharing keeps local choices, never bundles Python or other data', () => {
  const current = normalize({
    auto: slot,
    codes: { train: 'private' },
    read: ['0.0.-.0'],
    endings: [1],
    saves: [null, slot],
  })
  const dirty = { ...slot, extra: 'secret', mark: { ...slot.mark, body: 'secret' } }
  const data = singleSave(dirty)
  expect(data).not.toContain('secret')
  const entry = parseTransfer(data)
  if (entry.kind !== 'page') throw Error()
  expect(entry.slot).toEqual(slot)
  expect(say(entry.slot.mark).text).not.toEqual(say({ ...bookmark, trail: undefined }).text)
  const recipient = normalize({ codes: { branch: 'my note' }, saves: [{ ...slot, time: 10 }] })
  const next = importSave(recipient, { slot: entry.slot, index: 4 })
  expect(next.saves[4]).toEqual(slot)
  expect(recipient.saves[4]).toBeNull()
  expect({ ...next, saves: recipient.saves }).toEqual(recipient)
  expect(() => importSave(recipient, { slot, index: 6 })).toThrow()
  expect(parseTransfer('\uFEFF' + allSaves(current))).toEqual({ kind: 'journal', journal: current })
})
test('files carry only in-range validated marks and up to 512 entries', () => {
  const altered = { ...slot, history: [...Array(513).fill(firstPage), bookmark] }
  const result = parseTransfer(singleSave(altered))
  if (result.kind !== 'page') throw Error()
  expect(result.slot.history.length).toEqual(512)
  expect(result.slot.history.at(-1)).toEqual(bookmark)
  for (const bad of [
    null,
    {},
    { format: 'raintrain-slot-v2', slot },
    ...[
      null,
      {},
      { ...slot, time: 1e24 },
      { ...slot, mark: { ...firstPage, i: -1 } },
      { ...slot, mark: { ...firstPage, lap: 3 } },
      { ...slot, mark: { ...firstPage, c: '0' } },
    ].map((slot) => ({ format: 'raintrain-slot-v1', slot })),
  ])
    expect(() => parseTransfer(JSON.stringify(bad))).toThrow()
})
test('only the original full Python template qualifies as a portable trained model', async () => {
  const { RainModel } = await import('../src/labs/firstModel')
  const { keepsake, isTrainingNote } = await import('../src/labs/keepsake')
  const model = new RainModel()
  model.train(120)
  const note = '# 第一次训练\n# 认真看雨。\n' + keepsake(model, '我', 0.8, 118, model.sample('我', 0.8, 118))
  expect(isTrainingNote(note)).toBe(true)
  expect(isTrainingNote(note + 'print(123)')).toBe(false)
  expect(isTrainingNote(note.replace('import math', 'print(456)'))).toBe(false)
})

import { earlierChoices } from '../src/content/recollections'
test('a chapter jump can inherit past choices but never later outcomes', () => {
  const original = { c: 5, i: 217, lap: 1 as const, trail: '01011120', choice: 2 }
  expect(earlierChoices(original, 0)).toBeUndefined()
  expect(earlierChoices(original, 1)).toBe('01')
  expect(earlierChoices(original, 5)).toBe('0101112')
  expect(earlierChoices(original, 6)).toBe('010111202')
  expect(earlierChoices(undefined, 5)).toBeUndefined()
})

test('added early decisions keep their positions after all old answers', () => {
  // Slot 18 was added later. Slot 17 belongs to the normal ending.
  const reader: Mark = { c: 3, i: 203, lap: 1, choice: 1, trail: '1002' }
  const passed = earlierChoices(reader, 4)
  expect(passed).toBe('1002' + '-'.repeat(14) + '1')
  expect(earlierChoices({ c: 15, i: 89, lap: 1, trail: '0'.repeat(18) + '1' }, 4)).toBe(
    '000000' + '-'.repeat(12) + '1',
  )
  expect(earlierChoices({ ...reader, trail: passed }, 3)).toBe('1002')
  expect(earlierChoices({ c: 3, i: 55, lap: 1, trail: passed }, 6)).toBe('1002')
})
test('a return point travels only in full backups and cannot replace a manual slot', () => {
  const current = normalize({ previous: slot })
  const data = JSON.parse(allSaves(current))
  const copy = parseTransfer(JSON.stringify(data))
  if (copy.kind !== 'journal') throw Error()
  expect(copy.journal.previous).toEqual(slot)
  expect(copy.journal.quick).toBeNull()
  expect(copy.journal.saves).toEqual(Array(6).fill(null))
  data.progress.previous.mark.i = -1
  expect(() => parseTransfer(JSON.stringify(data))).toThrow()
  delete data.progress.previous
  const old = parseTransfer(JSON.stringify(data))
  if (old.kind !== 'journal') throw Error()
  expect(old.journal.previous).toBeNull()
})
