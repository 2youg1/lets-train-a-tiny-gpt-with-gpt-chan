// SPDX-License-Identifier: MPL-2.0
import { letterIDs, ticketWords } from './content/seaside'

// Put the same two rows of three on the near face. In the first diagram
// the third direction counts boxes. Later each ticket acquires a vector.
export function shapeSketch(label: string) {
  const ns = 'http://www.w3.org/2000/svg'
  const view = document.createElementNS(ns, 'svg')
  view.setAttribute('viewBox', '0 0 560 305')
  view.setAttribute('role', 'img')
  view.setAttribute('aria-label', label)
  const words = label.includes('位置')
  const depth = label.includes('4') ? 4 : 3
  function outline(path: string, color: string) {
    const draw = document.createElementNS(ns, 'path')
    draw.setAttribute('d', path)
    draw.setAttribute('fill', color)
    view.append(draw)
  }
  function ink(x: number, y: number, text: string, size = 26, color = '#182d50') {
    const note = document.createElementNS(ns, 'text')
    note.setAttribute('x', String(x))
    note.setAttribute('y', String(y))
    note.setAttribute('font-size', String(size))
    note.setAttribute('fill', color)
    note.setAttribute('stroke', 'none')
    note.setAttribute('text-anchor', 'middle')
    note.textContent = text
    view.append(note)
  }
  const dx = 36,
    dy = -22,
    left = 113,
    y = 122
  const face = left + 216
  for (let k = depth - 1; k >= 0; k--) {
    const u = left + dx * k,
      v = y + dy * k
    for (let j = 0; j < 3; j++) {
      outline('M' + (u + 72 * j) + ' ' + v + 'h72l36 -22h-72Z', j === 0 ? '#ffd4a6' : '#ebe3d3')
    }
    for (let b = 0; b < 2; b++) {
      outline('M' + (u + 216) + ' ' + (v + 52 * b) + 'v52l36 -22v-52Z', '#9eafc9')
    }
  }
  for (let j = 0; j < 6; j++) {
    const u = left + 72 * (j % 3),
      v = y + 52 * Math.floor(j / 3)
    outline('M' + u + ' ' + v + 'h72v52h-72Z', j === 0 ? '#e6a169' : '#fff9ef')
    ink(
      u + 36,
      v + 35,
      words ? ticketWords[letterIDs[j]] : '●',
      words ? 29 : 23,
      words ? '#2f3649' : '#8a3443',
    )
  }
  ink(left + 108, 26, words ? '每个位置，往里数' : '沿着斜线，往里数', 24)
  ink(59, y + 61, words ? '样本' : '行')
  ink(left + 108, y + 138, words ? '位置' : '列')
  ink(face + depth * dx + 52, 102, words ? '分量' : '盒')
  // A scale bar with one segment for each additional coordinate.
  outline('M' + (face + 12) + ' ' + (y - 9) + 'l' + depth * dx + ' ' + depth * dy, 'none')
  for (let k = 0; k <= depth; k++)
    outline('M' + (face + 8 + dx * k) + ' ' + (y - 15 + dy * k) + 'l8 12', 'none')
  ink(283, 296, label, 29)
  return view
}
