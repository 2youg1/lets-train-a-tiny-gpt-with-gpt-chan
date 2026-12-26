// SPDX-License-Identifier: MPL-2.0
import {createSignal} from 'solid-js'
import {
  Readout, Slider, Select, Bar, Tiles, picks, replace, frac, type Trial
} from './secondKit'

import {examples, grade as gradeAnswer, criteria, lateReplies, facts, gradeLetters, passedLetters,
  formats as names, fmtA, fmtB, result, sizes, hits, minLong, minQuestions} from '../content/protocol'
import {families, sources, heldOut, variantsOf, mixed, months, newForecast, checkSnapshot, onTime} from '../content/exam'

import { agreed, conditions, ProtocolSlip, Standings } from './protocolSlip'

export function leak():Trial {
  const held = picks()
  const [border,setBorder] = createSignal(1)
  const known = picks()
  return {
    rounds:[{
      task:'考一张没见过的表。点亮「白鹭」和它的同源题留作测试，其余拿来训练。',
      hint:'同一张表生成的改写题、翻译题，甚至答案不同的题，也共享原始信息。按表的名字分组。',
      view:()=> <>
        <Tiles labels={sources.map(pair=>pair.join(' · '))}
          selected={held.has} toggle={held.toggle}/>
        <div class="st-metrics">
          {families.map(name=>{
            const group=variantsOf(name)
            const count=()=>group.filter(held.has).length
            const split=()=>mixed(name,held.items())
            return <Readout label={name} value={split()?'跨集合':count()?'测试':'训练'} good={!split()}/>
          })}
        </div>
      </>,
      solve:()=>held.set([...heldOut]),
      check:()=>held.items().some(i=>!heldOut.includes(i))?'训练还需要两张表。只把白鹭一家移走就好。':held.items().length!==heldOut.length?'再找找同源题。即使问了不同的时间，模型也可能认出原表。':''
    },{
      task:'每天 18:00 预报当晚的末班车会不会晚点。留最后两个月考试。再点亮交卷时能用到的全部消息。',
      hint:'先圈出训练用的月份。再看每一天，预报和事后的实测，哪份在 18:00 前已经到手？',
      view:()=> <>
        <div class="st-calendar">
          {months.map((name,i)=><div data-hold={String(i>=border())}>{name}<b>{i>=border()?'测试':'训练'}</b></div>)}
        </div>
        <Slider label="训练结束月份" min={1} max={5} value={border()} text={months[border()-1]} set={setBorder}/>
        <p class="st-note">五月一日 · 18:00　选出此时可用的全部输入</p>
        <Tiles labels={[...newForecast]} selected={known.has} toggle={known.toggle}/>
      </>,
      solve(){setBorder(4);known.set([...onTime])},
      check:()=>checkSnapshot(border(),known.items())
    }],
    result:()=>`白鹭整组保留　·　五、六月只考试　·　18:00 取数`,
    insight:'评测想问什么，切分就要隔开什么。新表格任务要隔开来源，未来预测还要隔开时间。去重、归一化、词表拟合等流程也要检查是否带入了测试信息。',
    log:'分组交叉验证和时间序列切分是两种不同的工具。若目标同时要求新来源和未来表现，切分也要同时满足这两个约束。',
    url:'https://scikit-learn.org/stable/modules/cross_validation.html',
    python:()=>`# 任务一，按表格来源分组
sources = ["白鹭", "舟山", "白鹭", "风铃", "舟山", "白鹭"]
held = [i for i, name in enumerate(sources) if name == "白鹭"]
train = [i for i in range(len(sources)) if i not in held]
assert not ({sources[i] for i in train} &
            {sources[i] for i in held})
print(train, held)
# 任务二，按时间切分，特征还需按预测时点截断
months = [1, 2, 3, 4, 5, 6]
print(months[:4], months[4:])
# 五月一日的交卷时间。负数表示更早的日期。
logs = [("预报", 17), ("实测", 22),
        ("上周记录", -1), ("到站", 23)]
print([name for name, hour in logs if hour < 18])`
  }
}

export {metric} from './alerts'

import { before, after, seedNames, match, orderB, pilot, finalDeltas, critical5, critical10, interval, repeat } from '../content/paired'

