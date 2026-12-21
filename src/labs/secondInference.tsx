// SPDX-License-Identifier: MPL-2.0
import {createSignal} from 'solid-js'
import {decoding,allocation,arrangement,commonPrefix} from '../content/cache'
import {batches, replies} from '../content/reply'
import {Readout, Slider, Select, Bar, picks, seq, frac, type Trial} from './secondKit'

export function kv():Trial {
  const before = [...'下周六去看灯']
  const after = [...'下周六去买灯。']
  const cached = picks()
  const [prompt,setPrompt]=createSignal(1)
  const [length,setLength]=createSignal(1)
  // One decoded token per step, including the first token from prefill.
  const reuse=commonPrefix(before,after)
  const log=()=>decoding(prompt(),length())
  return {
    rounds:[{
      task:'把「下周六去看灯」改成「下周六去买灯。」连句号也算一个位置。只点亮新句中各层都能直接复用 K、V 的字。模型与位置编码不变。',
      hint:'逐位比较。因果模型中，改动位置及其后的表示可能都变了。动词后面的「灯」也要想想，它读过的前文还一样吗？',
      view:()=> <>
        <p class="st-note">旧句缓存</p>
        <div class="st-tokens">{before.map(t=><span>{t}</span>)}</div>
        <p class="st-note">新句　·　点选复用</p>
        <div class="st-tokens">{after.map((t,i)=><button type="button" aria-pressed={cached.has(i)?'true':'false'}
          onClick={()=>cached.toggle(i)}>{t}</button>)}</div>
        <p class="st-note">已选 {cached.items().length} 个位置。每一层的键和值都要匹配。</p>
      </>,
      solve:()=>cached.set(seq(reuse)),
      check:()=>cached.items().some(i=>i>=reuse)?'从「买」开始，输入前缀已经不同。不能只按字面相同复用。':cached.items().length<reuse?'改动前还有位置可以直接沿用。':''
    },{
      task:'换一条完整请求。从日志倒推输入和输出长度。逐次重算处理了 26 个位置，沿用缓存只处理了 8 个。只统计 K、V 投影。',
      hint:'两次计算最后都读到第 8 个位置。没有缓存时，从 8 开始倒着加。8 + 7 + 6，还差几个才到 26？',
      view:()=> <>
        <Slider label="输入长度" min={1} max={8} value={prompt()} set={setPrompt}/>
        <Slider label="输出长度" min={1} max={6} value={length()} set={setLength}/>
        <Bar label="逐次重算" value={log().total} max={Math.max(1,log().total)} text={log().steps.map(s=>s.context).join('+')+' = '+log().total}/>
        <Bar label="沿用 KV" value={log().cached} max={Math.max(1,log().total)}
          text={prompt()+' + '+(length()-1)+' = '+log().cached}/>
      </>,
      solve(){setPrompt(5);setLength(4)},
      check:()=>prompt()===5&&length()===4?'':'预填充已经给出了第一个结果。先让下行总数为 8，再调整输入输出的分配。'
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

export function gqa():Trial {
  const heads=[1,2,4,8]
  const [chosen,setChosen]=createSignal(3)
  const [ctx,setCtx]=createSignal(2)
  const length=()=>[1024,2048,4096,8192][ctx()]
  const count=()=>heads[chosen()]
  // K + V, 16 layers, width 64, BF16, batch size one.
  const memory=()=>allocation(length(),count()).mib
  const layout=()=>arrangement(8,count())
  return {
    rounds:[{
      task:'8 个查询头可以分组共用键值头。请保留至少 4096 个位置，在 64 MiB 的 KV 预算内，选择尽可能多的键值头。',
      hint:'同一方框内的查询头共用底下那对 K、V。4096 个位置时，每对占 16 MiB。先调到 4096，再从 8 对向下减。',
      view:()=> <>
        <Select label="上下文长度" choices={[1024,2048,4096,8192]} value={ctx()} set={setCtx}/>
        <Select label="键值头数" choices={heads} value={chosen()} set={setChosen}/>
        <div class="st-heads">
          {layout().bundles.map((bundle,k)=><div class="st-kv" style={{'--st-hue':String(k*47+175)}}>
            <span>{bundle.map(q=><strong>Q{q}</strong>)}</span>
            <b aria-hidden="true">↓</b>
            <span class="st-pair"><em>K{k+1}</em><em>V{k+1}</em></span>
          </div>)}
        </div>
        <Bar label={layout().style} value={memory()} max={64} scale={256} text={memory()+' / 64 MiB'} hot={memory()>64}/>
        <p class="st-note">每组 {layout().each} 个查询头，共用一对 K、V。白线标出 64 MiB。<br/>2 × {count()} 对 × {length()} 个位置 × 16 层 × 64 维 × 2 字节。仅计单个请求的 BF16 缓存。</p>
      </>,
      solve(){setCtx(2);setChosen(2)},
      check:()=>length()<4096?'我们答应留四千零九十六个位置。先把它们还回来。'
        :length()>4096?'位置留得很宽裕。收回到 4096，看看键和值还能留几组。'
        :memory()>64?'这次装了 128 MiB，刚好多了一倍。把键值头数减半看看。'
        :count()<4?'还装得下。多留一档键值头试试。':''
    }],
    result:()=>`${count()} 对键值头　·　KV 占用 ${memory()} MiB`,
    insight:'4 对键值头各供 2 个查询头使用，缓存相当于 8 对的一半。只有 1 对叫 MQA，8 对各自独立是 MHA。分组是架构与训练选择，不能随意删掉已训练好的头来保证同等质量。',
    log:'Ainslie 等人在 2023 年的 GQA 论文里研究了分组查询注意力及既有多头检查点的再训练方案。',
    url:'https://arxiv.org/abs/2305.13245',
    python:()=>`layers, length, width = 16, 4096, 64
q_heads, kv_heads, size = 8, 4, 2
assert q_heads % kv_heads == 0
kv_bytes = 2 * layers * length * kv_heads * width * size
print(kv_bytes / (2**20), "MiB")
for q in range(q_heads):
    print("Q", q + 1, "用 KV", q // (q_heads // kv_heads) + 1)`
  }
}

export function decode():Trial {
  const batch=[...batches]
  const [group,setGroup]=createSignal(0)
  const [policy,setPolicy]=createSignal(0)
  const trace=()=>replies(group(),policy())
  const ttft=()=>trace().ttft
  const itl=()=>trace().itl!
  const total=()=>trace().total
  const perSec=()=>trace().rate
  return {
    rounds:[{
      task:'每位客人要 10 个词元。用这台练习机的模拟计时，调整同批请求数和额外等待，做到首词元不超 150 ms、后续间隔不超 25 ms，整批输出吞吐至少 115 词元/秒。',
      hint:'从 4 条同批开始。预填充已经给出首个词元，剩下 9 个间隔。减少额外等待能让首个词元更早到。',
      view:()=> <>
        <Select label="同批请求" choices={batch} value={group()} set={setGroup}/>
        <Select label="额外等待" choices={['0 ms','22 ms','75 ms']} value={policy()} set={setPolicy}/>
        <div class="st-latency">
          <i style={{width:frac(ttft()/total())}}>首词</i>
          {seq(9).map(i=><i style={{width:frac(itl()/total())}}>{i+2}</i>)}
        </div>
        <div class="st-metrics">
          <Readout label="首词元 TTFT" value={ttft()+' ms'} good={ttft()<=150}/>
          <Readout label="词元间隔 ITL" value={itl()+' ms'} good={itl()<=25}/>
          <Readout label="总吞吐（词元/秒）" value={perSec().toFixed(1)} good={perSec()>=115}/>
        </div>
        <p class="st-note">请求同时就绪，含等待与预填充。整批 {batch[group()]*10} 个输出词元 ÷ {total()} ms × 1000。</p>
      </>,
      solve(){setGroup(2);setPolicy(0)},
      check:()=>itl()>25?'这一批挤得太满，后面的词元也到得慢了。减到四条看看。'
        :ttft()>150?'第一声就晚了。把额外等待减到零，看看首词元能早到多少。'
        :perSec()>=115?'':batch[group()]===4?'四条已经齐了。这二十二毫秒，还要等谁？'
        :'先把同批请求凑到四条，看看一秒钟总共能写出多少词元。'
    }],
    result:()=>`首词元 ${ttft()} ms　·　整批吞吐 ${perSec().toFixed(1)} 词元/秒`,
    insight:'预填充可以并行看整段输入。生成后续词元时，每次都依赖上一个结果。更高的总吞吐不保证每个人更早读到答案。这个小模型把网络时延设为零，且各步等长。',
    log:'延迟和吞吐的分母不同。实际报告还要说明输入输出长度、并发方式、计时范围与尾部延迟。',
    url:'https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html',
    python:()=>`# 模拟计时，毫秒
batch, tokens = ${batch[group()]}, 10
ttft, itl = ${ttft()}, ${itl()}
elapsed_ms = ttft + (tokens - 1) * itl
print("每请求用时", elapsed_ms, "ms")
print("整批吞吐", 1000 * batch * tokens / elapsed_ms)`
  }
}
