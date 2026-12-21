// SPDX-License-Identifier: MPL-2.0
import { createSignal, For } from 'solid-js'
import { Select, type Trial } from '../secondKit'
import {
  type Pair,
  account,
  bits,
  bytes,
  call,
  columns,
  letters,
  together,
  wait,
} from '../../content/letterscore'
import { ambience } from '../../ambience'

const source = letters(call[0])
const chars = ['小', '红', '！', '!']
const glyphs = ['小', '红', '全角叹号', '半角叹号']
const size = [3, 6, 7, 9]
const bill = [1, 3, 4, 6]
const lengths = [6, 7, 16, 19]
const prices = ['甲 4 / 7　乙 3 / 7', '甲 7 / 16　乙 8 / 16', '甲 8 / 16　乙 7 / 16']
const one = together(call)
const all = together(call, wait)
const least = (a: number, b: number) => (a < b ? 0 : 1)

function Types(props: { pair: Pair; result?: boolean }) {
  return (
    <div class="fd-type">
      {columns.map((name, j) => {
        const row = props.pair[j]
        const count = account(row)
        return (
          <div class="fd-shop">
            <strong>{name}</strong>
            <div>
              {row.map(([s, p]) => (
                <div class="fd-block">
                  <b>{s}</b>
                  <small>1/{1 / p}</small>
                  <em>{bits(p)} 比特</em>
                </div>
              ))}
            </div>
            <span>
              {count.pieces} 片<br />
              {props.result ? count.total : '？'} 比特
            </span>
          </div>
        )
      })}
    </div>
  )
}
function Caption(props: { s: string; write: (s: string) => void }) {
  function punch(s: string) {
    props.write(s)
    ambience.touch('paperKnock', 0.36)
  }
  const fill = () => [...props.s].flatMap((c, i) => bytes(c).map((n) => ({ i, n })))
  return (
    <>
      <div class="fd-subtitle">
        <span>
          原稿　<b>{source}</b>
        </span>
        <i>→</i>
        <span>
          排字　<b>{props.s.padEnd(3, '＿')}</b>
        </span>
      </div>
      <div class="fd-keys">
        {chars.map((c, i) => (
          <button
            type="button"
            disabled={props.s.length >= 3}
            aria-label={glyphs[i]}
            onClick={() => punch(props.s + c)}
          >
            <b>{c}</b>
            {i === 2 ? '全角' : i === 3 ? '半角' : ''}
          </button>
        ))}
        <button type="button" disabled={!props.s} onClick={() => punch(props.s.slice(0, -1))}>
          撤下末字
        </button>
      </div>
      <div class="fd-utf" aria-live="polite" aria-label="每格一个字节">
        <For each={fill()} fallback={<span>敲字模，看看这里要用几格。</span>}>
          {(b) => (
            <span data-glyph={b.i}>
              <b>{props.s[b.i]}</b>
              {b.n}
            </span>
          )}
        </For>
      </div>
    </>
  )
}

