// SPDX-License-Identifier: MPL-2.0
import './range.css'

// Keep a native range for keyboard, touch and assistive technology.
// Compute the coloured portion from the same model value as the thumb,
// including changes made by a demo, a neighbouring key or a restored ticket.
export function railProps(min: number, max: number, value: number) {
  const span = max - min
  const fraction = span > 0 ? Math.max(0, Math.min(1, (value - min) / span)) : 0
  return {
    min,
    max,
    value,
    class: 'reading-rail',
    style: { '--fraction': String(fraction) },
  }
}
