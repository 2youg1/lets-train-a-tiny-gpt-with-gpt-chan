// SPDX-License-Identifier: MPL-2.0
import {createSignal} from 'solid-js'
import {formats as floatFormats,wordSize,tiny,near,rounded,digits} from '../content/precision'
import {pairOfBuses} from '../content/parallelism'
import {jobs,learningRate} from '../content/turning'
import {answer,firstSum,nextSum,merge} from '../content/stream'
import {tray,portions,perCard} from '../content/trays'
import {serialProfile} from '../content/timings'
import {practiceTimes,startingTime,threshold} from '../content/recordBook'
import {footfalls,turningPath} from './adam'
import {
  Bar, Readout, Select, Slider, Tiles, boardRules, ddp, frac,
  picks, replace, seq, sum, type Trial
} from './secondKit'

export function baseline():Trial {
  const runs = practiceTimes
  const [count, setCount] = createSignal(0)
  const [choice,setChoice] = createSignal(-1)
  const times = () => runs.slice(0,count()).sort((a,b) => a-b)
  return {
    rounds:[{
      task:'天文台模拟赛。预热后，在相同条件下复跑五趟。选出达标用时的中位数，作为今晚的基线。',
      hint:'每趟都跑到相同的验证目标。把秒数从小到大排列，五个数中间的那一个就是中位数。',
      view:()=> <>
        <p class="st-note">模拟计时　·　从训练开始到验证损失 ≤ {threshold}　·　五趟都保留</p>
        <div class="st-columns">{runs.map((time,i)=>
          <button type="button" disabled={i>=count()} aria-pressed={choice()===i?'true':'false'} onClick={()=>setChoice(i)}>
            <small>第 {i+1} 趟</small>
            <span><i style={{height:(i<count()?time/170*100:0)+'%'}}/></span>
            <b>{i<count()?time+' s':'—'}</b>
          </button>)}</div>
        <div class="st-inline">
          <button type="button" class="st-teal" disabled={count()===runs.length}
            onClick={()=>setCount(n=>Math.min(n+1,runs.length))}>{count()<5?'复跑一次':'已集齐五趟'}</button>
          <span>排序后　{times().join(' · ')||'等待第一趟'}</span>
        </div>
      </>,
      solve(){setCount(runs.length);setChoice(runs.findIndex(v=>v===startingTime))},
      check:()=>count()<runs.length?'我把茶温着。先跑完约定的五趟，好吗？':
        runs[choice()]!==startingTime?'柱子可没换座位。底下从小到大数到第三个，再到上面找写着这个秒数的那一根。':''
    }],
    result:()=>`中位数 ${runs[choice()]} 秒　·　共 5 趟`,
    insight:'132 秒把这组结果分成两半。最快一次很诱人，却不能代表平时。中位数也要配合原始数据，160 秒的异常仍值得调查。',
    log:'2024.05.28　llm.c 跑出了 45 分钟的起始参照。这里的五次模拟计时用于练习稳健统计，主榜另有规则。',
    python:()=>`from statistics import median
# 五次独立复跑，使用相同的计时范围与达标条件
seconds = [${runs.join(', ')}]
print(sorted(seconds))
print("基线（秒）", median(seconds))`
  }
}

