// SPDX-License-Identifier: MPL-2.0
import { createSignal, For } from 'solid-js'
import { Select, seq, picks, type Trial } from '../secondKit'
import { capacity, example, fresh, pack, padding, sayings } from '../../content/packets'
import { ambience } from '../../ambience'

const gapAnswers = [2, 4, 6, 8]
const layouts = ['从 0 排到 5', '0 1 2 · 0 1 2', '0 1 2 · 1 2 3']
const zero = example[0]
const next = example[1]
const question = 3 // 睡
const columns = seq(capacity)
const dots = (a: boolean[]) => columns.filter((i) => a[i])
const visible = zero.mask[question]
const kept = next.cells.flatMap((cell, i) => (cell.target === null ? [] : [i]))

function Tray(props: { order: number[]; add: (ids: number[]) => void }) {
  const trays = () => pack(props.order)
  const change = (ids: number[]) => {
    props.add(ids)
    ambience.touch('fillTin', 0.41)
  }
  return (
    <div class="fd-packer">
      <div class="fd-pantry">
        {sayings.map((text, id) => (
          <button
            type="button"
            aria-label={'装入' + text}
            disabled={props.order.includes(id)}
            onClick={() => change([...props.order, id])}
          >
            <b>{text}</b>
            <span>{text.length} 格</span>
          </button>
        ))}
      </div>
      <div class="fd-trays" aria-live="polite">
        <For each={seq(Math.max(2, trays().length))}>
          {(i) => (
            <div class="fd-tray">
              <b>{i + 1}</b>
              {columns.map((j) => (
                <span data-paper={trays()[i]?.cells[j]?.source ?? '-'}>
                  {trays()[i]?.cells[j]?.token ?? '·'}
                </span>
              ))}
            </div>
          )}
        </For>
      </div>
      <div class="fd-counter">
        <span>
          装了 {props.order.length} / 4 条　用去 {trays().length} 盒
        </span>
        <button type="button" disabled={!props.order.length} onClick={() => change(props.order.slice(0, -1))}>
          取出末条
        </button>
      </div>
    </div>
  )
}

