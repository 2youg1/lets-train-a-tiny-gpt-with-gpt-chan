// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import {
  grade,
  examples,
  lateReplies,
  accepted,
  result,
  fmtA,
  fmtB,
  gradeLetters,
} from '../src/content/protocol'

test('trim and normalize allowed full-width digits and the colon; match only the complete answer', () => {
  expect(examples.map((x) => grade(x, 2, true))).toEqual([true, true, false, false])
  expect(grade(examples[3], 2, false)).toBe(true)
  expect(grade(examples[1], 1, true)).toBe(false)
  expect(grade('１９ :００', 2, true)).toBe(false)
  expect(grade('１９：００。', 2, true)).toBe(false)
})
test('a late reply requires every predeclared criterion, separate from the time checker', () => {
  expect(lateReplies.map((row) => accepted(row.marks))).toEqual([false, false, true, false, true])
  expect(gradeLetters([2])).toContain('还有')
  expect(gradeLetters([2, 4, 1])).toContain('伤人')
  expect(gradeLetters([0, 2, 4])).toContain('没有加班车')
  expect(gradeLetters([4, 3, 2])).toContain('下一步')
  expect(gradeLetters([4, 2])).toBe('')
  expect(accepted([])).toBe(false)
  expect(accepted([true, true])).toBe(false)
})
test('changing weights changes the leader but cannot change the size of an independent sample', () => {
  expect(fmtA.map((n, i) => n > fmtB[i])).toEqual([true, false, false])
  expect(result('A', 9).mark).toBe(81)
  expect(result('B', 9).mark).toBe(86)
  expect(result('A', 5).mark).toBe(85)
  expect(result('B', 5).mark).toBe(70)
  for (const n of Array.from({ length: 11 }, (_, n) => n)) {
    expect(result('A', n).eligible).toBe(false)
    expect(result('B', n).eligible).toBe(false)
  }
})
