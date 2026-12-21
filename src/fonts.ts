// SPDX-License-Identifier: MPL-2.0
export const fontDefaults = {
  uiFont: 'sarasa',
  readingFont: 'follow',
  codeFont: 'sarasa',
  size: 100,
  codeSize: 14,
  codeLeading: 1.6,
  ligatures: false,
}
export type FontPreferences = typeof fontDefaults
export type FontKey = 'uiFont' | 'readingFont' | 'codeFont'
export const presets = {
  sarasa: '更纱等宽 SC',
  'system-ui': '系统界面',
  'sans-serif': '浏览器无衬线',
  serif: '浏览器衬线',
  monospace: '浏览器等宽',
}

// Backups can come from another player. Only accept family names, never CSS.
const generic = new Set(['system-ui', 'sans-serif', 'serif', 'monospace', 'ui-monospace'])
export function parseStack(text: string) {
  if (text.length > 240) return null
  if (!text.trim()) return []
  const names = text.split(/[,，]/).map((s) => s.trim().replace(/^(["'])(.+)\1$/, '$2'))
  if (names.some((name) => !/^[\p{L}\p{M}\p{N} ._+-]{1,96}$/u.test(name))) return null
  return names.map((name) => (generic.has(name) ? name : '"' + name + '"'))
}

export function cleanFont(key: FontKey, value: unknown) {
  if (typeof value === 'string') {
    if (Object.hasOwn(presets, value) || (key === 'readingFont' && value === 'follow')) return value
    if (value.startsWith('custom:') && parseStack(value.slice(7))) return value
  }
  return fontDefaults[key]
}

function stack(value: string) {
  if (value === 'follow') return 'var(--ui)'
  if (value === 'sarasa') return 'var(--sarasa)'
  const names = value.startsWith('custom:') ? parseStack(value.slice(7)) : [value]
  return [...(names ?? []), 'var(--sarasa)'].join(', ')
}

export function fontStyle(p: FontPreferences) {
  return {
    '--ui': stack(p.uiFont),
    '--reading': stack(p.readingFont),
    '--mono': stack(p.codeFont),
    '--code-size': p.codeSize + 'px',
    '--code-leading': String(p.codeLeading),
    '--ligatures': p.ligatures ? 'normal' : 'none',
  }
}
