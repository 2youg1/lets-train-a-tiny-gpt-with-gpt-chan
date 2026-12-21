// SPDX-License-Identifier: MPL-2.0
// Reproduce the original review's base-line counts. Credits and scene echoes
// are not regular dialogue. Both endings count here, each only once.
import { chapters, endings, normalize, cue, route, galleryOrder, type Mark } from '../src/book'
import { automaticDelay } from '../src/direction'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
const prefs = normalize({}).prefs
const chaptersAndEndings = chapters.concat(endings)
type Shot = { r: number; start: number; count: number; art: string }
const runs: Shot[] = []
const lines = chaptersAndEndings.flatMap((chapter, r) =>
  route.indices[r].map((i) => {
    const line = chapter.lines[i]
    const m: Mark = { c: Math.min(chapters.length, r), lap: r > chapters.length ? 2 : 1, i }
    const { art } = cue(m)
    const run = runs.at(-1)
    if (run && run.r === r && run.art === art) run.count++
    else runs.push({ r, start: i, count: 1, art })
    const n = line.text.length
    // Ignore the 22ms quantization of setInterval and system / browser jitter.
    const watch =
      line.choices || line.lab ? 0 : n / prefs.speed + automaticDelay(m, prefs.autoDelay, n) / 1000
    return { ...line, art, r, i, n, watch }
  }),
)
const assetCount = (folder: string) =>
  readdirSync(join(import.meta.dir, '../public', folder)).filter((x) => /\.(webp|mp3)$/.test(x)).length
function totals(rows: typeof lines) {
  const minutes = rows.reduce((s, l) => s + l.watch, 0) / 60
  const choices = rows.filter((l) => l.choices)
  return {
    lines: rows.length,
    characters: rows.reduce((s, l) => s + l.n, 0),
    experiments: rows.filter((l) => l.lab).length,
    choices: choices.length,
    options: choices.reduce((n, l) => n + l.choices!.length, 0),
    echoes: rows.filter((l) => l.echo).length,
    ordinary: rows.filter((l) => l.watch).length,
    automaticMinutes: +minutes.toFixed(1),
  }
}
const section = (r: number) => totals(lines.filter((l) => l.r === r))
const oldFive = ['lab', 'tea', 'ticket', 'desk', 'meet']
const counts = galleryOrder.map((art) => ({ art, lines: lines.filter((l) => l.art === art).length }))
const hers = lines.filter((l) => l.who === 'GPT酱')
const data = {
  pictures: Object.fromEntries(
    ['art', 'thumb', 'portrait', 'memory', 'audio', 'sound'].map((k) => [k, assetCount(k)]),
  ),
  book: totals(lines),
  first: totals(lines.filter((l) => l.r <= 15)),
  evaluation: section(13),
  oldFive: counts.filter((l) => oldFive.includes(l.art)),
  oldFiveTotal: lines.filter((l) => oldFive.includes(l.art)).length,
  labBackdrop: lines.filter((l) => l.art === 'lab' && l.lab).length,
  scenes: runs.length,
  singleLines: runs.filter((r) => r.count === 1).length,
  atLeast30: runs.filter((r) => r.count >= 30),
  longest: runs.toSorted((a, b) => b.count - a.count).slice(0, 12),
  frequent: counts.sort((a, b) => b.lines - a.lines).slice(0, 8),
  voice: {
    lines: hers.length,
    yes: hers.filter((l) => /^对[。！？……，]/u.test(l.text)).length,
    mm: hers.filter((l) => l.text.startsWith('嗯。')).length,
    see: hers.filter((l) => l.text.includes('你看')).length,
    quiet: lines.filter((l) => l.text.includes('轻轻')).length,
    pause: lines.filter((l) => l.text.includes('……')).length,
    long: lines.filter((l) => l.n > 48).length,
  },
  sections: chaptersAndEndings.map((c, i) => ({ title: c.title, ...section(i) })),
}
if (process.argv.includes('--dialogue')) {
  for (const l of lines)
    if (l.n > 48 || (l.who === 'GPT酱' && /^(嗯。|对[。！？……，])|你看/.test(l.text)))
      console.log(l.r + '.' + l.i, l.n, l.who, l.text)
} else if (process.argv.includes('--shots')) {
  for (const l of runs) console.log([l.r, l.start, l.count, l.art].join('\t'))
} else if (process.argv.includes('--labs')) {
  for (const l of lines) if (l.lab) console.log(l.r + '.' + l.i, l.art, l.lab)
} else if (process.argv.includes('--choices')) {
  for (const l of lines) if (l.choices) console.log(l.r + '.' + l.i, l.art, l.choices.length)
} else console.log(JSON.stringify(data, null, 2))
