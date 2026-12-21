// SPDX-License-Identifier: MPL-2.0
// Photograph only the teaching instrument, using the real scene renderer.
// A print must work inside a thumbnail button, as well as on a zoomable page.
// Keeping the layers transparent avoids duplicating the underlying paintings.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { sceneTools } from '../tests/sceneTools.mjs'

const { restore, close, errors } = await sceneTools(process.env.LESSON_PRINT_PORT || 4960)
const parts = Number(
  execFileSync('bun', [
    '-e',
    `import { moments } from './src/content/choices'
console.log(moments.findIndex(m => m[0] === 'parts'))`,
  ]),
)
assert(parts > 0)
const frames = [
  ['projector', '.insert[data-prop=prediction]', 0, 133, 137],
  ['seaview', '.carriage-pane', 2, 57, 72],
  ['answers', '.insert[data-prop=chance]', 3, 56, 64],
  ['slide', '.insert[data-prop=log]', 3, 65, 74],
  ['answers', '.insert[data-prop=offset]', 3, 76, 81],
  ['fog', '.glass-panel', 3, 130, 149],
  ...[
    [141, 155],
    [157, 162],
    [170, 176],
    [178, 201],
    [204, 211],
    [251, 255],
    [257, 258],
    [260, 263],
  ].map(([from, to]) => ['writetop', '.sea-paper', 4, from, to]),
  ['monitor', '.insert[data-prop=output]', 5, 238, 241],
  ['cleardesk', '.sea-paper', 6, 140, 144],
  ['cleardesk', '.sea-paper', 6, 182, 190],
]
const album = {}
const taken = new Map()
async function record(id, selector, c, i, variant) {
  const trail = variant ? '-'.repeat(parts) + variant : undefined
  const p = await restore({ c, i, lap: 1, trail })
  try {
    await p.setViewportSize({ width: 1920, height: 1080 })
    await p.locator(selector).waitFor()
    assert.equal(await p.locator('#stage').getAttribute('data-shot'), id)
    await p.addStyleTag({
      content: `
      html, body, #game, #stage { background: transparent !important }
      body { visibility: hidden }
      ${selector} { visibility: visible }
      *, *::before, *::after { animation: none !important; transition: none !important }
    `,
    })
    await p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    const png = await p.screenshot({ omitBackground: true })
    const hash = createHash('sha256').update(png).digest('hex')
    if (!taken.has(hash)) {
      const name = 'lesson-' + c + '-' + i + (variant ? '-' + variant : '')
      const image = execFileSync(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-i',
          'pipe:0',
          '-threads',
          '1',
          '-c:v',
          'libwebp',
          '-lossless',
          '1',
          '-f',
          'webp',
          'pipe:1',
        ],
        { input: png, maxBuffer: 4096 * 1024 },
      )
      assert(image.length > 200 && image.subarray(0, 4).toString() === 'RIFF')
      await writeFile('public/memory/' + name + '.webp', image)
      taken.set(hash, name)
      console.log(name, image.length)
    }
    const key = c + '.' + i + (variant ? '.' + variant : '')
    ;(album[id] ??= {})[key] = taken.get(hash)
  } finally {
    await p.close()
  }
}
try {
  for (const [id, selector, c, from, to] of frames) {
    for (let i = from; i <= to; i++) {
      for (const variant of c === 6 && i >= 182 ? [0, 1, 2] : [0]) await record(id, selector, c, i, variant)
    }
  }
  assert.deepEqual(errors, [])
  await writeFile('src/content/lessonPrints.json', JSON.stringify(album, null, 2) + '\n')
  console.log(taken.size, 'distinct teaching prints')
} finally {
  await close()
}
