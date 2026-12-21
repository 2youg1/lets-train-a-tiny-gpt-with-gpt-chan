// SPDX-License-Identifier: MPL-2.0
import { createSignal } from 'solid-js'
import { picks, Select, seq, replace, type Trial } from '../secondKit'
import {
  actions,
  add,
  drawing,
  afterNap,
  suffixes,
  eveningDraw,
  firstSerial,
  nextSerial,
  newSerial,
} from '../../content/lottery'
import { ambience } from '../../ambience'

const slips = drawing.q.flatMap((n, i) => seq(n).map((j) => ({ word: i, n: j + 1 })))
const ids = seq(slips.length)
const marked = ids.filter((i) => drawing.accept(slips[i].word, slips[i].n))
const count = (selected: number[]) =>
  actions.map((_, j) => selected.filter((i) => slips[i].word === j).length)
const fresh = ['觉接着用', '觉也得重写', '补到后再接觉']
const replacement = suffixes[afterNap.replace(newSerial)]

export function redraw(): Trial {
  const kept = picks()
  const [take, setTake] = createSignal([0, 0, 0, 0])
  const [accept, first] = createSignal(-1)
  const [reply, second] = createSignal(-1)
  const [rest, finish] = createSignal(-1)
  const amount = () => add(take())
  const redistribute = (i: number, d: number) => {
    const n = take()[i] + d
    if (n < 0 || amount() + d > drawing.missing) return
    setTake(replace(take(), i, n))
    ambience.touch('nib', 0.2)
  }
  const held = (i: number) => count(kept.items())[i]
  const bad = () => actions.findIndex((_, i) => held(i) !== drawing.keep[i])
  return {
    rounds: [
      {
        task: '草稿和目标各十张。点选能直接收下的草稿签，每个字尽量多留，别超过目标。相同的签任选。',
        hint: '逐个字比张数。「睡」有六张，目标只要两张。没有「跳」的草稿签，可以留几张？',
        view: () => (
          <div>
            <div class="fd-lots" role="group" aria-label="直接收下的草稿签">
              {actions.map((w, j) => (
                <div class="fd-slipbox">
                  <b>{w}</b>
                  <small>目标 {drawing.p[j]}</small>
                  <div>
                    {ids
                      .filter((i) => slips[i].word === j)
                      .map((i) => (
                        <button
                          type="button"
                          aria-label={w + '签' + slips[i].n}
                          aria-pressed={kept.has(i) ? 'true' : 'false'}
                          onClick={() => {
                            kept.toggle(i)
                            ambience.touch('nib', 0.2)
                          }}
                        >
                          {kept.has(i) ? '✓' : w}
                        </button>
                      ))}
                    {!drawing.q[j] && <span>没有签</span>}
                  </div>
                  <strong>收 {held(j)}</strong>
                </div>
              ))}
            </div>
            <p class="fd-notice" aria-live="polite">
              收下 <b>{kept.items().length}</b> 张　退回 <b>{slips.length - kept.items().length}</b> 张
            </p>
            <p class="st-note">
              十张签，摸到哪张都一样可能。抽到「睡」时，按你的分法，收下的机会是 {held(1)} / {drawing.q[1]}。
            </p>
          </div>
        ),
        solve: () => kept.set(marked),
        check: () => {
          const i = bad()
          if (i < 0) return ''
          if (held(i) > drawing.p[i]) return '「' + actions[i] + '」收得多了。多收的份，重抽可没法扣掉。'
          return '「' + actions[i] + '」还能留。先找两边都有的份。'
        },
      },
      {
        task: '抽中四张退签里的任意一张，都要重抽一次。用加减号配一筒四张的新签，把每个字缺的份补齐。',
        hint: '「跳」从没出现在草稿里。它需要两份，全部从新签里出。四张里有两张，就给了它一半的重抽机会。',
        view: () => (
          <div>
            <div class="fd-fill" role="group" aria-label="重抽的时候用哪些签">
              <div>
                <span>字</span>
                <span>已收</span>
                <span>加进新筒</span>
                <span>合计</span>
                <span>目标</span>
              </div>
              {actions.map((w, i) => (
                <div data-equal={String(drawing.keep[i] + take()[i] === drawing.p[i])}>
                  <b>{w}</b>
                  <span>{drawing.keep[i]}</span>
                  <div>
                    <button
                      type="button"
                      disabled={!take()[i]}
                      aria-label={'少一张' + w}
                      onClick={() => redistribute(i, -1)}
                    >
                      −
                    </button>
                    <b>{take()[i]}</b>
                    <button
                      type="button"
                      disabled={amount() === drawing.missing}
                      aria-label={'多一张' + w}
                      onClick={() => redistribute(i, 1)}
                    >
                      ＋
                    </button>
                  </div>
                  <strong>{drawing.keep[i] + take()[i]}</strong>
                  <span>{drawing.p[i]}</span>
                </div>
              ))}
            </div>
            <p class="fd-notice" aria-live="polite">
              新筒 <b>{amount()} / 4</b>　
              {amount() === 4 ? '重抽时每张各占四分之一' : '还差 ' + (4 - amount()) + ' 张'}
            </p>
            <p class="st-note">十份里四份要重抽。新筒里一张占四分之一，摊回全部就占一成。</p>
          </div>
        ),
        solve: () => setTake(drawing.spare),
        check: () => {
          if (take()[1]) return '「睡」已经够了。再放到重抽的签筒里，机会就多给了。'
          const i = take().findIndex((n, j) => n > drawing.spare[j])
          if (i >= 0) return '「' + actions[i] + '」分多了。看右边两栏，合计要等于目标。'
          const gap = take().findIndex((n, j) => n < drawing.spare[j])
          if (gap >= 0)
            return (
              '四份都要有去处。「' + actions[gap] + '」还差 ' + (drawing.spare[gap] - take()[gap]) + ' 张。'
            )
          return ''
        },
      },
      {
        task: '另抽一回，草稿写了「睡一觉」。同字的签从一编号，这次小号优先收。查到头一张退签就停下重抽。',
        hint: '看「睡」的二号签能不能排进前两张。再看「一」的五号能不能排进前四张。重抽时，按「了、一、到」的顺序，只给缺的份重新编号。',
        view: () => (
          <div class="fd-deck fd-proof">
            <div class="fd-notice">
              <strong>下面，请小红给大家……</strong>
              <p>
                「睡」有六张，收前两张。抽中第 <b>{firstSerial}</b> 张。
              </p>
              <Select label="睡" choices={['要重抽', '收下']} value={accept()} set={first} />
              <p>
                接着「睡」往下读。「一」抽中七张里的第 <b>{nextSerial}</b> 张。
              </p>
            </div>
            <div>
              <div class="fd-words">
                <div>
                  <span>字</span>
                  <span>草稿</span>
                  <span>目标</span>
                </div>
                {suffixes.map((w, i) => (
                  <div>
                    <b>{w}</b>
                    <span>{afterNap.q[i]}</span>
                    <span>{afterNap.p[i]}</span>
                  </div>
                ))}
              </div>
              <p class="st-note">
                要是得重抽，只把目标多出的签按表从上往下排。这次抽到新筒第 {newSerial} 张。
              </p>
              <Select label="第二个字" choices={suffixes} value={reply()} set={second} />
              <Select label="原来后面的「觉」" choices={fresh} value={rest()} set={finish} />
            </div>
          </div>
        ),
        solve: () => {
          first(1)
          second(suffixes.indexOf(replacement))
          finish(1)
        },
        check: () => {
          if (accept() !== 1) return '「睡」的第二张恰好还在能收的两张之内。'
          if (reply() === 1) return '这张「一」排第五。只收前四张，它得让位了。'
          if (reply() !== suffixes.indexOf(replacement))
            return '「了」差一张，「一」不缺，「到」差两张。把这三张新签从一开始数。'
          if (rest() !== 1) return '写「觉」时，前面还是「睡一」。现在前面变了，后头得重写。'
          return ''
        },
      },
    ],
    result: () =>
      '十份里留下六份。重抽的四份给游、唱各一份，跳两份。第二个字换过了，这次先写「' + eveningDraw + '」。',
    insight:
      '这样抽，下一个字的概率和直接用目标模型抽一样。具体抽出哪句话仍可能不同。全收时，如果还能继续，目标模型也可以多抽一个词元。省不省时间，要连打草稿和验稿都算进去。',
    log: '第四觉　·　每个字尽量配对。没配上的草稿签换掉，只从目标多出来的签里抽。第一处改变之后的草稿作废。',
    url: 'https://proceedings.mlr.press/v202/leviathan23a.html',
    python: () => `# 数清每一种抽法，让相同的字尽量配对。
草稿 = [${drawing.q.join(', ')}]
目标 = [${drawing.p.join(', ')}]
字 = "游睡唱跳"
收下 = []
新签 = []
for i in range(len(字)):
    张数 = min(草稿[i], 目标[i])
    收下.append(张数)
    for 次 in range(目标[i] - 张数):
        新签.append(字[i])
print("收下", 收下, "重抽用", 新签)
# 穷举十张草稿签和一次独立重抽。已收的字不受第二次抽签影响。
结果 = [0, 0, 0, 0]
for i in range(len(字)):
    for 号 in range(1, 草稿[i] + 1):
        if 号 <= 收下[i]:
            结果[i] += max(1, len(新签))
        else:
            for 替换 in 新签:
                结果[字.index(替换)] += 1
for i in range(len(字)):
    print(字[i], 结果[i], "/", sum(结果))
    assert 结果[i] * sum(目标) == 目标[i] * sum(结果)
# 已经收下「睡」，只看它后面的字
下一字 = "了一到"
草稿 = [${afterNap.q.join(', ')}]
目标 = [${afterNap.p.join(', ')}]
新签 = []
for i in range(len(下一字)):
    for 次 in range(max(目标[i] - 草稿[i], 0)):
        新签.append(下一字[i])
# 草稿抽到「一」的第五张。若没收下，重抽得到第二张
if ${nextSerial} > 目标[1]:
    print("睡" + 新签[${newSerial} - 1], "…… 后面重写")`,
  }
}
