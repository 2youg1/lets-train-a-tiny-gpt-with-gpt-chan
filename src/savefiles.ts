// SPDX-License-Identifier: MPL-2.0
import { cleanSlot, unpackJournal, type Journal, type Slot } from './book'

export const maxFileBytes = 3_000_000
export type ImportPlan = { slot: Slot; index: number } | { journal: Journal }
export type ImportFile = { kind: 'page'; slot: Slot } | { kind: 'journal'; journal: Journal }

export function singleSave(slot: Slot) {
  const clean = cleanSlot(slot)
  if (!clean) throw Error('invalid bookmark')
  return JSON.stringify({ format: 'raintrain-slot-v1', slot: clean })
}
export function allSaves(progress: Journal) {
  return JSON.stringify({ format: 'raintrain-v1', progress })
}
export function parseTransfer(text: string): ImportFile {
  if (text.length > maxFileBytes) throw Error('oversized')
  const data = JSON.parse(text.replace(/^\uFEFF/, ''))
  if (data?.format === 'raintrain-slot-v1') {
    const slot = cleanSlot(data.slot)
    if (
      !slot ||
      !Array.isArray(data.slot.history) ||
      !Number.isSafeInteger(data.slot.time) ||
      data.slot.time !== slot.time
    )
      throw Error('invalid bookmark')
    return { kind: 'page', slot }
  }
  return { kind: 'journal', journal: unpackJournal(data) }
}
export function importSave(current: Journal, plan: ImportPlan) {
  if ('journal' in plan) return plan.journal
  if (!Number.isInteger(plan.index) || plan.index < 0 || plan.index >= current.saves.length)
    throw Error('invalid target')
  const saves = current.saves.slice()
  saves[plan.index] = plan.slot
  return { ...current, saves }
}

const dateCode = () => new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')
export function downloadSave(data: string, label: string) {
  const file = new Blob([data], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'Raintrain-' + label + '-' + dateCode() + '.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