export function rules():Trial {
  const s = picks()
  const examples = [
    ['8×H100','原样','3.274','0.005','算法'],
    ['8×H100','删难题','3.250','0.002','算法'],
    ['8×H100','原样','3.279','0.08','算法'],
    ['8×H100','原样','3.277','—','纯系统'],
    ['8×H200','原样','3.273','0.002','算法'],
  ]
  return {
    rounds:[{
      task:'审核模拟提交。点亮所有通过这几项初筛的行。其他条件视为满足，表中的损失取验证集均值。',
      hint:'同为 8 张 H100，保留原词元流，平均损失 ≤ 3.28。改算法还需 p < 0.01 的统计证据。纯系统改动只豁免这一项。',
      view:()=> <>
        <div class="st-review">
          <div><span>硬件</span><span>数据流</span><span>损失</span><span>p 值</span><span>改动</span></div>
          {examples.map((row,i)=><button type="button" aria-pressed={s.has(i)?'true':'false'} onClick={()=>s.toggle(i)}>
            {row.map(val=><span>{val}</span>)}</button>)}
        </div>
        <p class="st-note">8 张 H100　·　原词元流　·　平均验证损失 ≤ 3.28<br/>算法改动须 p &lt; 0.01，纯系统改动免查 p 值。</p>
      </>,
      solve:()=>s.set([0,3]),
      check:()=>s.has(1)?'难题也得留下。训练和验证用的词元，都按原来的顺序放回去。':s.has(2)?'损失过线了。再看第三行，0.08 比 0.01 大。改了学法，这一栏也得过。':s.has(4)?'这组用了 H200。换硬件会改变赛道。':!s.has(0)?'第一组的损失与统计证据都足够。':!s.has(3)?'第四行只把原来的计算做快。这一行，p 值空着也能过。':''
    }],
    result:()=>`通过初审　·　第一组与第四组`,
    insight:'第一、四组过了这几道门槛。p 值不能告诉你省了几秒，也不能直接当成结论出错的概率。评测课再看它是什么意思。',
    log:'课题依据主赛道的部分规则。正式提交还要满足计时、复现等完整要求，请查原始规则。',
    url:boardRules,
    python:()=>`# 教学初筛，p 由提交者的多次复跑日志另算
def eligible(hardware, same_stream, loss, p, systems_only):
    evidence = systems_only or (p is not None and p < .01)
    return (hardware == "8×H100" and same_stream
            and loss <= 3.28 and evidence)

print(eligible("8×H100", True, 3.274, 0.005, False))`
  }
}

export function profile():Trial {
  const labels = serialProfile.map(r=>r[0])
  const ms = serialProfile.map(r=>r[1])
  const s = picks()
  const after = (i:number)=>ms[i]/(s.has(i)?2:1)
  const total = ()=>sum(ms.map((_,i)=>after(i)))
  return {
    rounds:[{
      task:'一轮串行训练用时 40 毫秒。两处代码各能提速一倍。给耗时图选择两段，让总时间降至 25 毫秒以内（含）。',
      hint:'20 毫秒减半能省 10 毫秒。先找最长的一条，再看剩余几条谁能省下 5 毫秒。',
      view:()=> <>
        <p class="st-note">几张卡合并梯度的时间，在这里单列为「同步梯度」。</p>
        <div class="st-profile">{labels.map((name,i)=>
          <button type="button" aria-pressed={s.has(i)?'true':'false'} onClick={()=>s.toggle(i)}>
            <Bar label={name} value={after(i)} max={20} text={after(i)+' ms'} hot={s.has(i)} />
          </button>)}</div>
        <div class="st-metrics">
          <Readout label="改动预算" value={s.items().length+' / 2'} good={s.items().length<=2}/>
          <Readout label="单步时间" value={total()+' ms'} good={total()<=25}/>
          <Readout label="整体加速" value={(40/total()).toFixed(2)+'×'}/>
        </div>
      </>,
      solve:()=>s.set([1,2]),
      check:()=>s.items().length>2?'我们只有两次改动的预算。再点一次就能撤回。':total()>25?'看那些还没动过的长条，哪一个减半最划算？':''
    }],
    result:()=>`40 ms → ${total()} ms　·　节省 ${frac(1-total()/40)}`,
    insight:'矩阵计算和同步各快一倍，全程只快到 1.6 倍。真实 GPU 可能同时做几件事，重叠的区间不能重复相加。改完要再量，因为瓶颈会移动。',
    log:'2025.11.16　榜单第 44 项把 Adam 的处理接入反向传播。读耗时图能帮助发现这种可利用的空隙。',
    python:()=>`times = [5, 20, 10, 5]  # 模拟串行时间，单位 ms
optimized = {1, 2}
new = []
for i, t in enumerate(times):
    new.append(t / 2 if i in optimized else t)
print(sum(new), sum(times) / sum(new))`
  }
}

