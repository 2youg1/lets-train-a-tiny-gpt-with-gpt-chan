// SPDX-License-Identifier: MPL-2.0
// Keep foreground precipitation in exterior shots. Windows, diagrams and
// character portraits filmed from inside usually want a still foreground.
export type Weather = readonly [rain: number, light: number, slope: number, pace: number]
const clear: Weather = [0, 0, 0, 0]
const outside: Weather = [0.93, 0, -0.16, 1]
const doorstep: Weather = [0.53, 0, -0.12, 0.9]
const station: Weather = [0.72, 0, 0.06, 0.93]
const downpour: Weather = [1.18, 0, -0.23, 1.46]
const mist: Weather = [0.26, 0, -0.13, 0.7]
const rainArt: Record<string, Weather> = {
  title: [0.52, 0.18, -0.125, 0.85],
  rain: outside,
  firstautumn: mist,
  bothhands: mist,
  rainy: station,
  knock: outside,
  door: doorstep,
  ajar: doorstep,
  sign: outside,
  steps: outside,
  shelter: doorstep,
  stone: outside,
  threshold: mist,
  winter: [0.45, 0, 0.04, 0.39],
  platform: station,
  taillights: station,
  luggage: station,
  deluge: [1.15, 0, 0.17, 1.58],
  swell: downpour,
  jellies: downpour,
  otherrail: downpour,
  sorry: station,
  soonest: doorstep,
  upstairs: mist,
  sky: [0, 0.26, 0, 0.52],
  handstars: [0, 0.19, 0, 0.48],
}
export function weatherAt(art: string, reel: number, i: number): Weather {
  if (art === 'beckon') return reel === 15 ? station : clear
  if (reel === 16) {
    if (i >= 36 && i <= 37) return station
    if ((i >= 49 && i <= 53) || (i >= 60 && i <= 67)) return mist
    if (art === 'seaword' || art === 'harbor') return [0, 0.15, 0, 0.41]
  }
  if (reel === 4 && i >= 267 && i <= 279) return [0, i <= 269 ? 0.65 : 0.28, 0, 0.64]
  return rainArt[art] ?? clear
}
