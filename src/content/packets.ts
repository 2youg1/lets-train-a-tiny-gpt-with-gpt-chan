// SPDX-License-Identifier: MPL-2.0
// For this booklet each character is one token. There is no BOS, EOS or
// padding inside a packed row. We number positions from zero per example.
export const sayings = ['早安', '太阳饼', '再睡一会', '出炉了']
export const capacity = 6
export const first = [0, 2]
export const second = [1, 3]
export const fresh = [first, second]
const size = (s: string) => [...s].length
export const longest = Math.max(...sayings.map(size))
export const occupied = sayings.reduce((sum, s) => sum + size(s), 0)
export const padding = longest * sayings.length - occupied

export function segment(strings: readonly string[]) {
  const bounds = [0]
  const cells = strings.flatMap((s, source) => {
    const chars = [...s]
    if (!chars.length) throw new Error('Empty training example')
    bounds.push(bounds[bounds.length - 1] + chars.length)
    return chars.map((token, position) => ({
      token,
      source,
      position,
      target: position + 1 < chars.length ? chars[position + 1] : null,
    }))
  })
  const mask = cells.map((cell, i) => cells.map((key, j) => cell.source === key.source && j <= i))
  return { cells, mask, bounds }
}

export function pack(ids: readonly number[]) {
  const parts: number[][] = []
  let count = 0
  const seen = new Set<number>()
  for (const id of ids) {
    const s = sayings[id]
    if (!s || !Number.isInteger(id) || seen.has(id)) throw new RangeError('Unknown or duplicate strip')
    seen.add(id)
    const n = size(s)
    if (n > capacity) throw new RangeError('Exceeds box width')
    if (!parts.length || count + n > capacity) {
      parts.push([])
      count = 0
    }
    parts[parts.length - 1].push(id)
    count += n
  }
  return parts.map((part) => ({ ...segment(part.map((i) => sayings[i])), ids: part }))
}
export const example = fresh.map((ids) => pack(ids)[0])
