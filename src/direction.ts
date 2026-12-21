// SPDX-License-Identifier: MPL-2.0
import { camera, type Bed } from './content/frames'
import type { Mark } from './book'
import { bind } from './reading'
import { answer, remember } from './content/choices'
import { episodes } from './content/lost'
import { postmark } from './content/lost/postmark'
import { egret } from './content/lost/egret'
import { chapters, endings } from './content/reels'
import type { Cue, Effect } from './ambience'
import type { Passage } from './audio'

// The two reels of the epilogue share a chapter number. All direction marks
// use zero-based dialogue numbers, independent of the length of the translation.
export const reel = (m: Mark) => (m.c === 15 ? 14 + m.lap : m.c)
type Changes<T> = Readonly<Record<number, T>>

// A change of shot no longer implies a change of track. Give the score a scene
// to develop and leave room for the kettle, the cassette and the three claps.
export const score: Changes<number>[] = [
  { 0: 0, 19: 3, 36: 12, 66: 5, 110: 1, 127: 14, 149: 4, 154: 20, 160: 4 },
  { 0: 13, 17: 12, 44: 5, 77: 2, 116: 4, 133: 12, 160: 0 },
  { 0: 13, 41: 1, 78: 12, 118: 9, 139: 5, 182: 4 },
  { 0: 0, 19: 12, 42: 5, 89: 16, 120: 3, 150: 10, 168: 8, 189: 6 },
  { 0: 13, 24: 21, 97: 8, 123: 16, 140: 5, 173: 17, 215: 2, 225: 15, 251: 4, 269: 6 },
  { 0: 13, 23: 2, 76: 12, 99: 14, 127: 4, 164: 17, 218: 20, 236: 5, 276: 4, 297: 6 },
  { 0: 16, 31: 1, 54: 12, 78: 3, 122: 4, 167: 17, 210: 7, 241: 1, 254: 3, 274: 14, 295: 15, 329: 20, 338: 4 },
  { 0: 12, 26: 1, 40: 17, 78: 10, 119: 0 },
  { 0: 13, 36: 1, 71: 17, 109: 1, 125: 12, 167: 4 },
  { 0: 0, 8: 2, 42: 17, 74: 5, 125: 3 },
  { 0: 1, 20: 3, 58: 2, 77: 17, 109: 15, 126: 6 },
  { 0: 14, 38: 17, 56: 5, 91: 10, 123: 3, 149: 14, 182: 6 },
  { 0: 16, 39: 0, 58: 5, 89: 6, 101: 17, 135: 15, 170: 13, 198: 4 },
  { 0: 13, 40: 1, 69: 5, 103: 13, 149: 15, 163: 16, 207: 12, 230: 14, 239: 17, 269: 6 },
  { 0: 15, 10: 12, 31: 17, 88: 10, 111: 3, 133: 18, 149: 18, 159: 18, 166: 7, 178: 9 },
  { 0: 9, 29: 22, 69: 0, 92: 20 },
  { 0: 0, 14: 14, 38: 6, 68: 11, 120: 19, 154: 20 },
]

// Downbeats from the scores in scripts/music. Revisit a theme with a
// different orchestration. The last entries follow the start switch and
// turn towards the applause, regardless of time spent in the lab.
export const entrances: Record<number, Changes<number>> = {
  1: { 44: 12.43 },
  2: { 139: 36.99 },
  3: { 42: 61.51 },
  4: { 140: 86.04, 173: 11.25 },
  5: { 164: 33.39, 236: 98.31 },
  6: { 167: 55.51 },
  7: { 40: 77.67 },
  8: { 71: 88.75 },
  9: { 42: 110.88, 74: 122.86 },
  10: { 77: 133.04 },
  11: { 38: 155.12, 56: 147.38 },
  12: { 58: 12.43, 101: 11.25 },
  13: { 69: 36.99, 239: 33.39 },
  14: { 31: 88.75, 149: 134.18, 159: 232.07 },
}
export function entranceAt(m: Mark) {
  if (route.extra(m)) return 0
  const r = reel(m)
  if (entrances[r]) {
    for (let i = m.i; i >= 0; i--) if (score[r][i] != null) return entrances[r][i] ?? 0
  }
  return 0
}

