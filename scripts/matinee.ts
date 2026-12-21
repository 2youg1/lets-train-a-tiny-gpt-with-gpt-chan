// SPDX-License-Identifier: MPL-2.0
// A copy of the same player used in the music room. No storyboard
// duplication, remote requests, progress store or saved decision data.
import { join, resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
import { writePage } from './pageWriter'
import { files } from '../src/matinee/score'
const root = resolve(import.meta.dir, '..')
const out = join(root, 'release/v0.2.0')
await mkdir(out, { recursive: true })
const build = await Bun.build({
  entrypoints: [join(root, 'scripts/matinee-player.ts')],
  target: 'browser',
  format: 'iife',
  minify: true,
})
const js = build.outputs.find((f) => f.path.endsWith('.js'))
const sheet = build.outputs.find((f) => f.path.endsWith('.css'))
if (!build.success || !js || !sheet || build.outputs.length !== 2)
  throw new Error('Could not build the paper theatre ' + build.logs.join(', '))
const file = (path: string) => Bun.file(join(root, path))
const base64 = async (path: string) => Buffer.from(await file(path).arrayBuffer()).toString('base64')
const font = async (name: string, family: string, weight: string) => {
  const path =
    'node_modules/@fontsource/' +
    family +
    '/files/' +
    family +
    '-chinese-simplified-' +
    weight +
    '-normal.woff2'
  return (
    '@font-face{font-family:' +
    name +
    ';font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,' +
    (await base64(path)) +
    ') format("woff2")}'
  )
}
const size = await writePage(join(out, 'Raintrain-matinee.html'), async (page) => {
  page.write(`<!doctype html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#081329">
<link rel="icon" href="data:,">
<title>第四觉 · 来和GPT酱训练小GPT吧！</title>
<style>
:root{--serif:'Noto Serif CJK SC','Songti SC',STSong,Seaside,serif;color-scheme:dark}
body{margin:0;background:#060c1f}
${await font('Ume', 'ma-shan-zheng', '400')}
${await font('Seaside', 'noto-serif-sc', '600')}
${await sheet.text()}
</style></head>
<body>
<noscript>放映需要浏览器允许 JavaScript。</noscript>
<template id="mt-notices">
<h2>第四觉</h2>
<p>《来和GPT酱训练小GPT吧！》失物簿 · 纸偶小剧场</p>
<p>点画面或按空格暂停和续播。方向键前后各跳五秒。C 切换字幕，M 静音，F 全屏，Esc 返回。可以换一条下山的路，或换一个人来答应它。</p>
<p>片中的风铃、海浪和舞台机关都来自游戏。乐曲使用 Versilian Studios / Sam Gossner 的 VSCO 2 Community Edition 乐器采样，含 Ivy Audio / Simon Dalzell 录制的立式钢琴。采样库采用 CC0 1.0。</p>
<p>插图由生成式图像工具辅助绘制。原创源码、配乐脚本和剧本采用 MPL 2.0，可在同版的 Raintrain-source.zip 中取得。字体分别为 Ma Shan Zheng 和 Noto Serif SC。</p>`)
  for (const [name, about] of [
    ['白龙', 'character'],
    ['Mozilla Public License 2.0', 'MPL-2.0'],
    ['Ma Shan Zheng', 'ma-shan-zheng'],
    ['Noto Serif SC', 'noto-serif-sc'],
  ]) {
    const license = await file('public/licenses/' + about + '.txt').text()
    page.write(
      '<h3>' + name + '</h3><pre>' + license.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</pre>',
    )
  }
  page.write('</template>')
  for (const item of files) {
    const source = 'public' + item
    const blob = file(source)
    if (!(await blob.exists())) throw new Error(source)
    page.write(
      '<script type="application/octet-stream" id="embedded:' +
        item +
        '" data-mime="' +
        blob.type +
        '">' +
        (await base64(source)) +
        '</script>\n',
    )
    await page.flush()
  }
  page.write('<script>' + (await js.text()).replace(/<\/script/gi, '<\\/script') + '</script></body></html>')
})
console.log('Fourth nap,', files.length, 'recordings and illustrations,', size, 'bytes')
