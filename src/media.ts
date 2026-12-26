// SPDX-License-Identifier: MPL-2.0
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

type LocalCopy = { target?: number; url?: string }
const localCopies = new WeakMap<HTMLMediaElement, LocalCopy>()

export function mediaTime(media: HTMLMediaElement) {
  return localCopies.get(media)?.target ?? media.currentTime
}

// python -m http.server can serve an entire file without supporting byte
// ranges. Chromium then reports [0,0] as seekable even after buffering.
// Copy only the local clip being scrubbed. Subsequent moves during this
// request merely update its target, and closing the player cancels the swap.
export function seekMedia(media: HTMLMediaElement, seconds: number, resume: () => void) {
  const copy = localCopies.get(media)
  if (copy?.target != null) {
    copy.target = seconds
    return
  }
  if (
    seconds === 0 || !document.documentElement.hasAttribute('data-portable') ||
    !/^https?:/.test(media.src) ||
    (media.seekable.length && media.seekable.end(media.seekable.length - 1) > 0)
  ) {
    media.currentTime = seconds
    return
  }
  const state: LocalCopy = { target: seconds }
  localCopies.set(media, state)
  void fetch(media.src, { mode: 'same-origin' }).then(async response => {
    if (!response.ok) throw new Error('Local media unavailable')
    const blob = await response.blob()
    if (localCopies.get(media) !== state) return
    const running = !media.paused
    state.url = URL.createObjectURL(blob)
    media.addEventListener('loadedmetadata', () => {
      if (localCopies.get(media) !== state || state.target == null) return
      media.currentTime = state.target
      state.target = undefined
    }, { once: true })
    media.src = state.url
    media.load()
    if (running) resume()
  }).catch(() => {
    if (localCopies.get(media) === state) localCopies.delete(media)
  })
}

export function releaseMedia(media?: HTMLMediaElement) {
  if (!media) return
  const copy = localCopies.get(media)
  localCopies.delete(media)
  media.pause()
  media.removeAttribute('src')
  media.load()
  if (copy?.url) URL.revokeObjectURL(copy.url)
}