function Window(props: { light: (j: number) => boolean; press: (j: number) => void }) {
  return (
    <div class="fd-mask">
      <div class="fd-scene-row" role="group" aria-label="睡能看见的字">
        {zero.cells.map(({ token, position }, j) => (
          <button
            type="button"
            data-front={String(!position)}
            aria-pressed={props.light(j) ? 'true' : 'false'}
            onClick={() => props.press(j)}
          >
            {token}
          </button>
        ))}
      </div>
      <div class="fd-maskchart" aria-hidden="true">
        {zero.cells.map(({ token }, i) => (
          <div data-active={String(i === question)}>
            <b>{token}</b>
            {zero.mask[i].map((can, j) => (
              <span data-lit={String(i === question ? props.light(j) : can)}>
                {(i === question ? props.light(j) : can) ? '●' : '×'}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p class="st-note">
        圆点表示放行，叉号表示挡住。你让「睡」看见了「
        {zero.cells
          .filter((_, j) => props.light(j))
          .map((x) => x.token)
          .join('') || '　'}
        」。
      </p>
    </div>
  )
}

export function packing(): Trial {
  const [order, arrange] = createSignal<number[]>([])
  const [spaces, total] = createSignal(-1)
  const [numbers, enter] = createSignal(-1)
  const read = picks()
  const links = picks()
  return {
    rounds: [
      {
        task: '四行各补到四格，原本要垫几格？再按你选的顺序点纸条，放满两只六格盒。纸条不能拆，整条放不下就开一盒。',
        hint: '四条长度是 2、3、4、3。一共十二格。想想两个三能不能挨着放。',
        view: () => (
          <div class="fd-deck">
            <Tray order={order()} add={arrange} />
            <div>
              <Select label="原本要垫几格" choices={gapAnswers} value={spaces()} set={total} />
              <p class="st-note">
                每字一格。换颜色就换了一条。这里把两条放在一起，训练时还要让它们各读各的。
              </p>
            </div>
          </div>
        ),
        solve: () => {
          arrange(fresh.flat())
          total(gapAnswers.indexOf(padding))
        },
        check: () => {
          if (order().length !== sayings.length) return '四条都装进去。想换个次序，可以取出末条。'
          if (pack(order()).length !== 2) return '用到第三盒了。找两条刚好凑六个字的，挨在一起放。'
          if (gapAnswers[spaces()] !== padding)
            return '四行都补到四个字。早安差两个，太阳饼、出炉了各差一个。'
          return ''
        },
      },
      {
        task: '这一盒是「早安」和「再睡一会」。轮到「睡」向前找线索。点亮它在本句能看的所有字，别漏了自己。',
        hint: '「再」是第二段的起点。把「再」和「睡」点亮，前一句看不见，未来也看不见。',
        view: () => <Window light={read.has} press={read.toggle} />,
        solve: () => read.set(dots(visible)),
        check: () => {
          if (read.items().some((i) => i > question)) return '「睡」右边的答案还没揭晓，先替我盖上。'
          if (read.items().some((i) => i < zero.bounds[1]))
            return '「早安」在另一张纸条上。装进同一盒，也不能让这两个字帮忙。'
          if (!read.has(question)) return '这不是偷偷看答案。读到「睡」，这个字已经知道了，可以看。'
          if (dots(visible).some((i) => !read.has(i))) return '「睡」跟前还有一个字和它在同一张纸条上。'
          return ''
        },
      },
      {
        task: '换一盒。「太阳饼」和「出炉了」各自从零编号。点亮要计分的预测，再排好座位号。没有起止符，每个字只猜本句下一个字。',
        hint: '拿「饼」去猜隔壁的「出」，就把两句话连上了。跳过这一笔，座位号从「出」重新数。',
        view: () => (
          <div>
            <div class="fd-tray fd-recount">
              {next.cells.map(({ token, source }, j) => (
                <span data-paper={source}>
                  <b>{token}</b>
                  <em>
                    {numbers() === -1
                      ? '·'
                      : numbers() === 0
                        ? j
                        : numbers() === 1
                          ? next.cells[j].position
                          : next.cells[j].position + source}
                  </em>
                </span>
              ))}
            </div>
            <div class="fd-links" role="group" aria-label="要计分的预测">
              {next.cells.slice(0, -1).map(({ token }, i) => (
                <button
                  type="button"
                  aria-pressed={links.has(i) ? 'true' : 'false'}
                  onClick={() => links.toggle(i)}
                >
                  {token}→{next.cells[i + 1].token}
                </button>
              ))}
            </div>
            <Select label="座位号" choices={layouts} value={numbers()} set={enter} />
            <p class="st-note">左边的字已经看过了，箭头指向它要猜的字。已选 {links.items().length} 笔。</p>
          </div>
        ),
        solve: () => {
          enter(1)
          links.set(kept)
        },
        check: () => {
          if (links.items().some((i) => !kept.includes(i)))
            return '「饼」是第一条的末字。哪根箭头还要它去猜隔壁的「出」？点暗它。'
          if (kept.some((i) => !links.has(i))) return '每条有三个字。自己读一遍，从头到尾能猜两次。'
          if (numbers() !== 1) return '想想它们分开读时，「太」和「出」分别坐几号。两个开头都得从零数。'
          return ''
        },
      },
    ],
    result: () =>
      '两只盒子装下十二个字，少垫四格。轮到「睡」能看见「再睡」。另一盒两张纸各猜两次，「饼」不用猜「出」。',
    insight:
      '序列打包把几段不同长度的训练样本放到一起。想保持各段独立，需要限制注意力能看见谁，避免跨段计分，并处理好位置编号。少填空位能否提速，还得在真实机器上量。',
    log: '五点钟的太阳　·　这里一字一格，句间没有起止符。用累积长度记录分界，查每个位置能看到哪些字、应该猜哪个字。',
    url: 'https://docs.nvidia.com/nemo/megatron-bridge/latest/training/packed-sequences.html',
    python: () => `# 保留你装盒的次序。每张纸条是独立的一句，不加空格
盒子 = ${JSON.stringify(pack(order().length === 4 && pack(order()).length === 2 ? order() : fresh.flat()).map((row) => row.ids.map((i) => sayings[i])))}
for 纸条 in 盒子:
    边界 = [0]
    for 句 in 纸条:
        边界.append(边界[-1] + len(句))
    字 = "".join(纸条)
    print(纸条, "边界", 边界)
    for 段 in range(len(纸条)):
        起点, 终点 = 边界[段], 边界[段 + 1]
        for i in range(起点, 终点):
            可见 = ""
            for j in range(len(字)):
                if 起点 <= j <= i:
                    可见 += 字[j]
            下个字 = 字[i+1] if i+1 < 终点 else "不计分"
            print(i - 起点, 字[i], "可见", 可见, "猜", 下个字)`,
  }
}