export function byteprice(): Trial {
  const [s, write] = createSignal('')
  const [n, measure] = createSignal(-1)
  const [total, charge] = createSignal(-1)
  const [piece, each] = createSignal(-1)
  const [byte, unit] = createSignal(-1)
  const [len, select] = createSignal(-1)
  const [price, quote] = createSignal(-1)
  const [best, decide] = createSignal(-1)
  return {
    rounds: [
      {
        task: '用字模排出原稿「小红!」。最后是半角叹号。下面每格装一个字节，格子里的数字是它的值。这句按 UTF-8 存，要几格？',
        hint: '先排小、红，再挑半角。小和红各占三格，最后的半角叹号只占一格。',
        view: () => (
          <>
            <Caption s={s()} write={write} />
            <Select label="这一行的字节数" choices={size} value={n()} set={measure} />
          </>
        ),
        solve: () => {
          write(source)
          measure(size.indexOf(bytes(source).length))
        },
        check: () => {
          if (s() !== source) {
            if (s() === '小红！')
              return '喊的是同一句。可你把半角叹号换成了全角的，多写了两个字节。撤下末字试试。'
            if (!source.startsWith(s())) return '顺序也要一样。敲错了，可以从最后一个字开始往回撤。'
            return '还有空位。照着原稿，再排一个。'
          }
          if (n() < 0) return '这一条刚好排完。底下亮了几格？'
          if (size[n()] === 3) return '这次数的是字。小和红各自占了几格？'
          if (size[n()] === 9) return '九格能装下全角的。看看原稿，那个窄叹号底下有几格？'
          return size[n()] === bytes(s()).length ? '' : '半角叹号也占一格。把那一格和前面两组加起来。'
        },
      },
      {
        task: '两家新铺都印「小红!」。每一片依次写着原文、押给正确词元的概率和这次扣分。算算甲的总扣分，分别选出按片和按字节平均时扣得少的那家。',
        hint: '两家都有七字节。甲三片，乙两片。把下排的比特数加起来，先除各自的片数，再试试都除七。',
        view: () => (
          <>
            <div class="fd-deck">
              <Types pair={call} />
              <div>
                <Select label="甲的总扣分" choices={bill} value={total()} set={charge} />
                <Select label="每片平均扣得少" choices={columns} value={piece()} set={each} />
                <Select label="每字节扣得少" choices={columns} value={byte()} set={unit} />
              </div>
            </div>
            <p class="st-note">原文均为 {one[0].bytes} 字节。每句都从头猜起，标点也计分。比特数越低越好。</p>
          </>
        ),
        solve: () => {
          charge(bill.indexOf(one[0].total))
          each(least(one[0].average, one[1].average))
          unit(least(one[0].bpb, one[1].bpb))
        },
        check: () => {
          if (bill[total()] !== one[0].total) return '甲印了三片。把三张纸最底下的扣分加起来。'
          if (piece() !== least(one[0].average, one[1].average))
            return '甲切成三片，乙只切了两片。把四除以三，和三除以二比一比。'
          if (byte() !== least(one[0].bpb, one[1].bpb))
            return '两家都印了七个字节。分母一样了，谁总共扣得少？'
          return ''
        },
      },
      {
        task: '再接一行「等等我」，占九字节。两行分开猜，不含换行和引号。把两行的账合在一起，再比一次每字节扣分。',
        hint: '「小红!」是七字节。甲在这两行分别扣四、三比特。乙扣三、五比特。先分别加起来。',
        view: () => (
          <>
            <div class="fd-deck">
              <div>
                <p class="st-note">
                  第一行　{source}　·　{one[0].bytes} 字节
                </p>
                <div class="fd-previous">
                  {one.map((r, j) => (
                    <span>
                      {columns[j]}　{r.total} 比特
                    </span>
                  ))}
                </div>
                <p class="st-note">
                  第二行　{letters(wait[0])}　·　{bytes(letters(wait[0])).length} 字节
                </p>
                <Types pair={wait} result={true} />
              </div>
              <div>
                <Select label="两条合计的字节数" choices={lengths} value={len()} set={select} />
                <Select label="两条合起来的 BPB" choices={prices} value={price()} set={quote} />
                <Select
                  label="两条都印完"
                  choices={['甲扣得少', '乙扣得少', '一样多']}
                  value={best()}
                  set={decide}
                />
              </div>
            </div>
          </>
        ),
        solve: () => {
          select(lengths.indexOf(all[0].bytes))
          quote(1)
          decide(least(all[0].bpb, all[1].bpb))
        },
        check: () => {
          if (lengths[len()] !== all[0].bytes) return '两句原文都算进去。前一行七，后一行九。'
          if (price() !== 1) return '两行的扣分先加起来。甲和乙分开记，这次都除以十六。'
          if (best() !== least(all[0].bpb, all[1].bpb))
            return '只印头一句，乙占便宜。光是「等等我」这一行，乙又扣了五比特。甲呢？'
          return ''
        },
      },
    ],
    result: () =>
      '头一句七个字节，甲平均每片扣得少，乙平均每字节扣得少。两句合起来，甲 ' +
      all[0].bpb +
      '，乙 ' +
      all[1].bpb +
      ' 比特每字节。',
    insight:
      '原文按 UTF-8 计字节。每个模型按自己的切法，把正确词元的 −log₂(p) 相加再除以总字节数。这能统一分母。还得对齐原文、上下文和计分范围。两行字幕推不出谁更会写故事。',
    log: '纸片的账单　·　两行独立，每行从第一个词元开始算。这里给出每次猜测的条件概率，不另算换行或结束符。',
    url: 'https://arxiv.org/abs/2312.10523',
    python: () => `import math

# 一对引号里是一片。概率指给定前文时，押给正确一片的份额
原稿 = ["${s()}", "等等我"]
模型甲 = ${JSON.stringify([call[0], wait[0]])}
模型乙 = ${JSON.stringify([call[1], wait[1]])}

def 出账(各行):
    总扣分 = 总字节 = 0
    for 原文, 词元 in zip(原稿, 各行):
        assert "".join(字 for 字, 概率 in 词元) == 原文
        扣分 = 0
        for 字, 概率 in 词元:
            扣分 += -math.log2(概率)
        字节 = len(原文.encode("utf-8"))
        print(原文, "每片", 扣分 / len(词元), "每字节", 扣分 / 字节)
        总扣分 += 扣分
        总字节 += 字节
    print("合起来的 BPB", 总扣分 / 总字节)

for 编号, 各行 in [("甲", 模型甲), ("乙", 模型乙)]:
    print(编号)
    出账(各行)`,
  }
}
