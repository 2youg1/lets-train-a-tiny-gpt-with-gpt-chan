// SPDX-License-Identifier: MPL-2.0
import type { Line } from '../types'

// Cue sheets stay close to the dialogue so translators can see scene boundaries.
// @art starts a shot. The other cues attach to the preceding spoken line.
export function scene(script: string): Line[] {
  const lines: Line[] = []
  let camera: Partial<Line> = {}
  for (const raw of script.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line[0] === '@') {
      camera = { art: line.slice(1) }
      continue
    }
    const prev = lines[lines.length - 1]
    if (line[0] === '!') {
      prev.lab = line.slice(1)
      continue
    }
    if (line[0] === '~') {
      prev.echo = line.slice(1)
      continue
    }
    if (line[0] === '?') {
      const [text, reply] = line.slice(1).split('|')
      if (!reply) throw new Error('Missing choice reply: ' + text)
      ;(prev.choices ??= []).push({ text, reply })
      continue
    }
    const who = line.startsWith('她|')
      ? 'GPT酱'
      : line.startsWith('我|')
        ? '我'
        : line.startsWith('机|')
          ? '终端'
          : ''
    lines.push({ ...camera, who, text: who ? line.slice(2) : line })
    camera = {}
  }
  return lines
}
