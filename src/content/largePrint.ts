// SPDX-License-Identifier: MPL-2.0
// The large type edition follows the pen on the page. In particular no
// calculation, circle or second pot appears ahead of the corresponding cut.
import { best, train, val } from './learningExamples'
import { combined, perCard, tray, twoMeans } from './trays'
import { sampleAccounts } from '../chestnut'
import { batchOnSheet } from '../dishInk'
import { kettleLayout, kettleStage } from '../kettleSketch'
import { writtenSteps } from '../onPaper'
import { thePlay } from '../childLetter'
import { projected } from './projected'
import { roadNotes, stops, neighbors, length, waitingLine } from './whaleroad'
import { route } from '../book'
import { lostDirection } from './shorten'
import { bytes, columns, cut, together } from './letterscore'
import { mailReadout } from './expertTray'
import { initials } from './initials'
import { firstTicket, ticketWords, weights } from './seaside'
import { mountainNote, privateMessages } from './messages'

export type Copy = {
  title: string
  heading?: string[]
  rows?: string[][]
  circled?: number
  paths?: { label: string; body: string }[]
  aside?: string
}
// Read the price list as it stands, including blanks she has yet to fill.
function printing(i: number): Copy {
  const bill = together(cut)
  if (i < 64)
    return {
      title: '两家印刷铺的工钱',
      paths: bill.map((row, j) => ({
        label: columns[j] + '铺',
        body:
          cut[j].map(([word]) => word).join(' · ') +
          '　每片 ' +
          row.average +
          ' 元' +
          (i < 45 ? '' : '。' + row.pieces + ' × ' + row.average + ' = ' + row.total + ' 元。'),
      })),
    }
  if (i < 83)
    return {
      title: '猜一次的扣分',
      paths: [
        { label: '概率 1/2', body: '扣 1 分' },
        { label: '概率 1/4', body: '扣 2 分' },
        { label: '概率 1/8', body: i < 66 ? '扣几分？' : '扣 3 分' },
      ],
      aside: '−log₂ ( p )' + (i < 67 ? '' : '，这里的单位是比特。'),
    }
  if (i < 102)
    return {
      title: '小　红　回　家',
      paths: [
        ...(i < 84
          ? [{ label: '原文', body: '小　红　回　家' }]
          : [{ label: '原文', body: i === 84 ? '每个字下面各有三个格子。' : bill[0].bytes + ' 字节' }]),
        ...(i < 87
          ? []
          : bill.map((row, j) => ({
              label: columns[j] + '铺',
              body:
                row.total +
                ' ÷ ' +
                row.bytes +
                (j ? ' = ' : ' ≈ ') +
                (i < 87 + j * 2 ? '？' : row.bpb.toFixed(2)),
            }))),
      ],
      aside: i < 90 ? undefined : 'BPB　每字节的比特数',
    }
  if (i === 102)
    return {
      title: '印刷铺 · 换单位',
      paths: [{ label: '每词元平均损失', body: '3.28' }],
      aside: '每字节呢？',
    }
  if (i === 103)
    return {
      title: '猜中的概率是 1/2',
      paths: [
        { label: '旧账', body: 'ln 2 ≈ 0.69' },
        { label: '新账', body: '1 比特' },
      ],
      aside: '只知道 3.28，够吗？',
    }
  return {
    title: '三点二八 · 换单位',
    paths: [
      { label: '总损失', body: '3.28 × 计分词元数' },
      { label: '比特数', body: '总损失 ÷ ln 2' },
      { label: 'BPB', body: '比特数 ÷ 对应原文的字节数' },
    ],
    aside: '3.28 是用自然对数算的每词元损失。',
  }
}

