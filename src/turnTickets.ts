// SPDX-License-Identifier: MPL-2.0
import './turnTickets.css'

// The front of each ticket is stuck to the side of the CRT. The backs
// borrow the original three lines and the title on this particular save.
export function turnTickets(
  line: HTMLSpanElement,
  variant: number,
  names: readonly string[],
  program: readonly string[],
) {
  line.className = 'returned-fares'
  const old = document.createElement('span')
  old.className = 'fare old-fare'
  const early = document.createElement('small')
  early.textContent = '沿海线　　·　　03'
  old.append(early)
  for (const text of program) {
    const code = document.createElement('code')
    code.textContent = text
    old.append(code)
  }
  const next = document.createElement('span')
  next.className = 'fare new-fare'
  const later = document.createElement('small')
  later.textContent = '星见　　·　　新港'
  const title = document.createElement('strong')
  title.textContent = names[variant] ?? '七点见'
  next.append(later, title)
  if (variant === 2 || variant === 1) {
    const rain = variant === 1
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const path = document.createElementNS(svg.namespaceURI, 'path')
    svg.setAttribute('viewBox', rain ? '0 0 100 82' : '0 0 80 96')
    svg.classList.add(rain ? 'fare-rain' : 'fare-arrow')
    svg.setAttribute('aria-label', rain ? '一场雨和一张挡雨的车票' : '指向上面三行字的箭头')
    path.setAttribute(
      'd',
      rain
        ? 'M15 52L51 35L92 44L83 58L43 50L22 61ZM15 52L44 45L51 35M44 45L43 50M11 6L3 23M35 14L26 31M61 10L50 26M81 18L75 31M98 56L88 75M17 69L12 78'
        : 'M70 87Q6 91 26 16M12 29L27 11L36 34',
    )
    svg.append(path)
    next.append(svg)
  }
  line.append(old, next)
}
