// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
import { framing, inset, sameSubject } from './content/frames'
import { plates } from './book'
import { inscribe } from './lettering'

type Cut = { art: string; file: string; ink: string }
type Visible = Cut & { image: HTMLImageElement; caption?: ReturnType<typeof inscribe> }
type Waiting = Cut & { image?: HTMLImageElement }

function mount(image: HTMLImageElement, { art, file }: Cut) {
  const portrait = file.startsWith('/portrait/')
  const variant = file.startsWith('/memory/') ? file.slice(8, -5) : ''
  const exposure = file.startsWith('/art/') ? file.slice(5, -5) : art
  const layer = document.createElement('div')
  layer.className = 'shot-layer'
  layer.dataset.art = art
  image.className = 'photo'
  image.dataset.art = art
  image.alt = plates[art] || ''
  const crop = !portrait && framing(exposure)
  if (crop) {
    const [x, y = 34, lift = 0] = crop
    image.style.objectPosition = x + '% ' + y + '%'
    if (lift) image.style.setProperty('--lift', lift + '%')
  }
  const panel = inset[variant || exposure] ?? inset[exposure]
  if (exposure !== art) layer.dataset.exposure = exposure
  if (panel && !portrait) {
    layer.dataset.inset = 'true'
    layer.style.setProperty('--panel-max', panel[0] + 'dvh')
    layer.style.setProperty('--visible', String(panel[1] / 100))
  }
  if (variant) layer.dataset.version = variant
  if (portrait) layer.dataset.portrait = 'true'
  layer.style.setProperty('--still', 'url("' + image.src + '")')
  layer.append(image)
  return layer
}

// At most one visible cut (plus its outgoing dissolve), one requested cut,
// and one speculative still. Turning a sheet or updating a table often
// changes the ink on every line without changing the underlying exposure.
export function backdrop(root: () => HTMLElement, fx: () => boolean, failed: () => void) {
  let visible: Visible | undefined
  let pending: Waiting | undefined
  let warm: { file: string; image: HTMLImageElement } | undefined
  let observer: ResizeObserver | undefined
  let frame = 0,
    dissolve = 0

  function write(sheet: Visible) {
    observer?.disconnect()
    sheet.caption?.clear()
    sheet.caption = undefined
    if (!sheet.ink) return
    const caption = inscribe(sheet.image, sheet.ink, sheet.art)
    sheet.caption = caption
    observer = new ResizeObserver(caption.position)
    observer.observe(sheet.image)
  }

  function swap(shot: Waiting, image: HTMLImageElement) {
    if (pending !== shot) return
    pending = undefined
    const parent = root()
    const old = parent.lastElementChild as HTMLElement | null
    const layer = mount(image, shot)
    visible = { ...shot, image }
    write(visible)
    window.clearTimeout(dissolve)
    // Never superimpose two faces. A change of expression reads as a cut.
    if (!old || !fx() || sameSubject(old.dataset.art, shot.art)) {
      parent.replaceChildren(layer)
      return
    }
    if (parent.childElementCount > 1) {
      old.style.transition = 'none'
      old.style.opacity = '1'
      parent.replaceChildren(old)
    }
    layer.style.opacity = '0'
    parent.append(layer)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (layer.parentNode !== parent || layer !== parent.lastElementChild) return
        layer.style.opacity = '1'
        dissolve = window.setTimeout(() => old.remove(), 820)
      }),
    )
  }
  function cancel() {
    cancelAnimationFrame(frame)
    const loading = pending?.image
    pending = undefined
    if (loading && !loading.complete) loading.removeAttribute('src')
  }
  function show(art: string, file: string, ink: string) {
    if (pending?.file === file && pending.art === art) {
      // An image can still be decoding when the reader advances or rewinds.
      pending.ink = ink
      return
    }
    if (pending) cancel()
    if (visible?.file === file && visible.art === art) {
      if (ink !== visible.ink) {
        visible.ink = ink
        write(visible)
      }
      return
    }
    const shot: Waiting = { art, file, ink }
    pending = shot
    function load() {
      if (pending !== shot) return
      const image = warm?.file === file ? warm.image : new Image()
      shot.image = image
      if (image === warm?.image) warm = undefined
      image.fetchPriority = 'high'
      if (!image.src) image.src = asset(file)
      image.decode().then(
        () => swap(shot, image),
        () => {
          if (pending !== shot) return
          pending = undefined
          failed()
        },
      )
    }
    // Coalesce multiple navigation gestures in one frame. Standalone files
    // also save the cost of converting skipped assets from base64 to bytes.
    if (!visible || warm?.file === file) load()
    else frame = requestAnimationFrame(load)
  }
  function forget() {
    if (warm && !warm.image.complete) warm.image.removeAttribute('src')
    warm = undefined
  }
  function prime(file: string) {
    if (warm?.file === file || pending?.file === file || visible?.file === file) return
    forget()
    const image = new Image()
    image.fetchPriority = 'low'
    warm = { file, image }
    image.src = asset(file)
    void image.decode().catch(() => {
      if (warm?.image === image) warm = undefined
    })
  }
  function dispose() {
    cancel()
    forget()
    observer?.disconnect()
    window.clearTimeout(dissolve)
  }
  // Changing object-fit can reveal the whole picture even when the image
  // element itself did not change size, so ResizeObserver alone is insufficient.
  function align() {
    const id = requestAnimationFrame(() => visible?.caption?.position())
    return () => cancelAnimationFrame(id)
  }
  return { show, forget, prime, dispose, align }
}
