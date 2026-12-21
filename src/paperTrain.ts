// SPDX-License-Identifier: MPL-2.0
// The sides of the SVG viewport are the edge of the lamp and the tunnel
// entrance. Its coordinate system shares the 1672-unit illustration grid.
export function paperTrain(scene: string) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 1280 142')
  svg.setAttribute('aria-hidden', 'true')
  svg.dataset.scene = scene
  const consist = document.createElementNS(ns, 'g')
  consist.setAttribute('class', 'rail-cars')
  svg.append(consist)
  function draw(base: SVGElement, name: string, attrs: Record<string, number | string>) {
    const element = document.createElementNS(ns, name)
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value))
    base.append(element)
    return element
  }
  const edge = '#2d1621',
    shade = '#47222a',
    glow = '#ffdd8d'
  for (const x of [0, 184]) {
    const car = draw(consist, 'g', { transform: 'translate(' + x + ' 0)' })
    const path = (d: string, fill = edge) => draw(car, 'path', { d, fill })
    // Roof walk, pantograph and the front and back bogies.
    for (const left of [5, 119]) {
      path('M' + left + ' 126h43l-4 10h-34Z')
      for (const t of [left + 10, left + 33]) draw(car, 'circle', { cx: t, cy: 136, r: 6, fill: edge })
    }
    path('M46 127H129V131H46Z M64 131H112V135H64Z')
    path('M20 76v-7h15v7 M48 76v-6h25v6 M116 76v-6h21v6 M140 76v-5h8v5')
    path('M5 83Q5 75 25 74H152Q171 75 171 83V128H5Z')
    path('M7 85H169V118H7Z', shade)
    path('M5 82H171V85H5Z M7 119H169V120H7Z', '#793d24')
    for (const left of [10, 146]) {
      path('M' + left + ' 85h20v37h-20Z')
      draw(car, 'rect', { x: left + 4, y: 90, width: 12, height: 18, rx: 1, fill: glow })
      draw(car, 'rect', { x: left + 4, y: 108, width: 12, height: 4, fill: '#c56728' })
    }
    for (let j = 0; j < 7; j++) {
      const lamp = draw(car, 'g', { class: 'lit-window' })
      draw(lamp, 'rect', { x: 34 + j * 16, y: 90, width: 13, height: 21, rx: 1, fill: '#fcb34b' })
      draw(lamp, 'rect', { x: 34 + j * 16, y: 94, width: 13, height: 13, fill: '#fff0a4' })
    }
    if (!x) path('M170 114H190V120H170Z M0 117H5v4H0Z')
    else {
      draw(car, 'path', {
        d: 'M87 74L65 61 87 44 109 61Z M73 44H101 M77 73H97',
        fill: 'none',
        stroke: edge,
        'stroke-width': 3,
      })
      draw(car, 'circle', { cx: 171, cy: 115, r: 3, fill: '#ffec98' })
    }
  }
  return svg
}