function pots(stage: string): Copy {
  const { single, before, named, hasH, warning } = kettleLayout(stage)
  const first = named ? 'x' : '原文'
  const step = stage === 'first' ? '' : stage === 'newbox' ? '□ → ' : '归一化 → '
  const paths = [
    { label: '第一把壶', body: first + ' → ' + step + '注意力 → 改动' },
    { label: '直通的线', body: first + ' 原样通过，和改动相加' + (single ? ' → 输出' : hasH ? ' → h' : '') },
  ]
  if (!single) {
    const next = hasH ? 'h' : '上一步的结果'
    paths.push({
      label: '第二把壶',
      body: next + ' → 归一化 → ' + (stage === 'two' ? '□' : '前馈') + (before ? '' : ' → 改动'),
    })
    if (!before) paths.push({ label: '直通的线', body: next + ' 原样通过，和改动相加 → y' })
  }
  return {
    title: single ? '纸背上的茶壶' : '连起来的两把茶壶',
    paths,
    aside: warning ? '此处禁止加水。' : undefined,
  }
}
function notes(i: number): Copy {
  const paths = writtenSteps
    .filter(([n]) => i >= n)
    .map(([n, t]) => ({
      label: n === 20 ? '切字' : n === 21 ? '配对' : n === 22 ? '向量' : n === 25 ? '打分' : '损失',
      body: t + (n === 26 && i >= 28 ? '往回走。' : ''),
    }))
  if (i >= 23) paths.splice(3, 0, ...pots(i === 23 ? 'myFirst' : 'myBlock').paths!)
  return { title: '把记得的先写一遍', paths }
}
function saucers(i: number): Copy {
  if (i <= 99)
    return {
      title: '每格一个有效 token',
      heading: ['分组', '有效个数', '平均梯度'],
      rows: twoMeans.map(({ average, count }, j) => [j ? '右边' : '左边', String(count), String(average)]),
      aside: i === 98 ? '两边各占一半？' : '(3 × 1 ＋ 1 × 3) ÷ 4 ＝ ' + combined(twoMeans),
    }
  const [micro, rounds, count, mode] = batchOnSheet(i)
  const data = tray(micro, rounds, count)
  return {
    title: '每张卡的茶盘',
    paths: [
      { label: '每卡一轮', body: micro + ' 条' },
      { label: '每卡显存', body: data.memory + ' / ' + perCard + ' GiB' },
      ...(mode === 'draw'
        ? []
        : [
            { label: '各自一份', body: Array.from({ length: count }, (_, n) => '卡' + (n + 1)).join('　') },
            { label: '先攒起来', body: rounds + ' 轮，更新一次' },
          ]),
    ],
    aside:
      mode === 'draw'
        ? undefined
        : micro +
          ' 条 × ' +
          rounds +
          ' 轮 × ' +
          count +
          ' 卡 ＝ ' +
          (mode === 'ask' ? '？' : data.global + ' 条'),
  }
}
export function largePrint(id: string, i: number): Copy | undefined {
  if (id === 'brokenline') {
    const paths = [
      { label: '开头', body: thePlay[0] + thePlay[1] },
      { label: '下一行', body: '涂得黑黑的，认不出写了什么。' },
    ]
    if (i >= 324) paths.push({ label: '再下一行', body: thePlay[2] })
    if (i >= 325) paths.push({ label: '末尾', body: thePlay[3] })
    return { title: '小满的回信', paths }
  }
  if (id === 'tworeaders')
    return {
      title: '小满的回信',
      paths: [
        { label: '正中间', body: '山上的姐姐' },
        { label: '底下一行', body: '还有帮忙数数的人' },
      ],
    }
  if (id === 'eclipsebox' && i === 319) {
    const { bird, moon, gap, loss } = projected(0)
    return {
      title: '另画一只碗',
      paths: [
        {
          label: '横轴',
          body: '高差　嘴尖 ' + bird + ' − 月亮 ' + moon + ' ＝ ' + String(gap).replace('-', '−') + ' 毫米',
        },
        { label: '竖轴', body: '损失　高差的平方 ＝ ' + loss },
        { label: '切线', body: '红线过这一点。坡度 ＝ 2 × 高差' },
      ],
      aside: '这是损失对高差的坡度。沿燕子和月亮两条路，才能传回扣子。',
    }
  }
  if (id === 'uncovered')
    return {
      title: '闻香杯底下的票',
      heading: ['ID', '字', '向量'],
      rows: weights.map((row, n) => [String(n), ticketWords[n], '[' + row.join(', ') + ']']),
      circled: firstTicket(i) >= 0 ? firstTicket(i) : undefined,
    }
  if (id === 'mapofsleep') {
    const offset = route.extra({ c: 2, i, lap: 1 })?.offset ?? -1
    const note = roadNotes(offset)
    const place = (j: number) => (note?.numbered ? j + ' ' + stops[j] : stops[j])
    return {
      title: note?.weights ? '每段路要几分钟' : '小满的地图',
      paths: neighbors.map((row, j) => ({
        label: place(j),
        body: row.map((n) => place(n) + (note?.weights ? ' ' + length(j, n) + ' 分钟' : '')).join('、'),
      })),
      aside: note?.waiting ? waitingLine(note.waiting) : (note?.footer ?? '每一条路都能来回走。'),
    }
  }
  if (id === 'pocketfold')
    return {
      title: i === 171 ? '近路图' : '图纸背面',
      paths:
        i === 171
          ? [{ label: '下山', body: '天文台，十六级台阶，樟树，车站。' }]
          : mountainNote
              .slice(0, i - 171)
              .map((body, index) => ({ label: index ? '第二行' : '第一行', body })),
    }
  if (id === 'branchreply' || id === 'lightedbowl')
    return {
      title: '等车小程序',
      paths: privateMessages(i).map(({ mine, text }) => ({ label: mine ? '我' : '程序', body: text })),
    }
  if (id === 'register')
    return {
      title: '存下来的八页',
      heading: ['第几次', '训练损失', '验证损失'],
      rows: train.map((v, k) => [String(k + 1), v.toFixed(2), val[k].toFixed(2)]),
      circled: i > 174 ? best : undefined,
    }
  if (id === 'mynotes') return i >= 20 ? notes(i) : undefined
  if (['tappedline', 'sketch', 'memory', 'overcoat'].includes(id)) return notes(28)
  if (id === 'leftbythekettle' || id === 'present') return pots(kettleStage(196))
  if (id === 'pointcard' && i >= 203 && i <= 209) {
    const rows = lostDirection(i - 146)!
    return {
      title: '红珠子走到哪儿了',
      paths: [
        { label: '原来的线', body: '从圆心往右 6 格，往上 8 格。图上用虚线标出。' },
        {
          label: '黄线',
          body: '往右 5 格，往上 5 格。' + (i === 203 ? rows[1] : '拉直约 7.07 格，比半径 5 格还长。'),
        },
        ...(i < 205
          ? []
          : [
              {
                label: '涂一涂',
                body:
                  i === 205
                    ? '横着、竖着各走到 5 格，涂出来像什么？'
                    : '横、竖各限 5 格，涂满是正方形。四个角都越过了圆。',
              },
            ]),
      ],
      aside: i >= 208 ? '原来向上走得多，现在向上、向右走得一样多。方向也变了。' : undefined,
    }
  }
  if (id === 'pricetags') return printing(route.extra({ c: 7, i, lap: 1 })?.offset ?? 0)
  if (id === 'bytedrawer' && i >= 222)
    return {
      title: '「焙」的 UTF-8 编码',
      paths: bytes('焙').map((byte, j) => ({
        label: '字节 ' + (j + 1),
        body: byte.toString(2).padStart(8, '0'),
      })),
      aside: i >= 224 ? '一个格子放一个比特。八个格子凑成一个字节。' : undefined,
    }
  if (id === 'drawerfloor') return mailReadout(i)
  if (id === 'twostacks') {
    if (i < 204)
      return {
        title: '翻译用的两摞',
        paths: [
          { label: '左边', body: i === 202 ? '读原文' : '读整句英语。Good night.' },
          { label: '右边', body: i === 202 ? '写译文' : '译成德语。Gute …' },
        ],
      }
    if (i < 206)
      return {
        title: '查原文的那条线',
        paths: [
          { label: '编码器', body: '读整句英语。Good night.' },
          { label: '解码器', body: '从 Gute 接着译，能回头查整句英语，再写出 Nacht。' },
        ],
        aside: '这条线叫交叉注意力。问题从译文这边来，找答案要去原文那边。',
      }
    if (i === 206)
      return {
        title: '留右边',
        paths: [
          {
            label: '我们的 GPT',
            body: '只保留解码器这一摞，去掉查原文的线，接着「晚安，明天」猜下一个字「见」。',
          },
        ],
        aside: '「仅解码器」说的是结构。咱们照着搭，参数从头练。',
      }
    return i === 207
      ? { title: '她的名字', paths: [{ label: '从头念', body: 'G　P　T' }] }
      : {
          title: '她的名字',
          paths: initials.map(([letter, word, cn]) => ({ label: letter, body: word + '　' + cn })),
        }
  }
  if (id === 'teapaper') return pots(kettleStage(i))
  if (id === 'saucerpage' && i >= 98 && i <= 108) return saucers(i)
  if (id === 'twoledgers')
    return {
      title: 'Adam 的两本账',
      paths: sampleAccounts(i).map(([what, keep], k) => ({
        label: k ? '第二本' : '第一本',
        body: '对' + what + '取移动平均。每次保留 ' + keep + ' 旧账。',
      })),
      aside: i >= 59 ? '两本账都从零开始，下笔时还要做偏差校正。' : undefined,
    }
}
