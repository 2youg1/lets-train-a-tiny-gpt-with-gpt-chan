// SPDX-License-Identifier: MPL-2.0
import type { Chapter } from '../types'
import { prologue } from './first/prologue'
import { prediction } from './first/prediction'
import { matrix } from './first/matrix'
import { mistakes } from './first/mistakes'
import { attention } from './first/attention'
import { transformer } from './first/transformer'
import { child } from './first/child'

export const first: Chapter[] = [prologue, prediction, matrix, mistakes, attention, transformer, child]
