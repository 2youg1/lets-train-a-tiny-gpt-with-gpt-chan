// SPDX-License-Identifier: MPL-2.0
import type { Mark } from '../book'
import { shownScore } from './results'

// The live equipment and the prints have different sizes. Share their
// display values, including each intermediate state.
export const message = '明天还会下雨吗'
export const cassette = (i: number) => (i >= 88 ? message : message[0] + '·'.repeat(message.length - 1))
export const alphabet = ['晚', '安', '。']
export const dictionary = (i: number) => ({
  heading: i >= 66 ? '用编号取回字' : '字到号　／　dict',
  example: i >= 66 ? '号到字[1] → 安' : i >= 60 ? '字到号["安"] → 1' : '　',
})
export const eveningSlips = ['晚安', '晚安', '晚风', '晚安']
export const sampling = (i: number) => i >= 141 && i <= 145
export const pairs = (i: number) => ({
  seen: i >= 138 ? 3 : i >= 135 ? 1 : 0,
  wind: i >= 138 ? 1 : 0,
  example:
    i >= 146
      ? '风 → ？'
      : i >= 138
        ? '晚 → 安　3 / 4'
        : i >= 135
          ? '第一张　晚 → 安'
          : '前一个字 ↓　下一个字 →',
})
// The final two tables are a close-up of only the new row. 终 denotes a
// special stop token. It can't itself be used to start another transition.
export const eveningEnds = ['安', '风'].map((letter) => [
  '晚',
  letter,
  '终',
  String(eveningSlips.filter((s) => s[1] === letter).length),
])
export const morningColumns = ['晚', '安', '风', '早', '终']
export function morning(i: number) {
  const pseudo = i >= 150 ? 1 : 0
  const cells = morningColumns.map(() => pseudo)
  const sum = cells.reduce((a: number, b) => a + b, 0)
  return {
    title: sum ? '每格加一笔' : '新来的一行',
    cells,
    sum,
    note: sum ? '每格　1 / ' + sum : '总数为零，不能除',
  }
}
export const bowl = (i: number) => (i < 152 ? 'w = −3　 损失 36' : 'w = 3　 损失 0')
export const shutdown = (m: Mark) => ({
  status: m.choice === 1 ? '已交给 GPT酱。' : '保存完毕。',
  percent: m.i >= 190 ? '100%' : m.i === 189 ? '97%' : '91%',
})
export function terminal(m: Mark) {
  const { c, i, result } = m
  if (m.echo) return
  if (c === 0 && i >= 82 && i <= 88) return ['未署名　01', cassette(i), i === 88 ? '已读入　7 / 7' : '']
  if (c === 1 && i >= 58 && i <= 67) {
    const { heading, example } = dictionary(i)
    const chars = alphabet.join('　 ')
    const nums = '0　　1　　2'
    return [heading, i >= 66 ? nums : chars, '↓　　↓　　↓', i >= 66 ? chars : nums, example]
  }
  if (c === 1 && i === 148)
    return [
      '添上结束标记',
      ...eveningEnds.map(([a, b, end, n]) => a + ' → ' + b + ' → ' + end + '  × ' + n),
      '抽到「终」就停',
    ]
  if (c === 1 && i >= 149 && i <= 151) {
    const row = morning(i)
    return [row.title, '↘ ' + morningColumns.join(' '), '早  ' + row.cells.join('  '), row.note]
  }
  if (c === 1 && i >= 133 && i <= 147 && !sampling(i)) {
    const { seen, wind, example } = pairs(i)
    const digits = '０１２３'
    return [
      '↘　晚　安　风',
      '晚　０　' + digits[seen] + '　' + digits[wind],
      '安　０　０　０',
      '风　０　０　０',
      example,
    ]
  }
  if (c === 3 && i >= 150 && i <= 153) return ['损失　(w − 3)²', bowl(i)]
  if (c === 5 && i >= 271 && i <= 272 && !result) return ['旧档未留短句']
  if (c === 6 && i >= 210 && i <= 215) return ['天文台　／　nanoGPT', '›　_']
  if (c === 6 && i >= 216 && i <= 220 && !result) return ['旧档未留回信']
  if (c === 14 && i >= 149 && i <= 158) {
    if (i < 152) return ['天文台模拟赛', '›　_']
    if (result?.type !== 'race') return ['模拟赛　达标', '旧档未留成绩']
    const { seconds, loss } = shownScore(result)
    return [
      '天文台模拟赛',
      result.steps + ' 步',
      seconds.toFixed(2) + ' 秒',
      '验证损失 ' + loss.toFixed(3),
      '两项达标　✓',
    ]
  }
  if (c === 14 && i >= 187 && i <= 191) {
    const { status, percent } = shutdown(m)
    return ['星见天文台　／　存档', '训练记录 · 配置 · 初稿', status, percent]
  }
}
