// SPDX-License-Identifier: MPL-2.0
// Export low-bandwidth variants of the game's existing production stills.
// No change of crop, framing or colour. The archive contains the outputs.
import { mkdir, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
const root = join(import.meta.dir, '..', 'public')
const dest = join(root, 'thumb')
await mkdir(dest, { recursive: true })
const names = (await readdir(join(root, 'art'))).filter((n) => n.endsWith('.webp')).sort()
let changed = 0
async function encode() {
  for (;;) {
    const n = names.pop()
    if (!n) return
    const src = join(root, 'art', n),
      target = join(dest, n)
    const last = await stat(target).catch(() => null)
    if (last?.size && last.mtimeMs >= (await stat(src)).mtimeMs && !process.argv.includes('--all')) continue
    const job = Bun.spawn(
      [
        'ffmpeg',
        '-v',
        'error',
        '-y',
        '-threads',
        '1',
        '-i',
        src,
        '-vf',
        'scale=512:-2:flags=lanczos',
        '-c:v',
        'libwebp',
        '-q:v',
        '81',
        '-compression_level',
        '5',
        target,
      ],
      { stderr: 'inherit' },
    )
    if (await job.exited) throw Error(n)
    changed++
  }
}
await Promise.all([encode(), encode()])
console.log('Postcards exported:', changed)
