// SPDX-License-Identifier: MPL-2.0
import type { Mark } from './book'
import { variation, edition } from './content/memoryArt'
import { terminal } from './content/monitor'
import { lettering, inscribe } from './lettering'
import { asset } from './media'
import { mountInk } from './onPaper'
import { answer } from './content/choices'
import prints from './content/lessonPrints.json'

// A still always shows the start of this line, never a later answer or
// a guess about which control the reader may have dragged in the scene.
const lessons: Record<string, Record<string, string>> = prints
function lesson(id: string, at: Mark) {
  const frames = lessons[id]
  if (!frames || at.echo) return
  const key = at.c + '.' + at.i
  const part = id === 'cleardesk' ? answer(at.trail, 'parts') : -1
  return (part > 0 && frames[key + '.' + part]) || frames[key]
}

// A progressive painting (a note, a classroom sketch or a paper play)
// only gets the last stroke once the player has seen it in the story.
const last = new Set([
  'may',
  'littlechange',
  'register',
  'handset',
  'notepage',
  'invitation',
  'reminder',
  'onehint',
  'wish',
  'twostacks',
  'drawerfloor',
  'pricetags',
  'teapaper',
  'lastnumber',
  'agedrecipe',
  'foldednote',
  'hushletter',
  'mynotes',
  'insidefolder',
  'tracing',
  'freeplace',
  'saucerpage',
  'sidepages',
  'thirdsheet',
  'kraft',
  'thirdstroke',
  'nineteennights',
  'tinyplaces',
  'smalltable',
  'clearbag',
  'pleat',
  'weeklist',
  'octoberleaf',
  'twoledgers',
  'stayshere',
  'division',
  'packlist',
  'observations',
  'leftstars',
  'hundredmillion',
  'firstresponse',
  'mistakeone',
  'notdelivered',
  'returnsteps',
  'oldkeys',
  'latecalc',
  'foldlines',
  'speechgift',
  'lastsheet',
  'indigoreport',
  'twolists',
  'egretpad',
  'branchreply',
  'uncovered',
  'brokenline',
  'mapofsleep',
  'pocketfold',
  'questionone',
  'windowmist',
  'thirdec',
  'keepitems',
  'walkwith',
  'threebefore',
  'newreceipt',
  'grocery',
  'signedfor',
  'kiln',
  'traininink',
  'waitingstamp',
  'secondfrontrow',
  'slipbed',
])
const opening = new Set([
  'lastdesk',
  'lantern',
  'markaday',
  'cupboardcake',
  'andthebooks',
  'justmybooks',
  'seventeenminutes',
  'sunthrough',
  'measuring',
  'besideme',
])
const labelled = new Set(['unripe', 'aged', 'faircopy', 'firstedition'])
const takes: Record<string, number> = {
  twentydraws: 253,
  turnonce: 331,
  afourthnight: 355,
  whalewatches: 401,
}

export function printMark(id: string, seen: Mark[], fallback?: Mark, current = seen[0]): Mark | undefined {
  const take = takes[id]
  if (take) return seen.find((m) => m.c === 12 && m.i === take) ?? seen.at(-1) ?? fallback
  if (last.has(id)) return seen.at(-1) ?? fallback
  if (labelled.has(id)) return seen.filter((m) => m.trail || m.choice != null).at(-1) ?? current
  if (id === 'monitor')
    return seen.filter((m) => m.result).at(-1) ?? seen.find((m) => !!printInk(id, m)) ?? current
  if (lessons[id]) return seen.filter((m) => lesson(id, m)).at(-1) ?? current
  if (opening.has(id) || variation(id, current)) return current
  return seen.find((m) => !!variation(id, m)) ?? current
}

// Gameplay shows the final score in a separate live instrument. A gallery
// frame uses a still version aligned to the CRT, including in the contact sheet.
export function printInk(id: string, at?: Mark) {
  const plate = at && lesson(id, at)
  if (plate) return 'teaching|' + plate
  if (at && id === 'monitor') {
    const data = terminal(at)
    if (data) return 'screen|' + data.join('\n')
  }
  if (id === 'read' && at?.c === 6 && !at.result) return '旧档未留回信'
  return lettering(id, at)
}

export function mountPrint(photo: HTMLImageElement, copy: string, id: string, tall: boolean) {
  if (!copy.startsWith('teaching|')) return inscribe(photo, copy, id, tall)
  const name = copy.slice('teaching|'.length)
  const label = document.createElement('span')
  label.className = 'preserve-name'
  label.dataset.ink = 'teaching'
  label.dataset.print = name
  label.setAttribute('aria-hidden', 'true')
  const ink = document.createElement('span')
  ink.style.backgroundImage = 'url("' + asset('/memory/' + name + '.webp') + '")'
  label.append(ink)
  return mountInk(photo, label, 0.5, 0.5, 1)
}

// Keep the thousand-card wall and its filmstrip cheap to open. Mount the
// same lettering as the large print only for thumbnails close to view.
// Off-screen paper theatres release their drawing nodes and animation data.
type Card = { id: string; ink?: ReturnType<typeof mountPrint>; src?: string; copy?: string }
export function contactSheet(pick: (id: string) => Mark | undefined) {
  const cards = new WeakMap<HTMLImageElement, Card>()
  const visible = new Set<HTMLImageElement>()
  function place(photo: HTMLImageElement) {
    cards.get(photo)?.ink?.position()
  }
  const resize = new ResizeObserver((rows) => {
    for (const row of rows) place(row.target as HTMLImageElement)
  })
  function clear(photo: HTMLImageElement) {
    resize.unobserve(photo)
    visible.delete(photo)
    const card = cards.get(photo)
    if (!card) return
    card.ink?.clear()
    card.ink = undefined
    card.copy = undefined
  }
  function print(photo: HTMLImageElement) {
    const card = cards.get(photo)
    if (!card) return
    const { id } = card
    const m = pick(id)
    const path = edition(id, false, m).replace(/^\/art\//, '/thumb/')
    const copy = printInk(id, m)
    if (card.src !== path) {
      card.src = path
      photo.src = asset(path)
    }
    if (copy === card.copy) return
    card.ink?.clear()
    card.ink = undefined
    card.copy = copy
    resize.unobserve(photo)
    if (copy) {
      card.ink = mountPrint(photo, copy, id, false)
      resize.observe(photo)
      place(photo)
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const row of entries) {
        const img = row.target as HTMLImageElement
        if (!row.isIntersecting) {
          clear(img)
          continue
        }
        if (!cards.has(img)) continue
        visible.add(img)
        print(img)
      }
    },
    { rootMargin: '128px' },
  )
  return {
    add(photo: HTMLImageElement, id: string) {
      cards.set(photo, { id })
      observer.observe(photo)
    },
    remove(photo: HTMLImageElement) {
      observer.unobserve(photo)
      clear(photo)
      cards.delete(photo)
    },
    refresh() {
      for (const photo of visible) print(photo)
    },
    place,
    dispose() {
      observer.disconnect()
      resize.disconnect()
      visible.clear()
    },
  }
}