// The room is a property of the location. A flashback, memory, cut to a prop
// or phone call stays in the listener's acoustic space until a real move.
// Small changes in level let a train coast into a stop without a hard cut.
type Room = readonly [Bed, number]
export const rooms: Changes<Room>[] = [
  {
    0: ['rain', 0.82],
    10: ['rain', 1],
    31: ['rain', 0.51],
    78: ['rain', 0.29],
    110: ['rain', 0.43],
    167: ['rain', 0.91],
    171: ['train', 0.42],
    174: ['train', 0.69],
  },
  { 0: ['train', 0.64], 5: ['rain', 0.67], 17: ['rain', 0.36], 116: ['rain', 0.48], 169: ['train', 0.63] },
  {
    0: ['breeze', 0.49],
    12: ['train', 0.67],
    13: ['train', 0.54],
    44: ['train', 0.37],
    52: ['train', 0.69],
    78: ['train', 0.38],
    81: ['study', 0.41],
    116: ['shore', 0.71],
    118: ['train', 0.68],
    127: ['study', 0.42],
  },
  {
    0: ['breeze', 0.46],
    2: ['shore', 0.33],
    3: ['rain', 0.59],
    6: ['rain', 0.36],
    89: ['breeze', 0.35],
    115: ['rain', 0.29],
    121: ['study', 0.42],
    150: ['fans', 0.32],
    154: ['study', 0.33],
    181: ['study', 0.19],
    193: ['rain', 0.18],
    196: ['study', 0.28],
    213: ['breeze', 0.3],
  },
  {
    0: ['study', 0.44],
    20: ['breeze', 0.42],
    22: ['train', 0.38],
    35: ['train', 0.76],
    46: ['train', 0.57],
    52: ['shore', 0.66],
    61: ['shore', 0.78],
    97: ['rain', 1],
    123: ['train', 0.67],
    127: ['rain', 0.44],
    225: ['rain', 0.23],
    251: ['rain', 0.34],
    267: ['rain', 0.13],
    270: ['train', 0.24],
    272: ['rain', 0.23],
    280: ['train', 0.14],
    281: ['rain', 0.19],
    299: ['rain', 0.65],
  },
  {
    0: ['breeze', 0.32],
    23: ['breeze', 0.6],
    41: ['breeze', 0.28],
    67: ['study', 0.37],
    92: ['study', 0.24],
    218: ['fans', 0.36],
    226: ['study', 0.39],
    279: ['rain', 0.25],
    310: ['train', 0.65],
  },
  {
    0: ['train', 0.38],
    11: ['train', 0.09],
    14: ['study', 0.27],
    31: ['breeze', 0.39],
    54: ['study', 0.33],
    90: ['fans', 0.46],
    223: ['study', 0.4],
    292: ['shore', 0.34],
    296: ['rain', 0.27],
    300: ['study', 0.19],
    305: ['rain', 0.62],
    309: ['study', 0.3],
    316: ['shore', 0.39],
    321: ['study', 0.24],
    329: ['fans', 0.48],
  },
  { 0: ['shore', 0.29], 10: ['fans', 0.26], 26: ['fans', 0.55], 40:['study',.29], 60:['study',.41], 70:['breeze',.31], 73:['study',.31], 78:['fans',.35], 83:['study',.32], 119:['rain',.24], 126:['shore',.35], 131:['rain',.28],135:['rain',.12],138:['rain',.35] },
  {
    0: ['train', 0.68],
    3: ['train', 0.27],
    23: ['train', 0.42],
    29: ['study', 0.46],
    66: ['shore',0.23],
    70: ['study',0.32],
    167: ['breeze', 0.46],
    174: ['study', 0.4],
    179: ['train', 0.65],
    181: ['train', .31],
    186: ['train', .49],
    188: ['train', .12],
  },
  { 0: ['rain', 0.49], 7: ['rain', .68], 8: ['rain', 0.46], 12:['rain',.29], 26:['rain',.44],41:['rain',.28],68:['rain',.53],74:['rain',.29],92:['rain',.41],106:['rain',.27],136:['rain',.38],140:['rain',.61],149:['rain',.72] },
  { 0: ['breeze', 0.32], 6: ['study', 0.41],15:['shore',.49],16:['study',.35],34:['breeze',.37],42:['study',.25],106:['study',.44],126:['shore',0.33],137:['shore',.5] },
  {
    0: ['fans', 0.83],
    3: ['motors', 0.47],
    25: ['motors', 0.61],
    38: ['fans', 0.88],
    48: ['fans',0.48],
    52: ['fans',0.28],
    56: ['fans',0.56],
    70: ['fans',0.39],
    91: ['fans',0.58],
    107: ['fans',0.44],
    123: ['motors',0.41],
    130: ['motors',0.25],
    134: ['motors', 0.46],
    137: ['motors',0.22],
    149: ['rain',0.46],
    155: ['shore',0.38],
    157: ['motors',0.29],
    174: ['fans',0.57],
    176: ['motors',0.32],
    187: ['motors',0.19],
    196: ['shore', 0.54],
  },
  {
    0: ['shore', 0.49],
    14: ['shore', 0.31],
    39: ['breeze', 0.28],
    58: ['study', 0.53],
    135: ['shore', 0.24],
    168: ['study', 0.32],
    198: ['study', 0.24],
    209: ['study', 0.16],
    213: ['study', 0.09],
    219: ['shore', 0.36],
  },
  {
    0: ['train', 0.63],
    2: ['train', 0.52],
    6: ['train', 0.33],
    13: ['train', 0.21],
    17: ['breeze', 0.41],
    23: ['study', 0.28],
    31: ['breeze', 0.43],
    39: ['study', 0.31],
    43: ['breeze', 0.4],
    52: ['breeze', 0.61],
    55: ['study', 0.35],
    103: ['train', 0.62],
    138: ['train', 0.29],
    139: ['rain', 0.46],
    141: ['train', 0.21],
    144: ['train', 0.51],
    149: ['study', 0.46],
    203: ['breeze', 0.39],
    205: ['study', 0.33],
    230: ['study', 0.31],
    238: ['train', 0.23],
    239: ['rain', 0.27],
    267: ['rain', 0.52],
    268: ['study', 0.25],
    269: ['study', 0.16],
    274: ['rain', 0.29],
    275: ['study', 0.18],
    278: ['rain', 0.13],
    279: ['study', 0.14],
    291: ['rain', 0.13],
  },
  {
    0: ['study', 0.38],
    31: ['rain', 0.31],
    133: ['fans', 0.45],
    153: ['fans', 0.17],
    159: ['rain', 0.31],
    178: ['rain', 0.26],
  },
  {
    0: ['rain', 0.26],
    8: ['breeze', 0.5],
    10: ['rain', 0.66],
    30: ['rain', 0.34],
    36: ['train', 0.26],
    46: ['rain', 0.24],
    48: ['study', 0.4],
    49: ['shore', 0.28],
    53: ['breeze', 0.26],
    56: ['breeze', 0.34],
    64: ['rain', 0.29],
    74: ['rain', 0.15],
    81: ['rain', 0.26],
    90: ['rain', 0.42],
  },
  {
    0: ['rain', 0.25],
    3: ['rain', 0.13],
    9: ['rain', 0.31],
    38: ['rain', 0.23],
    49: ['shore', 0.64],
    55: ['shore', 0.36],
    68: ['shore', 0.27],
    93: ['shore', 0.33],
    105: ['study', 0.29],
    134: ['shore', 0.45],
    142: ['shore', 0.31],
    146: ['train', 0.62],
    153: ['train', 0.24],
    159: ['shore', 0.64],
    176: ['rain', 0.4],
    187: ['shore', 0.34],
  },
]
export function roomAt(m: Mark): Room {
  const leaf = route.extra(m)
  if (leaf) return leaf.room
  if(m.c===12 && m.i===219 && m.echo) return ['breeze',.43]
  if(m.c===9 && m.i===149 && m.echo) return ['rain',.94]
  const line = rooms[reel(m)]
  for (let i = m.i; i >= 0; i--) if (line[i]) return line[i]
  return ['study', 0.3]
}

