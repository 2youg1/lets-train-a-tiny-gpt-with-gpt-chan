// SPDX-License-Identifier: MPL-2.0

// Deliberately small, reproducible timing fixtures. These are not timings
// of the browser or of a production inference engine.
export const batches = [1, 2, 4, 8] as const
export const extraWait = [0, 22, 75] as const
export function replies(group = 0, policy = 0, tokens = 10) {
  if (!Number.isInteger(tokens) || tokens < 1 || batches[group] == null || extraWait[policy] == null)
    throw RangeError('需要一份有输出的练习请求。')
  const count = batches[group],
    wait = extraWait[policy]
  const first = [64, 81, 116, 187][group]
  const gap = [17, 20, 24, 35][group]
  const ttft = wait + first
  const ms = Array.from({ length: tokens }, (_, k) => ttft + k * gap)
  const total = ms[ms.length - 1],
    intervals = ms.length - 1
  const itl = intervals ? (total - ms[0]) / intervals : null
  const rate = (count * tokens * 1000) / total
  return { count, tokens, wait, first, ttft, ms, total, intervals, itl, rate }
}

// All jobs are ready. One token leaves each occupied seat per tick. This
// isolates scheduling alone, with no arrivals, prefill or replacement cost.
export function seats(refill: boolean) {
  const jobs = ['甲', '乙', '丙', '丁']
  const sizes = [4, 1, 2, 3],
    left = sizes.slice(),
    ends = [0, 0, 0, 0]
  let next = 0
  const seats = [-1, -1]
  const frames: string[][] = []
  while (next < left.length || seats.some((x) => x !== -1)) {
    if (refill || seats.every((x) => x === -1)) {
      for (let i = 0; i < 2; i++) if (seats[i] < 0 && next < left.length) seats[i] = next++
    }
    frames.push(seats.map((s) => jobs[s] ?? ''))
    for (const [i, id] of seats.entries())
      if (id !== -1 && --left[id] === 0) {
        seats[i] = -1
        ends[id] = frames.length
      }
  }
  const idle = frames.flat().filter((v) => !v).length
  return { jobs, sizes, frames, ends, idle }
}

export function nearestRank(values: readonly number[], percent: number) {
  if (!values.length || percent <= 0 || percent > 100 || !Number.isFinite(percent))
    throw RangeError('需要非空样本和大于 0、至多 100 的百分位。')
  const ordered = [...values].sort((a, b) => a - b)
  const rank = Math.ceil((ordered.length * percent) / 100)
  return { rank, value: ordered[rank - 1] }
}
export function waitingRoom(k: number) {
  const count = [0, 8, 4][k],
    quick = k === 0 ? 180 : 100,
    slow = [0, 1100, 2100][k]
  const sorted = Array.from({ length: 100 }, (_, i) => (i >= 100 - count ? slow : quick))
  const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length
  const p95 = nearestRank(sorted, 95).value,
    p99 = nearestRank(sorted, 99).value
  return { sorted, count, quick, slow, mean, p95, p99 }
}

// One speculative block with greedy decoding. After the first mismatch
// all remaining verifier logits are conditioned on the wrong prefix.
// On full agreement we can emit the bonus token (EOS in this example).
export const drafts = ['好。明天见。', '等我一下。', '好。一起走。']
export const answerOnPaper = '好。一起走。'
export function verifyDraft(k: number) {
  const proposal = [...drafts[k]],
    target = [...answerOnPaper, '终']
  let accepted = 0
  while (accepted < proposal.length && proposal[accepted] === target[accepted]) accepted++
  const prefix = proposal.slice(0, accepted).join('')
  const replacement = target[accepted]
  return {
    proposal,
    accepted,
    prefix,
    replacement,
    discard: proposal.slice(accepted + 1).join(''),
    complete: accepted === proposal.length,
    emitted: prefix + replacement,
  }
}

export const weights = [-1.6, -0.82, -0.13, 0.72, 0.12, -0.32, 0.09, 0.24]
// Signed integer bins with a single shared scale and no zero point. Use
// the whole negative range, including -8 for signed 4-bit codes.
export function pocket(bits: 4 | 8, group: 4 | 8) {
  const low = -(2 ** (bits - 1)),
    high = -low - 1
  let scale = 1
  const rows = weights.map((w, i) => {
    if (i % group === 0) {
      const part = weights.slice(i, i + group)
      scale = Math.max(Math.min(...part) / low, Math.max(...part) / high) || 1
    }
    const code = Math.max(low, Math.min(high, Math.round(w / scale))) || 0
    const approx = code * scale
    return { w, code, approx, scale, error: Math.abs(w - approx) }
  })
  const bytes = (bits * rows.length) / 8
  const scales = rows.length / group
  return { rows, low, high, bytes, scales }
}
