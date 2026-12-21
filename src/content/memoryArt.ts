// SPDX-License-Identifier: MPL-2.0
import type { Mark } from '../book'
import { printPath } from './frames'
import { answer, remember, type Moment } from './recollections'

// Small changes within a single event. Keep the story's gallery ordinal;
// rewind and imported saves always carry their own version of the picture.
export const teaShopViews = ['oneblue', 'sidepath', 'threebanyan'] as const
export const festivalPhotos = ['hearwind', 'veil', 'stopshort'] as const
type Exposure = [string, number, number, number, Moment, string[]]
const versions: Exposure[] = [
  ['shop', 16, 176, 176, 'street', [...teaShopViews]],
  ['postfromsea', 14, 193, 193, 'take', ['postvoice', 'postchild', 'postdrawing']],
  ['reachedfirst', 8, 22, 22, 'knockfirst', ['firstknock', '']],
  ['waiting', 1, 10, 10, 'umbrella', ['wetpegs', 'downtheslope', '']],
  ['backtoback', 1, 160, 160, 'drink', ['oneblock', 'unsaidmilk', 'teatwice']],
  ['reserved', 15, 71, 71, 'cup', ['', 'enamel', 'footmark']],
  ['seafoam', 16, 32, 32, 'cup', ['leafpair', 'enamel', 'aftermeal']],
  ['overbrew', 3, 204, 204, 'oolong', ['', 'magpies', 'closecups']],
  ['waterline', 14, 146, 148, 'minutes', ['daifuku', 'gaiwan', 'meter']],
  ['cups', 14, 179, 179, 'notice', ['warmtea', 'mended', 'warmer']],
]
export function variation(id: string, mark?: Mark) {
  if (!mark) return
  if (id === 'lastnumber' && mark.c === 5 && mark.i >= 95 && mark.i <= 98) return 'flatnumber'
  if (id === 'besideme' && mark.c === 13 && mark.i === 301 && mark.echo) return 'firstwordshard'
  if (id === 'measuring' && mark.c === 13 && mark.i === 28 && mark.echo) return 'copperhooks'
  if (id === 'sunthrough' && mark.c === 12 && mark.i === 219 && mark.echo) return 'sunnysecret'
  if (id === 'seventeenminutes' && mark.c === 12 && mark.i === 38 && mark.echo) return 'twounused'
  if (id === 'justmybooks' && mark.c === 11 && mark.i === 195 && mark.echo) return 'packlist'
  if (id === 'andthebooks' && mark.c === 11 && mark.i === 54 && mark.echo) return 'packlist'
  if (id === 'signedfor' && mark.c === 6 && mark.i < 194) return 'nosign'
  if (mark.echo && id === 'cupboardcake' && mark.c === 7 && mark.i === 64) return 'twosized'
  if (mark.echo && id === 'markaday' && mark.c === 6 && mark.i === 108) return 'cakenote'
  if (
    mark.echo &&
    ((id === 'lastdesk' && mark.c === 14 && mark.i === 19) ||
      (id === 'lantern' && mark.c === 4 && mark.i === 69))
  )
    return 'trusted'
  const r = mark.c === 15 ? mark.c + mark.lap - 1 : mark.c
  const entry = versions.find(
    ([key, reel, first, last]) => id === key && r === reel && mark.i >= first && mark.i <= last,
  )
  if (!entry) return
  const name = entry[5][answer(remember(mark), entry[4])]
  if (name === 'meter' && mark.i === 146) return
  return name || undefined
}
export function edition(id: string, tall: boolean, mark?: Mark) {
  if (mark?.c === 4 && mark.i === 69 && id === 'lantern' && mark.choice != null && !mark.echo) {
    const selected = festivalPhotos[mark.choice]
    if (selected) return printPath(selected, tall)
  }
  const name = variation(id, mark)
  if (name && id === 'shop' && tall) return '/portrait/' + name + '.webp'
  if (name === 'aftermeal' || name === 'packlist') return printPath(name, tall)
  return name ? '/memory/' + name + '.webp' : printPath(id, tall)
}