export function batch():Trial {
  const powers=portions
  const [micro,setMicro]=createSignal(0)
  const [steps,setSteps]=createSignal(0)
  const size=()=>powers[micro()]
  const accum=()=>powers[steps()]
  const result=()=>tray(size(),accum(),8)
  const globalBatch=()=>result().global
  const memory=()=>result().memory
  return {
    rounds:[{
      task:'8 张卡，每卡可用 20 GiB，目标每次更新吃进 128 条等长样本。在不超显存的前提下，尽量少做梯度累积。',
      hint:'每张卡每次更新须处理 16 条。显存按 8 + 2 × 单卡微批量估算。先找到能装下的最大一档，再凑满 16 条。',
      view:()=> <>
        <Select label="单卡微批量" choices={powers} value={micro()} set={setMicro}/>
        <Select label="累积轮数" choices={powers} value={steps()} set={setSteps}/>
        <Bar label="单卡显存" max={perCard} scale={40} value={memory()} text={memory()+' / 20 GiB'} hot={!result().fits}/>
        <Bar label="全局批量" max={128} scale={2048} value={globalBatch()} text={globalBatch()+' / 128 条'} hot={globalBatch()!==128}/>
        <p class="st-note">白线分别标出显存上限和目标批量。<br/>单卡显存估算　8 + 2 × {size()} = {memory()} GiB<br/>全局批量　{size()} 条 × {accum()} 轮 × 8 卡 = {globalBatch()} 条。每轮释放激活值，保留累积梯度。</p>
      </>,
      solve(){setMicro(2);setSteps(2)},
      check:()=>!result().fits?'这一档装不下。把单卡微批调小一些，累积可以补回来。':globalBatch()!==128?'重新数一遍。微批 × 累积轮数 × 卡数需要恰好是 128。':accum()>4?'已经能跑了。还有余量，试着把微批翻倍，把累积轮数减半。':''
    }],
    result:()=>`全局 ${globalBatch()} 条　·　每卡 ${memory()} GiB`,
    insight:'每卡一次放 4 条，分 4 轮累积，8 张卡一起更新。等长、等权样本对每轮平均损失再除以累积轮数。不等长时还要按有效词元数计权。实际最快档位需要实测。',
    log:'2025.01.26　一次降低批量的实验刷新了训练时间。批量影响单步用时，也可能改变达到目标所需的步数。',
    python:()=>`micro, accumulation, devices = 4, 4, 8
print(micro * accumulation * devices)
# PyTorch 伪代码，等长微批，数据并行取卡间梯度均值
# optimizer.zero_grad()
# for _ in range(accumulation):
#     (model.mean_loss(next(batches)) / accumulation).backward()
# optimizer.step()`
  }
}

export function precision():Trial {
  const formats=floatFormats.map(f=>f.name)
  const [act,setAct]=createSignal(0)
  const [master,setMaster]=createSignal(1)
  const bytes=()=>wordSize(floatFormats[act()])/8
  const smallest=()=>rounded(tiny,floatFormats[act()])
  const update=()=>rounded(near,floatFormats[master()])
  return {
    rounds:[{
      task:'每个激活值最多占 2 字节，试存 10⁻⁹，不能舍入到零。另选主权重格式，让 1.0001 的小变化在舍入后依然保留。本轮不做缩放。',
      hint:'BF16 和 FP32 的指数范围都很宽，FP32 的有效数字更多。激活值要范围，主权重要细节。',
      view:()=> <>
        <Select label="激活值" choices={formats} value={act()} set={setAct}/>
        <Select label="主权重" choices={formats} value={master()} set={setMaster}/>
        <div class="st-metrics">
          <Readout label="每个激活值" value={bytes()+' 字节'} good={bytes()<=2}/>
          <Readout label="10⁻⁹ 舍入后" value={digits(smallest())} good={smallest()!==0}/>
          <Readout label="1.0001 舍入后" value={digits(update())} good={update()!==1}/>
        </div>
        <p class="st-note">指数管范围，有效位管精细程度。这里舍入到最近的数，正好居中就选末位为偶的。e−10 表示再乘 10⁻¹⁰。</p>
      </>,
      solve(){setAct(2);setMaster(0)},
      check:()=>bytes()>2?'激活值要占一大块地方。试试两字节的格式。':smallest()===0?'小数下溢成了零。看看另一种两字节格式的指数范围。':update()===1?'1.0001 和 1 舍入成同一个数了。给主权重多留几位。':''
    }],
    result:()=>`${formats[act()]} 激活值　·　${formats[master()]} 主权重`,
    insight:'这里用 BF16 省激活显存，用 FP32 主权重保住小更新。FP16 训练常给损失放大再还原梯度，以减少梯度下溢。这救不回前向里已经丢掉的值。',
    log:'2024.11.08　第 10 项纪录采用 BF16 激活值。不同硬件支持的格式和加速幅度不同。',
    python:()=>`from math import frexp, ldexp
from struct import pack, unpack
for x in [1e-9, 1.0001]:
    f32 = unpack("f", pack("f", x))[0]
    f16 = unpack("e", pack("e", x))[0]
    # 本例的两个数均在 BF16 正规范围内
    # 将尾数 m 缩放，保留 8 位有效二进制数字
    m, e = frexp(x)
    bf16 = ldexp(round(m * 256), e - 8)
    print("FP32", f32, "FP16", f16, "BF16", bf16)`
  }
}

