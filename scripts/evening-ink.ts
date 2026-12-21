// SPDX-License-Identifier: MPL-2.0
import { homework, mountInk, nightPage, sleepyPage } from '../src/onPaper'
for (const id of ['memory', 'sketch']) {
  const photo = document.querySelector<HTMLImageElement>('#shot-' + id + ' img')!
  const label = document.createElement('span')
  label.className = 'preserve-name'
  label.dataset.ink = 'sketch'
  const line = document.createElement('span')
  label.append(line)
  homework(line, 28)
  const tilted = id === 'memory'
  if (tilted) label.dataset.angle = 'rest'
  const [x, y, size] = tilted ? sleepyPage : nightPage
  const ink = mountInk(photo, label, x, y, size)
  new ResizeObserver(ink.position).observe(photo)
  photo.addEventListener('load', ink.position)
  new MutationObserver(ink.position).observe(document.getElementById('face')!, {
    attributes: true,
    attributeFilter: ['aria-pressed'],
  })
}
