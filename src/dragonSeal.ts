// SPDX-License-Identifier: MPL-2.0
// First she signs. Then the reader adds three pairs of whiskers and their
// own mark. The same little ink drawing appears on the training sheet.
const ns = 'http://www.w3.org/2000/svg'
export function dragonSeal(stage: string) {
  const drawing = document.createElementNS(ns, 'svg')
  drawing.setAttribute('viewBox', '0 0 350 154')
  drawing.dataset.stage = stage
  const late = stage === 'six' || stage === 'both'
  drawing.setAttribute(
    'aria-label',
    stage === 'both' ? '小圆圈和六根胡须的小龙' : late ? '添上六根胡须的小龙' : '来不及画胡须的小龙',
  )
  drawing.setAttribute('role', 'img')
  const stroke = (d: string, group?: string) => {
    const el = document.createElementNS(ns, 'path')
    el.setAttribute('d', d)
    el.setAttribute('pathLength', '1')
    if (group === 'whisker')
      el.style.setProperty('--order', String(drawing.querySelectorAll('.whisker').length))
    if (group) el.setAttribute('class', group)
    drawing.append(el)
  }
  stroke(
    'M181 71C166 44 186 38 199 39Q209 28 219 40C238 24 273 55 261 76Q290 83 259 101C269 123 199 136 178 106C159 96 163 77 181 71Z',
  )
  stroke('M193 39Q184 32 185 7Q201 30 210 33 M231 35Q251 31 253 7Q266 28 247 43')
  stroke('M194 56Q174 43 145 49Q155 56 161 66L178 70 M259 59Q278 48 300 52Q277 61 276 72L263 75')
  stroke(
    'M189 57L207 68M228 68L246 57M196 66L201 71M241 66L236 71M214 80Q189 83 188 96C189 119 251 118 249 94Q245 80 226 80M206 89L211 92M231 89L226 92',
  )
  stroke('M202 100Q214 104 217 99Q221 105 234 100 M205 118L215 132L223 127L226 135L233 120')
  if (late) {
    for (const d of [
      'M192 84Q173 76 154 84C137 91 116 78 130 69Q140 65 138 76',
      'M190 91Q165 83 148 98Q133 108 128 96Q128 90 134 91',
      'M190 99Q157 100 154 119C148 144 123 126 137 116',
      'M248 84Q266 78 285 84C304 90 324 79 315 68Q306 62 302 74',
      'M249 91Q278 89 294 97Q321 108 316 92Q314 88 307 92',
      'M249 101Q275 100 288 120Q308 144 316 120Q314 112 304 117',
    ])
      stroke(d, 'whisker')
  }
  if (stage === 'both')
    stroke(
      'M71 42C27 32 5 90 35 113C62 132 100 110 101 79C102 50 75 30 44 47C7 65 22 123 56 117',
      'round-consent',
    )
  return drawing
}
