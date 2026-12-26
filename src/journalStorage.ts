// SPDX-License-Identifier: MPL-2.0
import { cleanSlot, journalKey, normalize, type Journal, type Slot } from './book'
import { practice, type Progress } from './study'

// Compare the playable state, not the time at which the thumbnail was saved.
// In particular the same line on a different branch is still a different save.
export function samePage(a: Slot | null, b: Slot | null) {
  if (!a || !b) return false
  if (a === b) return true
  const state = (s: Slot) => {
    const value = cleanSlot(s, true)
    return value && JSON.stringify([value.mark, value.history, value.model])
  }
  const left = state(a)
  return !!left && left === state(b)
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)
function changes<T extends object>(base: T, local: T, latest: T): T {
  const result = { ...latest }
  for (const k of Object.keys(local) as (keyof T)[]) {
    if (!same(base[k], local[k])) result[k] = local[k]
  }
  return result
}
const union = <T>(a: T[], b: T[]) => [...new Set([...a, ...b])]

function mergeStudy(base: Progress, local: Progress, latest: Progress) {
  let result = { ...latest }
  for (const [id, entry] of Object.entries(local)) {
    if (same(base[id], entry)) continue
    const other = latest[id]
    if (!other) {
      result[id] = entry
      continue
    }
    const sides = [...other.sides] as typeof other.sides
    for (const i of [0, 1] as const) {
      const value = entry.sides[i]
      const before = base[id]?.sides[i]
      if (!value || same(value, before)) continue
      const added = value.attempts - (before?.attempts ?? 0)
      const prior = other.sides[i]
      sides[i] = !prior ? value : {
        attempts: prior.attempts + added,
        streak: value.streak >= added ? prior.streak + added : value.streak,
        last: Math.max(prior.last + added, value.last),
      }
    }
    result[id] = { ...other, sides }
    if (entry.path) result = practice(entry.path, result, id)
  }
  return result
}

// Only used on contention. A preference change must never copy this window's
// stale snapshot of the story, six manual slots or notebook over another's.
export function reconcile(base: Journal, local: Journal, latest: Journal) {
  let conflict = false
  function manual(before: Slot | null, edit: Slot | null, saved: Slot | null) {
    if (same(edit, before)) return saved
    if (same(before, saved) || samePage(edit, saved)) return edit
    // The player has not seen the other window's version of this slot.
    // Refresh it and require a new decision, even for a quick save.
    conflict = true
    return saved
  }
  const journal: Journal = {
    auto: same(local.auto, base.auto) ? latest.auto : local.auto,
    previous: same(local.previous, base.previous) ? latest.previous : local.previous,
    quick: manual(base.quick, local.quick, latest.quick),
    saves: local.saves.map((s, i) => manual(base.saves[i], s, latest.saves[i])),
    prefs: changes(base.prefs, local.prefs, latest.prefs),
    read: union(latest.read, local.read),
    endings: union(latest.endings, local.endings),
    plates: union(latest.plates, local.plates),
    favorites: union(
      latest.favorites.filter(k => !base.favorites.includes(k) || local.favorites.includes(k)),
      local.favorites.filter(k => !base.favorites.includes(k)),
    ),
    firstModel: latest.firstModel ?? local.firstModel,
    exposures: changes(base.exposures, local.exposures, latest.exposures),
    codes: changes(base.codes, local.codes, latest.codes),
    study: mergeStudy(base.study, local.study, latest.study),
  }
  return { journal, conflict }
}

const damagedKey = journalKey + '-damaged'
export function damagedSave() {
  try { return localStorage.getItem(damagedKey) } catch { return null }
}

function decode(text: string | null) {
  if (text == null) return { journal: normalize({}), generation: '' }
  const data = JSON.parse(text)
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('invalid journal')
  const journal = normalize(data)
  if (['auto','previous','quick'].some(k => data[k] != null && !journal[k as keyof Journal]) ||
      (data.saves != null && (!Array.isArray(data.saves) ||
        data.saves.some((s: unknown,i: number)=>s != null && !journal.saves[i])))) {
    throw Error('invalid local bookmark')
  }
  return { journal, generation: typeof data.restored === 'string' ? data.restored : '' }
}

// Only a deliberate full import changes the generation. Keep it out of
// portable backups. An older open tab must not reintroduce the prior book.
export function journalStorage(storage: () => Storage = () => localStorage) {
  let source: string | null = null
  let generation = ''
  let base: Journal = normalize({})
  let broken: string | null = null
  let disabled = false
  function load() {
    try {
      source = storage().getItem(journalKey)
      disabled = false
    } catch {
      disabled = true
      return base
    }
    try {
      const book = decode(source)
      broken = null
      generation = book.generation
      base = book.journal
    } catch {
      // Do not silently replace the only copy with an empty game.
      broken = source
    }
    return base
  }
  function write(local: Journal, replace = false) {
    const disk = storage()
    const bytes = disk.getItem(journalKey)
    let result = { journal: local, conflict: false }
    if (bytes !== source) {
      const latest = decode(bytes)
      if (replace || generation !== latest.generation || (bytes == null && source != null)) return null
      result = reconcile(base, local, latest.journal)
    } else if (broken != null) {
      const prior = disk.getItem(damagedKey)
      if (prior != null && prior !== broken) disk.setItem(damagedKey + '-' + Date.now(), prior)
      disk.setItem(damagedKey, broken)
    }
    const stamp = replace ? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) : generation
    const next = JSON.stringify(stamp ? { ...result.journal, restored: stamp } : result.journal)
    disk.setItem(journalKey, next)
    broken = null
    disabled = false
    generation = stamp
    source = next
    base = result.journal
    return result
  }
  return { load, write, damaged: () => broken, unavailable: () => disabled }
}
