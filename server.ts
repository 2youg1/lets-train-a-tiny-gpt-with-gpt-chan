// SPDX-License-Identifier: MPL-2.0
import { join, resolve, sep } from 'node:path'
import { existsSync, realpathSync } from 'node:fs'
const root = resolve(import.meta.dir, 'dist')
if (!existsSync(join(root, 'index.html'))) throw new Error('请先运行 bun run build')
const server = Bun.serve({
  port: Number(process.env.PORT || 3000),
  hostname: process.env.HOST || '127.0.0.1',
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 })
    let path: string
    try {
      const part = decodeURIComponent(new URL(request.url).pathname)
      path = realpathSync(join(root, part === '/' ? 'index.html' : part))
      if (!path.startsWith(root + sep)) throw Error()
    } catch {
      return new Response(null, { status: 404 })
    }
    const file = Bun.file(path)
    const info = await file.stat()
    if (!info.isFile()) return new Response(null, { status: 404 })
    const headers = new Headers({
      'Content-Type': file.type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    const range = request.headers.get('range')
    if (range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(range)
      const lo = Number(match?.[1]),
        hi = match?.[2] ? Math.min(+match[2], file.size - 1) : file.size - 1
      if (!match || lo > hi)
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + file.size } })
      headers.set('Content-Range', `bytes ${lo}-${hi}/${file.size}`)
      headers.set('Content-Length', String(hi - lo + 1))
      return new Response(request.method === 'HEAD' ? null : file.slice(lo, hi + 1), { status: 206, headers })
    }
    headers.set('Content-Length', String(file.size))
    return new Response(request.method === 'HEAD' ? null : file, { headers })
  },
})
console.log('来和GPT酱训练小GPT吧！ ' + server.url)
