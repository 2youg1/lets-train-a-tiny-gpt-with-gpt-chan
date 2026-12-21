// SPDX-License-Identifier: MPL-2.0
import { createEffect, onCleanup } from 'solid-js'
import { asset } from './media'
import { plates, type Mark } from './book'
import { inscribe } from './lettering'
import { printInk } from './galleryPrint'

type Point = { x: number; y: number }
const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// Motion is attached to the viewer, not to the illustration in the story.
// Pan bounds follow the real image (which can also be a portrait).
export function Lens(p: {
  id: string
  file: string
  mark?: Mark
  zoom: number
  setZoom: (n: number) => void
  hide: () => void
  move: (step: number) => void
}) {
  let photo!: HTMLImageElement, box!: HTMLDivElement
  let x = 0,
    y = 0,
    dragged = false,
    origin: Point | undefined,
    lastTouch = 0
  let label: ReturnType<typeof inscribe> | undefined
  const pointers = new Map<number, Point>()
  function place(scale = p.zoom) {
    const w = box.clientWidth,
      h = box.clientHeight
    if (!w || !h || !photo.naturalWidth) return
    const ratio = Math.min(w / photo.naturalWidth, h / photo.naturalHeight)
    const range = (d: number, size: number, frame: number) => {
      const limit = Math.max(0, (size * ratio * scale - frame) / 2)
      return Math.min(limit, Math.max(-limit, d))
    }
    x = range(x, photo.naturalWidth, w)
    y = range(y, photo.naturalHeight, h)
    photo.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
    label?.position()
  }
  createEffect(
    () => p.zoom,
    (n) => place(n),
  )
  createEffect(
    () => printInk(p.id, p.mark),
    (text) => {
      label?.clear()
      label = text ? inscribe(photo, text, p.id, p.file.startsWith('/portrait/')) : undefined
      place()
    },
  )
  const observer = new ResizeObserver(() => place())
  onCleanup(() => observer.disconnect())
  function start(e: PointerEvent) {
    if (e.button !== 0) return
    if (!pointers.size) {
      origin = point(e)
      dragged = false
    } else dragged = true
    pointers.set(e.pointerId, point(e))
    e.currentTarget instanceof HTMLElement && e.currentTarget.setPointerCapture(e.pointerId)
  }
  function drag(e: PointerEvent) {
    const prev = pointers.get(e.pointerId)
    if (!prev || !origin) return
    const next = point(e)
    pointers.set(e.pointerId, next)
    if (distance(origin, next) > 6) dragged = true
    if (pointers.size === 2) {
      const other = [...pointers.entries()].find(([i]) => i !== e.pointerId)![1]
      const width = distance(prev, other)
      if (width < 4) return
      const scale = Math.min(5, Math.max(1, (p.zoom * distance(next, other)) / width))
      const u = (prev.x + other.x - box.clientWidth) / 2,
        v = (prev.y + other.y - box.clientHeight) / 2
      x += (next.x - prev.x) / 2 + (u - x) * (1 - scale / p.zoom)
      y += (next.y - prev.y) / 2 + (v - y) * (1 - scale / p.zoom)
      p.setZoom(scale)
      place(scale)
    } else if (dragged && p.zoom > 1) {
      x += next.x - prev.x
      y += next.y - prev.y
      place()
    }
  }
  function release(e: PointerEvent) {
    if (!pointers.delete(e.pointerId) || !origin || pointers.size > 0) return
    const dx = e.clientX - origin.x,
      dy = e.clientY - origin.y
    const swiped = p.zoom === 1 && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5
    const tap = !dragged && Math.hypot(dx, dy) < 8
    origin = undefined
    if (swiped) p.move(dx < 0 ? 1 : -1)
    else if (tap) {
      const time = performance.now()
      if (lastTouch && time - lastTouch < 320) {
        p.setZoom(p.zoom === 1 ? 2.35 : 1)
        lastTouch = 0
      } else lastTouch = time
      p.hide()
    }
  }
  return (
    <div
      class="lightbox"
      ref={box}
      data-zoom={p.zoom > 1 ? 'in' : 'out'}
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={(e) => pointers.delete(e.pointerId)}
      onWheel={(e) => {
        e.preventDefault()
        p.setZoom(Math.min(5, Math.max(1, p.zoom * Math.exp(-e.deltaY * 0.0015))))
      }}
    >
      <img
        draggable={false}
        ref={photo}
        src={asset(p.file)}
        alt={plates[p.id]}
        onLoad={() => {
          observer.observe(box)
          place()
        }}
      />
    </div>
  )
}