// In the two equal-logit tiles, shifting by ln(2) halves the old exponential weights.
export function flash():Trial {
  const [scale,setScale]=createSignal(10)
  const old=()=>scale()/10
  const combined=()=>merge(firstSum,nextSum,old())
  const z=()=>combined().denominator
  const n=()=>combined().numerator
  const target=Math.round(10*merge(firstSum,nextSum).oldScale)
  return {
    rounds:[{
      task:`后块每项都高出 ln(2)，取指数后分量翻倍。把前块的分子和分母一起换到新尺度，让输出和一次全算的 ${answer.toFixed(2)} 对齐。`,
      hint:'为稳定起见先减去最大分数再取指数。最高分增加 ln(2)，旧权重需要乘 exp(−ln(2))，也就是 0.5。',
      view:()=> <>
        <div class="st-blocks">
          <div>前块　值 2、4<br/>分子 {firstSum.numerator}　分母 {firstSum.denominator}<br/><b>× {old().toFixed(1)}</b></div>
          <span>＋</span>
          <div>后块　值 5、7<br/>分子 {nextSum.numerator}　分母 {nextSum.denominator}<br/><b>× 1.0</b></div>
        </div>
        <Slider label="旧块校正" min={0} max={10} value={scale()} text={old().toFixed(1)} set={setScale}/>
        <div class="st-metrics">
          <Readout label="合并分子" value={n().toFixed(1)}/>
          <Readout label="合并分母" value={z().toFixed(1)}/>
          <Readout label="相除得到输出" value={combined().output.toFixed(2)} good={scale()===target}/>
        </div>
        <p class="st-note">每块内两项同分，先各记一份。现在后块每项仍记一份，前块每项记多少？</p>
      </>,
      solve:()=>setScale(target),
      check:()=>scale()===target?'':scale()>target?'你看，前块的两个小值把输出拉低了。旧权重还需要缩小。':'输出大过 5 了。前块的份量可以再多一点。'
    }],
    result:()=>`分子 ${n()} ÷ 分母 ${z()} = ${n()/z()}`,
    insight:'在线 softmax 把两块换到同一标尺上，再合并分子与分母。FlashAttention 借助分块减少大显存读写，不必写出完整分数矩阵。常规全注意力仍要计算所有允许的词元对。',
    log:'FlashAttention 论文发表于 2022 年。2025.09.03 的主榜纪录使用了 FlashAttention 3，同时还改了文档长度等设置。',
    url:'https://arxiv.org/abs/2205.14135',
    python:()=>`from math import exp, log
# 两块只保留最大分数、指数权重和、值的加权和
m1, z1, n1 = 1.0, 2, 6
m2, z2, n2 = 1.0 + log(2), 2, 12
m = max(m1, m2)
a, b = exp(m1 - m), exp(m2 - m)
print((a * n1 + b * n2) / (a * z1 + b * z2))`
  }
}

