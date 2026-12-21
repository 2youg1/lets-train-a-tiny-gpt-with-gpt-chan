// SPDX-License-Identifier: MPL-2.0
// Marks in the coordinates of a page. The host scales and clips together with
// the illustrated prop, including the gallery's pan and zoom view.
export function page(w: number, h: number, caption: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', caption)
  function mark(tag: string, attrs: Record<string, string | number>, text?: string) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value))
    if (text != null) el.textContent = text
    svg.append(el)
    return el
  }
  const label = (x: number, y: number, value: string, size = 30, fill = '#282b47', anchor = 'middle') =>
    mark('text', { x, y, fill, 'font-size': size, 'text-anchor': anchor }, value)
  const path = (d: string, stroke = '#4c3546', weight = 2, fill = 'none') =>
    mark('path', {
      d,
      stroke,
      'stroke-width': weight,
      fill,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    stroke = '#3b314b',
    fill = 'none',
    r = 5,
    weight = 2,
  ) => mark('rect', { x, y, width, height, stroke, fill, rx: r, 'stroke-width': weight })
  const oval = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    stroke = '#4b3143',
    fill = 'none',
    weight = 2,
  ) => mark('ellipse', { cx: x, cy: y, rx, ry, stroke, 'stroke-width': weight, fill })
  return { svg, label, path, mark, rect, oval }
}
export type Page = ReturnType<typeof page>
