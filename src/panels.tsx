// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
import { createRoot, createSignal, For, Show, Switch, Match, createEffect } from 'solid-js'
import { Atlas, Recap, type Coach } from './Learning'
import { openedLedger } from './content/replays'
import { foundTitles } from './content/lost/cards'
import { pointer } from './content/help'
import type { Answer, Help } from './study'
import { Credits } from './Credits'
import { Walk } from './Walk'
import { RecordArchive } from './RecordArchive'
import { CodeSheet } from './CodeSheet'
import { FontPicker } from './FontSettings'
import { fontDefaults } from './fonts'
import { TimePage } from './TimePage'
import type { Stopwatch } from './readingTime'
import { Postcard, Transfer, type Transfers } from './Transfer'
import { PaperReader } from './PaperReader'
import type { Copy } from './content/largePrint'
import { Gallery } from './Gallery'
import { FilmGallery } from './Screening'
import type { Film } from './cinema'
import { MusicRoom } from './MusicRoom'
import { Icon } from './icons'
import { History, ReturnPoint } from './History'
import { ReadingSample } from './ReadingSample'
import { Studio } from './Studio'
import {
  pageInfo,
  chapters,
  volumes,
  volume,
  number,
  section,
  experiments,
  route,
  cue,
  say,
  plates,
  type Mark,
  type Slot,
  type Journal,
  type NumericPreference,
  type TogglePreference,
} from './book'
import { FirstLab, firstTitles } from './labs/first'
import { SecondLab, secondTitles } from './labs/second'
import { BonusLab, bonusTitles } from './labs/bonus'
import { TodayLab, todayTitles } from './labs/today'
import { Glossary } from './Glossary'
import './panels.css'

const names = {
  menu: '天文台',
  paper: '纸上笔记',
  new: '新的夜晚',
  interval: '上篇 · 完',
  prefs: '系统设置',
  chapters: '章节选择',
  log: '对话回看',
  lab: '实验',
  library: '自由研究',
  extra: '特别鉴赏',
  load: '读取进度',
  save: '保存进度',
  quickLoad: '快速读档',
}
export type Pane = keyof typeof names | ''
export type LabState = { id: string; from: '' | 'library'; term?: string }
export const extraLab = (id: string) => !!(bonusTitles[id] || todayTitles[id])
export const titles: Record<string, string> = {
  ...firstTitles,
  ...secondTitles,
  ...bonusTitles,
  ...todayTitles,
  ...foundTitles,
}
const pad = (n: number) => String(n).padStart(2, '0')
type Props = {
  page: Exclude<Pane, ''>
  clock: Stopwatch
  sheet?: Worksheet
  studyDraft?: string
  resumeStudy: () => void
  confirm: () => void
  journal: Journal
  lab: LabState
  open: (p: Pane) => void
  close: () => void
  showLab: (id: string, from: LabState['from'], term?: string) => void
  currentMark?: Mark
  paperCopy?: Copy
  answer: Answer
  home: () => void
  jump: (c: number, lap?: 1 | 2, carry?: boolean, i?: number) => void
  restore: (s: Slot) => void
  record: (i: number | 'quick') => void
  query: string
  setQuery: (q: string) => void
  log: Mark[]
  rewind: (i: number) => void
  backup: () => void
  damaged?: string | null
  recover: Transfers['recover']
  nextVolume: () => void
  part: number
  setPart: (n: number) => void
  shelf: number
  setShelf: (n: number) => void
  favorite: (key: string) => void
  image: string
  setImage: (key: string) => void
  watch: (film: Film) => void
  album: number
  setAlbum: (n: number) => void
  pref: (next: Partial<Journal['prefs']>) => void
  engine: string
  music: (i: number) => void
  song: number
}
function Tabs(p: { select: (n: number) => void; active: number; items: string[] }) {
  return (
    <nav class="tabs">
      <For each={p.items}>
        {(name, i) => (
          <button aria-pressed={i() === p.active ? 'true' : 'false'} onClick={() => p.select(i())}>
            {name}
          </button>
        )}
      </For>
    </nav>
  )
}
const shortcuts = [
  ['标题页续读', 'R'],
  ['继续阅读', '空格 / Enter / → / Page Down'],
  ['选择答复', '1 / 2 / 3'],
  ['回到前一句', '←'],
  ['撤销连续回退', 'End'],
  ['对话回看', 'B / ↑ / Page Up'],
  ['隐藏或恢复会话栏', 'H'],
  ['自动播放', 'A'],
  ['按住快进', 'Ctrl'],
  ['切换快进', 'K'],
  ['存档 / 读档', 'S / L'],
  ['快速存档 / 快速读档', 'Q / W'],
  ['术语 / 放大纸面', 'D / Z'],
  ['静音 / 全屏', 'M / F'],
  ['设置 / 菜单或返回', 'C / Esc'],
  ['实验提示', 'H'],
  ['实验检查或确认', 'Ctrl + Enter / ⌘ + Enter'],
]