function direct() {
  const reels = [...chapters, ...endings]
  for (const [r, ch] of reels.entries()) {
    for (const [line, art] of Object.entries(camera[r])) ch.lines[Number(line)].art = art ?? undefined
    for (const [line, track] of Object.entries(score[r])) ch.lines[Number(line)].music = track
  }
  return bind(reels, [...episodes,egret,postmark])
}
export const route = direct()

// The only place where the melody is allowed to cross the C# → C step is
// the carriage on the return journey. Skip, rewind and old saves land at a
// deliberate entrance, even if the audio file hasn't finished loading yet.
export function passage(m: Mark): Passage | undefined {
  const r = reel(m),
    i = m.i
  if (r === 0 && i >= 154 && i < 160) return 'first'
  if (r === 5 && i >= 218 && i < 236) {
    if (i < 224) return 'first'
    if (i === 224) return 'climb'
    return i === 225 ? 'high' : 'cut'
  }
  if ((r === 6 && i >= 329 && i < 338) || (r === 15 && i >= 92)) return 'fragment'
  if (r === 16 && i >= 154) return i < 158 ? 'fragment' : 'release'
}

export function presence(m: Mark) {
  const leaf = route.extra(m)
  if (leaf) return leaf.presence
  const r = reel(m),
    i = m.i
  if (r === 0 && i >= 95 && i < 110) return 0.17
  if (r === 4 && i >= 74 && i <= 81) return i >= 78 ? 0.32 : 0.62
  if (r === 4 && i >= 96 && i <= 99) return 0.48
  if (r === 4 && i >= 104 && i <= 110) return i === 110 ? 0.08 : 0.34
  if (r === 4 && i >= 118 && i <= 122) return 0.48
  if (r === 5 && i >= 18 && i <= 21) return 0.43
  if (r === 5 && i >= 26 && i <= 36) return i === 26 || i >= 35 ? 0.36 : 0.59
  if (r === 5 && i >= 72 && i <= 74) return 0.52
  if (r === 5 && i >= 93 && i <= 95) return 0.36
  if (r === 5 && i >= 209 && i <= 213) return 0.44
  if (r === 5 && i >= 285 && i <= 296) return i >= 292 ? 0.2 : 0.47
  if (r === 5 && i >= 298 && i <= 305) return 0.62
  if (r === 6 && i >= 121 && i <= 133) return i >= 129 ? 0.42 : 0.26
  if (r === 6 && i >= 152 && i <= 166) return i >= 161 ? 0.62 : 0.33
  if (r === 6 && i >= 191 && i <= 204) return i >= 197 ? 0.33 : 0.56
  if (r === 6 && i >= 216 && i <= 242) return i <= 218 || (i >= 229 && i <= 240) ? 0.19 : 0.46
  if (r === 6 && i >= 269 && i <= 314)
    return (i >= 284 && i <= 295) || i === 304 ? 0.15 : i >= 309 ? 0.67 : 0.48
  if (r === 6 && i >= 318 && i <= 320) return 0.41
  if (r === 7 && i <= 10) return i >= 3 && i <= 7 ? 0.21 : 0.41
  if (r === 7 && i >= 22 && i <= 25) return 0.38
  if (r === 7 && i >= 26 && i <= 30) return 0.54
  if (r === 7 && i === 73) return 0.40
  if (r === 7 && i === 111) return 0.35
  if (r === 7 && i >= 125 && i <= 130) return i === 129 ? 0.21 : 0.62
  if (r === 7 && i >= 134) return i >= 141 ? 0.14 : i >= 137 ? 0.49 : 0.19
  if (r === 8 && i >= 66 && i <= 77) return i < 70 ? 0.53 : i===70 ? 0.2 : i >= 75 ? 0.34 : 0.68
  if (r === 8 && i === 126) return .33
  if (r === 8 && i >= 173 && i <= 178) return i >= 176 ? .28 : .51
  if (r === 8 && i >= 181) return i >= 188 ? .18 : i >= 186 ? .09 : .46
  if (r === 9 && i <= 7) return i<3?.42:.59
  if (r === 9 && i >= 17 && i <= 26) return i<22?.33:.59
  if (r === 9 && i >= 66 && i <= 75) return i<=67?.42:i<74?.12:.48
  if (r === 9 && i >= 136) return i>=148?(m.echo?.028:.12):i>=140?.36:.56
  if (r === 10 && i>=10 && i<=13) return .4
  if (r === 10 && i>=34 && i<43) return i===42?.32:.55
  if (r === 10 && i>=105 && i<=108) return .16
  if (r === 10 && i>=133) return i<137?.56:i<142?.22:.43
  if (r === 11 && i < 13) return 0.27
  if (r === 11 && i >= 47 && i <= 55) return i===54?.18:.53
  if (r === 11 && i >= 130 && i <= 143) return i>=135?.22:.45
  if (r === 11 && i >= 150 && i <= 157) return i===155?.37:.64
  if (r === 11 && i >= 176 && i <= 181) return i<179?.25:.57
  if (r === 11 && i >= 186) return i>=196?.31:i>=193?.06:.41
  if (r === 12 && i <= 17) return i>=14?.16:.52
  if (r === 12 && i>=28 && i<=38) return i<=33?.23:i===34?.82:i===35?.41:.72
  if (r === 12 && i>=47 && i<=57) return i===50?.19:.38
  if (r === 12 && i>=89 && i<=95) return i<=91?.57:i<95?.12:.56
  if (r === 12 && i>=128 && i<=131) return i===129?.14:.51
  if (r === 12 && i>=135 && i<=148) return i<=136?.35:i>=140?.42:.77
  if (r === 12 && i>=149 && i<=168) return i<=151?.07:i>=166?.2:i>=158?.58:.44
  if (r === 12 && i>=195) return i<=197?.29:i<205?.47:i<=207?.41:i<=212?.14:i<=218?.057:m.echo?.21:.68
  if (r === 13 && i <= 16) return i < 6 ? .57 : i < 13 ? .42 : i === 15 ? .095 : .24
  if (r === 13 && i >= 23 && i <= 39) return i === 37 ? .22 : i === 38 ? .43 : i === 28 ? .31 : .69
  if (r === 13 && i>=42 && i<=55) return i===44||i===52?.22:i>=53?.36:.54
  if (r === 13 && i>=63 && i<=68) return i===63?.22:i===68?.3:.52
  if (r === 13 && i>=262 && i<269) return i>=267?.38:.62
  if (r === 13 && i >= 269) {
    if (i < 278) return i === 272 ? .28 : .62
    if (i < 281) return i===278?.094:i===279?.22:.38
    if (i < 287) return .61
    if (i < 291) return i===287?.12:i===288?.17:.36
    if (i < 298) return i===291?.24:.43
    return i===301 ? m.echo?.35:.73 : i===299?.046:.16
  }
  if (r === 16 && i >= 20 && i <= 23) return i===21?.082:i===22?.21:.57
  if (r === 14 && i >= 48 && i <= 58) return 0.41
  if (r === 14 && i >= 98 && i <= 102) return 0.14
  if (r === 14 && i >= 153 && i <= 158) return 0.08
  if (r === 16 && i >= 2 && i <= 5) return 0.16
  if (r === 16 && i >= 64 && i <= 67) return 0.19
  if (r === 15 && i >= 74 && i <= 76) return 0.29
  return 1
}

