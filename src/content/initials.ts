// SPDX-License-Identifier: MPL-2.0
export const initials = [
  ['G', 'Generative', '生成式'],
  ['P', 'Pre-trained', '预训练'],
  ['T', 'Transformer', '变换器'],
] as const

// In the still edition the entire line has been read. On stage wait for
// the player to pronounce each initial, including on a return from the log.
export function diagram(i: number, said?: string) {
  if (i < 207) return String(i)
  const count =
    i === 207
      ? 0
      : said === undefined
        ? initials.length
        : initials.filter(([letter]) => said.includes(letter)).length
  return 'name' + count
}