function Settings(p: Props) {
  const config = () => p.journal.prefs
  const [page, setPage] = createSignal(0)
  let settings!: HTMLDivElement
  function focusBackup() {
    const area = settings.querySelector<HTMLElement>('.exchange')
    area?.focus({ preventScroll: true })
    area?.scrollIntoView({ block: 'nearest' })
  }
  createEffect(page, (n) => {
    if (n === 4) focusBackup()
  })
  function select(n: number) {
    if (n === 4 && page() === n) focusBackup()
    else setPage(n)
  }
  function slider(
    key: NumericPreference,
    label: string,
    min: number,
    max: number,
    step: number,
    unit: string,
  ) {
    return (
      <label>
        <span>{label}</span>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={config()[key]}
          aria-valuetext={key === 'speed' && config()[key] === 100 ? '即时' : config()[key] + unit}
          style={{ '--filled': ((config()[key] - min) / (max - min)) * 100 + '%' }}
          onInput={(e) =>
            p.pref({ [key]: Number(e.currentTarget.value), ...(key === 'volume' ? { muted: false } : {}) })
          }
        />
        <output>{key === 'speed' && config()[key] === 100 ? '即时' : config()[key] + unit}</output>
      </label>
    )
  }
  function toggle(key: TogglePreference, name: string) {
    return (
      <button
        role="switch"
        aria-checked={config()[key] ? 'true' : 'false'}
        onClick={() => p.pref({ [key]: !config()[key] })}
      >
        {name}
        <i />
      </button>
    )
  }
  return (
    <div class="settings" ref={settings}>
      <Tabs items={['常规', '字体与排版', '声音', '操作', '存档与备份']} active={page()} select={select} />
      <Switch>
        <Match when={page() === 0}>
          {slider('speed', '文字速度', 10, 100, 1, ' 字/秒')}
          {slider('autoDelay', '自动停留', 1, 8, 0.5, ' 秒')}
          {slider('dialogueOpacity', '会话栏不透明度', 65, 100, 1, '%')}
          {slider('panelOpacity', '菜单不透明度', 65, 100, 1, '%')}
          {slider('artBrightness', '插画亮度', 50, 100, 1, '%')}
          <ReadingSample prefs={config()} mark={p.currentMark} />
          <section>
            {toggle('pauses', '标点停顿')}
            {toggle('resumeAuto', '作答后续播')}
            {toggle('fx', '动态演出')}
            {toggle('movies', '剧情短片')}
          </section>
          <p>长句会多停一会儿。关闭「作答后续播」，选完答复或完成实验后会停在下一句。</p>
          <p>插画亮度只影响阅读，按 H 看原图。进度保存在当前浏览器。　·　{config().fx ? p.engine : '静态插画'}</p>
        </Match>
        <Match when={page() === 1}>
          <FontPicker prefs={config()} change={p.pref} />
          {slider('size', '对白大小', 85, 135, 5, '%')}
          {slider('codeSize', '代码字号', 12, 24, 1, ' px')}
          {slider('codeLeading', '代码行高', 1.3, 2.2, 0.1, ' 倍')}
          <section>
            {toggle('ligatures', '编程连字')}
            <button class="font-action" onClick={() => p.pref(fontDefaults)}>恢复默认字体与排版</button>
          </section>
          <div class="font-sample" aria-label="实时预览">
            <blockquote class="dialogue-sample" style={{ '--font-factor': String(config().size / 100) }}>
              「明天，记得带伞。还有，别把 Transformer 的笔记落在车上。」
            </blockquote>
            <CodeSheet preview source={`def train(model, inputs):
    loss = model(inputs)  # 计算损失
    return loss
# 0O  1lI  !=  >=  ->  中文 ABC`} />
          </div>
        </Match>
        <Match when={page() === 2}>
          {slider('volume', '总音量', 0, 100, 1, '%')}
          {slider('score', '配乐', 0, 100, 1, '%')}
          {slider('room', '环境声', 0, 100, 1, '%')}
          {slider('cues', '动作与提示', 0, 100, 1, '%')}
          {slider('uiVolume', '界面音效', 0, 100, 1, '%')}
          <section>
            {toggle('muted', '静音')}
            {toggle('sounds', '动作与提示音')}
            {toggle('hoverSounds', '悬停提示')}
          </section>
          <p>界面音效跟随「动作与提示」音量。关闭悬停提示后，按下和松开的声音仍会保留。</p>
        </Match>
        <Match when={page() === 3}>
          <section class="reading-switches">
            {toggle('wheel', '滚轮翻页')}
            {toggle('swipes', '触屏手势')}
            {toggle('rightClickMenu', '右键打开菜单')}
            {toggle('skipUnread', '快进未读')}
          </section>
          <p>
            {config().wheel ? '滚轮向上回看，向下推进。' : ''}
            {config().swipes ? '在剧情画面上滑回看，下滑隐藏会话栏。' : ''}
            右键{config().rightClickMenu ? '打开菜单' : '隐藏会话栏'}，隐藏后轻触画面即可恢复。
            {config().skipUnread ? '快进包含未读对白。' : '仅快进已读对白。'}遇到选择或实验就停下。
          </p>
          <dl class="shortcut-list" aria-label="剧情快捷键">
            <For each={shortcuts}>{([action, keys]) => (
              <div><dt>{action}</dt><dd>{keys.split(' / ').map((key) => <kbd>{key}</kbd>)}</dd></div>
            )}</For>
          </dl>
          <p>按 ↓ 选中第一项，再用 ↑ ↓ 移动，回车确认。带勾的是选过的答复。回看时可用 Page Up 和 Page Down 翻页。</p>
          <p>点画面可暂停自动播放或快进。回退后按 End 可返回原处。Q 会覆盖独立快速档，W 需再次确认。纸面出现放大图标时可按 Z。</p>
        </Match>
        <Match when={page() === 4}>
          <Transfer {...p} settings />
          <TimePage clock={p.clock} />
        </Match>
      </Switch>
    </div>
  )
}
function Library(p: Props) {
  const books = () =>
    Object.fromEntries(Object.entries(p.journal.codes).map(([id, code]) => [titles[id] || id, code]))
  function group(title: string, ids: string[]) {
    return (
      <section>
        <h3>{title}</h3>
        <div class="trial-grid">
          <For each={ids}>
            {(id) => (
              <button onClick={() => p.showLab(id, 'library')}>
                <Icon name={p.journal.codes[id] ? 'check' : 'lab'} />
                {titles[id]}
                <Icon name="next" />
              </button>
            )}
          </For>
        </div>
      </section>
    )
  }
  return (
    <>
      <Tabs
        items={['上篇', '下篇', '番外', 'Python 练习本', '术语', '复习星图', '蓝皮夹']}
        active={p.shelf}
        select={p.setShelf}
      />
      <Show when={p.studyDraft && p.shelf < 3}>
        <button class="resume-lab" onClick={p.resumeStudy}>
          <Icon name="play" />接着做 <span>{titles[p.studyDraft!]}</span>
        </button>
      </Show>
      <Switch>
        <Match when={p.shelf === 6}>
          <RecordArchive titles={titles} open={(id) => p.showLab(id, 'library')} />
        </Match>
        <Match when={p.shelf === 5}>
          <Atlas
            journal={p.journal}
            answer={p.answer}
            open={(id) => p.showLab(id, 'library')}
            last={p.lab.id}
          />
        </Match>
        <Match when={p.shelf === 3}>
          <Studio codes={books()} trainingNote={p.journal.codes.train} journal={p.journal} />
        </Match>
        <Match when={p.shelf === 4}>
          <Glossary
            mark={p.currentMark}
            query={p.query}
            setQuery={p.setQuery}
            titles={titles}
            back={p.lab.term}
            open={(id, term) => p.showLab(id, 'library', term)}
          />
        </Match>
        <Match when={p.shelf < 3}>
          <div class="experiment-list">
            <p>
              已收录 {Object.keys(p.journal.codes).length} / {Object.keys(titles).length}　·　随时重做实验，在
              Python 练习本里查看手账。
            </p>
            <Show when={p.shelf === 2}>
              {group('白龙的抽屉　·　数据结构小剧场', Object.keys(bonusTitles))}
              {group('星见来信　·　今天的语言模型', Object.keys(todayTitles))}
            </Show>
            <For each={chapters}>
              {(ch, i) => (
                <Show when={volume(i()) === p.shelf}>
                  {group(number(i()) + '　' + ch.title, experiments(i()))}
                </Show>
              )}
            </For>
          </div>
        </Match>
      </Switch>
    </>
  )
}
function Extras(p: Props) {
  return (
    <>
      <div inert={!!p.image}>
        <Tabs items={['音乐鉴赏', '回忆画廊', '特殊 CG', '制作与许可']} active={p.album} select={p.setAlbum} />
      </div>
      <Show when={p.album === 0}>
        <MusicRoom {...p} />
      </Show>
      <Show when={p.album === 1}>
        <Gallery {...p} />
      </Show>
      <Show when={p.album === 2}>
        <FilmGallery journal={p.journal} watch={p.watch} />
      </Show>
      <Show when={p.album === 3}>
        <Credits />
      </Show>
    </>
  )
}
function Picker(p: Props) {
  const [confirm, setConfirm] = createSignal<number | 'quick'>()
  function row(slot: Slot | null, i: number | 'quick' | 'auto') {
    const place = slot && pageInfo(slot.mark)
    return (
      <button
        class="slot"
        data-slot={i}
        disabled={p.page === 'load' && !slot}
        onClick={() => {
          if (p.page === 'load' && slot) p.restore(slot)
          else if (i === 'auto') return
          else if (slot && confirm() !== i) setConfirm(i)
          else {
            setConfirm(undefined)
            p.record(i)
          }
        }}
      >
        <span>{i === 'auto' ? '自动' : i === 'quick' ? '快速' : pad(i + 1)}</span>
        {slot && place ? (
          <>
            <img alt="" src={asset('/thumb/' + cue(slot.mark).art + '.webp')} />
            <div>
              <b>
                {place.section}　{place.title}
              </b>
              <p>{say(slot.mark).text}</p>
              <small>
                <span>
                  {slot.mark.lap === 2 ? '重逢' : '初见'} · 第 {place.line} 句　
                </span>
                {new Date(slot.time).toLocaleString('zh-CN', { hour12: false })}
              </small>
            </div>
          </>
        ) : (
          <span>空白存档</span>
        )}
        <Show when={p.page === 'save' && slot && confirm() === i}>
          <strong>再点一次确认覆盖</strong>
        </Show>
      </button>
    )
  }
  return (
    <Transfer {...p}>
      <Show when={p.page === 'load' && !p.journal.auto && !p.journal.quick && !p.journal.saves.some(Boolean)}>
        <p class="intro">还没有存档。第一次翻开故事后，天文台会自动记住你的进度。</p>
        <button class="action" onClick={() => p.jump(0)}>
          开始故事
        </button>
      </Show>
      <Show when={p.page === 'load'}>
        <ReturnPoint previous={p.journal.previous} restore={p.restore} />
      </Show>
      <div class="slots">
        {p.page === 'load' && p.journal.auto ? row(p.journal.auto, 'auto') : null}
        {p.page === 'load' && p.journal.quick ? row(p.journal.quick, 'quick') : null}
        {p.journal.saves.map(row)}
        {p.page === 'save' ? row(p.journal.quick, 'quick') : null}
      </div>
    </Transfer>
  )
}
const covers = [
  'rainy',
  'whale',
  'carriage',
  'chalk',
  'lantern',
  'firstdraft',
  'monitor',
  'midnight',
  'snacks',
  'notebook',
  'tea',
  'archive',
  'paper',
  'train',
  'kettle',
]
function ChapterList(p: Props) {
  const revisiting = p.journal.endings.includes(1)
  const [lap, setLap] = createSignal<1 | 2>(revisiting ? 2 : 1)
  const [carry, setCarry] = createSignal(true)
  const [map, setMap] = createSignal(0)
  const opened = openedLedger(p.journal)
  const leaves = chapters.flatMap((_, c) => route.entry(c) ?? [])
  const entered = () => p.journal.plates.includes('houseplan') || p.journal.plates.includes('onceweather')
  const choose = (i: number) => {
    if (i < 2) p.setPart(i)
    setMap(i >= 2 ? i : 0)
  }
  return (
    <>
      <Tabs
        items={
          entered() ? ['上篇', '下篇', '失物簿', '沿海线', '馆内图'] : ['上篇', '下篇', '失物簿', '沿海线']
        }
        select={choose}
        active={map() || p.part}
      />
      <Show when={map() >= 3}>
        <Walk inside={map() === 4} journal={p.journal} mark={p.currentMark ?? p.journal.auto?.mark} />
      </Show>
      <Show when={map() < 3}>
        <div class="chapter-mode">
          <Show when={revisiting}>
            <div>
              <button aria-pressed={lap() === 1 ? 'true' : 'false'} onClick={() => setLap(1)}>
                一周目
              </button>
              <button aria-pressed={lap() === 2 ? 'true' : 'false'} onClick={() => setLap(2)}>
                重逢 · 含回声
              </button>
            </div>
          </Show>
          <Show when={p.journal.auto?.mark.trail || p.journal.auto?.mark.choice != null}>
            <label>
              <input type="checkbox" checked={carry()} onChange={(e) => setCarry(e.currentTarget.checked)} />
              沿用自动档里早于{map() === 2 ? '这一页' : '本章'}的选择
            </label>
          </Show>
        </div>
        <Show when={map() === 2}>
          <p class="intro">
            灯下失物簿　·　这些故事穿插在上下篇里。从这里翻到某一页，读完会接着往下走。会更新自动档、清空当前回看，手动档不变。
          </p>
          <div class="chapter-list" data-shelf="lost">
            <For each={leaves}>
              {({ episode, first }, n) => {
                const art = episode.lines[0].art!
                const lab = episode.lines.find((line) => line.lab)?.lab
                const c = episode.chapter
                return (
                  <button data-leaf={c} onClick={() => p.jump(c, lap(), carry(), first)}>
                    <img data-art={art} src={asset('/thumb/' + art + '.webp')} alt="" />
                    <div>
                      <small>
                        第 {pad(n() + 1)} 页　·　{section(c)}
                      </small>
                      <h3>{episode.title}</h3>
                      <p>
                        {lab ? titles[lab].split(' · ')[0] : c === 13 ? '配对试跑' : '尾声'}　·　
                        {opened.has(c) ? '已翻开' : '未读'}
                      </p>
                    </div>
                    <Icon name="next" />
                  </button>
                )
              }}
            </For>
          </div>
        </Show>
        <Show when={!map()}>
          <p class="intro">
            {volumes[p.part]}
            　·　从章首开始，更新自动档，清空当前回看。没有选过的细节会用默认对白。手动档不变。
          </p>
          <div class="chapter-list">
            <For each={chapters}>
              {(ch, i) => (
                <Show when={volume(i()) === p.part}>
                  <button onClick={() => p.jump(i(), lap(), carry())}>
                    <img data-art={covers[i()]} src={asset('/thumb/' + covers[i()] + '.webp')} alt="" />
                    <div>
                      <small>
                        {number(i())}　·　{experiments(i()).length} 场实验
                      </small>
                      <h3>{ch.title}</h3>
                      <p>{ch.subtitle}</p>
                    </div>
                    <Icon name="next" />
                  </button>
                </Show>
              )}
            </For>
            <Show when={p.part === 1 && p.journal.endings.includes(1)}>
              <button onClick={() => p.jump(chapters.length, 1, carry())}>
                <span>一周目尾声</span>
                <Icon name="next" />
              </button>
              <button onClick={() => p.jump(chapters.length, 2, carry())}>
                <span>重逢之夜 · 最后的约定</span>
                <Icon name="next" />
              </button>
            </Show>
          </div>
        </Show>
      </Show>
    </>
  )
}
// Eye positions are in the 16:9 thumbnails. The portrait follows her
// clothes on this particular evening, including the change at the station.
type Guide = [key: string, x: number, y: number, zoom: number]
const guideDays: Guide[] = [
  ['look', 52, 41, 1.34],
  ['waiting', 56, 34, 1.98],
  ['shoreline', 62, 31, 2.03],
  ['chalk', 67, 35, 1.94],
  ['meet', 51, 36, 2.04],
  ['halfjar', 54, 33, 1.8],
  ['read', 62, 39, 1.8],
  ['samemachine', 54, 37, 1.66],
  ['notveryswift', 53, 36, 1.6],
  ['aircup', 68, 41, 1.74],
  ['earlybird', 67, 31, 2.03],
  ['yesand', 42, 34, 1.77],
  ['howmanyplaces', 65, 34, 1.87],
  ['crackone', 54, 39, 1.7],
  ['reply', 50, 44, 1.45],
]
const changes: Record<string, Guide> = {
  redraw: ['finhigher', 62, 34, 1.9],
  routing: ['gentlyfour', 51, 34, 2.02],
  xorgate: ['askaboutlight', 61, 41, 1.58],
  headmix: ['countingturns', 53, 34, 2.19],
  chain: ['notapearl', 49, 44, 1.54],
  bfs: ['fincheck', 54, 34, 1.6],
  tally: ['askthrice', 53, 48, 1.48],
  batch: ['isitsame', 56, 36, 1.72],
  leak: ['whichline', 48, 39, 1.69],
  metric: ['forwhom', 62, 35, 1.77],
}
function tutor(id: string) {
  const c = chapters.findIndex((ch) => ch.lines.some((l) => l.lab === id))
  return changes[id] ?? guideDays[c] ?? guideDays[4]
}
function GuidePortrait(p: { id: string }) {
  const current = () => tutor(p.id)
  return (
    <span class="lab-guide">
      <img
        alt="GPT酱"
        data-art={current()[0]}
        src={asset('/thumb/' + current()[0] + '.webp')}
        style={{
          height: current()[3] * 100 + '%',
          transform: 'translate(-' + current()[1] + '%,-' + current()[2] + '%)',
        }}
      />
    </span>
  )
}
type LabProps = Pick<Props, 'lab' | 'journal' | 'answer'> & {
  motion: boolean
  demonstrated: () => void
  pass: (code: string, method: Help) => void
}

