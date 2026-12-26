// SPDX-License-Identifier: MPL-2.0
import { createMemo, createSignal, Show } from 'solid-js'
import { commonPrefix, decoding } from '../content/cache'
import { asset } from '../media'
import { picks, seq, Slider, type Trial } from './secondKit'
import './prefixDesk.css'

const before = [...'下周六去看灯']
const after = [...'下周六去买灯。']
const reuse = commonPrefix(before, after)

export function kv(): Trial {
  const cached = picks()
  const [at, focus] = createSignal(-1)
  const [comparing, compare] = createSignal(false)
  const [prompt, setPrompt] = createSignal(1)
  const [length, setLength] = createSignal(1)
  const log = createMemo(() => decoding(prompt(), length()))
  const keys: HTMLButtonElement[] = []
  const different = (i: number) => after[i] !== before[i]
  const trial = () => at() < 0 ? after.length - 1 : at()
  function move(e: KeyboardEvent, index: number) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!step) return
    e.preventDefault()
    keys[(index + step + after.length) % after.length].focus()
  }
  const prefix = (a: string[]) => a.slice(0, trial() + 1).join('')
  const explain = () => {
    const i = trial()
    if (!comparing() && at() < 0) return '点选可以沿用的字，或按左右键逐格看。'
    if (i >= before.length) return '旧句到「灯」就结束了，句号是新添的。'
    if (different(i)) return '同一格里，「' + before[i] + '」换成了「' + after[i] + '」。'
    if (i >= reuse) return '两盏「灯」都在第六格。它们前面分别是「看」和「买」。'
    return '读到第 ' + (i + 1) + ' 格，两句的开头完全一样。'
  }
  return {
    rounds: [{
      task: '「看灯」改成「买灯。」后，新句里哪些位置能沿用各层的 K、V？点亮它们。模型和位置编码不变。',
      hint: '从左向右逐格读。后面的「灯」虽然没换字，它看到的前文还一样吗？',
      view: () => (
        <div class="prefix-desk" data-compare={String(comparing())}
          style={{ '--station': 'url("' + asset('/art/bluetimeroom.webp') + '")' }}>
          <div class="prefix-top">
            <span>旧句缓存</span>
            <button type="button" data-inspect="" aria-pressed={comparing() ? 'true' : 'false'}
              onClick={() => compare((on) => !on)}>对照前缀</button>
          </div>
          <div class="prefix-columns">
            <div class="prefix-index" aria-hidden="true">
              {after.map((_,i) => <span>0{i+1}</span>)}
            </div>
            <div class="st-tokens prefix-old" aria-label="旧句">
              {after.map((_,i) => <span data-empty={String(!before[i])}
                data-cut={String(comparing() && different(i))} data-active={String(i === at())}>
                {before[i] ?? '—'}
              </span>)}
            </div>
            <div class="prefix-links" aria-hidden="true">
              {after.map((_, i) => <i data-on={String(cached.has(i))}
                data-cut={String(comparing() && (different(i) || (i >= reuse && cached.has(i))))} />)}
            </div>
            <div class="st-tokens prefix-new" role="group" aria-label="新句，选择复用的位置">
              {after.map((ch, i) => (
                <button type="button" ref={(el) => { keys[i] = el }} aria-pressed={cached.has(i) ? 'true' : 'false'}
                  title={'第 ' + (i+1) + ' 格 · ' + ch}
                  data-active={String(at() === i)} data-cut={String(comparing() && different(i))}
                  onFocus={() => focus(i)} onKeyDown={(e) => move(e, i)}
                  onClick={() => { focus(i); cached.toggle(i) }}>{ch}</button>
              ))}
            </div>
          </div>
          <div class="prefix-bottom">
            <span>新句　·　点选复用</span>
            <strong>已选 {cached.items().length} 格</strong>
          </div>
          <div class="prefix-read" role="status">
            <Show when={comparing()}>
              <p>旧　{prefix(before)}</p>
              <p>新　{prefix(after)}</p>
            </Show>
            <span>{explain()}</span>
          </div>
        </div>
      ),
      solve() { cached.set(seq(reuse)); focus(reuse - 1); compare(true) },
      check() {
        const bad = cached.items().find((i) => i >= reuse)
        if (bad !== undefined) {
          focus(bad)
          compare(true)
          return '从「买」开始，输入前缀已经不同。不能只按字面相同复用。'
        }
        if (cached.items().length < reuse) return '改动前还有位置可以直接沿用。'
        return ''
      },
    }, {
      task: '另一份请求，逐次重算处理了 26 个位置，沿用缓存只算 8 个。能倒推出输入和输出长度吗？只计 K、V 投影。',
      hint: '两次计算最后都读到第 8 个位置。没有缓存时，从 8 开始倒着加。8 + 7 + 6，还差几个才到 26？',
      view: () => (
        <div class="cache-proof">
          <Slider label="输入长度" min={1} max={8} value={prompt()} set={setPrompt} />
          <Slider label="输出长度" min={1} max={6} value={length()} set={setLength} />
          <div class="cache-head">
            <span>逐次重算 <b data-ok={String(log().total === 26)}>{log().total} / 26</b></span>
            <span>沿用 KV <b data-ok={String(log().cached === 8)}>{log().cached} / 8</b></span>
          </div>
          <div class="cache-register" role="img" aria-label={
              '每次重算 ' + log().steps.map((s) => s.context).join('、')
              + ' 个位置。使用缓存后每次新算 ' + log().steps.map((s) => s.fresh).join('、') + ' 个。'}>
            {seq(6).map((i) => (
              <div class="cache-step" data-used={String(i < length())}>
                <small>{i + 1}</small>
                {[false, true].map((reuse) => (
                  <div>
                    <span>
                      {seq(13).map((j) => <i data-key={
                        j >= (log().steps[i]?.context ?? 0) ? 'empty'
                        : reuse && j < log().steps[i].reused ? 'kept' : 'new'
                      } />)}
                    </span>
                    <b>{i < length() ? reuse ? log().steps[i].fresh : log().steps[i].context : '·'}</b>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div class="cache-sum" aria-live="polite">
            <span>重算　{log().steps.map(s => s.context).join(' + ')} = {log().total}</span>
            <span>缓存　{log().steps.map(s => s.fresh).join(' + ')} = {log().cached}</span>
          </div>
          <p class="st-note">一行对应一个输出。亮格要新算，斜纹沿用旧值。第一次读完整个输入，已经能写出第一个字。</p>
        </div>
      ),
      solve() { setPrompt(5); setLength(4) },
      check: () => prompt() === 5 && length() === 4 ? ''
        : '预填充已经给出了第一个结果。先让「沿用 KV」总数为 8，再调整输入输出的分配。',
    }],

    result:()=>`前缀「下周六去」　·　第二个请求少算 18 个位置`,
    insight:'前缀完全相同的因果推理可以沿用缓存。第二题无缓存时要投影 5 + 6 + 7 + 8 个位置。缓存后只算 5 + 1 + 1 + 1 个。当前查询仍要读取过去的键和值，缓存还会占用显存。',
    log:'缓存通常用于自回归推理。模型权重、位置编码、掩码与词元都要相容，生产系统还会考虑隔离与缓存失效。',
    url:'https://huggingface.co/docs/transformers/cache_explanation',
    python:()=>`old, new = "下周六去看灯", "下周六去买灯。"
prefix = 0
for a, b in zip(old, new):
    if a != b:
        break
    prefix += 1
print("可复用的前缀", new[:prefix])
n, k = 5, 4
print("无缓存", sum(range(n, n + k)))
print("有缓存", n + k - 1)`
  }
}
