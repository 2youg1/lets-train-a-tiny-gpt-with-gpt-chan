// SPDX-License-Identifier: MPL-2.0
import { coast, house } from './content/walk'
import './walk.css'

// In the train, only the two matches on the phone are highlighted.
// On the wall, compare the public and private rooms.
export function mapNames(line: HTMLSpanElement, inside: boolean) {
  const places = inside ? house : coast
  for (const [i, v] of places.entries()) {
    const tag = document.createElement('span')
    tag.textContent = v.name
    tag.style.top = v.y + '%'
    tag.style.left = v.x + '%'
    if (inside ? i === 5 : i === 2 || i === 3) tag.className = 'walk-emphasis'
    line.append(tag)
  }
}
