// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { picks, Select, Slider, type Trial } from '../secondKit'
import {
  desks,
  placements,
  picked,
  floor,
  addReplies,
  replies,
  answer,
  loadSheet,
  type Desk,
} from '../../content/uplink'
import { ambience } from '../../ambience'

const fmt = (v: number) => String(Number(v.toFixed(2))).replace('-', '−')
const show = (row: readonly number[]) => '(' + row.map(fmt).join(', ') + ')'
const answers = [
  addReplies(replies[0], replies[1], [0.5, 0.5]),
  answer,
  addReplies(replies[0], replies[1], [0.45, 0.3]),
]
const counts = [1, 2, 3, 4, 5, 6, 7, 8]
const mailCall = (g: string, i: number) => g + '交给' + desks[i]
export function routing(): Trial {
  const table = picks()
  const [share, setShare] = createSignal(5)
  const [coords, choose] = createSignal(-1)
  const mail = picks()
  const [back, send] = createSignal(-1)
  const [busy, load] = createSignal(-1)
  const token = placements[0]
  const subtotal = () => table.items().reduce((v, j) => v + token.masses[j], 0)
  const tally = () => [...table.items()].sort((a, b) => a - b)
  const portions = () => [share() / 10, 1 - share() / 10] as const
  const mistake = () => loadSheet.letters.find((l) => mail.has(l.key) && !l.across)
  const missing = () => loadSheet.letters.find((l) => !mail.has(l.key) && l.across)
  const cost = () => counts[back()]
  return {
    rounds: [
      {
        task: '给「小」挑两位专家。牌上是分数取指数后的值，顺序高低不变。点中要收件的两张桌子。',
        hint: '四个数只选最大的两个。「小」在楼上，楼下的专家也能选。',
        view: () => (
          <div class="fd-landing">
            <div role="group" aria-label="给小选两位专家" class="fd-stations">
              {desks.map((name, i) => (
                <button
                  type="button"
                  aria-label={'选' + name}
                  aria-pressed={table.has(i) ? 'true' : 'false'}
                  onClick={() => {
                    table.toggle(i)
                    ambience.touch('nib', 0.21)
                  }}
                >
                  <small>{floor(i as Desk)}</small>
                  <strong>{name}</strong>
                  <span>
                    <i style={{ width: token.masses[i] * 10 + '%' }} />
                  </span>
                  <b>{token.masses[i]}</b>
                </button>
              ))}
            </div>
            <p class="fd-notice" aria-live="polite">
              已选{' '}
              <b>
                {tally()
                  .map((i) => desks[i])
                  .join('、') || '无'}
              </b>
              　合计 <b>{subtotal()}</b>
            </p>
            <p class="st-note">取消选择可再点一次。这里不用给所有桌子都送信。</p>
          </div>
        ),
        solve: () => table.set([...picked.ids]),
        check: () => {
          if (table.items().length !== 2) return '名额是两个。你派出去几份了？'
          if (!table.has(picked.ids[0])) return '最大的那一份还在等你。楼上仔细看。'
          if (!table.has(picked.ids[1])) return '这次需要第二高的。楼下也有一家比你点的高。'
          return ''
        },
      },
      {
        task: '只在入选的两家间分。先调乙的比例，再从下方选出合并后的两个数。',
        hint: '乙占 9 ÷ (9 + 6)。先算第一格，乙交 2，丙交 7。第二格沿用同一比例。',
        view: () => (
          <div class="fd-deck fd-replies">
            <div class="fd-notice">
              {picked.ids.map((id, k) => (
                <div>
                  <b>{desks[id]}</b>
                  <span>份数 {token.masses[id]}</span>
                  <strong>{show(replies[k])}</strong>
                </div>
              ))}
              <Slider
                label="乙占"
                min={0}
                max={10}
                value={share()}
                set={(v) => {
                  setShare(v)
                  choose(-1)
                }}
                text={share() * 10 + '%'}
              />
              <div class="fd-split">
                <i style={{ width: share() * 10 + '%' }} />
              </div>
              <span aria-live="polite">
                乙 {share() * 10}%　丙 {100 - share() * 10}%
              </span>
            </div>
            <div>
              <p class="st-note">
                对应的格子分别算。
                <br />
                第一格　2 × {fmt(portions()[0])} ＋ 7 × {fmt(portions()[1])}
                <br />
                第二格　12 × {fmt(portions()[0])} − 3 × {fmt(portions()[1])}
              </p>
              <Select label="合并后" choices={answers.map(show)} value={coords()} set={choose} />
            </div>
          </div>
        ),
        solve: () => {
          setShare(Math.round(picked.parts[0] * 10))
          choose(1)
        },
        check: () => {
          if (share() === 5) return '九份和六份。还要一家一半吗？'
          if (share() === 4) return '左右拿反了。九份归乙，六份归丙。'
          if (portions()[0] !== picked.parts[0]) return '两家加起来十五份。乙只拿它自己的九份。'
          if (coords() === 0) return '这组数是两边平分的结果。第一格该给 2 多一点分量。'
          if (coords() === 2) return '四家一共有二十份。但只给乙和丙分，得除以十五。'
          return coords() === 1 ? '' : '比例好了。再把两格的结果选出来。'
        },
      },
      {
        task: '「小红回家」已经各挑好两位。只点需要跨楼送去的那几份。每份都原路送回答案。最后找出接活最多的一桌。',
        hint: '上层是甲、乙，下层是丙、丁。看每个字从哪儿来，再看它选了谁。同层也要干活，算工作量时别漏掉。',
        view: () => (
          <div class="fd-deck fd-post">
            <div>
              <p class="st-note">楼上　甲、乙　　楼下　丙、丁</p>
              {placements.map((r, i) => (
                <div class="fd-line">
                  <b>{r.glyph}</b>
                  <span>{r.from}发</span>
                  {loadSheet.letters
                    .filter((l) => l.i === i)
                    .map((l) => (
                      <button
                        type="button"
                        aria-label={mailCall(r.glyph, l.desk)}
                        aria-pressed={mail.has(l.key) ? 'true' : 'false'}
                        onClick={() => mail.toggle(l.key)}
                      >
                        {desks[l.desk]}
                        <span>{mail.has(l.key) ? '✓' : '　'}</span>
                      </button>
                    ))}
                </div>
              ))}
            </div>
            <div>
              <p class="fd-notice" aria-live="polite">
                去程勾了 <b>{mail.items().length}</b> 份
              </p>
              <Select label="跨楼送回几份" choices={counts} value={back()} set={send} />
              <Select label="最忙的一桌" choices={desks} value={busy()} set={load} />
              <p class="st-note">数每桌接到的全部任务，包含同层。</p>
            </div>
          </div>
        ),
        solve: () => {
          mail.set(loadSheet.deliveries)
          send(counts.indexOf(loadSheet.deliveries.length))
          load(loadSheet.busiest[0])
        },
        check: () => {
          const extra = mistake(),
            left = missing()
          if (extra)
            return (
              '「' +
              extra.glyph +
              '」在' +
              extra.from +
              '。' +
              desks[extra.desk] +
              '就在同一层，别往楼梯口送。'
            )
          if (left)
            return '「' + left.glyph + '」还差一封。它在' + left.from + '，' + desks[left.desk] + '坐哪层？'
          if (cost() !== loadSheet.deliveries.length) return '只算跨楼回来的。送过去几份，就得收回几份。'
          if (!loadSheet.busiest.includes(busy()))
            return '两边都在等。一行两份活，把四行里每张桌子出现的次数数一数。'
          return ''
        },
      },
    ],
    result: () => '「小」让乙、丙按六比四合出 (4, 6)。四个位置总共派了八份活，三份跨楼。丙收三份，最忙。',
    log: '楼梯当中　·　每个位置独立选两家，输出按比例逐格相加。把专家分到不同设备上，记得把结果送回原位置。',
    insight:
      '这里练的是一种稀疏混合专家层。只启用部分专家能控制每个词元要算的量。所有专家的权重仍得有地方存，跨设备交换和分工不均也会占时间。看活跃参数量，不能直接得出实际速度。',
    url: 'https://arxiv.org/abs/2401.04088',
    python: () => `# 已对分数取过指数，原来排在前面的依然在前面
桌子 = "甲乙丙丁"
楼层 = ["上", "上", "下", "下"]
份数表 = [${placements.map((p) => '[' + p.masses.join(', ') + ']').join(', ')}]
出发 = "${placements.map((p) => p.from[1]).join('')}"
工作量 = [0, 0, 0, 0]
跨楼 = 0
for i in range(4):
    份数 = 份数表[i]
    剩下 = 份数.copy()
    选中 = []
    for 次 in range(2):
        j = 剩下.index(max(剩下))
        选中.append(j)
        剩下[j] = 0
        工作量[j] += 1
        if 楼层[j] != 出发[i]:
            跨楼 += 1
    a, b = 选中
    合计 = 份数[a] + 份数[b]
    print("小红回家"[i], 桌子[a], 桌子[b])
    if i == 0:
        # 「小」的两份示例输出，按选中的顺序
        先, 后 = [2, 12], [7, -3]
        结果 = []
        for j in range(2):
            合并 = (先[j] * 份数[a] + 后[j] * 份数[b]) / 合计
            结果.append(合并)
        print("合并", 结果)
print("各桌工作量", 工作量)
print("跨楼去程和回程各", 跨楼, "份")`,
  }
}
