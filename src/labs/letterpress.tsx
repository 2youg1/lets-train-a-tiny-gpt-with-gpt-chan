// SPDX-License-Identifier: MPL-2.0
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js'
import { asset } from '../media'
import { type Lab, Options, Slider, Trace } from './firstKit'
import { keepsake } from './keepsake'
import { RainModel, lines, contextLength, width, vocab } from './firstModel'
import './letterpress.css'

type Letter = { prompt: string; seed: number; temperature: number; text: string }
const prompts = ['雨停', '明天', '晚安', '我']
const ink = (name: string) => 'url("' + asset('/art/' + name + '.webp') + '")'
const firstSeed = 118

function Memento(p: { letter: Letter; steps: number; loss: string; motion: boolean }) {
  let video: HTMLVideoElement | undefined, page!: HTMLDivElement
  const [playing, play] = createSignal(false)
  const [over, finish] = createSignal(!p.motion || document.hidden)
  function end() {
    finish(true)
    if (video) {
      video.pause()
      video.removeAttribute('src')
      video.load()
      video = undefined
    }
  }
  createEffect(() => p.motion && !over(), (animate) => {
    if (!animate || !video) return
    const stop = () => end()
    page.addEventListener('worksheetpause', stop)
    document.addEventListener('visibilitychange', stop)
    document.addEventListener('keydown', stop, true)
    video.muted = true
    void video.play().catch(stop)
    return () => {
      page.removeEventListener('worksheetpause', stop)
      document.removeEventListener('visibilitychange', stop)
      document.removeEventListener('keydown', stop, true)
    }
  })
  onCleanup(() => video?.pause())
  return (
    <div class="press-proof" data-transport="" ref={page} onPointerDown={end}
      style={{ '--proof': 'url("' + asset('/cg/letter.webp') + '")' }}>
      <Show when={p.motion && !over()}>
        <video ref={(el) => { video = el }} src={asset('/cg/letter.mp4')} muted playsinline
          disablepictureinpicture aria-hidden="true" data-playing={String(playing())}
          onPlaying={() => play(true)} onEnded={end} onError={end} />
      </Show>
      <div>
        <span>第 {p.steps} 步　·　种子 {p.letter.seed}</span>
        <strong>{p.letter.text}</strong>
        <span>温度 {p.letter.temperature.toFixed(1)}　·　损失 {p.loss}</span>
      </div>
    </div>
  )
}

