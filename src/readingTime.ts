// SPDX-License-Identifier: MPL-2.0
// An optional stopwatch on this device. No dates, line IDs, choices or answers.
// Deliberately outside the journal, since different readers can share one slot.
export const timeKey = 'raintrain-time-v1'
export const idleMs = 90_000
export type Elapsed = { read: number; work: number; demo: number }
export type Focus = { row: string; mode: keyof Elapsed }
export type Times = { enabled: boolean; revision: number; rows: Record<string, Elapsed> }
export const emptyTime = (): Elapsed => ({ read: 0, work: 0, demo: 0 })
export const sumTime = (row: Elapsed) => row.read + row.work + row.demo
const empty = (): Times => ({ enabled: false, revision: 0, rows: {} })
type Source = { get: () => string | null; set: (json: string) => void; now: () => number }
function append(row: Elapsed, add: Elapsed) {
  row.read += add.read
  row.work += add.work
  row.demo += add.demo
}
export function duration(ms: number) {
  const s = Math.floor(ms / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  return two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60)
}
function decode(raw: string | null, n: number) {
  if (!raw) return empty()
  let obj
  try {
    obj = JSON.parse(raw)
  } catch {
    return empty()
  }
  const state = empty()
  if (!obj || typeof obj.enabled !== 'boolean' || !Number.isSafeInteger(obj.revision) || obj.revision < 0)
    return state
  state.enabled = obj.enabled
  state.revision = obj.revision
  for (const [name, row] of Object.entries(obj.rows ?? {}) as [string, Elapsed][]) {
    if (
      name !== 'library' &&
      name !== 'extra' &&
      (!/^[12]\.(?:0|[1-9]\d?)$/.test(name) || +name.slice(2) > n)
    )
      continue
    if (!row || ![row.read, row.work, row.demo].every((v) => Number.isSafeInteger(v) && v >= 0 && v < 1e13))
      continue
    if (sumTime(row) > 0) state.rows[name] = { read: row.read, work: row.work, demo: row.demo }
  }
  return state
}

export function summarize(rows: Record<string, Elapsed>, part = '') {
  const total = emptyTime()
  for (const [key, row] of Object.entries(rows)) if (key.startsWith(part)) append(total, row)
  return total
}

// Performance time does not jump when the wall clock changes. Charge only the
// part of a gap before the reader went idle, even when browser timers slept.
export function stopwatch(
  n: number,
  port: Source = {
    get: () => localStorage.getItem(timeKey),
    set: (s) => localStorage.setItem(timeKey, s),
    now: () => performance.now(),
  },
) {
  const now = () => Math.floor(port.now())
  let readable = true
  function load() {
    try {
      return decode(port.get(), n)
    } catch {
      readable = false
      return empty()
    }
  }
  let stored = load()
  let unsaved: Times['rows'] = {}
  let focused: Focus | undefined
  let last = now(),
    until = last
  let blocked = false
  function tick(t: number) {
    const delta = Math.min(t, until) - last
    if (stored.enabled && focused && delta > 0) {
      const row = (unsaved[focused.row] ??= emptyTime())
      row[focused.mode] += delta
    }
    last = t
  }
  const active = () => {
    const t = now()
    tick(t)
    until = t + idleMs
  }
  function write(state: Times) {
    stored = state
    try {
      port.set(JSON.stringify(state))
      blocked = false
    } catch {
      blocked = true
    }
  }
  function flush() {
    tick(now())
    if (!stored.enabled && !Object.keys(unsaved).length) return
    // Merge elapsed intervals from other tabs. Ignore stale intervals if
    // the player has since reset or disabled the clock in another tab.
    const next = blocked ? stored : load()
    if (readable && next.revision !== stored.revision) {
      stored = next
      unsaved = {}
      return
    }
    const result = readable ? next : stored
    if (!Object.keys(unsaved).length) {
      stored = result
      return
    }
    for (const [key, row] of Object.entries(unsaved)) append((result.rows[key] ??= emptyTime()), row)
    unsaved = {}
    write(result)
  }
  function enter(next?: Focus) {
    active()
    if (!next && focused) flush()
    focused = next
  }
  function change(enabled: boolean, reset = false) {
    flush()
    unsaved = {}
    write({ enabled, revision: stored.revision + 1, rows: reset ? {} : stored.rows })
    active()
  }
  function snapshot() {
    flush()
    return { ...stored, temporary: blocked || !readable }
  }
  function sync() {
    const other = load()
    if (other.revision !== stored.revision) {
      unsaved = {}
      last = now()
      until = last + idleMs
    }
    stored = other
    blocked = false
  }
  return { enter, active, flush, snapshot, change, sync }
}
export type Stopwatch = ReturnType<typeof stopwatch>
