// SPDX-License-Identifier: MPL-2.0
import type { Trial } from '../secondKit'
import { tally } from './tally'
import { bfs } from './bfs'
import { chain } from './chain'
import { headmix } from './headmix'
import { xorgate } from './xorgate'
import { windbells } from './windbells'
import { byteprice } from './byteprice'
import { packing } from './packing'
import { notches } from './notches'
import { gradclip } from './gradclip'
import { routing } from './routing'
import { redraw } from './redraw'
import './ledger.css'

export const foundTrials: Record<string, () => Trial> = { tally, bfs, chain, headmix, xorgate, windbells, byteprice, packing, notches, gradclip, routing, redraw }
