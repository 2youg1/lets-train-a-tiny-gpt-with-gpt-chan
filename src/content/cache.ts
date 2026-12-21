// SPDX-License-Identifier: MPL-2.0
// Counts cover new K and V projections. An already projected entry in a
// full-attention layer still has to be attended to by each new query.
export const evening = '今晚七点见'
export const seaPrefix = '风从海上'
export const continuation = '吹过来'
export function decoding(prompt: number, outputs: number) {
  if (!Number.isInteger(prompt) || !Number.isInteger(outputs) || prompt < 1 || outputs < 1)
    throw RangeError('至少需要一个输入位置和一个输出位置。')
  const steps = Array.from({ length: outputs }, (_, t) => {
    const context = prompt + t
    const reused = t ? context - 1 : 0
    return { context, reused, fresh: context - reused }
  })
  const total = steps.reduce((sum, s) => sum + s.context, 0)
  const cached = steps.reduce((sum, s) => sum + s.fresh, 0)
  return { steps, total, cached }
}
export function commonPrefix(a: readonly string[], b: readonly string[]) {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i
}
export const times = ['七', '八', '九']
export function revised(replace: number, at = 2) {
  const old = [...evening]
  const revised = old.slice()
  revised[at] = times[replace]
  return { old, revised, keep: commonPrefix(old, revised) }
}
export const MEBI = 2 ** 20
export const advertised = { depth: 16, width: 64, bytes: 2 } as const
export function allocation(places = 4096, heads = 1, requests = 1, depth: number = advertised.depth) {
  const unit = 2 * advertised.width * advertised.bytes
  const perToken = unit * depth
  const perHead = places * perToken
  const bytes = requests * heads * perHead
  return { unit, perToken, perHead, bytes, mib: bytes / MEBI }
}
export function arrangement(queries: number, pairs: number) {
  if (
    pairs < 1 ||
    queries < 1 ||
    !Number.isInteger(queries) ||
    !Number.isInteger(pairs) ||
    queries % pairs !== 0
  )
    throw RangeError('查询头须能均分到各组。')
  const each = queries / pairs
  const bundles = Array.from({ length: pairs }, (_, pair) =>
    Array.from({ length: each }, (_, j) => pair * each + j + 1),
  )
  return { bundles, each, style: queries === pairs ? 'MHA' : pairs === 1 ? 'MQA' : 'GQA' }
}

// Two positions per page. When B finishes, immediately release its block.
// A owns non-contiguous blocks and still reads them in logical order.
export const paging = ['空桌', '甲来两字', '乙来两字', '甲添两字', '乙离开', '甲添一字'] as const
export function blocks(step: number) {
  const pages = Array.from({ length: 4 }, () => ({ owner: '', chars: '' }))
  const ids: Record<string, number[]> = { 甲: [], 乙: [] }
  function append(owner: string, value: string) {
    for (const ch of value) {
      const held = ids[owner]
      let slot = held[held.length - 1]
      if (slot == null || pages[slot].chars.length === 2) {
        slot = pages.findIndex((page) => !page.owner)
        if (slot < 0) throw RangeError('分配失败')
        held.push(slot)
        pages[slot].owner = owner
      }
      pages[slot].chars += ch
    }
  }
  if (step >= 1) append('甲', evening.slice(0, 2))
  if (step >= 2) append('乙', seaPrefix.slice(0, 2))
  if (step >= 3) append('甲', evening.slice(2, 4))
  if (step >= 4) {
    for (const i of ids.乙) pages[i] = { owner: '', chars: '' }
    ids.乙 = []
  }
  if (step >= 5) append('甲', evening.slice(4))
  const reader = (who: string) => ids[who].map((k) => pages[k].chars).join('')
  const kept = pages.filter((p) => p.owner).length
  return { pages, ids, a: reader('甲'), b: reader('乙'), kept }
}
