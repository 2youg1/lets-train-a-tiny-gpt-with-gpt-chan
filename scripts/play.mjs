#!/usr/bin/env node
// SPDX-License-Identifier: MPL-2.0
import { createHash } from 'node:crypto'
import { createReadStream, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { pipeline } from 'node:stream'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const { name, version } = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'))
const args = process.argv.slice(2)
const title = '《来和GPT酱训练小GPT吧！》'
if (args.includes('--version')) {
  console.log(version)
  process.exit(0)
}
if (args.includes('--help') || args.includes('-h')) {
  console.log(title + ' ' + version)
  console.log('npx ' + name + ' [--port 3000]     在本机启动游戏')
  console.log('npx ' + name + ' --check           核对已安装的游戏文件')
  process.exit(0)
}

const content = dirname(createRequire(import.meta.url).resolve('raintrain/package.json'))
const manifest = JSON.parse(readFileSync(join(here, 'files.json'), 'utf8'))
const files = new Map()
for (const [key, size, hash] of manifest) {
  const folder =
    key === 'index.html' || key.startsWith('assets/') ? join(here, 'dist') : join(content, 'public')
  files.set('/' + key, { file: join(folder, key), size, hash })
}
if (args.length === 1 && args[0] === '--check') {
  for (const [key, { file, size, hash }] of files) {
    const data = readFileSync(file)
    if (data.length !== size || createHash('sha256').update(data).digest('hex') !== hash) {
      console.error('文件与发行版不一致', key)
      process.exit(1)
    }
  }
  console.log(title, version, files.size, '个文件校验通过。')
  process.exit(0)
}

const port =
  args.length === 0 ? process.env.PORT || '3000' : args.length === 2 && args[0] === '--port' ? args[1] : ''
if (!/^\d+$/.test(port) || Number(port) > 65535) {
  console.error('请使用 --port 指定 0 到 65535 之间的端口。')
  process.exit(1)
}
const mime = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.py': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
}
const host = '127.0.0.1'
const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  const route = req.url.split('?')[0]
  const entry = files.get(route === '/' ? '/index.html' : route)
  if (!entry) return res.writeHead(404).end()
  const { file, size } = entry
  const headers = {
    'Content-Type': mime[extname(file)] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-cache',
    'Accept-Ranges': 'bytes',
  }
  let start = 0
  let end = size - 1
  const range = req.headers.range
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (parts?.[1]) {
      start = Number(parts[1])
      if (parts[2]) end = Math.min(end, Number(parts[2]))
    } else {
      start = Math.max(0, size - Number(parts?.[2] || 0))
    }
    if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size
  }
  headers['Content-Length'] = end - start + 1
  res.writeHead(range ? 206 : 200, headers)
  if (req.method === 'HEAD') return res.end()
  pipeline(createReadStream(file, { start, end }), res, (error) => {
    if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error(error.message)
  })
})
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? '端口已被占用。请加上 --port 0 选择空闲端口。' : error.message)
  process.exitCode = 1
})
server.listen(Number(port), host, () => {
  console.log(title, version)
  console.log('请用浏览器打开 http://' + host + ':' + server.address().port + '/')
  console.log('按 Ctrl+C 结束。本机存档跟随地址，请尽量沿用同一端口。')
})
