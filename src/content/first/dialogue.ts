// SPDX-License-Identifier: MPL-2.0
import type { Chapter } from '../../types'

type Line = Chapter['lines'][number]
type Cue = Omit<Line, 'who' | 'text'>

export const n = (text: string, cue?: Cue): Line => ({ who: '', text, ...cue })
export const g = (text: string, cue?: Cue): Line => ({ who: 'GPT酱', text, ...cue })
export const i = (text: string, cue?: Cue): Line => ({ who: '我', text, ...cue })
export const t = (text: string, cue?: Cue): Line => ({ who: '终端', text, ...cue })
