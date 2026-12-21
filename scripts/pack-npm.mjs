// SPDX-License-Identifier: MPL-2.0
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const load = (file) => readFileSync(join(root, file), 'utf8')
const { version, license } = JSON.parse(load('package.json'))
const name = 'lets-train-a-tiny-gpt-with-gpt-chan'
const project = '2youg1/' + name
const site = 'https://github.com/' + project
const revision = git('rev-parse', 'HEAD')
if (
  git(
    'status',
    '--porcelain',
    '--',
    'public',
    'src',
    'scripts',
    'index.html',
    'package.json',
    'bun.lock',
    'vite.config.ts',
  )
)
  throw new Error('请先提交待发布的源码和素材。')
const out = join(root, 'release', 'v' + version)
mkdirSync(out, { recursive: true })
const stage = mkdtempSync(join(out, '.npm-'))
const write = (file, data) => writeFileSync(join(stage, file), data)
try {
  const dist = join(root, 'dist')
  const files = []
  for (const item of readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!item.isFile()) continue
    const path = join(item.parentPath, item.name)
    const key = path
      .slice(dist.length + 1)
      .split(sep)
      .join('/')
    const data = readFileSync(path)
    if (
      key !== 'index.html' &&
      !key.startsWith('assets/') &&
      !data.equals(readFileSync(join(root, 'public', key)))
    )
      throw new Error('请重新构建 ' + key)
    files.push([key, data.length, createHash('sha256').update(data).digest('hex')])
  }
  if (!files.some(([key]) => key === 'art/title.webp')) throw new Error('缺少游戏资源。')
  write('files.json', JSON.stringify(files.sort()))
  cpSync(join(dist, 'assets'), join(stage, 'dist/assets'), { recursive: true })
  copyFileSync(join(dist, 'index.html'), join(stage, 'dist/index.html'))
  copyFileSync(join(root, 'scripts/play.mjs'), join(stage, 'play.mjs'))
  chmodSync(join(stage, 'play.mjs'), 0o755)
  copyFileSync(join(root, 'LICENSE'), join(stage, 'LICENSE'))
  const link = (content) =>
    content.replace(/\]\((?!https?:|#)([^)]+)\)/g, '](' + site + '/blob/' + revision + '/$1)')
  write('NOTICE.md', link(load('NOTICE.md')))
  const readme = load('README.md').replace(
    /\]\(docs\/(\w+\.webp)\)/g,
    '](https://raw.githubusercontent.com/' + project + '/' + revision + '/docs/$1)',
  )
  write('README.md', link(readme))
  const spec = {
    name,
    version,
    license,
    type: 'module',
    description: '《来和GPT酱训练小GPT吧！》中文视觉小说。与白龙一起从 Python 循环学到训练小型 Transformer。',
    keywords: ['visual-novel', 'machine-learning', 'nanogpt', 'solidjs', 'education'],
    repository: { type: 'git', url: 'git+' + site + '.git' },
    homepage: site + '#readme',
    bugs: { url: site + '/issues' },
    engines: { node: '>=22' },
    bin: { [name]: 'play.mjs' },
    dependencies: { raintrain: 'https://codeload.github.com/' + project + '/tar.gz/' + revision },
    files: ['dist/', 'play.mjs', 'files.json', 'NOTICE.md', 'LICENSE', 'README.md'],
  }
  write('package.json', JSON.stringify(spec, null, 2) + '\n')
  execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', out], {
    cwd: stage,
    stdio: 'inherit',
  })
} finally {
  rmSync(stage, { recursive: true, force: true })
}