// Give the worksheet an owner that outlives its dialog. Detaching this one
// element retains inputs, local signals, hints and partially completed rounds
// without replaying button presses or leaving hidden controls in the game.
export function prepareWorksheet(p: LabProps) {
  return createRoot((dispose) => {
    let changed = false
    let demonstrated = false
    let page!: HTMLDivElement
    let offsets: [HTMLElement, number][] = []
    let focus: HTMLElement | undefined
    function stopTransport() {
      for (const el of page.querySelectorAll('[data-transport]')) el.dispatchEvent(new Event('worksheetpause'))
    }
    function pause() {
      stopTransport()
      offsets = [...page.querySelectorAll<HTMLElement>('.lab-viewport,.lab-reply')].map(
        (el) => [el, el.scrollTop],
      )
      focus = page.querySelector<HTMLElement>('button:focus-visible,input:focus-visible') ?? undefined
    }
    function resume() {
      for (const [el, top] of offsets) if (el.isConnected) el.scrollTop = top
      if (focus?.isConnected) focus.focus({ preventScroll: true })
      focus = undefined
      offsets = []
    }
    const touch = () => { changed = true }
    const node = (
      <div class="lab-sheet" ref={page} onClick={touch} onInput={touch} onChange={touch}>
        <LabRoom {...p} demonstrated={() => { demonstrated = true; p.demonstrated() }} />
      </div>
    )
    return { lab: p.lab, node, dispose, pause, resume, stopTransport, changed: () => changed, demonstrated: () => demonstrated }
  })
}
export type Worksheet = ReturnType<typeof prepareWorksheet>

