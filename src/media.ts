// SPDX-License-Identifier: MPL-2.0
// The ordinary web build streams individual resources. In a standalone file, decode
// just the requested binary and keep its object URL alive for subsequent scene visits.
const urls = new Map<string, string>()
export function asset(path: string) {
  if (typeof document === 'undefined') return path
  const element = document.getElementById('embedded:' + path)
  if (!element) {
    const decoded = urls.get(path)
    if (decoded) return decoded
    // Images and soundtrack recordings in the folder edition are loaded
    // directly. Use the directory of this document, even several levels deep.
    if (document.documentElement.hasAttribute('data-portable') && path.startsWith('/'))
      return './media' + path
    return path
  }
  const source = atob(element.textContent || '')
  const data = new Uint8Array(source.length)
  for (let i = 0; i < data.length; i++) data[i] = source.charCodeAt(i)
  const url = URL.createObjectURL(new Blob([data], { type: element.dataset.mime }))
  urls.set(path, url)
  element.remove()
  return url
}

// Embedded files have blob URLs, so a pathname alone cannot identify a print.
export function isAsset(url: string, path: string) {
  return url.endsWith(path) || urls.get(path) === url
}

export function download(name: string, data: string) {
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' }))
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
