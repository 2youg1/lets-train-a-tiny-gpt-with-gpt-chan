// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, createEffect, For, Show, onCleanup } from 'solid-js'
import { player, tracks } from './audio'
import { asset } from './media'
import { answer, remember } from './content/recollections'
import { matinee } from './matinee'
import { poster } from './matinee/score'
import { framing } from './content/frames'
import type { Journal } from './book'
import { waveforms } from './content/waveforms'
import { Icon } from './icons'
import './music-room.css'

// A music-room booklet with no plot revelations. Only show an illustration
// after the listener has encountered it on one of their own routes.
export const liner: [string, string][] = [
  ['rainy', '第一滴落在房檐，第二滴落进花盆。把钢琴的四个音记下来，回程还会碰见它们。'],
  ['desk', '单簧管从一架钢琴旁探出头。值班守则第一条，水壶的插头不许拔。'],
  ['smile', '大管跟拨弦跳了支舞。要是照片里多出一截白尾巴，就先替她留着。'],
  ['sky', '竖琴织出一层薄薄的夜色，长笛从里面穿过去，像一封还没写上地址的信。'],
  ['tea', '隔着杯壁，手心也会沾上一点茶香。钢琴把这点暖意分给单簧管。'],
  ['notebook', '数完五拍，再回到第一格。写着写着，方格纸上就有了自己的星座。'],
  ['midnight', '一句话到了嘴边，换成了大提琴。隔了一会儿，小提琴才轻轻答应。'],
  ['sky', '圆号先唱出白龙的旋律。等高处的弦乐赶上来，海面一下子就宽了。'],
  ['focus', '数七下。你还在等第八下，下一小节已经开始了。'],
  ['break', '雨点的四个音，换成三拍子。有人放慢脚步，多走了一个路口。'],
  ['race', '弓尖在弦上跳得飞快。低处的定音鼓一声一声，替两个人数着还剩几秒。'],
  ['promise', '从独自落下的琴音，到整个乐队涌进来。听到最后，开头那阵雨还在。'],
  ['snacks', '竖琴和长笛之间，留了一点等茶叶舒展开的时间。'],
  ['carriage', '拨弦跟着枕木的间隔轻轻颠簸。穿出隧道的那一刻，记得往左边看。'],
  ['archive', '一页一页翻过去。低处的声音一直在，像贴着纸背摸到旧日的笔痕。'],
  ['ticket', '钢琴、竖琴、单簧管，先后亮起来。像从车窗望出去，三扇隔得很远的窗。'],
  ['winter', '雾把站名遮住了。低弦铺在脚下，沿着大管的声音，也能摸索到月台。'],
  ['chart', '把夜空摊在桌上。每一根拨响的弦，都是两颗星之间刚刚画好的线。'],
  ['wings', '那声警报，飞奔的脚步，还有白龙的歌。天亮的时候，终于走到了一起。'],
  ['dawn', '这一首，从头到尾都交给一架钢琴。听听最后，琴键松开以后留下的声音。'],
  ['earphones', '留心开头几颗高音。走到第十秒，手指只挪了半个音。'],
  ['reflection', '一二三，四五六。海边电车上的吊环，轻轻往返。窗外有灯，窗里也有一盏。'],
  ['boxnine', '钢琴和大提琴轮流接下一句话。箱子封好以后，琴弦还在微微地振动。'],
  [
    'threetickets',
    '金的、粉的、蓝的，再回到金的。单簧管把四声风铃唱成了一首歌。画着绿浪的那一只，等到快散场才肯响。',
  ],
]
const pad = (v: number) => String(v).padStart(2, '0')
const stamp = (v: number) => Math.floor(v / 60) + ':' + pad(Math.floor(v % 60))
const fullTime = stamp(Math.ceil(tracks.reduce((s, t) => s + t.duration, 0)))
export function MusicRoom(p: { song: number; music: (n: number) => void; journal: Journal }) {
  const [seconds, setSeconds] = createSignal(player.time())
  const [paused, setPaused] = createSignal(player.paused())
  const [audition, setAudition] = createSignal(false)
  const [repeat, setRepeat] = createSignal(false)
  const [warning, setWarning] = createSignal<number>()
  const [revealed, setRevealed] = createSignal<number[]>([])
  const guarded = (i: number) =>
    (i === 19 || i === 20) &&
    !p.journal.plates.includes('harbor') &&
    !p.journal.endings.includes(2) &&
    !revealed().includes(i) &&
    p.song !== i
  function request(i: number) {
    if (guarded(i)) {
      if (warning() !== i) return setWarning(i)
      setRevealed((list) => [...list, i])
    }
    select(i)
  }
  function neighbor(step: number) {
    let n = p.song
    do n = (n + step + tracks.length) % tracks.length
    while (guarded(n))
    return n
  }
  const timer = window.setInterval(() => {
    setSeconds(player.time())
    setPaused(player.paused())
  }, 150)
  const silent = () => p.journal.prefs.muted || !p.journal.prefs.volume || !p.journal.prefs.score
  const track = () => tracks[p.song]
  const playing = () => !paused() && (!silent() || audition())
  const readyForFilm = () => p.song === 23 && p.journal.plates.includes('sentbysea')
  const cover = createMemo(() => {
    if (readyForFilm()) return poster
    const art = liner[p.song][0]
    const seen = p.journal.plates
    return seen.includes(art) ? art : seen.includes('rainy') ? 'rainy' : 'title'
  })
  function select(i: number, gesture = true) {
    setWarning(undefined)
    // An explicit selection may temporarily audition a muted soundtrack.
    // Never change the reader's master, score, ambience or effects settings.
    const temporary = silent() && (gesture || audition())
    if (temporary && !audition()) {
      player.pause()
      setAudition(true)
    }
    const n = (i + tracks.length) % tracks.length
    p.music(n)
    if (temporary) {
      const { volume, score } = p.journal.prefs
      player.volume(Math.min(0.3, ((volume || 35) * (score || 80)) / 10000))
    }
    setSeconds(player.time())
    setPaused(false)
  }
  let leaveTheatre: undefined | (() => void)
  let leaving = false
  function project() {
    if (!readyForFilm() || leaveTheatre) return
    const { volume, score, cues, sounds, fx } = p.journal.prefs
    const mark = p.journal.auto?.mark
    const trail = mark && remember(mark)
    const choice = answer(trail, 'take')
    const resume = !player.paused()
    player.pause()
    setPaused(true)
    leaveTheatre = matinee({
      initial: {
        shelter: answer(trail, 'road') === 1 ? 1 : 0,
        ending: choice === 2 ? 2 : choice === 1 ? 1 : 0,
      },
      motion: fx,
      levels: {
        music: Math.min(0.78, ((volume || 35) * (score || 80)) / 10000),
        noise: sounds ? ((volume || 35) * cues) / 10000 : 0,
        mute: silent() && !audition(),
      },
      onClose() {
        leaveTheatre = undefined
        if (leaving) return
        if (resume) player.resume()
        setPaused(player.paused())
      },
    })
  }
  let list!: HTMLDivElement
  function next(steps: number) {
    const i = neighbor(steps)
    select(i)
    list.children[i]?.scrollIntoView({ block: 'nearest' })
  }
  function toggle() {
    if (!playing()) select(p.song)
    else {
      player.pause()
      setPaused(true)
    }
  }
  createEffect(
    () => repeat(),
    (loop) => {
      player.sequence(
        loop
          ? undefined
          : () => {
              const i = neighbor(1)
              select(i, false)
              if (list.isConnected) list.children[i]?.scrollIntoView({ block: 'nearest' })
            },
      )
    },
  )
  onCleanup(() => {
    leaving = true
    leaveTheatre?.()
    clearInterval(timer)
    if (audition()) player.volume(0)
    player.sequence()
  })
  const wave = createMemo(() =>
    waveforms[p.song].map((s, i) => 'M' + (2 + i * 4) + ' ' + (50 - s * 0.5) + 'v' + s).join(''),
  )
  const progress = () => 100 * Math.min(1, seconds() / track().duration)
  return (
    <div class="album">
      <article class="sleeve" aria-label="正在播放">
        <div class="coverart">
          <Show when={cover()} keyed>
            {(id) => {
              const [x = 56, y = 37] = framing(id) ?? []
              return (
                <img
                  src={asset('/art/' + id + '.webp')}
                  alt=""
                  style={{ 'object-position': x + '% ' + y + '%' }}
                />
              )
            }}
          </Show>
          <span>
            <Show
              when={silent()}
              fallback={
                <>
                  星见天文台 <i /> RAINTRAIN
                </>
              }
            >
              <b class="listen-note">{playing() ? '仅在本页试听' : '点歌仅在本页出声'}</b>
            </Show>
          </span>
          <Show when={readyForFilm()}>
            <button class="matinee-open" onClick={project}>
              <Icon name="play" /> 纸偶小剧场
            </button>
          </Show>
          <em>{pad(p.song + 1)}</em>
        </div>
        <div class="sleevename">
          <h3>{track().title}</h3>
          <small>{track().type}</small>
        </div>
        <p>{liner[p.song][1]}</p>
        <label class="waveview">
          <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={wave()} />
            <path d={wave()} style={{ 'clip-path': 'inset(0 ' + (100 - progress()) + '% 0 0)' }} />
          </svg>
          <i style={{ left: progress() + '%' }} />
          <input
            aria-label="播放进度"
            type="range"
            min="0"
            max={track().duration}
            step=".1"
            value={seconds()}
            aria-valuetext={stamp(seconds()) + ' / ' + stamp(track().duration)}
            onInput={(e) => {
              const n = +e.currentTarget.value
              player.seek(n)
              setSeconds(n)
            }}
          />
        </label>
        <div class="listen-control">
          <time>{stamp(seconds())}</time>
          <button aria-label="上一曲" onClick={() => next(-1)}>
            <Icon name="prev" />
          </button>
          <button class="round" aria-label="播放或暂停" onClick={toggle}>
            <Icon name={playing() ? 'pause' : 'play'} />
          </button>
          <button aria-label="下一曲" onClick={() => next(1)}>
            <Icon name="next" />
          </button>
          <time>{stamp(track().duration)}</time>
        </div>
      </article>
      <section class="track-index">
        <header>
          <span>
            {tracks.length} 首　/　{fullTime}
          </span>
          <button
            aria-label="单曲循环"
            aria-pressed={repeat() ? 'true' : 'false'}
            onClick={() => setRepeat((v) => !v)}
          >
            <Icon name={repeat() ? 'repeat' : 'sequence'} />
            {repeat() ? '单曲循环' : '顺序播放'}
          </button>
        </header>
        <div class="playlist" ref={list}>
          <For each={tracks}>
            {(t, i) => (
              <button
                aria-pressed={p.song === i() ? 'true' : 'false'}
                onClick={() => request(i())}
                data-hidden={guarded(i()) ? true : undefined}
              >
                <span>
                  <Show when={p.song === i() && playing()} fallback={pad(i() + 1)}>
                    <i class="meter">
                      <b />
                      <b />
                      <b />
                      <b />
                    </i>
                  </Show>
                </span>
                <b>{guarded(i()) ? (warning() === i() ? '仍要播放？' : '未读的回忆') : t.title}</b>
                <small>{guarded(i()) ? (warning() === i() ? '再按一次' : '含剧透') : t.type}</small>
                <span>{stamp(t.duration)}</span>
              </button>
            )}
          </For>
        </div>
      </section>
    </div>
  )
}
