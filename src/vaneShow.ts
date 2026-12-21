// SPDX-License-Identifier: MPL-2.0
import { page, type Page } from './pageTools'
import { mill } from './windTheatre'
import './vaneShow.css'

// Keep a take on screen for its whole exchange, including long pauses and
// restored lines. A page turn within a take shouldn't restart the gesture.
export function shotNumber(id: string, i: number) {
  if (id === 'flightstage') {
    if (i >= 105) return i >= 107 ? 109 : i
    return i >= 33 ? 33 : i >= 30 ? 30 : 27
  }
  return i >= 134 ? 134 : i === 133 ? 133 : i === 132 ? 132 : 118
}
function glow(p: Page, x: number, y: number) {
  const spot = p.mark('g', { class: 'beam-pool' })
  for (let j = 0; j < 21; j++) spot.append(p.oval(x, y, 191 - j * 3, 147 - j * 2.7, 'none', '#fff3bc26'))
  for (let j = 0; j < 8; j++) spot.append(p.oval(x, y, 131 - j * 13, 93 - j * 9, 'none', '#fffcec23'))
  return spot
}
function start(i: number) {
  const p = page(
    1000,
    430,
    i === 105
      ? '试灯。先让光停在正中。'
      : i === 106
        ? '追光升起来，还能往上一点。'
        : i === 33
          ? '追光从幕上滑出。'
          : i === 109
            ? '试好追光。圆斑停在幕布的上沿。'
            : i === 27
              ? '红帘打开，小风车升上半空。'
              : '风车落在舞台中央。半拍之后，追光照着它的四片叶子。',
  )
  const high = i === 27
  p.svg.dataset.take = String(i)
  p.svg.setAttribute('class', 'vane-theatre')
  glow(p, i === 33 ? 1200 : 500, i === 109 ? 139 : i === 106 ? 179 : high ? 270 : 222)
  const model = mill(p, 500, high ? 135 : 228, 1.14, high ? -0.37 : 0)
  model.classList.add('wind-box')
  return p.svg
}

// The wrist stays joined to the forearm. The two forearms pivot from
// opposite sides of the stage. A gentle penumbra is part of the silhouette.
function fingers(p: Page, left: boolean) {
  const hand = p.mark('g', { class: left ? 'wind-hand hand-left' : 'wind-hand hand-right' })
  const skin = '#381d36'
  const forearm = p.path(
    'M-39 50 Q-49 105 -67 205 L-96 409 H83 L54 201 Q45 122 39 50 Q0 10 -39 50 Z',
    'none',
    0,
    skin,
  )
  const palm = p.mark('g', { class: 'wind-palm' })
  const frame = p.mark('g', { transform: left ? 'scale(1)' : 'scale(-1 1)' })
  const outline = p.path(
    'M-40 54 C-48 37 -57 31 -68 27 Q-83 23 -95 12 L-114 -1 C-125 -8 -139 -7 -148 -15 Q-162 -30 -146 -35 Q-124 -38 -110 -30 C-96 -30 -77 -13 -66 -28 Q-62 -34 -71 -52 ' +
      'L-82 -76 Q-93 -101 -96 -114 Q-102 -132 -98 -137 C-94 -144 -84 -145 -79 -138 C-71 -128 -67 -111 -60 -102 Q-50 -76 -36 -62 C-29 -59 -28 -67 -29 -76 ' +
      'L-37 -126 Q-40 -149 -38 -164 Q-34 -177 -21 -173 Q-15 -170 -12 -148 L-5 -116 L2 -73 C3 -63 8 -65 12 -77 L23 -113 C27 -124 32 -153 42 -157 C52 -161 60 -155 57 -140 L50 -103 L37 -59 Q32 -42 42 -48 ' +
      'L66 -75 L83 -94 C95 -107 110 -97 101 -83 L86 -60 Q77 -38 66 -22 Q56 -4 58 6 Q53 30 40 54 C40 93 -38 93 -40 54Z',
    'none',
    0,
    skin,
  )
  frame.append(outline)
  palm.append(frame)
  hand.append(forearm, palm)
  return hand
}
export function fifthBlade(i: number) {
  if (i < 118) return start(i)
  const p = page(
    960,
    600,
    i === 118
      ? '五指的影子叠在风车上。'
      : i === 132
        ? '第二只手影接了过来。'
        : i === 133
          ? '两只手影轮流向前，风车跟着转了三圈。'
          : '风车停住，手影在谢幕。',
  )
  p.svg.dataset.take = String(i)
  p.svg.setAttribute('class', 'vane-theatre hands-on-screen')
  glow(p, 480, 283)
  const model = mill(p, 480, 278, 1.06, 0)
  model.classList.add('behind-hands')
  const pair = p.mark('g', { transform: 'translate(480 301) scale(1.22)' })
  pair.append(fingers(p, true), fingers(p, false))
  return p.svg
}
