// SPDX-License-Identifier: MPL-2.0
import type { Chapter } from '../types'
import { first } from './first'
import { second, normalEnd, trueEnd } from './second'

export const chapters: Chapter[] = [...first, ...second]
export const split = first.length
export const endings = [
  { title: '雨的另一端', subtitle: 'Normal End', lines: normalEnd },
  { title: '七点见', subtitle: 'True End', lines: trueEnd },
]