export function adam():Trial {
  const grads=turningPath
  const [beta,setBeta] = createSignal(0)
  const [divide,setDivide] = createSignal(0)
  const evaluate=(mul:number)=>{
    const end=footfalls(grads.map(raw=>raw*mul),{beta1:beta()/10,beta2:.99,rate:1}).at(-1)!
    return divide()?-end.move:end.direction
  }
  const stable=()=>Math.abs(evaluate(1)-evaluate(10))<1e-4
  return {
    rounds:[{
      task:'B 的梯度是 A 的 10 倍。β₁ 是第一本账里保留旧平均数的比例。选好它和缩放方式，让第 4 步两个参数都减小，步幅接近。',
      hint:'末次梯度为负，前几步总体为正。先试着保留九成历史，再除以各自梯度平方均值的平方根，比较两行。',
      view:()=> <>
        <div class="st-note">梯度 A　+2　−1　+2　−1　　梯度 B　+20　−10　+20　−10</div>
        <Slider label="保留旧信息 β₁" min={0} max={9} value={beta()} text={frac(beta()/10)} set={setBeta}/>
        <Select label="更新幅度" choices={['直接用动量','除以均方根']} value={divide()} set={setDivide}/>
        {[1,10].map((k,i)=><Bar label={i?'参数 B':'参数 A'}
          value={Math.abs(evaluate(k))} max={Math.max(.001,Math.abs(evaluate(10)),Math.abs(evaluate(1)))}
          text={(evaluate(k)>0?'−':evaluate(k)<0?'+':'')+Math.abs(evaluate(k)).toFixed(3)} hot={evaluate(k)<=0}/>)}
        <p class="st-note">显示单位学习率下的参数改变量，β₂ = 0.99，已做初期偏差校正。这里先关掉权重衰减。</p>
      </>,
      solve(){setBeta(9);setDivide(1)},
      check:()=>evaluate(1)===0?'正负刚好抵消了。多留一成旧账试试。':evaluate(1)<0?'只盯着末次梯度会被负号带偏。再多记住几步。':!stable()?'方向一致了。试着让 B 用自己的均方根缩小步幅。':''
    }],
    result:()=>`β₁ = ${beta()/10}　·　两个参数的改变量均约 ${(-evaluate(1)).toFixed(3)}`,
    insight:'一阶矩平滑方向，二阶矩记录尺度。Adam 按每个参数的历史尺度调节步幅。AdamW 还将权重衰减从自适应梯度更新中分离出来。此处目标针对这段特定数据。',
    log:'AdamW 的算法与参数说明可查 PyTorch 文档。真实训练还需设置学习率、衰减与数值稳定项。',
    url:'https://docs.pytorch.org/docs/stable/generated/torch.optim.AdamW.html',
    python:()=>`from math import sqrt
b1, b2 = ${beta()/10}, 0.99
for scale in (1, 10):
    m = v = 0
    for g in [2, -1, 2, -1]:
        g *= scale
        m = b1*m + (1-b1)*g
        v = b2*v + (1-b2)*g*g
    m_hat = m / (1-b1**4)
    v_hat = v / (1-b2**4)
    print(-m_hat / (sqrt(v_hat) + 1e-8))`
  }
}

