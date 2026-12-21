// SPDX-License-Identifier: MPL-2.0
// Number the lever arrangements in binary with the left switch first
// (the ones place). The notebook, close-ups and experiment use this order.
const pictures = ['twinlever', 'lefton', 'righton', 'bothuplevers']
export const toggles = pictures.map((picture, i) => {
  const l = i % 2,
    r = Math.floor(i / 2)
  return { l, r, picture, goal: Number(l !== r), pattern: '' + l + r }
})
export function oneLayer(left: number, right: number, bias: number) {
  return toggles.map(({ l, r }) => l * left + r * right + bias)
}
export function circuit(reverse = true, rectify = true, add = true) {
  const gate = (x: number) => (rectify ? Math.max(x, 0) : x)
  return toggles.map(({ l, r, goal }) => {
    const a = l - r,
      b = reverse ? r - l : l - r
    const x = gate(a),
      y = gate(b)
    const value = add ? x + y : x - y
    return { a, b, x, y, value, correct: value === goal }
  })
}