export function automaticDelay(m: Mark, seconds: number, length: number) {
  const page = route.extra(m)
  if (page) return Math.max(page.episode.minimum?.[page.offset] ?? 0, seconds * 1000 + length * 48)
  if (m.c === 3 && (m.i === 134 || m.i === 143)) return Math.max(4300, seconds * 1000 + length * 48)
  if (m.c === 4 && !m.echo && m.i === 51) return Math.max(3890, seconds * 1000 + length * 48)
  if (m.c === 5 && (m.i === 198 || m.i === 208)) return Math.max(m.i===208 ? 4250 : 3050,seconds*1000+length*48)
  if (m.c === 5 && m.i >= 185 && m.i <= 187) return Math.max(m.i === 187 ? 3900 : 2600, seconds * 1000 + length * 48)
  if (m.c === 12 && !m.echo) {
    const minimum: Record<number, number> = {
      49: 1460, 53: 1940, 55: 2420, 136: 3050, 167: 1850, 213: 1800, 216: 1520, 217: 1740, 218: 1870, 219: 3450,
    }
    if (minimum[m.i]) return Math.max(minimum[m.i], seconds * 1000 + length * 48)
  }
  if (m.c === 13 && !m.echo) {
    const minimum: Record<number, number> = { 2: 1950, 4: 1570, 13: 1340, 15: 1880, 16: 1960, 23: 1820, 28: 1530, 37: 1610, 38: 1520, 44:1130, 46:960, 52:1820, 58:1140, 63:3150, 68:1650, 95:1830,98:1060,100:1810,101:2610,102:1720,103:1950,113:1830,126:2390,136:2330,138:1900,139:2050,140:2210,141:2150,143:1780,144:2300,148:2100,149:1720,150:2350,151:2020,155:1820,159:1720,161:2070,162:1210,163:2450,170:1880,180:1870,185:3500,187:3450,188:2600,190:3010,194:2790,198:2400,203:3120,204:2050,207:2750,208:1550,213:2840,217:1540,221:1660,222:1810,224:1590,227:1740,228:1760,230:2210,232:1260,236:1630,237:2260,238:3040,239:1710,241:1870,246:1750,247:2960,249:2430,251:3040,253:2930,254:2840,256:2470,257:2100,258:2100,259:3040,261:2320,262:2740,263:2690,265:2790,266:3710,267:3550,268:2330,269:2430,270:2850,272:1900,273:2700,274:3150,275:1850,278:3820,279:2190,280:3170,281:2700,283:2240,285:2450,286:1830,287:1890,289:2220,290:2020,291:2790,292:1610,293:2030,295:1540,297:1670,298:3480,299:3120,300:3340,301:3710 }
    if (minimum[m.i]) return Math.max(minimum[m.i], seconds * 1000 + length * 48)
  }
  if (reel(m) === 16) {
    const pause: Record<number,number> = { 21:3650, 51:2100, 52:2600, 54:1720, 55:2160, 56:1850, 57:2560, 68:2300, 69:2300, 70:2140, 84:1780, 88:1900, 90:1670, 91:1710, 94:2030, 98:1980, 100:2070, 101:2200, 127:2010, 128:2780, 142:4150, 159:2090, 161:3020, 163:2050, 165:2050, 176:3560 }
    if (pause[m.i]) return Math.max(pause[m.i], seconds * 1000 + length * 48)
  }
  if (reel(m) === 14 && (m.i === 156 || m.i === 157))
    return (m.i === 156 ? 680 : 810) * Math.min(1.6, Math.max(0.8, seconds / 2.5))
  if (reel(m) === 5 && m.i === 312) return Math.max(2000, seconds * 1000)
  const music = passage(m)
  const pause = music === 'climb' ? 1730 : music === 'high' ? 1410 : 0
  return Math.max(seconds * 1000 + length * 48, pause)
}

export function delayedGesture(m: Mark): [Cue, number] | undefined {
  if (m.c === 13 && m.i === 299) return ['breath', 1.14]
  if (m.c === 1 && m.i === 169 && !m.echo && m.choice == null) return ['buzz', 0.93]
}