export function muon():Trial {
  const s = picks()
  return {
    rounds:[{
      task:'按早期 Muon 的常见分工，把适合交给它的参数点亮。剩下的沿用 AdamW。别只看维数，也看看它在网络中的角色。',
      hint:'只选隐藏层的二维权重矩阵。输入词表、输出层、偏置和归一化向量仍交给 AdamW。',
      view:()=> <>
        <p class="st-note">这次线性层的权重按「输出宽度 × 输入宽度」列出，和上回数参数时横竖换了，个数不变。</p>
        <Tiles labels={jobs.map(([job,shape])=>job+' ['+shape.replace(' × ',', ')+']')}
          selected={s.has} toggle={s.toggle}/>
        <div class="st-metrics">
          <Readout label="Muon" value={s.items().length+' 项'}/>
          <Readout label="AdamW" value={jobs.length-s.items().length+' 项'}/>
        </div>
      </>,
      solve:()=>s.set(jobs.flatMap(([, ,who],k)=>who==='Muon'?[k]:[])),
      check:()=>s.has(0)||s.has(5)?'输入输出也是二维，但我们复刻的这版配方把它们单独处理。':s.has(2)||s.has(4)?'偏置和归一化增益都是一列数。先把它们留在 AdamW 那边。':s.items().length<2?'注意力和前馈层里都藏着一块二维权重。':''
    }],
    result:()=>`隐藏层矩阵用 Muon　·　其他参数用 AdamW`,
    insight:'Muon 先汇集梯度动量，再用迭代近似正交化更新矩阵，缓和少数方向过强的问题。选择的是更新方向，训练中的权重本身不必正交。',
    log:'2024.10.04　主榜引进 Muon，用时降至 24.9 分钟。分组参考提出者的早期说明，后续配方仍在演变。',
    url:'https://kellerjordan.github.io/posts/muon/',
    python:()=>`# 按本例的语义角色给参数分组
roles = ["embedding", "hidden_matrix", "norm",
         "hidden_matrix", "bias", "head"]
muon, adamw = [], []
for i, role in enumerate(roles):
    group = muon if role == "hidden_matrix" else adamw
    group.append(i)
print(muon, adamw)`
  }
}

export function schedule():Trial {
  const [warm,setWarm]=createSignal(0)
  const [cool,setCool]=createSignal(1)
  const rate=(i:number)=>learningRate(i,warm(),cool())
  const steady=()=>20-warm()-cool()
  return {
    rounds:[{
      task:'天文台定 20 步，前 15% 热身。借第 26 号的 45% 冷却，再借第 19 号的末步一成。每步占 5%，中间保持峰值。',
      hint:'20 × 15% = 3，20 × 45% = 9。第一次碰到峰值仍算热身的最后一步。峰值设为 1，末步落在 0.1。',
      view:()=> <>
        <div class="st-schedule" role="img" aria-label="20 步相对学习率图">
          {seq(20).map(i=><i data-phase={i<warm()?'warm':i>=20-cool()?'cool':'flat'}
            style={{height:frac(rate(i))}} title={`第${i+1}步　${rate(i).toFixed(2)}`}/>)}
        </div>
        <Slider label="热身" min={0} max={8} value={warm()} text={warm()+' 步'} set={setWarm}/>
        <Slider label="冷却" min={1} max={12} value={cool()} text={cool()+' 步'} set={setCool}/>
        <p class="st-note">热身 {frac(warm()/20)}　恒定 {steady()} 步　冷却 {frac(cool()/20)}　末步 {rate(19).toFixed(1)}</p>
      </>,
      solve(){setWarm(3);setCool(9)},
      check:()=>warm()!==3?'看第一段。20 步里，每一步占 5%。':cool()!==9?'终点固定了，再找找开始下降的位置。':''
    }],
    result:()=>`热身 ${warm()} 步　·　恒定 ${steady()} 步　·　冷却 ${cool()} 步`,
    insight:'热身让开头的更新更缓，冷却让结尾的步子更小。在时间有限的训练里，曲线如何分段也是可测的设计变量。20 步只是把形状展开给你看。',
    log:'2025.07.13　第 26 项纪录提高了冷却占比到 0.45，同时调整了文档边界。这里的热身长度由天文台自设。',
    python:()=>`warm, cool, steps = 3, 9, 20
for t in range(1, steps + 1):
    if t <= warm:
        rate = t / warm
    elif t <= steps - cool:
        rate = 1
    else:
        rate = 1 - .9 * (t - (steps - cool)) / cool
    print(t, round(rate, 3))`
  }
}

