// SPDX-License-Identifier: MPL-2.0
import { firstShelter, fourthnap } from '../content/lost/fourthnap'

export type Print = { shelter: 0 | 1; ending: 0 | 1 | 2 }
export const duration = 235.2
export const theme = '/audio/23.mp3'
export const poster = 'madelittle'
const { lines, effects } = fourthnap

// The reference clock is the 6/8 score in scripts/music/matinee.py. The
// camera, dialogue and foley all have their own pickups. Numbers in the
// second column are offsets in the actual paper theatre episode.
type Time = [seconds: number, line: number]
const reel: Time[] = [
  [0, 76],
  [4.26, 77],
  [6.06, 78],
  [7.86, 79],
  [10.14, 80],
  [13.42, 81],
  [20.62, 84],
  [41.33, 91],
  [52.96, 95],
  [70.4, 101],
  [75.25, 102],
  [83.5, 103],
  [101.06, 109],
  [107.82, 111],
  [116.72, 114],
  [125.04, 116],
  [128.23, 117],
  [135.04, 119],
  [142.25, 121],
  [152.79, 123],
  [158.48, 125],
  [162.85, 126],
  [164.92, 127],
  [168.31, 129],
  [186.95, 135],
  [200.21, 139],
  [202.83, 140],
  [206.87, 141],
  [211.96, 143],
  [214.16, 162],
]
const printed: Time[] = [[222.28, 170]]
export function film(ending: Print['ending']) {
  const tail: Time[] =
    ending === 0
      ? [
          [217.05, 163],
          [218.65, 164],
        ]
      : ending === 2
        ? [[218.6, 125]]
        : []
  return [...reel, ...tail, ...printed].map(([at, line]) => {
    let shot = line
    while (shot > 0 && !lines[shot].art) shot--
    return { at, line, art: lines[shot].art! }
  })
}

export const upright = new Set([
  'littlelamp',
  'quietlens',
  'curtaindown',
  'oldbench',
  'ringonce',
  'callonce',
  'frontsign',
  'onceuponher',
  'firstnap',
  'turnonce',
  'shallsleep',
  'afourthnight',
  'wholeplay',
  'stillrunning',
  'playcredits',
  poster,
])
const wides = [...new Set([poster, ...[...film(2), ...film(0)].map((x) => x.art)])]
export const imageFiles = [
  ...wides.map((k) => '/art/' + k + '.webp'),
  ...Array.from(upright, (k) => '/portrait/' + k + '.webp'),
]
export type Caption = { start: number; end: number; line: number; role: string; text: string }
export function captions({ shelter, ending }: Print) {
  const rows: Caption[] = []
  const role = (i: number) =>
    i === 76
      ? '报幕'
      : i === 126 || i === 127
        ? ''
        : i === 87 || i === 89
          ? '小惠'
          : lines[i].who === '我'
            ? i >= 110 && i <= 120
              ? '风车'
              : '我'
            : lines[i].text.startsWith('「')
              ? '小红'
              : '白龙'
  const copy = (i: number) =>
    i === 76
      ? lines[i].text.slice(lines[i].text.lastIndexOf('「') + 1, -1)
      : i === 102
        ? firstShelter[shelter]
        : lines[i].text.replace(/^「|」$/g, '')
  function say(start: number, end: number, i: number, excerpt = copy(i)) {
    rows.push({ start, end, line: i, role: role(i), text: excerpt })
  }
  function split(start: number, second: number, end: number, i: number, nth = 1) {
    const text = copy(i)
    let position = -1
    for (let j = 0; j < nth; j++) position = text.indexOf('。', position + 1)
    say(start, second, i, text.slice(0, position + 1))
    say(second, end, i, text.slice(position + 1))
  }
  say(0.41, 4.1, 76)
  say(13.68, 15.93, 81)
  say(16.07, 20.81, 83)
  say(21.04, 25.37, 84)
  say(25.78, 30.86, 85)
  say(32.05, 35.48, 87)
  say(36.7, 39.75, 89)
  say(39.92, 41.35, 90)
  say(42.44, 46.27, 92)
  say(46.33, 49.76, 93)
  say(50.22, 52.46, 94)
  say(53.04, 57.04, 95)
  say(57.41, 58.87, 96)
  split(59.31, 62.15, 65.16, 97)
  say(65.34, 68.29, 98)
  say(68.57, 69.88, 99)
  split(70.23, 72.29, 75.23, 101)
  split(75.25, 79.63, 83.16, 102, 2)
  split(83.58, 85.78, 88.09, 103)
  say(88.32, 90.86, 104)
  say(91, 92.25, 105)
  say(92.35, 94.34, 106)
  split(94.59, 98.21, 100.81, 107, 2)
  say(100.98, 103.34, 108)
  say(103.67, 105.29, 109)
  say(105.51, 107.69, 110)
  say(110.55, 113.82, 112)
  say(114.03, 116.11, 113)
  const count = copy(114)
  const two = count.indexOf('二')
  say(116.72, 119.51, 114, count.slice(0, two))
  say(119.51, 121.22, 114, count.slice(two))
  say(121.44, 124.34, 115)
  say(125.04, 127.45, 116)
  say(129.67, 134.1, 118)
  say(135.16, 139.62, 119)
  say(139.9, 142.34, 120)
  say(154.19, 157.53, 124)
  say(162.98, 164.49, 126)
  say(164.92, 166.13, 127)
  say(166.56, 168.15, 128)
  say(168.61, 171.03, 129)
  say(171.26, 175.08, 130)
  say(175.24, 178.79, 131)
  say(178.94, 180.97, 132)
  say(181.05, 184.98, 133)
  say(185.18, 186.91, 134)
  split(188.69, 192.58, 195.94, 136)
  say(196.16, 198.08, 137)
  say(198.19, 199.99, 138)
  say(200.36, 202.43, 139)
  say(209.15, 211.72, 142)
  say(214.59, ending === 1 ? 217.88 : 216.92, 162)
  if (ending !== 1) say(217.05, 218.59, 163)
  return rows
}

// All the pitched bell strokes are already written into the orchestra.
// Retain only the live noises of the props on the separate effects bus.
const noises: Time[] = [
  [0.05, 76],
  [4.27, 77],
  [6.06, 78],
  [7.85, 79],
  [10.44, 80],
  [20.55, 84],
  [32.06, 87],
  [41.32, 91],
  [69.41, 100],
  [101.05, 109],
  [128.17, 117],
  [142.31, 121],
  [152.77, 123],
  [159.85, 125],
  [162.98, 126],
  [164.92, 127],
  [187.33, 135],
  [202.82, 140],
  [207.08, 141],
  [211.98, 143],
  [222.22, 170],
]
export function foley(ending: Print['ending']) {
  const cut: Time = [ending === 1 ? 217.96 : ending === 2 ? 221.26 : 218.65, 164]
  return [...noises, cut]
    .sort((a, b) => a[0] - b[0])
    .map(([at, line]) => {
      const entry = effects![line]
      const [name, gain] = typeof entry === 'string' ? [entry, 1] : entry
      const effect = typeof gain === 'number' ? { gain } : gain
      return { line, at: at + (effect.delay ?? 0), file: '/sound/' + name + '.mp3', gain: effect.gain ?? 1 }
    })
}
export const files = [...imageFiles, theme, ...new Set(foley(0).map((v) => v.file))]
