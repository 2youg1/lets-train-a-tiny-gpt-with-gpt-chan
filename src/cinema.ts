// SPDX-License-Identifier: MPL-2.0
import { tag, type Journal, type Mark } from './book'

// Cuts use existing line keys. No extra advance, flag in a save, or change
// to the ordering of the illustration gallery. A reused backdrop by itself
// must never unlock a later sequence.
export const films = [
  { c: 0, i: 128, id: 'observatory', title: '朝左边游', alt: '浮尘连成一条蓝鲸，掠过天文台的穹顶。' },
  { c: 3, i: 337, id: 'moon', title: '下半夜的月亮', alt: '金箔碎屑从纸月亮边上飞起，散成一片星空。' },
  { c: 6, i: 232, id: 'crossing', title: '沿海线', alt: '海灯里的小电车驶过桥，车窗的光一格格滑过水面。' },
  { c: 14, i: 164, id: 'tide', title: '第三下掌声', alt: '一群白鸟飞出雨幕，越过海湾的灯塔。' },
] as const
export type Film = (typeof films)[number]
export const screeningSeconds = 7.2
export function cutAt({ c, i, echo }: Mark) {
  return echo ? undefined : films.find((f) => f.c === c && f.i === i)
}
export function unlocked(film: Film, journal: Journal) {
  if (journal.read.includes(tag({ c: film.c, i: film.i, lap: 1 }))) return true
  // Including a slot imported from a previous edition without read markers.
  return [journal.auto, journal.previous, journal.quick, ...journal.saves].some(
    (slot) => slot && (cutAt(slot.mark) === film || slot.history.some((m) => cutAt(m) === film)),
  )
}