// A bare numeric value is a level. Playback speed is always named.
const gestures: Changes<Cue | [Cue, number | Effect]>[] = [
  {
    0: 'station',
    3: ['sms', { rate: 1.24 }],
    5: ['sms', { rate: 1.24 }],
    17: 'knock',
    18: 'latch',
    28: ['latch', { rate: 1.14 }],
    41: 'tea',
    46: ['teabase',.36],
    47: ['buzz',.34],
    70: 'keyboard',
    79: 'awning',
    98: 'crossing',
    102: 'rewind',
    103: 'crossing',
    106: ['rewind', { rate: 0.94 }],
    116: 'smsMany',
    117: 'sms',
    127: 'kettle',
    138: 'page',
    160: 'tailTap',
    162: ['rustle',.48],
    166: ['scoot',.28],
    171: ['loosepages',.41],
    172: ['page',.49],
    176: ['sms', { rate: 1.24 }],
  },
  {
    9: ['tailTap', { rate: 0.84 }],
    15: 'kettle',
    58: 'keyboard',
    94: 'spacebar',
    101: ['rustle', {gain:.45,rate:1.07}],
    103: ['paperKnock', .37],
    105: 'page',
    110: ['roller', .43],
    111: ['buzz', {gain:.36,rate:1.19}],
    115: ['rustle', .41],
    118: ['loosepages', .35],
    126: ['page', {gain:.37, rate:1.29}],
    129: ['rustle', {gain:.47, rate:1.26}],
    141: ['paperKnock', .36],
    146: ['rustle', .43],
    169: 'station',
    173: 'sms',
    176: 'sms',
  },
  {
    0: 'sms',
    5: ['rustle', 0.5],
    12: ['traction', 0.43],
    31: 'phone',
    40: 'buzz',
    52: ['flange', 0.48],
    73: ['station', 0.63],
    81: 'chime',
    85: 'page',
    112: ['rustle', 0.5],
    127: 'latch',
    133: 'plums',
    165: ['cups', 0.43],
    182: 'tea',
    185: 'kettle',
  },
  {
    1: ['station', 0.42],
    4: ['latch', 0.86],
    7: ['clock', 0.62],
    11: 'paperKnock',
    19: ['cupEcho', 0.62],
    28: 'page',
    40: ['rustle', 0.86],
    45: 'roller',
    56: 'chalk',
    82: ['rustle', 0.52],
    86: ['wings', 0.48],
    89: ['latch', 0.7],
    103: ['rustle', 0.51],
    115: 'latch',
    116: 'page',
    158: ['drop', 0.67],
    168: 'page',
    181: 'page',
    187: ['paperKnock', 0.62],
    196: ['clock', 0.55],
    202: ['rustle', 0.38],
    204: 'tea',
    210: ['cupEcho', 0.51],
  },
  {
    4: ['sms', 0.57],
    12: 'page',
    13: ['rustle', 0.46],
    16: ['rustle', 0.58],
    20: ['rustle', 0.53],
    22: ['station', 0.36],
    31: ['shoe', 0.34],
    35: ['coupling', 0.43],
    42: ['wings', 0.39],
    52: ['station', 0.42],
    60: ['rustle', 0.38],
    65: 'shutter',
    66: ['shutter', { rate: 1.05 }],
    67: ['shutter', { rate: 1.1 }],
    70: ['rustle', 0.44],
    74: ['paperKnock', 0.32],
    79: 'shutter',
    81: ['latch', 0.33],
    85: ['rustle', 0.57],
    87: ['page', 0.42],
    96: ['drop', 0.71],
    97: 'rumble',
    98: ['wire', 0.36],
    103: ['shoe', 0.55],
    104: ['awning', 0.78],
    110: ['breath', 0.62],
    118: ['shoe', 0.53],
    122: ['awning', 0.51],
    123: ['coupling', 0.5],
    125: ['rustle', 0.57],
    127: ['clock', 0.48],
    129: ['cups', 0.4],
    135: ['rustle', 0.41],
    149: ['page', 0.42],
    170: ['paperKnock', 0.42],
    192: ['plums', 0.33],
    202: 'tea',
    224: ['latch', 0.41],
    238: ['rustle', 0.48],
    244: ['bump', 0.47],
    264: 'collapse',
    268: ['chime', 0.37],
    271: ['coupling', 0.23],
    280: ['traction', 0.19],
    293: ['rustle', 0.31],
    273: ['paperKnock', 0.58],
    285: 'drop',
    296: ['rustle', 0.44],
  },
  {
    6: ['rustle', 0.64],
    9: 'halfRing',
    19: ['page', 0.71],
    22: ['rustle', 0.45],
    26: 'gatefall',
    27: ['latch', 0.45],
    35: 'plums',
    44: ['page', 0.39],
    53: ['cups', 0.62],
    54: ['rustle', 0.44],
    58: ['paperKnock', 0.25],
    68: ['cups', 0.49],
    72: 'faucet',
    74: 'splash',
    82: ['rustle', 0.75],
    92: ['chime', 0.38],
    95: ['paperKnock', { gain:.32, rate:1.23 }],
    99: 'page',
    119: ['rustle', 0.41],
    124: ['nib', 0.65],
    128: 'tea',
    133: ['rim', 0.63],
    144: ['nib', 0.47],
    155: ['nib', 0.56],
    158: ['cups', 0.48],
    179: ['nib', 0.68],
    198: ['rustle', 0.38],
    199: ['page', 0.52],
    202: ['leadpencil', 0.33],
    206: ['nib', 0.36],
    211: ['rustle', 0.28],
    216: ['rim', 0.41],
    226: 'backup',
    232: 'jointap',
    233: ['page', 0.51],
    242: 'rustle',
    245: ['paperKnock', 0.39],
    257: ['page', 0.71],
    263: 'rustle',
    267: ['paperKnock', 0.32],
    271: ['keyboard', 0.58],
    277: 'rustle',
    280: ['page', 0.54],
    283: ['nib', 0.47],
    285: ['nib', 0.91],
    290: ['rustle', 0.61],
    292: 'mailflap',
    295: 'shoe',
    297: ['latch', 0.82],
    305: ['rustle', 0.42],
    311: 'sms',
    313: ['sms', { rate: 1.06 }],
  },
  {
    5: 'cupEcho',
    8: ['cupEcho', { rate: 0.98 }],
    12: ['rim', 0.27],
    15: ['keyboard', 0.17],
    18: ['page', 0.37],
    23: ['nib', 0.51],
    24: ['nib', 0.38],
    27: ['nib', 0.67],
    30: ['rustle', 0.55],
    31: ['station', 0.41],
    33: ['rustle', 0.38],
    35: ['wings', 0.32],
    39: ['rustle', 0.51],
    47: ['page', 0.36],
    55: ['roller', 0.31],
    60: ['page', 0.53],
    61: 'paperKnock',
    71: ['nib', 0.46],
    78: ['page', 0.57],
    89: ['nib', 0.53],
    97: ['keyboard', 0.45],
    108: ['page', 0.59],
    113: ['keyboard', 0.56],
    115: ['paperKnock', 0.33],
    121: ['rustle', 0.34],
    129: ['nib', 0.52],
    130: ['nib', 0.31],
    134: ['rustle', 0.42],
    145: ['page', 0.48],
    151: ['rim', 0.33],
    154: ['finechain', 0.67],
    164: 'shutter',
    167: 'clock',
    170: ['keyboard', 0.36],
    178: ['rustle', 0.42],
    185: ['socket', 0.52],
    186: ['keyboard', 0.41],
    187: ['spacebar', 0.36],
    188: ['page', 0.56],
    194: ['tailTap', 0.44],
    195: ['nib', 0.39],
    197: ['nib', 0.69],
    204: 'penfall',
    210: ['roller', 0.53],
    216: ['keyboard', 0.28],
    228: ['rustle', 0.37],
    232: ['traction', 0.23],
    233: ['creases', 0.32],
    241: ['cups', 0.53],
    252: ['breath', 0.63],
    253: 'creases',
    254: ['nib', 0.45],
    258: ['tea', 0.56],
    263: ['page', 0.34],
    269: ['rim', 0.48],
    279: ['wingstretch', 0.51],
    284: ['rustle', 0.46],
    292: 'loosepages',
    296: ['halfRing', 0.34],
    298: ['station', 0.21],
    300: ['teabase', 0.55],
    307: ['knock', 0.21],
    316: ['roller', 0.37],
    318: ['rustle', 0.27],
    321: ['keyboard', 0.3],
    326: ['page', 0.53],
    327: ['creases', 0.68],
    333: ['pendulum', 0.53],
    338: ['tailTap', 0.65],
    340: ['rustle', 0.32],
    343: ['coatfall', 0.56],
    345: ['springopen', 0.53],
    346: ['nib', 0.41],
    348: 'kettle',
  },
  { 1:['rim',.39], 8:['teabase',.53], 10:['roller',.86], 17:['rustle',.34], 18:['coatfall',.25], 25:['breath',.25], 34:['keyboard',.52], 36:['rustle',.36], 40:'page',42:['loosepages',.58],49:['page',.51],52:['creases',.78],60:['socket',.44],65:['clock',.46],73:['breath',.29],79:['nib',.59],80:['nib',.51],89:['nib',.61],105:['tinleaf',.79],108:['chessman',.62],111:'tailTap',112:['page',.45],119:['nib',.42],126:['station',.25],128:['awning',.28],135:['hotwater',.86],136:['kettle',.73],137:['nib',.77],138:['creases',.84],141:['rustle',.29] },
  {3:['breath',.34],7:['breath',.23],9:['rustle',.4],16:['page',.22],22:['rustle',.46],23:'station',27:['coupling',.56],29:['wingstretch',.43],35:['paperKnock',.56],36:['page',.46],46:['nib',.39],57:['shortbread',.62],58:['page',.44],61:['shortbread',.56],62:['teabase',.35],70:['stationpress',.84],71:['page',.48],76:['nib',.53],78:['page',.38],85:['teabase',.52],87:['teabase',.32],88:['cups',.46],89:['cups',.61],92:['tea',.48],96:['cups',.42],97:['cups',.54],98:['nib',.61],101:['nib',.5],106:['nib',.5],109:'page',113:['loosepages',.56],117:'page',119:'page',124:['nib',.62],125:['teabase',.56],126:['ovendone',.66],129:['shortbread',.34],132:['loosepages',.68],135:['nib',.32],138:['rustle',.58],139:['nib',.34],144:['paperKnock',.51],145:['creases',.54],147:['nib',.51],154:['creases',.59],156:['nib',.61],159:['nib',.42],163:['nib',.41],166:['rustle',.39],167:['shoe',.55],168:['loosepages',.41],171:['page',.43],174:['socket',.58],178:['rustle',.51],179:['coupling',.48],181:['rustle',.24],187:['underhill',.84],189:['breath',.37],190:['nib',.66]},
  {
    2:['paperKnock',.45], 7:['shoe',.54],8:['awning',.64],11:['rustle',.58],
    12:['coatfall',.53],17:['rustle',.34],22:['breath',.21],26:['splash',.32],
    27:['cups',.69],28:['keyring',.36],38:['jointap',.34],41:['finechain',.51],
    42:['nib',.6],51:['nib',.39],57:['penfall',.26],68:['breath',.32],69:['rustle',.27],
    72:['teabase',.33],73:['rim',.18],74:['page',.52],76:['clock',.22],80:['nib',.48],84:'page',85:['page',.49],86:['page',.41],88:['jointap',.53],
    91:['finechain',.22],92:['finechain',.36],93:['creases',.49],95:['tear',.41],99:['paperKnock',.36],100:['nib',.58],
    104:['rustle',.36],105:['heelback',.81],106:['page',.41],110:['nib',.5],
    114:['soydrops',.87],119:['nib',.48],122:['rustle',.31],124:['jointap',.52],127:['page',.48],
    129:['loosepages',.52],130:['page',.46],131:['page',.54],135:['teabase',.36],
    137:['rustle',.41],139:['heelback',.45],140:['awning',.48],141:['sleevefilm',.67],
    148:['sleevefilm',.46],149:['breath',.24],
  },
  {
   0:['nib',.54],1:['nib',.38],2:['nib',.27],5:['clock',.46],8:['jointap',.54],13:['breath',.26],
   14:['threechoices',.53],15:['rustle',.38],16:['slippers',.64],19:['creases',.52],
   20:'page',22:['page',.56],25:['penfall',.39],30:['rustle',.31],33:['breath',.31],
   42:['bookroll',.78],51:['splitshell',.49],54:['paperKnock',.6],
   63:['splitshell',.82],64:['teabase',.43],69:['rustle',.49],71:['breath',.38],
   73:['rustle',.38],76:['teabase',.22],77:['creases',.61],78:['page',.38],
   82:['nib',.49],89:['rustle',.24],97:['chessman',.47],102:['breath',.29],
   106:['clock',.52],108:['jointap',.37],109:['rustle',.67],110:['creases',.64],
   111:['nib',.42],119:['nib',.56],122:'page',123:['page',.45],126:['scoot',.58],
   127:['teabase',.41],129:['page',.46],133:['finechain',.29],
   135:['clock',.29],136:['rustle',.51],140:['receiver',.62],144:['breath',.19],145:['rustle',.34],
  },
  {
    3: 'circuit', 6: 'knock', 7: 'belowTwo', 9: 'below',
    11:['rustle',.36],12:['tailTap',.51],13:['breath',.28],20:['paperKnock',.62],
    22:['keyring',.53],24:['heavycase',.68],25:['latch',.47],27:['rustle',.42],29:['cupEcho',.38],36:['finechain',.38],
    48:['creases',.64],49:['rustle',.35],52:['breath',.24],54:['page',.43],
    56:['paperKnock',.49],62:['jointap',.31],68:['roller',.32],70:['rustle',.6],
    74:['loosepages',.42],75:['smearstars',.73],81:['nib',.48],86:['jointap',.34],
    90:['twostamps',.68],91:['keyboard',.37],96:['chessman',.39],100:['roller',.32],
    107:'page',108:['page',.41],109:['page',.39],110:['nib',.52],111:['paperKnock',.45],
    118:['loosepages',.62],119:['page',.4],123:['creases',.59],129:['rustle',.47],130:['rustle',.26],
    134:['snap',.57],135:['oldbox',.82],138:['firstword',.78],143:['page',.39],
    147:['jointap',.32],150:['rumble',.41],153:['rustle',.39],155:['chime',.56],
    157:['finechain',.42],161:['bookroll',.51],162:['loosepages',.42],164:['nib',.39],169:['breath',.32],
    171:['keyring',.43],175:['finechain',.43],176:['rustle',.26],182:['nib',.76],184:['heavycase',.44],
    191:['awning',.31],193:['breath',.19],197:'vending',200:['cleartext',.49],202:['cleartext',.38]
  },
  { 2: 'sms',3:['cleartext',.41],4:['sms',.6],5:['cleartext',.41],6:['sms',.56],8:['snap',.29],9:['sms',.66],10:['cleartext',.4],11:['sms',.49],12:['sms',.74],
    14: 'traction',17:['finechain',.43],23:['shoe',.43],24:['jointap',.31],29:['camphor',.61],30:['rustle',.35],32:['coatfall',.34],34:['platformdoors',.73],35:['lastcoach',.8],36:['breath',.24],
    39:['shoe',.43],43:['finechain',.33],49:['stepthree',.74],50:['breath',.27],53:['stepfour',.67],55:['stepfive',.71],58:['page',.63],67:['nib',.6],77:['page',.51],78:['keyboard',.49],81:['keyboard',.35],85:['nib',.47],93:['loosepages',.48],94:['kettle',.69],95:['tea',.73],101:['page',.4],104:['nib',.48],110:['teabase',.37],111:['keyboard',.36],113:['rim',.3],115:['rustle',.41],120:['creases',.54],123:['cranechips',.75],129:['wingstretch',.46],130:['rustle',.37],135:['cranechips',.46],136:['inkbirds',.73],140:['rustle',.46],142:['finechain',.23],144:['creases',.74],149:['breath',.25],153:['oldwatch',.77],158:['firstword',.33],162:['creases',.51],166:['breath',.2],168:['jointap',.28],169:['clock',.39],175:['chessman',.35],181:['page',.59],183:['page',.5],186:['keyboard',.66],187:['spacebar',.47],190:['keyboard',.37],195:['finechain',.26],197:['breath',.2],
    198:['clock',.21],199:['rustle',.34],200:['finechain',.61],207:['rustle',.23],209:['scoot',.33],211:['finechain',.26],213:['warmonce',.78],214:['creases',.13],217:['warmtwice',.74] },
  {
    2: ['breath',.34], 3: ['coupling',.77], 6: ['rustle',.37], 13: ['finechain',.32], 16: ['rustle',.28],
    17: ['page',.49], 18: ['teabase',.64], 22: ['breath',.25], 23: ['kitchen',.68],
    24: ['slippers',.57],28: ['rustle',.33],32: ['wingstretch',.47],37: ['boilingover',.75],38: ['threebowls',.66],
    39: ['keyring',.56],
    41: ['keyboard',.52],42:['spacebar',.38],43:['shutter',.54],44: 'sms',45:['cleartext',.64],46:['sms',.62],47:['sms',.56],
    48: ['loosepages',.63], 49:['nib',.37],50:['nib',.41],51:['nib',.45],52:['housebell',.73],53:['latch',.5],55:['heavycase',.56],56:['rustle',.51],
    60: ['nib',.32],63:['teabase',.35],64:['keyboard',.58],67:['finechain',.4],69:['page',.55],71:['nib',.53],73:['nib',.53],74:['loosepages',.54],
    77: ['paperKnock',.39],81:['creases',.46],82:['teabase',.48],86:['page',.39],89:['clock',.37],93:['nib',.37],
    95: 'tear',98:['rustle',.44],100:['nib',.61],101:['nib',{rate:1.21,gain:.66,delay:.32}],102:['breath',.28],
    103:['coupling',.62],104:['rustle',.29],105:['cleartext',.54],107:['finechain',.37],108:['cleartext',.24],
    113:['steamyglass',.77],115:['steamyglass',{rate:1.12,gain:.33}], 121:['breath',.27],126:['drop',.4],
    127:['cleartext',.41],131:['sleevefilm',.24],133:['cleartext',.41],138:['platformdoors',.73],139:['rustle',.56],
    140:['fallenumbrella',.86], 141:['closing',.56],144:['sleevefilm',.47],145:['finechain',.3],148:['cleartext',.62],149:['page',.35],
    150:['heavycase',.61],151:['rustle',.71],155:['sleevefilm',.53],157:['keyboard',.27],158:['spacebar',.44],159:['finechain',.28],161:['clock',.33],163:['breath',.37],166:['keyboard',.62],170:['finechain',.56],175:['keyboard',.57],177:['spacebar',.34],180:['paperKnock',.52],181:['page',.5],183:['nib',.51],185:['nib',.38],188:['spacebar',.56],192:['scoot',.31],194:['keyboard',.61],196:['spacebar',.41],
    198: ['paperKnock', { rate: 1.27,gain:.77,delay:.34 }],
    203:['wingstretch',.36],204:['shoe',.37],205:['nib',.41],207:['keyboard',.69],208:['teabase',.45],210:['page',.51],213:['spacebar',.38],214:['breath',.27],217:['loosepages',.63],219:['finechain',.31],221:['jointap',.47],
    222:['raildrawer',.78],224:['finechain',.24],225:['keycaps',.56],227:['keycaps',{rate:.86,gain:.7}],228:['page',.51],
    230:['latch',.43],232:['shoe',.3],236:['scoot',.66],237:['rustle',.53],238:['flange',.25],
    239:['rustle',.36],241:['twostamps',.38],244:['finechain',.36],245:['nib',.47],247:['page',.43],248:['nib',.47],250:['breath',.22],251:['loosepages',.38],253:['paperKnock',.53],254:['page',.34],256:['page',.56],257:['nib',.34],258:['nib',.47],261:['loosepages',.68],263:['paperKnock',.51],266:['nib',.64],268:['tear',.61],
    269:['scoot',.25],273:['rustle',.34],274:['receiver',.51],275:['breath',.28],278:['sixthfish',.8],279:['creases',.41],281:['rustle',.41],282:['page',.58],284:['finechain',.19],286:['rustle',.18],289:['jointap',.41],290:['phone',.54],
    291: ['ring', .68],292:['rustle',.27],295:['breath',.19],297:['finechain',.26],
    299: ['wire', .32],300:['rustle',.67],301:['breath',.38],
  },
  {
    46: 'chalk',
    72: ['page', 0.65],
    96: ['chalk', 0.73],
    99: ['clock', 0.8],
    101: ['rustle', 0.67],
    110: 'page',
    153: 'kettle',
    156: ['clap', { rate: 0.94 }],
    157: 'clap',
    158: ['clap', { rate: 1.08 }],
    164: 'wings',
    179: 'tea',
    185: 'cups',
  },
  {
    0: 'goodnight',
    7: ['tea', 0.76],
    8: ['truck', 0.55],
    9: ['tailTap', { rate: 0.84 }],
    10: 'station',
    16: ['oldwatch', 0.53],
    24: 'closing',
    25: 'flange',
    35: 'ring',
    49: 'sms',
    57: 'page',
    58: 'sms',
    65: 'rustle',
    69: 'tea',
    74: 'cupEcho',
    78: ['paperKnock', 0.53],
    93: 'ring',
    94: ['rustle', 0.83],
  },
  {
    0: 'goodnight',
    3: 'cupEcho',
    4: 'wire',
    21: ['seventhfish',.81],22:['rustle',.34],
    42: 'rustle',
    47: ['rustle', 0.47],
    49: 'latch',
    56: ['cups', { rate: 1.14 }],
    60: ['cups', { rate: 1.05 }],
    69: 'drop',
    104: 'rustle',
    109: 'page',
    110: 'keyring',
    120: 'truck',
    121: 'bump',
    127: ['rustle', 0.32],
    142: ['chime', { gain: 0.32, rate: 0.84 }],
    143: 'station',
    145: ['rustle', 0.52],
    146: 'traction',
    179: 'rustle',
    183: ['tailTap', 0.91],
    186: ['cups', { rate: 0.94 }],
    188: ['rustle', 0.43],
    193: ['breath', 0.65],
  },
]
export function gesture(m: Mark): [Cue, Effect] | undefined {
  if (m.c === 14 && m.i === 193 && answer(remember(m),'take') === 0)
    return ['mittenOutside',{gain:.55}]
  if(m.c===13 && m.i===282 && !m.echo && m.choice!=null) return ['nib',{gain:.62}]
  if(m.c===13 && m.i===301 && m.echo) return ['page',{gain:.37}]
  if (m.echo || m.choice != null) return
  const leaf = route.extra(m)
  const g = leaf ? leaf.episode.effects?.[leaf.offset] : gestures[reel(m)]?.[m.i]
  if (!g) return
  if (typeof g === 'string') return [g, {}]
  return [g[0], typeof g[1] === 'number' ? { gain: g[1] } : g[1]]
}
