// SPDX-License-Identifier: MPL-2.0
import './festival.css'

// Values are part of the painted phone, so redrawing the same old calendar
// in the gallery or rewinding the choice never depends on a timer.
export function reminder(i: number) {
  if (i === 0) return '下周'
  if (i === 1) return '星期六'
  const action = i === 2 ? '' : i === 3 ? '删除' : i === 4 ? '修改' : '已保存'
  return ['海灯祭', i < 5 ? '相机' : '她去', action].join('\n')
}
export function calendar(copy: string) {
  const frame = document.createElement('span')
  if (copy === '下周') {
    frame.className = 'week-strip'
    for (const weekday of '一二三四五六日') {
      const day = document.createElement('span')
      day.textContent = weekday
      frame.append(day)
    }
    return frame
  }
  frame.className = 'appointment'
  const [event, word, action] = copy.split('\n')
  const header = document.createElement('small')
  header.textContent = '星 期 六'
  const what = document.createElement('strong')
  what.textContent = event === '星期六' ? '提醒' : event
  const note = document.createElement('span')
  const last = document.createElement('mark')
  const state = document.createElement('small')
  frame.dataset.action = action || ''
  if (word) {
    last.textContent = word
    note.append('记得抢靠窗的座位。带', last, '。')
    state.textContent = action
  }
  frame.append(header, what, note, state)
  return frame
}
