// SPDX-License-Identifier: MPL-2.0
import { createSignal, onCleanup } from 'solid-js'
import {
  arrange,
  backup,
  bells,
  birds,
  cost,
  chimes,
  footsteps,
  phrase,
  ripples,
  score,
  tide,
} from '../../content/chimes'
import { ambience } from '../../ambience'
import { asset } from '../../media'
import { Select, replace, type Trial } from '../secondKit'

const instruments = ['金燕', '蓝浪', '粉燕', '绿浪']
const beat = ['第一拍', '第二拍', '第三拍', '第四拍']
const answer = arrange(footsteps, birds)
const count = [24, 144, 48, 192]
const tickets = [0, 2, 4]
const lyric = ['原谱', '新增', '合奏']
const equal = (a: number[], b: number[]) => a.every((v, i) => v === b[i])
const names = (row: number[]) => instruments.filter((_, i) => row[i]).join('、') || '休止'
function Table(props: { notes: number[][]; label: string; row?: number }) {
  return (
    <table class="fd-rack" aria-label={props.label}>
      <thead>
        <tr>
          <th scope="col">{props.label}</th>
          {instruments.map((s) => (
            <th scope="col">{s}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {beat.map((name, t) => (
          <tr data-beat={String(t === props.row)}>
            <th scope="row">{name}</th>
            {bells.map((_, j) => (
              <td data-strength={props.notes[t][j]}>{props.notes[t][j]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
function Listen(props: { a: number[]; b: number[] }) {
  let release: (() => void) | undefined
  const [now, set] = createSignal(-1)
  const [mode, change] = createSignal(2)
  const [sound, on] = createSignal(true)
  const music = (i: number) =>
    i === 2 ? arrange(props.a, props.b) : i === 1 ? backup(props.a, props.b) : score
  const sheet = () => music(mode())
  function play(i: number) {
    release?.()
    change(i)
    set(-1)
    release = ambience.audition(chimes, music(i), (k, audible) => {
      set(k)
      on(audible)
    })
  }
  onCleanup(() => release?.())
  return (
    <>
      <Table notes={sheet()} label={lyric[mode()]} row={now()} />
      <div class="fd-trio">
        {['听原谱', '听新增', '听合奏'].map((name, i) => (
          <button type="button" aria-pressed={mode() === i ? 'true' : 'false'} onClick={() => play(i)}>
            {name}
          </button>
        ))}
      </div>
      <p class="st-note" role="status">
        {now() < 0 ? '选一张谱，逐拍试听。' : beat[now()] + '　' + names(sheet()[now()])}
        {sound() ? '' : '　仅显示节拍，试听需开启音效。'}
      </p>
    </>
  )
}
function Composer(props: { a: number[]; b: number[]; next: (i: number) => void; flip: (j: number) => void }) {
  return (
    <div class="fd-editor">
      <div class="fd-instrument">
        <img src={asset('/art/summerchime.webp')} alt="从左往右，金燕、蓝浪、粉燕、绿浪" />
        {instruments.map((name, i) => (
          <button
            type="button"
            aria-label={name}
            aria-pressed={props.b[i] ? 'true' : 'false'}
            onClick={() => {
              ambience.touch(chimes[i], props.b[i] ? 0.34 : 0.81)
              props.flip(i)
            }}
          >
            <span>
              {name} {props.b[i]}
            </span>
          </button>
        ))}
      </div>
      <div class="fd-parts">
        <div class="fd-rhythm">
          {beat.map((name, t) => (
            <button type="button" aria-label={name} onClick={() => props.next(t)}>
              {name} <strong>{props.a[t]}</strong>
            </button>
          ))}
        </div>
        <div class="fd-written">
          {beat.map((name, i) => (
            <div>
              <span>{name}</span>
              <b>{phrase(backup(props.a, props.b)[i])}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export function windbells(): Trial {
  const [a, setA] = createSignal(ripples),
    [b, setB] = createSignal(tide)
  const [sum, setSum] = createSignal(-1)
  const [shape, setShape] = createSignal(-1)
  const [r, setR] = createSignal(-1),
    [train, setTrain] = createSignal(-1),
    [frozen, setFrozen] = createSignal(-1)
  return {
    rounds: [
      {
        task: '把两道浪点暗，换成两只燕子。第二拍各添 1，第四拍各添 2，别的拍子不添。',
        hint: '横着看，只有金和粉要选中。竖着看，轮到你走的两拍是第二、第四。其余两拍，把力气转回零。',
        view: () => (
          <>
            <div class="fd-mixing fd-edit-grid">
              <Composer
                a={a()}
                b={b()}
                flip={(j) => setB(replace(b(), j, 1 - b()[j]))}
                next={(t) => setA(replace(a(), t, (a()[t] + 1) % 3))}
              />
              <div>
                <p class="st-note">横条选风铃。竖条点一下换一档，0、1、2 循环。右边列出每拍要添的数。</p>
                <p class="fd-equation">横条　{phrase(b())}</p>
                <p class="fd-equation">第四拍　{a()[3]} × 横条</p>
              </div>
            </div>
          </>
        ),
        solve: () => {
          setA(footsteps)
          setB(birds)
        },
        check: () => {
          if (!equal(b(), birds))
            return b()[1] || b()[3]
              ? '还有波浪跟着呢。再碰一下，让它歇一歇。'
              : b()[0] || b()[2]
                ? '还有只燕子没跟上。金色的，粉色的，一边一只。'
                : '两只燕子都睡了。点点金的和粉的。'
          if (a()[0] || a()[2]) return '第一拍、第三拍，先让小红自己走。这两格都得是几？'
          if (!equal(a(), footsteps)) return '先跟一小步，再迈一大步。第二拍一份，第四拍两份。'
          return ''
        },
      },
      {
        task: '看看刚才写的伴奏。第四拍，金燕合起来有几份力气？如果只许改两张纸条，能让第二拍只添金燕、第四拍只添粉燕吗？',
        hint: '金燕原来就有二，第四拍又添了二。只用一套纸条，第二拍和第四拍拿到的是同一排数，能变的只有倍数。',
        view: () => (
          <div class="fd-mixing">
            <div>
              <Listen a={a()} b={b()} />
            </div>
            <div>
              <p class="st-note">每格写的是力气。单看新增，再与合奏对照。静音也可以看每拍的数字。</p>
              <Select label="第四拍的金燕" choices={tickets} value={sum()} set={setSum} />
              <Select label="只用这一套" choices={['能', '不能']} value={shape()} set={setShape} />
            </div>
          </div>
        ),
        solve: () => {
          setSum(tickets.indexOf(answer[3][0]))
          setShape(1)
        },
        check: () => {
          if (sum() < 0) return '先看看最下面那一行。金燕那格，原来的和你添的都算。'
          if (tickets[sum()] !== answer[3][0]) return '你自己刚才敲了两份。小红脚底下，原来还有两份。'
          if (shape() < 0) return '想让两拍各添不同的燕子。只写一套，成吗？'
          return shape() === 1 ? '' : '第二拍只添金燕，横条里粉燕那格是零。到了第四拍，你打算用零乘几？'
        },
      },
      {
        task: '再加一套，让两个花样各走各的。换到原模型里，给一张 12 × 12 的矩阵用上两套。只训练两张小表，一共更新几个数？',
        hint: '每套一条竖的、一条横的，各十二个数。两套就把竖条并成两列、横条摞成两行。原矩阵照旧参与计算。',
        view: () => (
          <>
            <div class="fd-papers">
              <div>
                <span>原权重</span>
                <b>12 × 12</b>
              </div>
              <div>
                <span>竖条并排</span>
                <b>12 × {r() < 0 ? '？' : 2 ** r()}</b>
              </div>
              <div>
                <span>横条摞起</span>
                <b>{r() < 0 ? '？' : 2 ** r()} × 12</b>
              </div>
            </div>
            <Select label="中间宽度" choices={[1, 2, 4]} value={r()} set={setR} />
            <Select
              label="原权重"
              choices={['算，也改', '参与计算，保持不变', '不参与计算']}
              value={frozen()}
              set={setFrozen}
            />
            <Select label="要更新的数" choices={count} value={train()} set={setTrain} />
          </>
        ),
        solve: () => {
          setR(1)
          setFrozen(1)
          setTrain(count.indexOf(cost(12, 12, 2)))
        },
        check: () => {
          if (r() !== 1) return '两套。数数竖条并成几列，横条摞成几行。'
          if (frozen() < 0) return '原来的那张谱，合奏时还要不要？'
          if (frozen() !== 1)
            return frozen() === 0
              ? '要改的只有刚添的两张小表。'
              : '合奏里小红的脚步还在。原来的数，算的时候用不用？'
          if (train() < 0) return '两张小表都是一边十二、一边二。一共多少格？'
          const n = count[train()]
          if (n === cost(12, 12, 2)) return ''
          if (n === 24) return '一张十二乘二，另一张二乘十二。两张合起来数。'
          return n === 144
            ? '一百四十四个是冻住的原权重。'
            : '这里还算进了原来的权重。把那一百四十四个划掉呢？'
        },
      },
    ],
    result: () =>
      '两只燕子添进来，最后一拍是 ' +
      phrase(arrange(a(), b())[3]) +
      '。给 12 × 12 的原矩阵加两套，只训练 48 个数。',
    insight:
      'LoRA 保留原来的矩阵 W，给它叠上两张小表的乘积 A × B。中间越窄，可用的独立花样越少。这里缩放取 1。实际训练时，小表里的数可以是负数，也可以有小数。',
    log: '四拍风铃　·　先合一套，再给两拍各挑一只燕子。适配时仍需原模型。这里手工填入数字，演示组合和参数量。',
    url: 'https://arxiv.org/abs/2106.09685',
    python: () => `# 每一行是一拍，列为金、蓝、粉、绿
原谱 = ${JSON.stringify(score)}

def 合奏(竖表, 横表):
    for i in range(4):
        这一拍 = []
        for j in range(4):
            添 = 0
            for k in range(len(横表)):
                添 += 竖表[i][k] * 横表[k][j]
            这一拍.append(原谱[i][j] + 添)
        print(这一拍)

print("两只燕子一起走")
合奏(${JSON.stringify(a().map((x) => [x]))}, [${phrase(b())}])
print("两拍各添一只")
合奏([[0,0],[1,0],[0,0],[0,2]],
     [[1,0,0,0],[0,0,1,0]])

print("改 12 × 12 的矩阵，用两套", 12 * 2 + 2 * 12)`,
  }
}
