// SPDX-License-Identifier: MPL-2.0
import { test, expect } from 'bun:test'
import { existsSync } from 'node:fs'
import { appearances, chapter, cue, normalize, say, tag, type Mark } from '../src/book'
import { witnesses } from '../src/content/replays'
import { variation, edition } from '../src/content/memoryArt'
import { callbacks, moments } from '../src/content/recollections'
import { parseTransfer, singleSave } from '../src/savefiles'

test('gallery reconstructs only a witnessed callback when its old save no longer exists', () => {
  const seen = new Set<string>()
  for (const [when, row] of Object.entries(callbacks)) {
    const [r, i, echo] = when.split('.')
    const index = moments.findIndex(([name]) => name === row[0])
    expect(index).toBeGreaterThanOrEqual(0)
    const m: Mark = { c: Math.min(15, +r), i: +i, lap: +r === 16 || !!echo ? 2 : 1, echo: !!echo }
    expect(chapter(m).lines[m.i].text).toBeTruthy()
    for (let k = 0; k < row.length - 1; k++) {
      const slot = { ...m, trail: '-'.repeat(index) + k }
      const key = tag(slot)
      expect(seen.has(key)).toBe(false)
      seen.add(key)
      const read = witnesses(normalize({ read: [key] }))
      const art = cue(slot).art
      const recovered = read(appearances.get(art)!)
      expect(recovered.length).toBe(1)
      expect(say(recovered[0]).text).toBe(row[k + 1]!)
      expect(tag(recovered[0])).toBe(key)
    }
  }
})
test('travelling saves preserve the line and its individual exposure without changing earlier scenes', () => {
  for (const [c, i, what, values] of [
    [1, 10, 'umbrella', ['wetpegs','downtheslope',undefined]],
    [1, 160, 'drink', ['oneblock','unsaidmilk','teatwice']],
    [3, 204, 'oolong', [undefined, 'magpies', 'closecups']],
    [14, 146, 'minutes', ['daifuku', 'gaiwan', undefined]],
    [14, 147, 'minutes', ['daifuku', 'gaiwan', 'meter']],
    [14, 179, 'notice', ['warmtea', 'mended', 'warmer']],
  ] as const) {
    const index = moments.findIndex(([name]) => name === what)
    for (const [k, expected] of values.entries()) {
      const m: Mark = { c, i, lap: 1, trail: '-'.repeat(index) + k }
      const out = parseTransfer(singleSave({ mark: m, history: [m], time: 24 }))
      if (out.kind !== 'page') throw Error()
      const art = cue(m).art
      expect(variation(art, out.slot.mark)).toBe(expected)
      expect(existsSync('public' + edition(art, false, out.slot.mark))).toBe(true)
      expect(variation(art, { ...m, c: 7 })).toBeUndefined()
      expect(variation(art, { ...m, trail: undefined })).toBeUndefined()
    }
  }
})

test('the little stroke on the china follows the bookmark without changing the two halves of the tail',()=>{
  const pos = moments.findIndex(([k]) => k === 'cup')
  const cases = [
    ['/art/reserved.webp','/memory/leafpair.webp'],
    ['/memory/enamel.webp','/memory/enamel.webp'],
    ['/memory/footmark.webp','/art/aftermeal.webp'],
  ] as const
  for (const [choice, detail] of cases.entries()){
    for (const lap of [1,2] as const) {
      const i=lap===1?71:32
      const m:Mark={c:15,i,lap,trail:'-'.repeat(pos)+choice}
      const name=cue(m).art
      const record=parseTransfer(singleSave({mark:m,time:1,history:[m]}))
      if(record.kind!=='page')throw Error('lost bookmark')
      const witness=witnesses(normalize({read:[tag(m)]}))(appearances.get(name)!)
      expect(witness).toHaveLength(1)
      for (const mark of [witness[0],record.slot.mark]){
        const file=edition(name,false,mark)
        expect(file).toBe(detail[lap-1])
        expect(existsSync('public'+file)).toBe(true)
        expect(say(mark).text).toBe(say(m).text)
        for(const when of lap===1?[72,73,74]:[38,54,56,69]){
          const later={...mark,i:when}
          expect(variation(cue(later).art,later)).toBeUndefined()
        }
      }
    }
  }
})

test('the player can independently like any photo, while she keeps a print of the first', () => {
  const photos = ['hearwind', 'veil', 'stopshort']
  const idx = moments.findIndex(([name]) => name === 'photo')
  for (const [choice, photo] of photos.entries()) {
    const m: Mark = { c: 4, i: 69, choice, lap: 2 }
    const trail = '-'.repeat(idx) + choice
    expect(cue(m).art).toBe('lantern')
    expect(cue({ ...m, i: 65 + choice }).art).toBe(photo)
    expect(edition('lantern', false, m)).toBe('/art/' + photo + '.webp')
    expect(edition('lantern', true, { ...m, choice: undefined })).toBe('/art/lantern.webp')
    const group = [m, { ...m, echo: true }, { c: 14, i: 19, lap: 2, trail, echo: true } as Mark]
    for (const mark of group) {
      const art = cue(mark).art
      const received = parseTransfer(singleSave({ mark, time: 400, history: [mark] }))
      if (received.kind !== 'page') throw Error('failed to read transferred photo')
      const expected = mark.echo ? '/memory/trusted.webp' : '/art/' + photo + '.webp'
      expect(existsSync('public' + expected)).toBe(true)
      const restored = witnesses(normalize({ read: [tag(mark)] }))(appearances.get(art)!)
      expect(restored).toHaveLength(1)
      expect(say(restored[0]).text).toBe(say(mark).text)
      for (const page of [received.slot.mark, restored[0]]) {
        expect(edition(art, false, page)).toBe(expected)
        expect(edition(art, true, page)).toBe(expected)
      }
    }
  }
})

test('the three streets reappear inside the tea shop only on that bookmark', () => {
  const index = moments.findIndex(([key]) => key === 'street')
  for (const [n, variant] of ['oneblue', 'sidepath', 'threebanyan'].entries()) {
    const m: Mark = { c: 15, i: 176, lap: 2, trail: '-'.repeat(index) + n }
    const copy = parseTransfer(singleSave({ mark: m, history: [m], time: 58 }))
    if (copy.kind !== 'page') throw Error()
    const art = cue(copy.slot.mark).art
    expect(art).toBe('shop')
    expect(variation(art, copy.slot.mark)).toBe(variant)
    const key = tag(m)
    const rows = witnesses(normalize({ read: [key] }))(appearances.get(art)!)
    expect(rows.length).toBe(1)
    expect(say(rows[0]).text).toBe(say(m).text)
    expect(edition(art, false, rows[0])).toBe('/memory/' + variant + '.webp')
    expect(edition(art, true, rows[0])).toBe('/portrait/' + variant + '.webp')
    expect(existsSync('public' + edition(art, true, rows[0]))).toBe(true)
    expect(existsSync('public' + edition(art, false, rows[0]))).toBe(true)
    expect(variation(art, { ...m, i: 177 })).toBeUndefined()
    expect(variation(art, { ...m, trail: undefined })).toBeUndefined()
  }
})
