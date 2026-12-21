// SPDX-License-Identifier: MPL-2.0
// The exchange crosses a device boundary. Other experts, on the same
// device as the token, need no ride. A return value is not a new token.
type Letter = {
  token: '回' | '家'
  reply: boolean
  turn: '上楼' | '下楼' | '甲桌' | '收到'
  note: string
}
const moon: Letter = { token: '回', reply: false, turn: '下楼', note: '从楼上送到楼下，交给丁。' }
const star: Letter = { token: '家', reply: false, turn: '上楼', note: '从楼下送到楼上，交给甲。' }
const up: Letter = { token: '回', reply: true, turn: '上楼', note: '丁算好了，把结果送回楼上。' }
const down: Letter = { token: '家', reply: true, turn: '下楼', note: '甲算好了，把结果送回楼下。' }
const home = (l: Letter): Letter => ({
  ...l,
  turn: '收到',
  note: l.token === '回' ? '楼上收到了丁的答卷。' : '楼下收到了甲的答卷。',
})
type Pass = { title: string; letters: Letter[]; aside?: string; gesture?: string }
export function delivery(i: number): Pass {
  switch (i) {
    case 282:
      return { title: '第一趟', letters: [moon], gesture: '把「回」送下楼' }
    case 283:
      return { title: '第二趟', letters: [up, star], gesture: '两封一起上楼' }
    case 284:
      return {
        title: '木盘停在楼上',
        letters: [home(up), { ...star, turn: '甲桌', note: '甲拿到了题，正在算。' }],
        gesture: '翻过星星信',
      }
    case 285:
      return { title: '第三趟', letters: [down], gesture: '送回答卷' }
    case 286:
      return { title: '一只木盘跑了三趟', letters: [home(up), home(down)], gesture: '试试同时送' }
    case 287:
      return { title: '第一轮　同时送题', letters: [moon, star], gesture: '交换答卷' }
    case 288:
      return {
        title: '第二轮　同时送回',
        letters: [up, down],
        aside: '上一轮，丁收「回」，甲收「家」。这一轮，每份结果送还原处。',
      }
    default:
      return {
        title: '同时寄　两轮送完',
        letters: [home(up), home(down)],
        aside: '第一轮交换要算的数，第二轮交换算出的结果。本来就在同一层的那一份，不用上楼下楼。',
      }
  }
}
export function mailReadout(i: number) {
  const { title, letters, aside } = delivery(i)
  return {
    title,
    paths: letters.map(({ token, reply, note }) => ({
      label: (token === '回' ? '月亮' : '星星') + ' · ' + token,
      body: (reply ? '答卷。' : '题目。') + note,
    })),
    aside,
  }
}
