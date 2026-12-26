// SPDX-License-Identifier: MPL-2.0
import { readdir, readFile, mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { writePage } from './pageWriter'
const dist = resolve(import.meta.dir, '../dist')
const output = resolve(import.meta.dir, '../release/v0.2.1')
await mkdir(output, { recursive: true })
const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name).substring(dist.length).replaceAll('\\', '/'))
  .sort()
const read = (path: string) => readFile(join(dist, path), 'utf8')
const single = (end: string) => {
  const picks = files.filter((x) => x.startsWith('/assets/') && x.endsWith(end))
  if (picks.length !== 1) throw Error('Offline build expects one bundle per type: ' + picks)
  return picks[0]
}
const binary = (path: string) => readFile(join(dist, path), 'base64')
const js = await read(single('.js'))
const fonts = files.filter((x) => x.startsWith('/assets/') && x.endsWith('.woff2'))
if (!fonts.length) throw Error('No embedded font')
let css = await read(single('.css'))
for (const font of fonts) css = css.replaceAll(font, 'data:font/woff2;base64,' + (await binary(font)))
const html = (await read('/index.html')).split('<link rel="icon"')[0]
const editions = [
  { name: 'Raintrain.html', folder: false },
  { name: '_portable/Raintrain.html', folder: true },
]
await mkdir(join(output, '_portable'), { recursive: true })
for (const { name, folder } of editions) {
  if (!folder && process.argv.includes('--portable-only')) continue
  const separate: string[] = []
  const size = await writePage(join(output, name), async (out) => {
    const sheet = css.replaceAll(
      '/art/title.webp',
      folder ? './media/art/title.webp' : 'data:image/webp;base64,' + (await binary('/art/title.webp')),
    )
    out.write(
      (folder ? html.replace('<html ', '<html data-portable ') : html) +
        '<link rel="icon" href="data:,"><style>' +
        sheet +
        '</style></head><body style="margin:0;background:#081429"><main id="game"></main>\n',
    )
    for (const path of files) {
      if (path.startsWith('/assets/') || path === '/index.html') continue
      if (folder && /^\/(art|thumb|portrait|memory|audio|cg)\//.test(path)) {
        separate.push(path.slice(1))
        continue
      }
      const mime = path.endsWith('.py') ? 'text/plain' : Bun.file(join(dist, path)).type
      out.write(
        '<script type="application/octet-stream" id="embedded:' +
          path +
          '" data-mime="' +
          mime +
          '">' +
          (await binary(path)) +
          '</script>\n',
      )
      await out.flush()
    }
    out.write(
      '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script></body></html>\n',
    )
  })
  if (folder) await Bun.write(join(output, '_portable/media.json'), JSON.stringify(separate))
  console.log('Wrote', name, (size / 1024 ** 2).toFixed(2), 'MiB')
}
