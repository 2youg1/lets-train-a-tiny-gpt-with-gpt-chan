// SPDX-License-Identifier: MPL-2.0
import { rename, rm } from 'node:fs/promises'
import type { FileSink } from 'bun'

// A FileSink starts at byte zero but does not truncate a longer previous
// build. Finish a new file on the same volume before replacing the last one.
export async function writePage(path: string, fill: (sink: FileSink) => Promise<void>) {
  const next = path + '.' + crypto.randomUUID() + '.tmp'
  try {
    const sink = Bun.file(next).writer()
    try {
      await fill(sink)
    } finally {
      await sink.end()
    }
    await rename(next, path)
  } catch (error) {
    await rm(next, { force: true })
    throw error
  }
  return Bun.file(path).size
}
