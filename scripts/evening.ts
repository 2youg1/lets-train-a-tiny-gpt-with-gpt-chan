// SPDX-License-Identifier: MPL-2.0
// Standalone illustrated reading of the revised last evening. The whole
// sequence comes from the actual route. No stored journal is read or written.
import { cue, say, speaker, type Mark } from '../src/book'
import { framing, verticals } from '../src/content/frames'
import { join, resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
const root = resolve(import.meta.dir, '..')
const folder = join(root, 'release/v0.2.0')
await mkdir(folder, { recursive: true })
const media = async (name: string) => {
  const file = Bun.file(join(root, 'public', name))
  return 'data:' + file.type + ';base64,' + Buffer.from(await file.arrayBuffer()).toString('base64')
}
const positions: Mark[] = Array.from({ length: 71 }, (_, k) => ({ c: 15, i: 49 + k, lap: 2 }))
const lines = positions.map((m) => [cue(m).art, speaker(m), say(m).text])
const ids = [...new Set(lines.map(([id]) => id))]
const nodes: string[] = []
for (const id of ids) {
  const [x = 50, y = 44] = framing(id) ?? []
  const data = await media('art/' + id + '.webp')
  const mobile = verticals.has(id)
    ? '<source media="(max-aspect-ratio:3/5)" srcset="' + (await media('portrait/' + id + '.webp')) + '">'
    : ''
  nodes.push(
    '<picture id="shot-' +
      id +
      '" hidden>' +
      mobile +
      '<img alt="" style="object-position:' +
      x +
      '% ' +
      y +
      '%" src="' +
      data +
      '"></picture>',
  )
}
const out = Bun.file(join(folder, 'Raintrain-evening.html'))
const drawing = await Bun.build({
  entrypoints: [join(root, 'scripts/evening-ink.ts')],
  target: 'browser',
  format: 'iife',
  minify: true,
})
if (!drawing.success || drawing.outputs.length !== 1) throw Error('Could not prepare the study drawing')
const drawingScript = await drawing.outputs[0].text()
const sheet = await Bun.file(join(root, 'src/onPaper.css')).text()
const page = (await Bun.file(join(root, 'scripts/evening.html')).text())
  .replace('<!--ink-->', () => '<script>' + drawingScript + '</script>')
  .replace('/*page*/', () => sheet)
  .replace('<!--stills-->', nodes.join('\n'))
  .replace('__LINES__', JSON.stringify(lines).replaceAll('<', '\\u003c'))
  .replace('__AUDIO__', await media('audio/11.mp3'))
await Bun.write(out, page)
console.log(lines.length, 'lines', ids.length, 'paintings', out.size, 'bytes')
