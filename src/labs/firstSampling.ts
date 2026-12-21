// SPDX-License-Identifier: MPL-2.0
// Demonstration, manual drawing, game replay and the player's Python note
// all use the same prefix counts in insertion order.
export const phrases = [
  '晚安，明天见。',
  '晚安，明天见。',
  '晚安，明天见。',
  '晚安，明天见。',
  '晚安啦。',
  '晚安啦。',
  '晚安，别熬夜。',
  '晚安。',
]
// Keep the two personal slips together on the table. Sampling retains the
// original insertion order so old seeds and Python notebooks still agree.
export const onTheTable = [0, 1, 2, 3, 6, 7, 4, 5].map(k => phrases[k])
export function candidates(prefix: string, temperature: number) {
  const counts = new Map<string, number>()
  for (const s of phrases) {
    if (!s.startsWith(prefix) || s.length <= prefix.length) continue
    const ch = s[prefix.length]
    counts.set(ch, (counts.get(ch) ?? 0) + 1)
  }
  const options = [...counts].map(([ch, n]) => ({ ch, weight: n ** (1 / temperature) }))
  const total = options.reduce((sum, v) => sum + v.weight, 0)
  return options.map((v) => ({ ch: v.ch, prob: v.weight / total }))
}

// Simple deterministic draws so the Python note can really reproduce a run.
export function sampleLetter(seed: number, temperature: number) {
  let text = '晚安',
    state = seed
  const trace: { ch: string; prob: number }[] = []
  while (!text.endsWith('。')) {
    const options = candidates(text, temperature)
    state = (1664525 * state + 1013904223) >>> 0
    let p = state / 2 ** 32
    const choice = options.find((v) => (p -= v.prob) < 0) ?? options.at(-1)!
    trace.push(choice)
    text += choice.ch
  }
  return { text, trace }
}