export function variance():Trial {
  const [pair,setPair]=createSignal([-1,-1,-1])
  const [claim,setClaim]=createSignal(-1)
  const [confirm,setConfirm]=createSignal(-1)
  const a=before.slice(0,3)
  const b=orderB.map(i=>after[i])
  const options=orderB.map(i=>seedNames[i]+' '+after[i]+' s')
  function ci(xs:number[],critical:number,decision:()=>number,set:(n:number)=>void) {
    const stats=interval(xs,critical)
    return <>
      <div class="st-deltas">{xs.map(d=><b data-neg={String(d<0)}>{d>0?'+':''}{d}</b>)}</div>
      <div class="st-interval" role="img" aria-label="均值差的置信区间，横轴从−2秒到4秒">
        <i/><b style={{left:frac((stats.lower+2)/6),width:frac((stats.upper-stats.lower)/6)}}/>
        <strong style={{left:frac((stats.mean+2)/6)}}>•</strong>
      </div>
      <p class="st-note">每对节省的秒数 A − B。均值 {stats.mean.toFixed(2)} s，95% 区间 [{stats.lower.toFixed(2)}, {stats.upper.toFixed(2)}] s。金线为零。</p>
      <Select label="这批证据" choices={['支持 B 更快','方向未定','支持 A 更快']} value={decision()} set={set}/>
    </>
  }
  return {
    rounds:[{
      task:'先拿试跑的前三对练手。已核实相同代号有相同的起点。把 A、B 两边的日志按种子配好，比较达标时间。',
      hint:'每一行的白鹭、雨滴、月牙是随机种子的代号。两边代号相同才是一对。',
      view:()=> <>
        {seedNames.slice(0,3).map((name,i)=>
          <Select label={`A　${name} ${a[i]} s`} choices={options}
            value={pair()[i]} set={n=>setPair(p=>replace(p,i,n))}/>)}
        <p class="st-note">已配差值 A − B　{a.map((x,i)=>pair()[i]<0?'—':(x-b[pair()[i]])+' s').join('　')}</p>
      </>,
      solve:()=>setPair(match),
      check(){
        const bad=match.findIndex((n,i)=>pair()[i]!==n)
        return bad<0?'':`看「${seedNames[bad]}」那一行。两边出发时拿的种子得一样。`
      }
    },{
      task:'把剩下两对试跑也放回来。假设各对独立、条件相同，差值近似正态。看这五对的双侧 95% t 区间，能确定方向吗？',
      hint:'正数表示 B 快，负数表示 A 快。区间跨过零，方向就还没确定，这也不能证明相等。',
      view:()=>ci(pilot,critical5,claim,setClaim),
      solve:()=>setClaim(1),
      check:()=>claim()===1?'':'区间两端分居零点两侧。我们还排除不了反过来的情形。'
    },{
      task:'换一批独立种子。事先约定确认实验只在全部十对跑完后看一次，不混入试跑。仍按相同的区间方法判断方向。',
      hint:'留意左端点。两个端点都在零右侧，意味着 B 比 A 用时少的方向得到了支持。',
      view:()=>ci(finalDeltas,critical10,confirm,setConfirm),
      solve:()=>setConfirm(0),
      check:()=>confirm()===0?'':'A − B 是正数时，花的时间更少的是 B。整个区间都落在正的一边。'
    }],
    result:()=>`10 对复跑　·　B 平均少用 ${repeat.mean.toFixed(2)} 秒`,
    insight:'比较的是每对用时差的均值。t 区间约为均值 ± 临界值 × 差值的样本标准差 ÷ √(配对数量)。95% 指这种构造方法在满足假设的重复实验中约有 95% 覆盖真均值，不保证未来每一趟都快。',
    log:'这里演示配对计时，与主榜的平均验证损失显著性要求分开。配对要有共同实验条件，样本很少时还要留意离群值和分布假设。',
    url:'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html',
    python:()=>`from statistics import mean, stdev
from math import sqrt
# 预先约定 10 对，双侧 95%，自由度 9
diff = ${JSON.stringify(finalDeltas)}
margin = ${critical10} * stdev(diff) / sqrt(len(diff))
print(mean(diff) - margin, mean(diff) + margin)`
  }
}

