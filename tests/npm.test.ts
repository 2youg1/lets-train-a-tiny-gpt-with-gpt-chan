// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'

test('npm launcher serves the installed game and byte ranges on loopback only', async () => {
  const root = mkdtempSync(join(tmpdir(), 'raintrain-npm-'))
  try {
    const cli = join(root, 'play.mjs')
    const content = join(root, 'node_modules/raintrain')
    const home = join(root, 'dist')
    mkdirSync(home)
    mkdirSync(join(content, 'public/audio'), { recursive: true })
    copyFileSync(join(import.meta.dir, '../scripts/play.mjs'), cli)
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'raintrain-test', version: '0.2.0' }))
    writeFileSync(join(content, 'package.json'), '{}')
    const index = [
      ['index.html', 'rain'],
      ['audio/01.mp3', '0123456789'],
    ]
    const manifest = index.map(([name, data]) => {
      writeFileSync(join(name === 'index.html' ? home : join(content, 'public'), name), data)
      return [name, data.length, createHash('sha256').update(data).digest('hex')]
    })
    writeFileSync(join(root, 'files.json'), JSON.stringify(manifest))
    expect(execFileSync('node', [cli, '--check'], { encoding: 'utf-8' })).toContain('2 个文件校验通过')
    const child = spawn('node', [cli, '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] })
    try {
      let output = ''
      for await (const chunk of child.stdout) {
        output += chunk
        if (output.includes('Ctrl+C')) break
      }
      const base = output.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
      if (!base) throw Error('No local address')
      const track = base + 'audio/01.mp3'
      expect(await (await fetch(base)).text()).toBe('rain')
      expect((await fetch(base + 'package.json')).status).toBe(404)
      expect((await fetch(base + 'files.json')).status).toBe(404)
      expect((await fetch(base, { method: 'POST' })).status).toBe(405)
      const head = await fetch(track, { method: 'HEAD' })
      expect(head.headers.get('content-length')).toBe('10')
      expect(head.headers.get('content-type')).toBe('audio/mpeg')
      expect(await head.text()).toBe('')
      const clip = await fetch(track, { headers: { range: 'bytes=2-4' } })
      expect(clip.status).toBe(206)
      expect(clip.headers.get('content-range')).toBe('bytes 2-4/10')
      expect(await clip.text()).toBe('234')
      expect(await (await fetch(track, { headers: { range: 'bytes=-2' } })).text()).toBe('89')
      expect((await fetch(track, { headers: { range: 'bytes=14-' } })).status).toBe(416)
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        const finish = once(child, 'exit')
        child.kill()
        await finish
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}, 15000)
