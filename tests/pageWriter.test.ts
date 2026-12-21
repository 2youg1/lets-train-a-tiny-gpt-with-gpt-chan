// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writePage } from '../scripts/pageWriter'

test('a shorter offline rebuild ends at the new closing tag and a failed one leaves the last page intact', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'raintrain-rebuild-'))
  const name = '雨天的练习.html'
  const path = join(folder, name)
  try {
    const old = 'x'.repeat(2048) + '</html>'
    const page = '<html>雨停了。</html>'
    await writeFile(path, old)
    const size = await writePage(path, async (sink) => {
      sink.write('<html>雨')
      await sink.flush()
      expect(await readFile(path, 'utf8')).toBe(old)
      sink.write('停了。</html>')
    })
    expect(size).toBe(Buffer.byteLength(page))
    expect(await readFile(path, 'utf8')).toBe(page)
    await expect(
      writePage(path, async (sink) => {
        sink.write('incomplete')
        await sink.flush()
        throw new Error('missing illustration')
      }),
    ).rejects.toThrow('missing illustration')
    expect(await readFile(path, 'utf8')).toBe(page)
    expect(await readdir(folder)).toEqual([name])
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