export function benchmark():Trial {
  const locked = picks()
  const [normalize,setNormalize]=createSignal(0)
  const [match,setMatch]=createSignal(0)
  const grade=(answer:string)=>gradeAnswer(answer,normalize(),match()===1)
  const mail=picks()
  const templates = picks()
  const [stable,setStable]=createSignal(-1)
  const spread=(xs:number[])=>{
    const used=xs.filter((_,i)=>templates.has(i))
    return Math.max(...used)-Math.min(...used)
  }
  function report() {
    const n=templates.items().length
    if(!n) return '尚未复跑。选一种写法，看看两款模型各得几分。'
    if(n===1) return '只跑了一种写法。再试一种，才能比较分差。'
    return '已用 '+n+'/3 种。A 相差 '+spread(fmtA)+' 个百分点，B 相差 '+spread(fmtB)+' 个百分点。'
  }
  const [weight,setWeight] = createSignal(9)
  const [winner,setWinner] = createSignal(-1)
  const [release,setRelease] = createSignal(-1)
  const aggregate=(id:'A'|'B')=>result(id,weight()).mark
  return {
    rounds:[{
      task:'替值班员挑一个写回信的模型。开封前该定下哪四条约定？',
      hint:'同一份题、同一份生成预算、先写指标和报告计划。不要看了结果再换条件，也别拿测试题调提示词。',
      view:()=> <>
        <ProtocolSlip step={1} chosen={locked.items()} />
        <Tiles labels={conditions} selected={locked.has} toggle={locked.toggle}/>
      </>,
      solve:()=>locked.set(agreed),
      check:()=>locked.has(1)||locked.has(3)?'这样测试集会影响我们的决定。把看了答案才做的事留给开发集。':locked.items().length<4?`还差 ${4-locked.items().length} 项。题目、条件、判分办法、复跑记录，少了哪一栏？`:''
    },{
      task:'先拿开发集校对判分器。要求只回答时间 19:00，允许全角数字、全角冒号和两端空白。找一组规则，让前两条通过、后两条退回。',
      hint:'只去空白，还剩全角字符。把全半角也统一，再要求整个答案恰好相等，这样「不是 19:00」就不会蒙混过关。',
      view:()=> <>
        <ProtocolSlip step={2} chosen={locked.items()} />
        <Select label="预处理" choices={['原样','去两端空白','去两端空白并统一全半角']} value={normalize()} set={setNormalize}/>
        <Select label="判分器" choices={['包含答案','全文相等']} value={match()} set={setMatch}/>
        <div class="st-metrics st-grades">
          {examples.map((x,i)=><Readout label={'「'+x+'」'} value={grade(x)?'通过':'退回'} good={grade(x)===(i<2)}/>)}
        </div>
        <p class="st-note">回答格式明确时可以用严格的自动规则。开放问题还要准备评分标准，检查裁判是否一致。</p>
      </>,
      solve(){setNormalize(2);setMatch(1)},
      check:()=>!grade(examples[1])?'第二行的数字是全角的。先统一写法。':grade(examples[3])?'最后一行是在否定答案。要求处理后的整行相等吧。':''
    },{
      task:'有位乘客没赶上盐仓的末班车。下面哪些答复能得分？把所有合格的都选上。',
      hint:'加班车并不存在。光说抱歉没有告诉他该去哪儿。听起来不一样的两封回信也可以都得一分。',
      view:()=> <>
        <ProtocolSlip step={3} chosen={locked.items()} />
        <p class="st-note">{facts}</p>
        <p class="st-note">{criteria.join('、')}。三项全过，才得一分。</p>
        <Tiles labels={lateReplies.map(r=>r.message)} selected={mail.has} toggle={mail.toggle}/>
        <p class="st-note">两人各自盲评。意见不一致，请第三人按同一份约定裁决。</p>
      </>,
      solve:()=>mail.set(passedLetters.slice()),
      check:()=>gradeLetters(mail.items())
    },{
      task:'在同一份开发集复跑三种等义格式。点开每种提示模板，比较两款模型的最高分与最低分之差。哪一款对这三种格式更稳定？',
      hint:'分差越小，表示在这三种格式下变化越小。A 从 65% 到 90%，B 从 75% 到 85%。这和盲测主指标是两个问题。',
      view:()=> <>
        <ProtocolSlip step={4} chosen={locked.items()} />
        <div class="st-profile">
          {names.map((t,i)=><button type="button" aria-pressed={templates.has(i)?'true':'false'} onClick={()=>templates.toggle(i)}>
            {t}　{templates.has(i)?'A '+fmtA[i]+'%　B '+fmtB[i]+'%':'复跑'}
          </button>)}
        </div>
        <p class="st-note" role="status">{report()}</p>
        <Select label="变化较小" choices={['A','B','相同']} value={stable()} set={setStable}/>
        <p class="st-note">盲测仍用预先约定的统一格式。<a href="https://arxiv.org/abs/2310.11324" target="_blank" rel="noreferrer">阅读提示格式研究 ↗</a></p>
      </>,
      solve(){templates.set([0,1,2]);setStable(1)},
      check:()=>templates.items().length!==3?'还没试完所有写法。请把三种都点亮。':stable()!==1?'比的是波动大小。换几种格式，哪一款的分差更小？':''
    },{
      task:'翻开信封里的成绩单。按题数加权，B 排在前面。按协议改成两类等权的宏平均，谁在这批盲测题上得分更高？',
      hint:'按题数平均会让短问占九成。按类别平均，短问长问各占五成。A 长问上的优势会压过 B 的短问优势。',
      view:()=> <>
        <ProtocolSlip step={5} chosen={locked.items()} />
        <div class="st-blocks">
          <div>短问　{sizes[0]} 题<br/><b>A {result('A',5).short}%　B {result('B',5).short}%</b></div>
          <span>＋</span>
          <div>长问　{sizes[1]} 题<br/><b>A {result('A',5).long}%　B {result('B',5).long}%</b></div>
        </div>
        <Slider label="短问权重" min={0} max={10} value={weight()} set={setWeight} text={frac(weight()/10)}/>
        <Standings weight={weight()} />
        <Bar label="A 汇总" value={aggregate('A')} max={100} text={aggregate('A')+'%'}/>
        <Bar label="B 汇总" value={aggregate('B')} max={100} text={aggregate('B')+'%'}/>
        <Select label="主指标胜者" choices={['A','B','并列']} value={winner()} set={setWinner}/>
      </>,
      solve(){setWeight(5);setWinner(0)},
      check:()=>weight()!==5?'这份协议让两种题型一样重要，和题目数量无关。':winner()!==0?'权重对了。看看哪条汇总条更长。':''
    },{
      task:'对照盲测前定下的要求，核对分项成绩和题量，给本轮写一句结论。',
      hint:'A 这次的平均分高，可长问只有十道。去找新的题，别把旧卷子复印三遍。',
      view:()=> <>
        <ProtocolSlip step={6} chosen={locked.items()} />
        <p class="st-note">按两类等权算总分，长问须达到 {minLong}%，每类至少 {minQuestions} 道独立题。</p>
        <p class="st-note">宏平均 A {result('A',5).mark}%、B {result('B',5).mark}%。长问 A 通过 {hits.A[1]}/{sizes[1]}，B 通过 {hits.B[1]}/{sizes[1]}。短问共 {sizes[0]} 道。</p>
        <Select label="决定" choices={['直接上线 A','复制长问三次凑数','暂缓，另做独立确认']} value={release()} set={setRelease}/>
      </>,
      solve:()=>setRelease(2),
      check:()=>release()===2?'':release()===1?'同一道题抄三遍，没有增加独立证据。':'再读一次小字。每一类至少 30 道独立题，长问还不足。'
    }],
    result:()=>`宏平均 A 85%　·　B 70%　·　暂缓上线`,
    insight:'按题数加权的分数是 A 81%、B 86%，按类别等权却是 A 85%、B 70%。汇总方式会改变胜者。把使用场景、门槛和失败条件写在评测之前，保留各类结果与不足。',
    log:'这里的协议是虚构的。HELM 提倡覆盖多个场景、标准化评估条件和公开多种指标。真实项目还要检查时延、成本和可靠性。',
    url:'https://arxiv.org/abs/2211.09110',
    python:()=>`# 将本题允许的全角数字与全角冒号替换为半角
table = str.maketrans("０１２３４５６７８９：", "0123456789:")
for s in ["19:00", " １９：００ ", "19:01", "不是 19:00"]:
    print(s, s.strip().translate(table) == "19:00")
# 人工盲评后逐项记 1 或 0，由规则汇总
for i, marks in enumerate(${JSON.stringify(lateReplies.map(r=>r.marks.map(Number)))}, start=1):
    print("回信", i, int(all(marks)))
for scores in [${JSON.stringify(fmtA)}, ${JSON.stringify(fmtB)}]:
    print("格式分差", max(scores) - min(scores))

sizes = ${JSON.stringify(sizes)}
for model, hits in ${JSON.stringify(hits)}.items():
    scores = [n / size for n, size in zip(hits, sizes)]
    macro = sum(scores) / len(scores)
    micro = sum(hits) / sum(sizes)
    ready = min(sizes) >= ${minQuestions} and scores[1] >= ${minLong/100}
    print(model, macro, micro, ready)`
  }
}