function LabRoom(p: LabProps) {
  const [path, setPath] = createSignal<Help>('solo')
  const complete = (code: string) => p.pass(code, path())
  const coach: Coach = {
    get prompt() {
      return pointer(p.lab.id)
    },
    help: (next) => {
      if (next === 'demo') p.demonstrated()
      setPath((before) => (before === 'demo' ? 'demo' : next))
    },
    recap: () => <Recap path={path()} id={p.lab.id} progress={p.journal.study} answer={p.answer} />,
  }
  return (
    <Switch>
      <Match when={!!firstTitles[p.lab.id]}>
        <FirstLab id={p.lab.id} complete={complete} coach={coach} motion={p.motion && !p.journal.codes[p.lab.id]} />
      </Match>
      <Match when={!!todayTitles[p.lab.id]}>
        <TodayLab id={p.lab.id} complete={complete} coach={coach} />
      </Match>
      <Match when={!!bonusTitles[p.lab.id]}>
        <BonusLab id={p.lab.id} complete={complete} coach={coach} />
      </Match>
      <Match when={!!secondTitles[p.lab.id] || !!foundTitles[p.lab.id]}>
        <SecondLab id={p.lab.id} complete={complete} coach={coach} />
      </Match>
    </Switch>
  )
}
export function Dialog(p: Props) {
  const [peek, setPeek] = createSignal(false)
  const [words, search] = createSignal('')
  const [question, describe] = createSignal('')
  let last: HTMLElement | null = null
  function toggle() {
    const show = !peek()
    if (show) {
      p.sheet?.stopTransport()
      last = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const topic = body.querySelector('.st-task,.fl-task,.st-conclusion')
      describe(topic?.textContent || '')
      search('')
    }
    setPeek(show)
    requestAnimationFrame(() => {
      if (!body?.isConnected) return
      const focus = show ? body.querySelector<HTMLElement>('.term-list') : last
      const target = focus?.isConnected ? focus : dialog
      target.focus({ preventScroll: true })
    })
  }
  function cancel() {
    if (peek()) toggle()
    else p.close()
  }
  function keys(e: KeyboardEvent) {
    if (p.page !== 'lab' || e.defaultPrevented || e.isComposing || e.altKey || e.shiftKey) return
    const editing = e.target instanceof HTMLElement && (e.target.isContentEditable ||
      e.target.matches('input:not([type=range]),textarea,select'))
    const modified = e.ctrlKey || e.metaKey
    if (!modified && ((!editing && e.key.toLowerCase() === 'd') || (peek() && e.key === 'Escape'))) {
      e.stopPropagation()
      e.preventDefault()
      if (!e.repeat) toggle()
      return
    }
    if (peek() || editing) return
    const key = modified && e.key === 'Enter' ? 'Control+Enter'
      : !modified && e.key.toLowerCase() === 'h' ? 'H' : ''
    if (!key) return
    const command = body.querySelector<HTMLButtonElement>('button[aria-keyshortcuts~="' + key + '"]')
    if (!command) return
    e.stopPropagation()
    e.preventDefault()
    if (!e.repeat && !command.disabled) {
      p.confirm()
      command.click()
    }
  }
  const title = () => (peek() ? '实验中查词' : p.page === 'lab' ? titles[p.lab.id] : names[p.page])
  let dialog!: HTMLDivElement, body!: HTMLDivElement
  let pressedOutside = false
  createEffect(
    () => ({ log: p.page === 'log', sheet: p.page === 'lab' ? p.sheet : undefined }),
    ({ log, sheet }) => {
      dialog.focus({ preventScroll: true })
      if (log) body.scrollTop = body.scrollHeight
      if (!sheet) return
      sheet.resume()
      // Browsers blur a disabled or removed button to BODY. Keep keyboard
      // navigation in this sheet without moving the scroll position, and
      // never move focus away from an editor, the glossary or a new dialog.
      const restoreFocus = () => {
        if (!dialog.isConnected || dialog.dataset.peek === 'true' || document.activeElement !== document.body) return
        const page = body.querySelector<HTMLElement>('.lab-viewport')
        const target = page?.getClientRects().length ? page : dialog
        target.focus({ preventScroll: true })
      }
      const watch = new MutationObserver(restoreFocus)
      watch.observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] })
      // Some engines emit blur after the mutation observer has run.
      const onBlur = (event: FocusEvent) => { if (!event.relatedTarget) queueMicrotask(restoreFocus) }
      dialog.addEventListener('focusout', onBlur)
      return () => {
        watch.disconnect()
        dialog.removeEventListener('focusout', onBlur)
      }
    },
  )
  return (
    <div
      class="shade"
      onPointerDown={(e) => { pressedOutside = e.target === e.currentTarget }}
      onPointerUp={(e) => { pressedOutside &&= e.target === e.currentTarget }}
      onPointerCancel={() => { pressedOutside = false }}
      onClick={(e) => {
        if (pressedOutside && e.target === e.currentTarget) cancel()
        pressedOutside = false
      }}
    >
      <div
        class="panel"
        ref={dialog}
        tabindex="-1"
        data-page={p.page}
        data-peek={String(peek())}
        onKeyDown={keys}
        role="dialog"
        aria-modal="true"
        aria-label={title()}
      >
        <header inert={!!p.image}>
          <Show when={p.page === 'lab'} fallback={<Icon name="star" />}>
            <GuidePortrait id={p.lab.id} />
          </Show>
          <h2>{title()}</h2>
          <i />
          <Show when={p.page === 'lab'}>
            <button
              type="button"
              class="lab-lookup"
              aria-expanded={peek() ? 'true' : 'false'}
              title="实验中查词 (D)"
              onClick={toggle}
            >
              {peek() ? '返回实验' : '术语'}
            </button>
          </Show>
          <button class="round" aria-label={peek() ? '合上术语' : '关闭'} onClick={cancel}>
            <Icon name="close" />
          </button>
        </header>
        <div class="panel-body" ref={body}>
          <Switch>
            <Match when={p.page === 'paper'}>
              <Show when={p.paperCopy} keyed>
                {copy=><PaperReader copy={copy} size={p.journal.prefs.size} close={p.close} />}
              </Show>
            </Match>
            <Match when={p.page === 'menu'}>
              <div class="menu-grid">
                <button onClick={() => p.open('chapters')}>
                  <Icon name="book" />
                  章节选择
                </button>
                <button onClick={() => p.open('library')}>
                  <Icon name="lab" />
                  自由研究
                </button>
                <button onClick={() => p.open('extra')}>
                  <Icon name="gallery" />
                  特别鉴赏
                </button>
                <button onClick={() => p.open('prefs')}>
                  <Icon name="tune" />
                  系统设置
                </button>
                <button onClick={p.home}>
                  <Icon name="home" />
                  返回标题
                </button>
                <button onClick={p.close}>
                  <Icon name="play" />
                  继续阅读
                </button>
              </div>
            </Match>
            <Match when={p.page === 'new' || p.page === 'interval'}>
              <div class="intermission">
                <p>
                  {p.page === 'new'
                    ? '开始新故事会更新自动存档。手动存档、插画与实验手账都会保留。'
                    : '第一次，我们的小模型学会了续写。下一次，和她一起跑赢时间。'}
                </p>
                <Show when={p.page === 'new' && p.journal.endings.includes(1)}>
                  <button class="action" onClick={() => p.jump(0, 2)}>
                    重逢之夜 · 含回声
                  </button>
                </Show>
                <button class="action" onClick={() => (p.page === 'new' ? p.jump(0, 1) : p.nextVolume())}>
                  {p.page === 'new'
                    ? p.journal.endings.includes(1)
                      ? '一周目 · 从头读'
                      : '从序章开始'
                    : '进入下篇'}
                </button>
                <button class="action" onClick={p.close}>
                  {p.page === 'new' ? '取消' : '留在这里'}
                </button>
              </div>
            </Match>
            <Match when={p.page === 'library'}>
              <Library {...p} />
            </Match>
            <Match when={p.page === 'lab'}>
              {p.sheet?.node}
              <Show when={peek()}>
                <Glossary lab={p.lab.id} task={question()} query={words()} setQuery={search} />
              </Show>
            </Match>
            <Match when={p.page === 'prefs'}>
              <Settings {...p} />
            </Match>
            <Match when={p.page === 'chapters'}>
              <ChapterList {...p} />
            </Match>
            <Match when={p.page === 'log'}>
              <History log={p.log} size={p.journal.prefs.size} rewind={p.rewind} previous={p.journal.previous} restore={p.restore} />
            </Match>
            <Match when={p.page === 'quickLoad' && p.journal.quick}>
              {(slot) => (
                <div class="intermission">
                  <Postcard slot={slot()} />
                  <p>读档会替换当前自动存档。再按 W 确认，按 Esc 返回。</p>
                  <button class="action" onClick={() => p.restore(slot())}>确认读取</button>
                  <button class="action" onClick={p.close}>取消</button>
                </div>
              )}
            </Match>
            <Match when={p.page === 'save' || p.page === 'load'}>
              <Picker {...p} />
            </Match>
            <Match when={p.page === 'extra'}>
              <Extras {...p} />
            </Match>
          </Switch>
        </div>
      </div>
    </div>
  )
}