export function train(): Lab {
  const model = new RainModel()
  const untrained = new RainModel()
  const [busy, setBusy] = createSignal(false)
  const [point, setPoint] = createSignal(0)
  const [losses, setLosses] = createSignal([model.loss()])
  const [pick, setPick] = createSignal(0)
  const [custom, setCustom] = createSignal('')
  const [temperature, setTemperature] = createSignal(.8)
  const [current, setCurrent] = createSignal<Letter>()
  const [previous, setPrevious] = createSignal<Letter>()
  const prefix = () => custom() || prompts[pick()]
  const invalid = () => [...prefix()].find((ch) => !vocab.includes(ch))
  const warning = () => invalid() ? '「' + invalid() + '」还不在字表里。换个字，我等你。' : ''
  const usedSeed = () => current()?.seed ?? firstSeed
  const text = () => current()?.text ?? ''
  const before = createMemo(() => warning() ? '…' : untrained.sample(prefix(), temperature(), usedSeed()))
  const loss = () => losses().at(-1)!.toFixed(3)
  const remaining = () => point() < 360
  let timer: ReturnType<typeof setTimeout> | undefined
  let seed = firstSeed
  let presented = false
  onCleanup(() => clearTimeout(timer))

  function edit() {
    if (current()) setPrevious(current())
    setCurrent(undefined)
    seed = firstSeed
  }
  function sample(auto: boolean) {
    const prompt = auto ? prompts[0] : prefix()
    const temp = auto ? .8 : temperature()
    if (current()) setPrevious(current())
    setCurrent({ prompt, seed, temperature: temp, text: model.sample(prompt, temp, seed) })
    seed += 307
  }
  // Both letters use the live model. Never restore just the writing after
  // its weights have changed: the downloadable Python must reproduce it.
  function recall() {
    const letter = previous()
    if (!letter || busy()) return
    const i = prompts.indexOf(letter.prompt)
    setPick(Math.max(0, i))
    setCustom(i < 0 ? letter.prompt : '')
    setTemperature(letter.temperature)
    setPrevious(current())
    setCurrent(letter)
    seed = letter.seed + 307
  }
  function run(auto: boolean) {
    if (busy()) return
    if (auto) {
      setPick(0)
      setCustom('')
      setTemperature(.8)
      seed = firstSeed
      if (model.step > 0) { sample(true); return }
    }
    if (!remaining()) return
    const stop = model.step + 120
    setBusy(true)
    setCurrent(undefined)
    setPrevious(undefined)
    seed = firstSeed
    function advance() {
      model.train(10)
      const measured = model.loss()
      setPoint(model.step)
      setLosses((a) => [...a, measured])
      if (model.step < stop) timer = setTimeout(advance, 32)
      else {
        setBusy(false)
        if (auto) sample(true)
      }
    }
    timer = setTimeout(advance, 16)
  }
  const ready = () => !busy() && !!point() && !warning()
  const waiting = () => warning() ? '等你改好开头' : busy() ? '正在练习…' : point() ? '等你按下「采样」' : '还没动笔'
  return {
    task: '先让它练 120 步，再按「采样」，看看同一个开头它会怎么往下写。读不通也可以收下。',
    hint: '先按「训练 120 步」，等曲线画完，再按「采样」。要是第一封没读懂，换个开头，或再练一轮。',
    busy,
    view: () => (
      <div class="press" style={{ '--desk': ink('writetop'), '--paper': ink('hushletter') }}>
        <div class="press-rule">
          <span>同一开头</span><i />
          <span>温度 {temperature().toFixed(1)}</span>
          <span>种子 {usedSeed()}</span>
        </div>
        <div class="fl-letters">
          <div class="press-leaf">
            <small>训练前</small>
            <span>{before()}</span>
          </div>
          <div class="press-leaf" data-fresh={String(!!text())} aria-live="polite" aria-atomic="true">
            <small>训练后</small>
            <Show when={current()} keyed fallback={<span class="press-blank">{waiting()}</span>}>
              {(letter) => <strong>{letter.text}</strong>}
            </Show>
            <Show when={text() && text() === prefix()}>
              <small class="press-return">↵ 它紧接着抽到了换行，收笔了。</small>
            </Show>
          </div>
        </div>
        <div class="press-panel">
          <Options name="开头" items={prompts} selected={custom() ? -1 : pick()} disabled={busy()} set={(i) => {
            if (custom() || pick() !== i) { setPick(i); setCustom(''); edit() }
          }} />
          <div class="press-keys">
            <button type="button" disabled={busy() || !remaining()} data-next={String(!point() && !busy())}
              onClick={() => run(false)}>
              {busy() ? '正在训练…' : !remaining() ? '已练满 360 步' : point() ? '再练 120 步' : '训练 120 步'}
            </button>
            <button type="button" disabled={!ready()} data-next={String(ready() && !current())} onClick={() => sample(false)}>
              {current() ? '再采样' : '采样'}
            </button>
          </div>
        </div>
        <Show when={previous()}>
          {(letter) => <div class="press-previous">
            <small>上一封 · 种子 {letter().seed} · 温度 {letter().temperature.toFixed(1)}</small>
            <span>{letter().text}</span>
            <button type="button" onClick={recall}>换回这一封</button>
          </div>}
        </Show>
        <div class="press-info">
          <details class="press-editor">
            <summary>自己写开头　·　温度 {temperature().toFixed(1)}</summary>
            <div class="fl-custom">
              <label>开头
                <input type="text" placeholder={prompts[pick()]} maxlength={contextLength - 1} aria-label="自己写开头"
                  aria-invalid={warning() ? 'true' : 'false'} aria-describedby={warning() ? 'press-warning' : undefined}
                  autocomplete="off" disabled={busy()} value={custom()}
                  onInput={(e) => { setCustom(e.currentTarget.value); edit() }} />
                <small>{[...custom()].length} / {contextLength - 1}</small>
              </label>
              <Show when={warning()}>
                <div id="press-warning" role="status">
                  <span aria-hidden="true"><For each={[...custom()]}>{(ch) => (
                    <i data-outside={String(!vocab.includes(ch))}>{ch}</i>
                  )}</For></span>
                  {warning()}
                </div>
              </Show>
              <small>可用的字　{vocab.slice(1).join('')}</small>
              <Slider name="温度" min={.3} max={1.8} step={.1} disabled={busy()} n={temperature()}
                text={temperature().toFixed(1)} set={(v) => { if (v !== temperature()) { setTemperature(v); edit() } }} />
            </div>
          </details>
          <div class="press-measure">
            <div class="press-loss">
              <strong>{point()} 步</strong>
              <span>损失　{losses()[0].toFixed(3)}
                <Show when={point() > 0}> → <em>{loss()}</em></Show>
              </span>
            </div>
            <Trace left="0 步" middle="180 步" right="360 步" samples={37}
              label="每十步重新计算全部短句的平均训练损失" max={4.4} values={losses()} />
          </div>
          <div class="press-corpus">
            <small>再采样会替两边换同一颗种子。它也可能背出原句。</small>
            <details>
              <summary>查看这 {lines.length} 句训练语料</summary>
              <div>
                <small>字表 {vocab.length} · 单层单头 · {width} 维 · 上下文 {contextLength} · {model.count.toLocaleString('en-US')} 个参数</small>
                <p>{lines.join('　')}</p>
              </div>
            </details>
          </div>
        </div>
      </div>
    ),
    demo: () => run(true),
    check: () => warning() || (busy() ? '等它把这一轮写完。' : !point() ? '先训练一轮。它现在还只会随机猜。'
      : !text() ? '选个开头，再给它一次落笔的机会。' : ''),
    result: () => point() + ' 步 · 损失 ' + loss() + '　「' + text() + '」',
    imprint: (motion) => {
      const animate = motion && !presented
      presented = true
      return <Memento letter={current()!} steps={point()} loss={loss()} motion={animate} />
    },
    note: '每步抽四句，用 Adam 更新参数。曲线只能说明它越来越熟悉这 24 句。我把 2,280 个参数缝在信纸后面了。收好后去「自由研究 → Python 练习本 → 实验手账」打开它，改改 prompt 试试。',
    code: () => keepsake(model, prefix(), temperature(), usedSeed(), text()),
  }
}
