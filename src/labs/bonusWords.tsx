// SPDX-License-Identifier: MPL-2.0
import { asset } from '../media'
import { createSignal, For, Show } from 'solid-js'
import type { SideStory, Feedback } from './bonus'

export { stack } from './stackLetter'

const nodes = [
  { path: '', x: 10, y: 50, word: false },
  { path: '雨', x: 30, y: 33, word: true },
  { path: '茶', x: 30, y: 82, word: true },
  { path: '雨夜', x: 50, y: 17, word: true },
  { path: '雨天', x: 50, y: 50, word: true },
  { path: '茶馆', x: 50, y: 82, word: true },
  { path: '雨夜茶', x: 70, y: 17, word: false },
  { path: '雨夜茶会', x: 90, y: 17, word: true },
]
const parent = (path: string) => nodes.find(node => node.path === path.slice(0, -1))!
const asWord = (path: string) => nodes.some(node => node.path === path && node.word)
const longest = (letters: string) => nodes.reduce((best, node) =>
  node.word && letters.startsWith(node.path) && node.path.length > best.length ? node.path : best, '')

export function trie(say: Feedback): SideStory {
  const phrase = '雨夜茶馆'
  const [words, setWords] = createSignal<string[]>([])
  const [trace, setTrace] = createSignal('')
  const rest = () => phrase.slice(words().join('').length)
  const target = () => longest(rest())
  function choose(path: string) {
    if (path === '' || path === trace().slice(0, -1)) {
      setTrace(path)
      return say(path ? '退回一个字。这里有完整词的标记吗？' : '回到树根了。')
    }
    if (path.slice(0, -1) !== trace()) return say('顺着线走，每次只到下一层。想从头走就点「根」。')
    if (!rest().startsWith(path)) return say('这条路存在，但和还没切的文字对不上。看看纸条上的下一个字。')
    setTrace(path)
    if (!asWord(path)) say('这里没有金色圆点。它是更长的词的开头，但不能在这里切开。')
    else say('这个词确实在词表里。先看看有没有更长、也符合纸条的完整词。')
  }
  function commit() {
    if (!asWord(trace())) return say('只有金色圆点才是词尾。可以往回退一格，或沿线继续。')
    if (trace() !== target()) return say('这个词能用，但这次要求尽量取长。试试再往下走。')
    setWords(old => [...old, trace()])
    setTrace('')
    say('收下这个词。剩下的字要从树根重新找。')
  }
  function demo() {
    if (trace() === target()) commit()
    else if (!target().startsWith(trace())) choose(trace().slice(0, -1))
    else choose(target().slice(0, trace().length + 1))
  }
  return {
    opening: '看好票背面。约的是茶馆，别走到茶会去了。',
    purpose: '从根逐字走。金点是词尾，收下能对上的最长词，再回到根。',
    board: () => <div class="bonus-pair">
      <div class="bonus-tree" role="group" aria-label="前缀树"
        style={{ '--tree': 'url("' + asset('/art/camphortree.webp') + '")' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {nodes.slice(1).map(n => <line x1={parent(n.path).x} y1={parent(n.path).y}
            x2={n.x} y2={n.y} class={trace().startsWith(n.path) ? 'bonus-lit' : ''}/>)}
        </svg>
        {nodes.map(node => <button type="button" aria-label={node.path || '根'}
          class={node.word ? 'bonus-word' : ''} onClick={() => choose(node.path)}
          data-lit={String(trace().startsWith(node.path))}
          data-here={String(trace() === node.path)}
          aria-description={node.word ? '金点，完整词' : '不是词尾'}
          style={{ left: node.x + '%', top: node.y + '%' }}>{node.path.at(-1) ?? '根'}</button>)}
      </div>
      <div class="bonus-side">
        <p class="tea-ticket">纸条　<em>{words().join(' / ')}</em> <strong>{rest()}</strong></p>
        <p class="tea-route" role="status">路径　{trace() || '根'}<small>{trace() ? asWord(trace()) ? ' · 完整词' : ' · 仅是开头' : ''}</small></p>
        <div class="fl-row">
          <button type="button" disabled={!trace()} onClick={() => choose(trace().slice(0, -1))}>退一格</button>
          <button type="button" disabled={!trace()} onClick={commit}>收下这个词</button>
        </div>
      </div>
    </div>,
    hint: () => trace() === target() ? '可以收下「' + trace() + '」了。再往前就没有更长的完整匹配。'
      : !target().startsWith(trace()) ? '「雨夜茶」后面只有「会」，纸条上却是「馆」。退回上一个完整词。'
      : '从当前节点沿线找到「' + rest()[trace().length] + '」。',
    demo, solved: () => rest().length === 0,
    answer: '雨夜 / 茶馆。沿树找过的最长路径，未必是最长完整词。',
    lesson: '前缀树让「雨」「雨夜」「雨天」共用开头。沿路记住最近一次经过的词尾，遇到走不通的地方就知道切在哪里。这里练的是最长前缀匹配。实际分词器还可能按合并规则或概率切分。',
    ending: '店家说只剩靠窗的位子。……嗯，其实是我提前订的。',
    code: `root = {}
for word in ["雨", "雨夜", "雨天", "雨夜茶会", "茶", "茶馆"]:
    node = root
    for char in word:
        node = node.setdefault(char, {})
    node[None] = True  # 标记一个完整词

text = "雨夜茶馆"
while text:
    node = root
    cut = 0
    for i, char in enumerate(text):
        if char not in node:
            break
        node = node[char]
        if None in node:
            cut = i + 1
    cut = cut or 1  # 没有匹配时，退回单字
    print(text[:cut])
    text = text[cut:]`,
  }
}

const slips = [
  { id: 7, word: '雨' }, { id: 8, word: '雾' }, { id: 3, word: '茶' },
  { id: 6, word: '夜' }, { id: 11, word: '星' },
]
export function hash(say: Feedback): SideStory {
  const [count, setCount] = createSignal(0)
  const [phase, setPhase] = createSignal(0)
  const [position, setPosition] = createSignal(0)
  const key = () => phase() === 1 ? 11 : 15
  const chain = (index: number) => slips.slice(0, count()).filter(s => s.id % 4 === index)
  const cabinet: HTMLButtonElement[] = []
  function keyToDrawer(e: KeyboardEvent) {
    if (phase() || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || !/^[0-3]$/.test(e.key)) return
    e.preventDefault()
    cabinet[+e.key].focus()
    cabinet[+e.key].click()
  }
  function store(index: number) {
    if (phase() !== 0) return say('抽屉已经装好了。请点里面的卡片，把编号和查询的编号逐一比较。')
    const item = slips[count()]
    const slot = item.id % 4
    if (slot !== index) return say(item.id + ' 除以 4，商是 ' + Math.floor(item.id / 4) + '。还剩多少？')
    const collision = chain(index).length > 0
    setCount(count() + 1)
    if (count() + 1 === slips.length) {
      setPhase(1)
      say('抽屉里有不止一张卡。查询时，从对应那排的第一张开始点。')
    } else say(collision ? '撞上已有卡片了。把新卡挂在链尾，原来的也要留下。' : '收好了。下一张。')
  }
  function inspect(index: number, i: number) {
    if (phase() === 0) return store(index)
    if (index !== key() % 4) return say('先求余数。余数相同才会放进同一个抽屉。')
    if (i !== position()) return say('链表只能沿着链接走。按从左到右的顺序，点第一张还没翻过的卡片。')
    if (chain(index)[i].id === key()) {
      setPhase(2)
      setPosition(0)
      say('11 号对应「星」。现在换 15 号，同一个抽屉。它也在吗？')
    } else {
      setPosition(i + 1)
      say('编号不同。再看看下一张。如果整条链都翻完了，就可以报告缺失。')
    }
  }
  function absent() {
    if (phase() !== 2 || position() !== chain(key() % 4).length)
      return say('还有未比较的卡片。要查完整条对应的链，才知道有没有。')
    setPhase(3)
  }
  return {
    opening: '五张卡，四个抽屉。写着「茶」的那张别弄丢了。',
    purpose: '编号除以 4，按余数存入抽屉。撞号就接到末尾，找卡时沿链翻。',
    board: () => <div class="card-cabinet" onKeyDown={keyToDrawer}
      style={{ '--wood': 'url("' + asset('/art/writetop.webp') + '")' }}>
      <div class="fl-pair" role="status">
        <Show when={phase() === 0} fallback={<strong>查询编号　{key()}　·　按顺序翻卡</strong>}>
          <strong>存入　{slips[count()]?.word}　#{slips[count()]?.id}</strong>
        </Show>
        <small>已收 {count()} / {slips.length}　·　编号 % 4</small>
      </div>
      {[0, 1, 2, 3].map(i => <div class="bonus-drawer" data-count={chain(i).length}>
        <button type="button" aria-keyshortcuts={String(i)} ref={el => { cabinet[i] = el }} onClick={() => store(i)}>抽屉 {i}</button>
        <For each={chain(i)} fallback={<small>空</small>}>{(item, j) =>
          <button type="button" onClick={() => inspect(i, j())}
            data-last={String(!phase() && item === slips[count()-1])}
            data-checked={String(phase() > 0 && key() % 4 === i && j() < position())}>
            {item.id} · {item.word}
          </button>
        }</For>
      </div>)}
      <Show when={phase() > 0}>
        <button type="button" class="absent-slip" onClick={absent}>这条链里没有 {key()} 号</button>
      </Show>
    </div>,
    hint: () => !phase() ? '算出的余数是 ' + slips[count()].id % 4 + '。即使已有卡片也放在这里。'
      : position() < chain(key() % 4).length ? '第 3 号抽屉，沿链点第 ' + (position() + 1) + ' 张卡片。'
      : '都比过了。可以报告这张卡不在链里。',
    demo: () => !phase() ? store(slips[count()].id % 4)
      : position() < chain(key() % 4).length ? inspect(key() % 4, position()) : absent(),
    solved: () => phase() === 3,
    answer: '11 号是「星」，15 号缺失。余数相同的卡片也要核对原编号。',
    lesson: '这种哈希表用链式存储处理冲突。先算桶号，再比对键。分布均匀且负载合适时，平均查找成本可接近常数。如果全挤在一个桶里，就可能逐个查遍。现实中词表常用字典查编号，具体实现未必采用链式存储。',
    ending: '茶没丢，星星也找到了。还有一格空着……给你明天带来的新词。',
    code: `buckets = [[] for i in range(4)]
cards = [(7, "雨"), (8, "雾"), (3, "茶"), (6, "夜"), (11, "星")]
for key, word in cards:
    buckets[key % 4].append((key, word))

def find(wanted):
    for key, word in buckets[wanted % 4]:
        if key == wanted:
            return word
    return "未找到"

print(find(11))
print(find(15))`,
  }
}
