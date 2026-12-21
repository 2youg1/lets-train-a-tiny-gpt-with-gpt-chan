// SPDX-License-Identifier: MPL-2.0
import { eveningSlips } from './monitor'

// Prepare the four physical positions before a finger lands. They stay put
// until the drawn slip is returned, including across lines of dialogue.
export function shake(random = Math.random) {
  const pile = eveningSlips.slice()
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pile[i], pile[j]] = [pile[j], pile[i]]
  }
  return pile
}
export function newTray(random = Math.random) {
  return { pile: shake(random), held: -1, draws: 0, wind: 0, recent: [] as string[] }
}
export type Tray = ReturnType<typeof newTray>
export function turnUp(state: Tray, k: number): Tray {
  if (state.held !== -1 || !Number.isInteger(k) || !state.pile[k]) return state
  const word = state.pile[k][1]
  return {
    pile: state.pile,
    held: k,
    draws: state.draws + 1,
    wind: state.wind + Number(word === '风'),
    recent: [...state.recent.slice(-3), word],
  }
}
export function putBack(state: Tray, random = Math.random): Tray {
  if (state.held === -1) return state
  return { ...state, pile: shake(random), held: -1 }
}
