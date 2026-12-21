// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { arrange, missing, rules, tags } from '../src/content/deliveries'
test('deduplicate without sorting the mailing list and without losing the upstairs tenant', () => {
  const result = rules.map((rule) =>
    tags(rule)
      .filter((t) => t.keep)
      .map((t) => t.idx + 1),
  )
  expect(result).toEqual([
    [1, 2, 3, 4, 5, 6],
    [1, 2, 3, 6],
    [1, 2, 3, 5, 6],
  ])
  expect(tags(rules[0], 0)).toEqual([])
  expect(tags(rules[0], 6).filter((t) => t.keep)).toHaveLength(6)
})
test('the kitchen dependency graph detects a loop and allows either ready job', () => {
  expect(missing(2, [])).toEqual([0, 1])
  expect(missing(3, [1, 0])).toEqual([2])
  expect(missing(2, [1, 0])).toEqual([])
  expect(arrange()).toEqual({ order: [0, 1, 2, 3], finish: [10, 6, 13, 18], blocked: false, total: 18 })
  expect(arrange(true).blocked).toBe(true)
  expect(arrange(true).total).toBeNull()
})
