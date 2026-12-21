// SPDX-License-Identifier: MPL-2.0
// All heights and slider positions in millimetres, measured from fixed
// origins. One shared slider lifts the bird twice as far as the moon.
// One miniature sits nearer to the lamp, so its magnification differs.
export const wing = { rate: 2, lens: 3, start: 22 } as const
export const crescent = { rate: 1, lens: 2, start: 35 } as const
export const beakSlope = wing.rate * wing.lens
export const moonSlope = crescent.rate * crescent.lens
export const gapSlope = beakSlope - moonSlope

export function projected(w: number) {
  const bird = (wing.start + wing.rate * w) * wing.lens
  const moon = (crescent.start + crescent.rate * w) * crescent.lens
  const gap = bird - moon
  const loss = gap * gap
  const incoming = 2 * gap
  const viaBird = incoming * beakSlope
  const viaMoon = -incoming * moonSlope
  return { bird, moon, gap, loss, incoming, viaBird, viaMoon, gradient: viaBird + viaMoon }
}
