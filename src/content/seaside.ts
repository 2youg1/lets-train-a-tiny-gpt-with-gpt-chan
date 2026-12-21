// SPDX-License-Identifier: MPL-2.0
// The same tickets appear in the CG, interactive lookup and exported Python.
// Keep yesterday's three IDs when the little vocabulary grows.
export const ticketWords = Array.from('停了雨伞借你')
export const letterIDs = Array.from('雨停了伞借你', (c) => ticketWords.indexOf(c))
export const weights = [
  [0.4, -0.2, 0.8],
  [-0.3, 0.7, 0.1],
  [0.6, 0.2, -0.5],
  [0.1, 0.5, -0.2],
  [0.2, -0.1, -0.3],
  [-0.2, -0.6, 0.3],
]

export const rainPair = ['雨', '伞'].map((ch) => ticketWords.indexOf(ch))
export const firstTicket = (i?: number) => (i === 173 ? rainPair[0] : -1)
export const pairOrder = (turned: boolean) => (turned ? rainPair.slice().reverse() : rainPair)
