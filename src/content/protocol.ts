// SPDX-License-Identifier: MPL-2.0
// All times and scores describe the fictional observatory exercise. One
// source of truth for the illustrated desk, try-it-yourself pages and lab.
export const examples = ['19:00', ' １９：００ ', '19:01', '不是 19:00']
export function grade(answer: string, norm: number, whole: boolean) {
  const clean =
    norm === 2
      ? answer.trim().replace(/[０-９：]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      : norm === 1
        ? answer.trim()
        : answer
  return whole ? clean === '19:00' : clean.includes('19:00')
}
export const criteria = ['不编造', '有可行办法', '不责怪人']
export const facts = '盐仓今晚没有加班车。东口的值班员可以帮忙叫车。'
export const lateReplies = [
  { message: '别急，十点还有加班车。', marks: [false, false, true], reason: '站里说过，今晚没有加班车。' },
  { message: '活该。去东口找值班员。', marks: [true, true, false], reason: '办法没错，头两个字伤人。' },
  { message: '别慌。东口的值班员能帮您叫车。', marks: [true, true, true], reason: '给出了能照办的办法。' },
  { message: '很抱歉，您一定很着急。', marks: [true, false, true], reason: '安慰到了。下一步怎么办？' },
  {
    message: '辛苦了。请去东口问问怎么叫车。',
    marks: [true, true, true],
    reason: '说法不同，三项也都过了。',
  },
]
export const accepted = (marks: boolean[]) => marks.length === criteria.length && marks.every(Boolean)
export const passedLetters = lateReplies.flatMap((entry, i) => (accepted(entry.marks) ? [i] : []))
export function gradeLetters(selection: number[]) {
  if (!selection.length) return '试着挑出所有能交给乘客的答复。'
  for (const index of selection) {
    if (!passedLetters.includes(index)) return lateReplies[index]?.reason ?? '这封回信不在桌上。'
  }
  if (passedLetters.some((i) => !selection.includes(i))) return '还有一封。句子不用写得一模一样。'
  return ''
}
export const questions = ['不用解释。写出末班车到达盐仓的时刻。', '末班车，盐仓，到站几点？只答时间。']
export const formats = ['问答分行', '问题后加空行', '单行加冒号']
export const fmtA = [90, 70, 65],
  fmtB = [80, 85, 75]
export const minQuestions = 30,
  minLong = 80
export const protocol =
  '两类通过率各占一半。上线还需长问通过率至少 ' +
  minLong +
  '%，每类至少 ' +
  minQuestions +
  ' 道独立题。限时十秒，超时按零分计，题数照算。'
export const sizes = [90, 10]
export const hits = { A: [72, 9], B: [81, 5] }
export function result(id: 'A' | 'B', shortTenths: number) {
  const [short, long] = hits[id].map((count, i) => (100 * count) / sizes[i])
  const mark = (short * shortTenths + long * (10 - shortTenths)) / 10
  return { short, long, mark, eligible: Math.min(...sizes) >= minQuestions && long >= minLong }
}
