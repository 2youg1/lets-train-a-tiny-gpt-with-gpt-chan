// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'

// Dragging is optional. A tap, followed by a destination button, makes the
// same move. The small facsimile follows the finger, never the hit area.
export function paperDrag(move: (source: number, destination: number) => void) {
  const [item, setItem] = createSignal(-1)
  const [over, setOver] = createSignal(-1)
  let pointer: { id: number; x: number; y: number; origin: HTMLElement; desk: HTMLElement } | undefined
  let consumed = false
  function clear() {
    pointer = undefined
    setOver(-1)
    setItem(-1)
  }
  function target(x: number, y: number) {
    const hit = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>('[data-destination]')
    return hit && !hit.disabled && pointer?.desk.contains(hit) ? Number(hit.dataset.destination) : -1
  }
  function source(index: number, select: (keyboard: boolean) => void) {
    return {
      onPointerDown(e: PointerEvent) {
        if (!e.isPrimary || e.button !== 0) return
        const origin = e.currentTarget as HTMLElement
        const desk = origin.closest<HTMLElement>('[data-paper-desk]')!
        consumed = false
        pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, origin, desk }
        origin.setPointerCapture(e.pointerId)
      },
      onPointerMove(e: PointerEvent) {
        if (!pointer || e.pointerId !== pointer.id) return
        if (item() < 0 && Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) < 6) return
        const box = pointer.desk.getBoundingClientRect()
        pointer.desk.style.setProperty('--paper-x', e.clientX - box.left + 'px')
        pointer.desk.style.setProperty('--paper-y', e.clientY - box.top + 'px')
        setItem(index)
        setOver(target(e.clientX, e.clientY))
      },
      onPointerUp(e: PointerEvent) {
        if (!pointer || e.pointerId !== pointer.id) return
        if (item() >= 0) {
          consumed = true
          const dest = target(e.clientX, e.clientY)
          if (dest >= 0) {
            move(index, dest)
            // A touch drag may not end in a click. Notify the host worksheet
            // so it can remember the edit and clear only obsolete feedback.
            pointer.origin.dispatchEvent(new Event('input', { bubbles: true }))
          }
        }
        clear()
      },
      onPointerCancel(e: PointerEvent) { if (e.pointerId === pointer?.id) clear() },
      onLostPointerCapture(e: PointerEvent) { if (e.pointerId === pointer?.id) clear() },
      onClick(e: MouseEvent) {
        if (!consumed || e.detail === 0) select(e.detail === 0)
        consumed = false
      },
    }
  }
  return { item, over, source }
}