export function parallel():Trial {
  const [where,setWhere]=createSignal<number[]>(seq(8).map(()=>0))
  const bins=()=>seq(4).map(i=>where().filter(x=>x===i).length)
  const even=()=>bins().every(x=>x===2)
  return {
    rounds:[{
      task:'四张卡各有一份相同的模型。点一片数据，它会轮转到下一张卡。把八片等长数据均匀分出去，每片只用一次。',
      hint:'可按 A、B、C、D、A、B、C、D 分，也可以换一种顺序。每张卡最终拿两片。',
      view:()=> <>
        <div class="st-shards">
          {seq(8).map(i=><button type="button" onClick={()=>setWhere(w=>replace(w,i,(w[i]+1)%4))}
            data-bin={where()[i]}>片 {i+1}　<b>{'ABCD'[where()[i]]}</b></button>)}
        </div>
        {seq(4).map(i=><Bar label={'GPU '+'ABCD'[i]} value={bins()[i]} max={8} text={bins()[i]+' 片'} hot={bins()[i]>2}/>)}
        <p class="st-note">同步训练时，其余卡要等最后一张算完。最忙的一张要处理 {Math.max(...bins())} 片。</p>
      </>,
      solve:()=>setWhere(seq(8).map(i=>i%4)),
      check:()=>even()?'':'看看哪张卡超过两片。大家步调一致时，再一起更新模型。'
    }],
    result:()=>`4 份副本　·　每卡 2 片数据`,
    insight:'数据并行里，每张卡各算一份。样本等权且每卡样本一样多，才能直接平均各卡的样本均值。按词元算损失时，就按每卡的有效词元数加权。',
    log:'PyTorch DDP 处理副本间的梯度同步。输入切片要由调用者或分布式采样器负责。',
    url:ddp,
    python:()=>`# 本次分片，0 到 3 分别对应 A 到 D
owners = ${JSON.stringify(where())}
for rank in range(4):
    local_data = [i+1 for i, owner in enumerate(owners)
                  if owner == rank]
    print(rank, local_data)`
  }
}

export function comm():Trial {
  const [start,setStart]=createSignal(10)
  const [mean,setMean]=createSignal(0)
  const trip=()=>pairOfBuses(start())
  const end=()=>trip().done
  return {
    rounds:[{
      task:'换两桶大小不同的任务。第一桶梯度在第 4 毫秒就绪，通信耗时 5 毫秒。第二桶在第 10 毫秒就绪，通信耗时 2 毫秒。选定第一桶的发送时刻，让同步在第 12 毫秒完成。两张卡各读两条等权样本，局部平均梯度是 2 和 6。合在一起，平均梯度多大？',
      hint:'第一桶只能在第 4 毫秒或之后发送。最好在第二桶就绪前传完。两卡梯度 2 和 6 的平均是 4。',
      view:()=> <>
        <div class="st-time" role="img" aria-label="计算与通信时间线，满格为17毫秒">
          <div><i style={{width:frac(4/17)}}>计算 1</i><i style={{width:frac(6/17)}}>计算 2</i></div>
          <div><i style={{'margin-left':frac(start()/17),width:frac(5/17)}}>同步 1</i>
            <i style={{'margin-left':frac((trip().startSecond-start()-5)/17),width:frac(2/17)}}>2</i></div>
        </div>
        <Slider label="首桶发出" min={0} max={10} value={start()} text={start()+' ms'} set={setStart}/>
        <Slider label="梯度 2、6 合并" min={0} max={8} value={mean()} set={setMean}/>
        <p class="st-note">{!trip().possible?'梯度尚未算好，无法发送':`总计 ${end()} ms，较串行节省 ${trip().saved} ms`}</p>
      </>,
      solve(){setStart(4);setMean(4)},
      check:()=>!trip().possible?'数据还在计算，先等等第一桶。':end()!==12?'同步 1 挡住了同步 2。试着让它早点出发。':mean()!==4?'这两张卡分到的样本一样多。合计之后还要除以二。':''
    }],
    result:()=>`首桶在第 ${start()} ms 发出　·　总用时 ${end()} ms`,
    insight:'先就绪的梯度可以一边传、一边继续算别的层。最后一桶的通信仍露在计算之后。缩小分桶有助于更早发送，也会增加启动次数。',
    log:'2025.05.24 至 05.30　更快的梯度归约、通信计算重叠、改用 reduce-scatter 相继登榜。这里模拟单条通信通道。',
    python:()=>`ready = [4, 10]
duration = [5, 2]
first_start = ${start()}
assert first_start >= ready[0]
first_done = first_start + duration[0]
finish = max(first_done, ready[1]) + duration[1]
print("梯度均值", (2 + 6) / 2)
print("用时", finish, "ms")`
  }
}
