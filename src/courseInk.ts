// SPDX-License-Identifier: MPL-2.0
import { entry, startingTime, threshold } from './content/recordBook'
import './courseInk.css'

const ns = 'http://www.w3.org/2000/svg'
function symbol(slot: HTMLElement, w: number, h: number, label: string) {
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  svg.setAttribute('aria-label', label)
  svg.setAttribute('role', 'img')
  slot.append(svg)
  return (d: string, rotate = '') => {
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('d', d)
    if (rotate) path.setAttribute('transform', rotate)
    svg.append(path)
    return path
  }
}

// A dilute blot and several imperfect strokes. This is painted onto the
// moving lid, so the constellation survives a zoomed-in, UI-free replay.
export function folderCover(slot: HTMLElement) {
  const path = symbol(slot, 700, 110, '一排八颗星，第一颗的墨水洇开了')
  const blot = 'M2 -28 C26 -17 16 -7 30 -4 Q18 6 20 26 Q4 15 -19 24 Q-12 6 -29 -5 Q-4 0 2 -28Z'
  const angles = [-9, 3, 8, -17, -9, 3, 8, -4]
  const offsets = [7, -8, 2, 5, -1, 6, -5, 4]
  for (let j = 0; j < 8; j++) {
    const mark = 'translate(' + (54 + j * 84) + ' ' + (55 + offsets[j]) + ') rotate(' + angles[j] + ')'
    if (j === 0) path(blot, mark).setAttribute('class', 'star-stain')
    path('M -17 24 Q -5 -6 1 -28 L 19 23 Q -6 6 -29 -6 L 28 -7 Q 6 9 -17 24 Z', mark).setAttribute(
      'class',
      'drawn-star',
    )
  }
}
function row(parent: HTMLElement, text: string, type = 'span', kind = '') {
  const node = document.createElement(type)
  node.textContent = text
  node.className = kind
  parent.append(node)
  return node
}

export function recordLeaf(slot: HTMLElement, key: string) {
  slot.dataset.page = key
  if (key === 'may') {
    row(slot, '五月的接力', 'b')
    for (const [n, summary] of [
      ['22', '梯度归约'],
      ['23', '计算重叠'],
      ['24', '求和分片'],
    ]) {
      const { day, minutes } = entry(n)
      const line = row(slot, '', 'span', 'may-runs')
      row(line, '№ ' + n, 'strong')
      row(line, day.slice(5).replace('-', ' / '), 'span')
      row(line, summary, 'span')
      row(line, minutes + ' 分', 'strong')
    }
    row(slot, '从五月廿五到三十，五天。', 'small')
  } else if (key === 'repeat') {
    row(slot, '同一份程序的三次计时', 'b')
    for (const n of ['21', '21a', '21b']) {
      const { day, minutes } = entry(n)
      const line = row(slot, '', 'span', 'repeat-time')
      row(line, day.slice(5).replace('-', ' / '), 'small')
      row(line, minutes + ' 分', 'strong')
      row(line, n === '21' ? '原记录' : n === '21a' ? '改计时' : '换版本', 'span')
    }
    row(slot, '№ 21　·　复测仍用原编号', 'small')
  } else if (key === 'index') {
    row(slot, 'NanoGPT Speedrun', 'strong')
    row(slot, '公开纪录摘抄', 'b')
    row(slot, '八张卡　·　一本蓝皮夹', 'small')
  } else {
    const record = entry(key)
    const band = row(slot, '', 'span', 'record-heading')
    row(band, '№ ' + record.no, 'strong')
    row(band, record.day.replaceAll('-', ' . '), 'small')
    // №84 is filed by operator. The first crossing of 90s is an event
    // much later on the last night. Never spoil it in the earlier scene.
    if (key === '84') row(slot, 'FP8', 'b')
    else row(slot, record.minutes + ' 分钟', 'b')
    row(slot, record.topic)
    row(slot, '主赛道　　／　　选录', 'small')
  }
}
export function twoLines(slot: HTMLElement, i: number) {
  if (i >= 89) {
    const finish = row(slot, '', 'span', 'ruling finish-ruling')
    if (i >= 91) {
      row(finish, '8 × H100　·　FineWeb', 'small')
      row(finish, '验证损失 ≤ ' + threshold, 'b')
    } else row(finish, '达标条件', 'b')
  }
  if (i === 137) row(slot, '九十秒', 'em', 'kettle-limit')
  const base = row(slot, '', 'span', 'ruling start-ruling')
  if (i >= 54) row(base, '基线　baseline', 'small')
  if (i >= 79) {
    const target = row(base, startingTime + ' 秒', 'b')
    if (i >= 80)
      symbol(target, 211, 95, '手画的红圈')('M91 7C21 6 -8 41 12 66 S144 101 190 73C237 42 177 -2 77 11')
  }
}

// The digits are part of the kitchen timer even at a high zoom. The flat
// glass and bevel are in the painting. These seven-segment strokes sit in it.
export function stopClock(slot: HTMLElement, copy: string) {
  const draw = symbol(slot, 288, 96, copy)
  const segments = [
    'M4 6L9 1H42L47 6L42 11H9Z',
    'M47 8L52 13V40L47 46L42 40V13Z',
    'M47 50L52 55V83L47 88L42 83V55Z',
    'M4 90L9 85H42L47 90L42 95H9Z',
    'M4 50L9 55V83L4 88L0 83V55Z',
    'M4 8L9 13V40L4 46L0 40V13Z',
    'M4 48L9 43H42L47 48L42 53H9Z',
  ]
  const visible: Record<string, string> = { '0': '012345', '1': '12', '3': '01236' }
  let x = 4
  for (const c of copy) {
    const group = 'translate(' + x + ' 0)'
    if (c === ':') {
      draw('M6 19h10v11H6ZM6 66h10v11H6Z', group)
      x += 31
    } else {
      segments.forEach((d, i) => {
        if (!visible[c].includes(String(i))) draw(d, group).setAttribute('opacity', '.065')
        else draw(d, group)
      })
      x += 65
    }
  }
}
