// SPDX-License-Identifier: MPL-2.0
// The marks on the back of the same sheet gradually become a decoder block.
// Only small, enumerated values from kettleStage can reach this function.
export function kettleStage(i: number) {
  if (i < 144) return 'first'
  if (i === 144) return 'newbox'
  if (i < 153) return 'normalized'
  if (i === 153) return 'narrow'
  if (i === 154) return 'wider'
  if (i < 164) return 'water'
  if (i === 164) return 'two'
  if (i < 179) return 'name'
  if (i < 181) return 'paths'
  if (i === 181) return 'attention'
  if (i === 182) return 'h'
  if (i === 183) return 'ffn'
  return 'block'
}

export function kettleLayout(stage: string) {
  const fromMemory = stage === 'myFirst' || stage === 'myBlock'
  const single = ['myFirst', 'first', 'newbox', 'normalized', 'narrow', 'wider', 'water'].includes(stage)
  const before = ['two', 'name'].includes(stage)
  const named = fromMemory || ['attention', 'h', 'ffn', 'block'].includes(stage)
  const hasH = fromMemory || ['h', 'ffn', 'block'].includes(stage)
  const warning = !fromMemory && !['first', 'newbox', 'normalized', 'narrow', 'wider'].includes(stage)
  return { fromMemory, single, before, named, hasH, warning }
}

const ns = 'http://www.w3.org/2000/svg'
export function kettleSketch(stage: string) {
  const drawing = document.createElementNS(ns, 'svg')
  drawing.setAttribute('viewBox', '0 0 860 402')
  drawing.dataset.drawing = stage
  const { fromMemory, single, before, named, hasH, warning } = kettleLayout(stage)
  const main = document.createElementNS(ns, 'g')
  const part = (name: string, attr: Record<string, string>, parent: SVGElement = main) => {
    const el = document.createElementNS(ns, name)
    for (const [k, v] of Object.entries(attr)) el.setAttribute(k, v)
    parent.append(el)
    return el
  }
  const ink = (d: string, parent: SVGElement = main) => part('path', { d }, parent)
  const word = (x: number, y: number, content: string, style: string, parent: SVGElement = main) => {
    part('text', { x: String(x), y: String(y), class: style }, parent).textContent = content
  }
  drawing.append(main)
  if (single) main.setAttribute('transform', 'translate(146 -49) scale(1.28)')
  // The lower, direct path stays alongside each pot. A merge is a sum,
  // not a fork to a third sublayer.
  for (const j of single ? [0] : [0, 1]) {
    const first = j === 0,
      waiting = !first && before
    const set = part('g', { transform: 'translate(' + j * 398 + ' 0)' })
    if (stage === (first ? 'attention' : 'ffn')) set.setAttribute('class', 'drawing-now')
    const input = first ? (named ? 'x' : '原文') : hasH ? 'h' : ''
    if (input) word(31, 200, input, 'node', set)
    ink('M64 195H89V101L100 101 M92 94L101 101L92 108', set)
    if (!waiting) {
      ink('M88 195L88 277Q239 274 375 278V220M367 229L375 219L383 229 M89 196L90 196', set)
      word(220, 313, first ? (named ? '原来的 x' : '原样通过') : hasH ? '刚才的 h' : '原样通过', 'fine', set)
      part('circle', { cx: '375', cy: '195', r: '22' }, set)
      ink('M362 196L388 194 M375 182V208M397 195H400', set)
    }
    if (stage !== 'first') {
      const end = stage === 'narrow' ? 196 : 209
      ink('M106 56L' + end + ' 57V150L108 149Z M' + end + ' 101L228 102M218 94L228 102L218 110', set)
      if (stage !== 'newbox') word(155, stage === 'normalized' ? 113 : 98, '归一化', 'box-title', set)
      if (!fromMemory && first && stage !== 'normalized' && stage !== 'newbox')
        word(157, 136, '一和三', 'small-red', set)
    } else ink('M101 101L228 102M217 94L228 102L217 110', set)
    const pot = part('g', {}, set)
    ink('M236 57Q303 56 347 57Q354 82 352 126 Q349 147 329 148L255 149 Q231 144 234 112Z', pot)
    ink('M231 75C201 48 198 132 233 124 M236 58Q290 21 348 57 M286 37Q276 19 292 20Q308 22 300 37', pot)
    if (!single && !before)
      ink('M352 84Q370 84 378 61L398 63Q376 79 373 112L351 125 M375 109V167M367 157L375 168L383 157', pot)
    else if (!waiting) ink('M352 107L375 108V167M367 157L375 168L383 157', pot)
    word(292, 114, first ? '注意力' : stage === 'two' ? '' : '前馈', 'pot-title', pot)
    if (!waiting) word(319, 207, '改动', 'fine', set)
  }
  if (!single) ink(hasH ? 'M397 195H413M445 195H463' : 'M397 195H463')
  if (!single && !before) {
    ink('M796 195H819M810 187L820 195L810 203')
    word(836, 206, 'y', 'node')
  } else if (single) {
    ink('M397 195H450M441 187L451 195L442 203')
    word(490, 204, '输出', 'node')
  }
  if (warning) {
    word(192, 225, '此处禁止加水。', 'warning')
    ink('M130 158Q104 170 109 195 M111 233Q166 238 255 232').setAttribute('class', 'underline')
  }
  drawing.setAttribute(
    'aria-label',
    single
      ? '原文直达出口，与注意力给出的改动相加'
      : before
        ? '再画上前馈网络'
        : 'x 经归一化和注意力后加回 x 得 h，h 经归一化和前馈层后加回 h 得 y',
  )
  return drawing
}
