// SPDX-License-Identifier: MPL-2.0
import {blueReply} from './childLetter'
import {thirdPlum,replyCard,lastAddendum} from './thirdPlum'
import { eveningSlips } from './content/monitor'
import { privateScreen, shortcut } from './firstNightInk'
import { playbill, printLeaf } from './titleInk'
import { onDesk } from './landingInk'
import { lottery } from './lotteryInk'
import { credits, paperShow, replay, sign, takeNumber } from './paperWhale'
import { slopeInk } from './spotInk'
import { fifthBlade,shotNumber } from './vaneShow'
import { needleInk } from './needleInk'
import { counterInk } from './bakeryInk'
import { tuneAt,wroteIt } from './windInk'
import { curtainLabel, plotted } from './leverInk'
import {blockInk,firstBlock} from './blockInk'
import {nightMail,folders,watchSheet,stacks,bookEnd} from './watchInk'
import {twoCards,reportScreen} from './pairInk'
import {egretExample, craneNote, craneKey} from './egretInk'
import {myQuestion,mist} from './mistInk'
import {thirdSeat} from './thirdSeat'
import {fareSlip,homeScreen,firstPaper} from './weekdayInk'
import {clockFace,oldProgram,bedside} from './replyInk'
import {cranePaper,windowBirds,foldedReminder} from './cranes'
import {paperAt} from './cacheInk'
import {railInk,stonePath} from './railInk'
import {railChat} from './content/lastTrain'
import {slipPage,busScreen} from './fourSlips'
import {weatherLabels,nightRoom,listInk,firstLetter,fogRule,nameBadge} from './vaultInk'
import {nut,ledgerInk} from './chestnut'
import {weekList, pocketNote, turnInk, nameTags} from './turningInk'
import {streamInk} from './streamInk'
import {scaleInk,thermometer} from './scaleInk'
import {dispatchInk,wednesday} from './deliveryInk'
import {dishPage} from './dishInk'
import {reportInk} from './elapsedInk'
import { answer, remember } from './content/recollections'
import { train, val, best } from './content/learningExamples'
import { ticketWords, weights, firstTicket } from './content/seaside'
import { admission, notesOnDesk,lineNumber } from './windTheatre'
import { windNotes } from './storyNotes'
import { flightAt } from './shadowPlay'
import { mapScene } from './whaleInk'
import { chapters, route, type Mark } from './book'
import { onTheTable, sampleLetter } from './labs/firstSampling'
import {bookAt, threshold} from './content/recordBook'
import {folderCover,recordLeaf,twoLines,stopClock} from './courseInk'
import { dragonSeal } from './dragonSeal'
import { lines as modelLetters } from './labs/firstModel'
import { mailTray } from './trayInk'
import { homework, mountInk, nightPage, sleepyPage } from './onPaper'
import { diagram } from './content/initials'
import { towerInk } from './towerInk'
import { isAsset } from './media'
import { kettleStage, kettleSketch } from './kettleSketch'
import { catchPlums } from './plumInk'
import { paperTrain } from './paperTrain'
import { shapeSketch } from './paper'
import { calendar, reminder } from './seafestival'
import './lettering.css'
import { mapNames } from './walkInk'
import { turnTickets } from './turnTickets'

// A caption physically attached to the painting, including in a clean H view
// and during pans and pinches. All copy comes from the script.
export const ticketNames = ['来和GPT酱训练小GPT吧！', '从一场雨开始。', '写给下一位问路的人。']
export function lettering(id: string, m?: Mark) {
  if(id==='postfromsea')return m&&answer(remember(m),'take')>=0?'':'arrived'
  if(id==='waitingstamp')return m&&m.i>=215?'sealed':''
  if(id==='flightstage'||id==='shadowpalms')return String(shotNumber(id,m?route.extra(m)?.offset??0:id==='flightstage'?30:118))
  if(id==='firstnap'||id==='turnonce'||id==='afourthnight'){
    const i=m?route.extra(m)?.offset??0:id==='firstnap'?84:id==='turnonce'?111:141
    return String(takeNumber(i))+(m&&i===102&&answer(remember(m),'road')===1?'t':'')
  }
  if(id==='frontsign'&&m?.c===7&&m.i===252) {
    const cut=answer(m.trail,'curtain')
    return 'opening'+(cut===0?4:cut===2?1:2)
  }
  if(id==='frontsign'&&m?.c===12)return 'show'+String(route.extra(m)?.offset??77)
  if(id==='whalewatches'){
    const at=m?route.extra(m)?.offset??0:181
    return at>=181?'movie':at>=177?'curtain':''
  }
  if(id==='playcredits')return 'programme'
  if(id==='twentydraws')return String(m?route.extra(m)?.offset??0:32)
  if(id==='chartstock')return String(m?route.extra(m)?.offset??0:61)
  if(id==='drawerfloor')return String(m?.i??289)
  if(id==='pointcard')return String(m?route.extra(m)?.offset??0:68)
  if(id==='aquarterinch'||id==='pinkededges')return String(m?route.extra(m)?.offset??0:id==='pinkededges'?58:70)
  if(id==='suncredit'||id==='bythesix'||id==='foldthepaper')return String(m?route.extra(m)?.offset??0:id==='foldthepaper'?108:67)
  if(id==='frontsign'||id==='bytedrawer'||id==='askthedragon'||id==='pricetags') {
    const index=m?route.extra(m)?.offset??0:id==='frontsign'?31:id==='askthedragon'?131:id==='bytedrawer'?82:90
    return (id==='frontsign'&&index<31)||(id==='askthedragon'&&index<131)?'':String(index)
  }
  if(id==='songwritertable'||id==='whowroteit')return String(m?route.extra(m)?.offset??0:id==='whowroteit'?153:96)
  if(id==='twoknobs')return '小红回家'
  if(id==='fourhands')return String(m ? route.extra(m)?.offset??102 : 102)
  if(id==='foundachip')return '小红'
  if(id==='twokept')return 'kept'
  if(id==='twoseatsblue'||id==='lastrowquiet')return (m?route.extra(m)?.offset??136:136)>=136?'stars':'tickets'
  if(id==='numberwheel')return lineNumber(m?route.extra(m)?.offset:undefined)
  if(id==='secondfrontrow')return m && route.extra(m)?.offset===112 ? '' : '104'
  if(id==='brokenline')return String(m?.i??325)
  if(id==='tworeaders')return '山上的姐姐\n还有帮忙数数的人'
  if(id==='eclipsebox')return String(m ? route.extra(m)?.offset??49 : 49)
  if(id==='mapofsleep') {
    const k=m?route.extra(m)?.offset:-1
    if(m&&(k===77||k===76&&m.choice!=null)){
      const branch=answer(remember(m),'road')
      if(branch>=0)return 'start'+branch
    }
    return String(k??-1)
  }
  if(id==='foldedcoast'||id==='houseplan')return id
  if(id==='besideme' && m?.echo)return '奇怪。越熟的人，第一句越难。'
  if(id==='lastsheet' && m){
    const choice=answer(remember(m),'letter')
    const note=chapters[13].lines[282].choices?.[choice]?.text.match(/「(.+)」/)?.[1]??''
    return note&&m.c===14?'add|'+choice+'|'+note:note
  }
  if(id==='thefew')return '短问长问'
  if(id==='fourplaces')return String(m?.i??185)
  if(id==='watchfile')return 'AB'
  if(id==='questionone')return String(m?.i??256)
  if(id==='fornextwatch')return '请交下一位值夜人'
  if(id==='egretpad')return String(m?route.extra(m)?.offset??7:7)
  if(id==='meantosee')return '盖住白鹭'
  if(id==='bythekey')return 'Del'
  if(id==='drawatray')return 'closed'
  if(id==='lightedbowl')return '47'
  if(id==='branchreply')return String(m?.i??175)
  if(id==='pocketfold')return String(m?.i??171)
  if(id==='twolists')return String(m?.i??182)
  if(id==='indigoreport')return String(m?.i??158)
  if(id==='questionglass')return String(m?.i??148)
  if(id==='windowmist')return String(Math.min(132, m?.i??128))
  if(id==='tornmarks')return '95'
  if(id==='traininink')return String(Math.max(99,m?.i??101))
  if(id==='onepaper')return String(m?.i??49)
  if(id==='answerfirst')return String(m?.i??64)
  if(id==='oldcommuter')return String(m?.i??42)
  if(id==='pastfour')return 'four'
  if(id==='thirdhour')return 'three'
  if(id==='replytime'||id==='speechgift')return String(m?.i??(id==='replytime'?173:187))
  if(id==='oneunder')return 'wing'
  if(id==='foldlines')return (m?.i??145)<145?'closed':'opened'
  if(id==='sill')return String(m?.i??135)
  if(id==='fourfold')return String(m?.i??120)
  if(id==='oldkeys'||id==='latecalc')return String(m?.i??(id==='latecalc'?111:67))
  if(id==='returnsteps')return (m?.i??55)<49?'':String(m?.i===54?53:(m?.i??55))
  if(id==='notdelivered')return JSON.stringify(railChat(m??{c:11,i:198,lap:1}))
  if(id==='justmybooks' && m?.echo)return 'forme'
  if(id==='colleague')return 'GPT酱'
  if(id==='mistakeone')return String(m?.i??168)
  if(id==='firstresponse')return String(m?.i??139)
  if(id==='observations')return String(m?.i??65)
  if(id==='leftstars')return String(m?.i??76)
  if(id==='hundredmillion')return String(m?.i??94)
  if(id==='packlist')return String(m?.i??49)
  if(id==='andthebooks' && m?.echo)return 'handover'
  if(id==='underglass')return 'eight'
  if(id==='alwaysrain')return 'rain'
  if(id==='stayshere')return m?.echo?'07':''
  if(id==='division')return String(m?.i??98)
  if(id==='bookspine')return m?.i===42?'roll':'rest'
  if(id==='twoledgers')return String(m?.i??58)
  if(id==='weeklist')return String(m?.i??5)
  if(id==='pleat')return m?.echo?'七点':'从明天起'
  if(id==='octoberleaf')return String(m?.i??91)
  if(id==='clearbag')return (m?.i??143)<143?'凭单':'一对'
  if(id==='twoandsix')return '6　2'
  if(id==='smalltable')return String(m?.i??121)
  if(id==='onepernotch')return '20'
  if(id==='nineteennights')return m?.echo?'还有十九夜':''
  if(id==='tinyplaces')return String(m?.i??67)
  if(id==='thirdstroke')return m?.echo?'three':'one'
  if(id==='thirdsheet')return String(m?.i??142)
  if(id==='kraft')return String(m?.i??162)
  if(id==='freeplace')return String(m?.i??89)
  if(id==='saucerpage')return String(m?.i??107)
  if(id==='sidepages')return String(m?.i??115)
  if(id==='tracing')return String(m?.i??46)
  if(id==='faintpencil')return m?.echo?'七点整':''
  if(id==='ninebeats')return '01:30'
  if(id==='windsheets')return 'draft'
  if(id==='soillabel')return '培'
  if(id==='roasted')return '焙'
  if(id==='tabbook')return 'eight'
  if(id==='insidefolder')return m?bookAt(m.c,m.i)??'index':'1'
  if(id==='thirdec')return String(m?.i??91)
  if(id==='cupboardcake' && m?.echo)return '四寸　二人份\n糖，少一点。\n留两颗青梅。'
  if (id === 'unsent') return !m || m.i === 14 ? '早安' : m.i === 15 ? '　' : ''
  if (id === 'read' && m?.c === 6 && m.result?.type === 'sample') return m.result.after
  if (id === 'grocery') return m?.i === 253 ? '鸡蛋两只，' : '鸡蛋两只，青菜半'
  if (id === 'newreceipt') {
    const n = m?.i ?? 148
    return chapters[6].lines
      .slice(146, Math.min(149, n + 1))
      .map((l) => l.text)
      .join('\n')
  }
  if (id === 'signedfor') {
    const n = m?.i ?? 197
    return n >= 197 ? 'both' : n >= 195 ? 'player' : 'sign'
  }
  if (id === 'threebefore') {
    const i = m?.i ?? 120
    return [8, 7, 13].map((n, k) => (i >= 118 + k ? modelLetters[n] : '　')).join('\n')
  }
  if (id === 'nomoretime') return 'head'
  if (id === 'walkwith') {
    const i = m?.i ?? 130
    return i < 122 ? '' : i < 129 ? 'head' : i === 129 ? 'six' : 'both'
  }
  if (id === 'keepitems') {
    const i = m?.i ?? 89
    return i >= 89 ? 'circled' : i >= 73 ? 'both' : 'initial'
  }
  if (id === 'monitor' && m?.c === 7) {
    if(m.i===58||m.i===59)return 'screen|训练　　运行中\n旧档　　解压中'
    if(m.i===78)return 'screen|天文台模拟 · 5 趟\n训练开始 → 达标\n验证损失 ≤ '+threshold
    const short = m.i >= 34
    const bar = short ? '━━╍╍' : '━━━━━╍╍╍╍╍'
    return 'screen|长练习 · 训练中\n' + bar + '\n' + (short ? '613' : '612') + ' / 1200 步'
  }
  if (id === 'monitor' && m?.c === 6) {
    if (m.i === 323) return 'screen|自由研究\n↓\nPython 练习本\n↓\n我的 nanoGPT'
    if (m.i >= 321 && m.i <= 324) {
      return (
        'screen|raintrain.py\n续写　Python 标准库' + (m.i === 321 ? '' : '\nnanoGPT.py\n重练　另需 PyTorch')
      )
    }
    if (m.i >= 329 && m.i <= 334) return 'screen|练习中　' + '·'.repeat(Math.min(m.i - 328, 4))
    if (m.i >= 97 && m.i <= 106) {
      const list = chapters[6].lines.slice(98, 100).flatMap((l) => l.text.split('　｜　'))
      return 'names|' + list.slice(0, m.i < 98 ? 0 : m.i === 98 ? 3 : list.length).join('\n')
    }
    if (m.i >= 216 && m.i <= 220 && m.result?.type === 'sample') {
      const { before, after, steps } = m.result
      return ['trained', before, after, steps].join('|')
    }
    if (m.i >= 170 && m.i <= 180) {
      const i = m.i
      return (
        'screen|' +
        [
          '雨夜　001',
          '字表　41　含换行',
          i >= 173 ? '宽度　12　视野　12' : '',
          i >= 176 ? '层数　1　　头数　1' : '',
          i >= 179 ? '参数　2,280' : '',
        ].join('\n')
      )
    }
    if (m.i >= 157 && m.i <= 160) return 'backup|100|done'
    if (m.i >= 113 && m.i <= 114) return chapters[6].lines[113].text
  }
  if (id === 'tappedline' || id === 'sketch' || id === 'memory' || id === 'overcoat') return '28'
  if (id === 'mynotes') return m && m.i < 20 ? '' : String(m?.i ?? 28)
  if (id === 'hushletter') {
    const i = m?.i ?? 291
    return [
      '久疏问候。',
      i >= 284 ? '　离上一次见到你，' : '　',
      i >= 284 ? '已经过了足足两分钟。' : '　',
      i >= 284 ? '窗外很凉，我想念那碗汤。' : '　',
      i >= 285 ? '也想念你。' : '　',
      i >= 291 ? '这句话，不用急着回。' : i >= 290 ? '　' : '',
    ].join('\n')
  }
  if (id === 'oldtime') return '港 口　沿海线\n末班车十点。'
  if (id === 'summerhour') return '港 口　暑期时刻表\n末班车十点半。'
  if (id === 'backfare' || id === 'filedticket')
    return chapters[0].lines
      .slice(52, 55)
      .map((l) => l.text)
      .join('\n')
  if (id === 'slipbed') {
    const rows = onTheTable.slice()
    if (m && m.i >= 269) rows.unshift(...rows.splice(6, 2))
    return rows.join('\n')
  }
  if (id === 'monitor' && m?.c === 5 && m.i >= 219 && m.i < 232) {
    const bar = [38, 48, 56, 69, 81, 87, 98][m.i - 219]
    return bar ? 'backup|' + bar + '|working' : 'backup|100|done'
  }
  if (id === 'monitor' && m?.c === 5 && m.i >= 271 && m.i <= 275 && m.result?.type === 'letter') {
    return sampleLetter(m.result.seed, m.result.tenths / 10).text
  }
  if (id === 'leftbythekettle'||id==='present')return kettleStage(196)
  if(id==='twostacks')return diagram(m?.i??208)
  if (id === 'teapaper') return kettleStage(m?.i ?? 196)
  if (id === 'lastnumber') return m && m.i === 93 ? '　' : '有哪里不对，直接打来问。'
  if (id === 'postscript') return '青梅　冰糖\n一层梅，一层糖。'
  if (id === 'parasol') return '六月十九日'
  if (id === 'agedrecipe' || id === 'familiarhand') {
    const i = m?.i ?? 85
    return i === 82
      ? '青梅　冰糖\n一层梅，一层糖。'
      : i === 83
        ? '上次忘了说，\n瓶子洗完要弄干。'
        : i === 84
          ? '今年新换的梅子大些，\n多备点糖。'
          : '上一张右下角有个字写得不好，\n你看成盐了吧？\n是糖。是糖啊。'
  }
  if (id === 'kiln') return m && m.i < 55 ? '' : '在白瓷上，\n亲手写几个字给重要的人。'
  if (id === 'foldednote') {
    const i = m?.i ?? 22
    const front = i >= 7 && i < 19
    const top = front ? '久疏问候，近来可好。\n山中清凉，昨夜偶闻松涛，忽念故人。' : '　\n　'
    const bottom = front
      ? i >= 8
        ? '今有一事相求。\n读到此信，烦请即刻回电。切切。'
        : '　\n　'
      : i >= 20
        ? '酱油，明天带也行。\n' + (i >= 21 ? '你呢，今晚能不能早一点来？' : '　')
        : ''
    return front || bottom ? top + '\n' + bottom : ''
  }
  if (id === 'tunnel') return !m || m.i < 280 ? 'shore' : m.i === 280 ? 'approach' : 'dark'
  if (id === 'wish') {
    const i = m?.i ?? 284
    if (i === 225) return ''
    const added =
      i >= 284 ? '你等我，明年也和你来看灯。' : i === 283 ? '你等我，' : i >= 239 ? '你等我。' : ''
    return ['我等你。', added, i >= 228 ? '花' : ''].join('\n')
  }
  if (id === 'onehint') return m && m.i < 136 ? '' : '我'
  if (id === 'handbill')
    return '海 灯 祭\n每人请取两签\n一签记旧事，一签写心愿\n两签共一灯，日暮随船绕堤\n白龙捎信，一封送往昨日\n一封捎给明天'
  if (id === 'reminder') return reminder(m?.i ?? 5)
  if (id === 'invitation') return m?.i === 12 ? '' : '星期六，和我去看灯吗？'
  if (id === 'may') {
    const i = m?.i ?? 186
    const rows = [
      '五月',
      '十九时四十分　　泡第一壶。',
      '十九时五十二分　开门。',
      '二十时　来人。先递毛巾。不要说太多话。',
      '不要再问他明天还来不来。',
    ]
    return rows.map((text, j) => (j === 0 || (i >= 181 + j && j < 4) || i >= 186 ? text : '　')).join('\n')
  }
  if (id === 'register') {
    const solved = !m || m.i > 174
    return train
      .map((v, i) => [i + 1, v.toFixed(2), val[i].toFixed(2), solved && i === best ? '○' : ''].join(' '))
      .join('\n')
  }
  if (id === 'littlechange') {
    if (m && m.i < 117) return ''
    let text = '然后，让它改一点点。'
    if (!m || m.i >= 154) text += '\n\n　预测　→　损失　\n　↑　　　　↓　\n　更新　←　梯度　'
    return text
  }
  if (id === 'answers')
    return m && m.i >= 76
      ? '输入　雨 停 了 就 回 家\n目标　停 了 就 回 家 。'
      : '明天还会下＿\n　　　雨　　　雪\n甲　　51%　　49%\n乙　　99%　　 1%'
  if (id === 'fog')
    return m && m.i >= 141 && m.i <= 147
      ? '参数　→　中间量　→　损失\n　　　　　←　传梯度　　　　'
      : '新的 w ＝ 现在的 w − 学习率 × 坡度'
  if (id === 'notepage') {
    if (m && m.i < 170) return '3 盒 × 2 行 × 3 列'
    return m && m.i <= 175 ? '2 条 × 3 位置 × 3 分量' : '2 条 × 3 位置 × 4 分量'
  }
  if (id === 'uncovered') return weights.map((row, i) =>
    (firstTicket(m?.i) === i ? '→' : '') + [i, ticketWords[i], ...row].join(' ')).join('\n')
  if (id === 'ledger') return '别问她怎么总也不老。\n梅子可以多送两颗。'
  if (id === 'handset') {
    const i = m?.i ?? 39
    if (i <= 35) return '留言 = ["明", "天", "件"]'
    if (i <= 38) return '明　　天　　件\n0　　 1　　 2'
    if (i === 39) return '留言[2] = "见"\n明天见'
    if (i < 47) return '["好", "好", "好"]\n0　　 1　　 2'
    return i === 47 ? '["好", "好", "好"]\n{"好": ?}' : '["好", "好", "好"]\n{"好": 2}'
  }
  if (id === 'firstedition') return String(m ? answer(remember(m), 'ticket') : -1)
  if (id === 'faircopy') {
    const n = m ? answer(remember(m), 'ticket') : -1
    return ticketNames[n] ?? (m && m.i <= 131 ? '' : '星见  ·  新港')
  }
  if (id === 'slate') return '45 min ──────────── ⋆'
  if (id === 'ablation')
    return '同机穿插复测　·　PR #360\n\n新方案　　18 次　　39.914 秒\n第 89 号　   9 次　　73.889 秒\n\n缺一份日志，数据仍计入。\n单项大多只跑两次，部分秒数由损失估算。'
  if (id !== 'aged' && id !== 'unripe') return ''
  const n = m ? answer(remember(m), 'jam') : -1
  if (n < 0) return id === 'unripe' && m?.c === 5 && m.i <= 217 ? '' : '梅子糖浆'
  return ['是糖。是糖啊。', '白龙一号', '等下一个晴天'][n]
}

// Fractions are measured in the full painting, before any crop or zoom.
type Surface = [kind: string, x: number, y: number, em: number]
const surfaces: Record<string, Surface> = {
  fourplaces:['layers-in-glass',.498,.424,.538],
  thefew:['duty-two',.5,.5,1],
  watchfile:['duty-two',.5,.5,1],
  questionone:['one-train',.5,.49,.628],
  besideme:['night-mail',.655,.489,.256],
  waitingstamp:['impression',.449,.384,.159],
  postfromsea:['impression',.464,.443,.404],
  lastsheet:['night-mail',.5,.493,.59],
  fornextwatch:['night-mail',.5,.479,.619],
  egretpad:['crane-notes',.5,.495,.62],
  meantosee:['wing-cover',.5,.5,1],
  bythekey:['wing-cover',.5,.5,1],
  drawatray:['folded-signs',.498,.444,.054],
  lightedbowl:['first-mobile',.5,.457,.231],
  branchreply:['first-mobile',.51,.487,.232],
  pocketfold:['tea-route',.5,.537,.47],
  twolists:['two-cards',.5,.485,.568],
  indigoreport:['run-logs',.5,.409,.608],
  questionglass:['my-question',.5,.459,.561],
  windowmist:['mist',.5,.46,.683],
  tornmarks:['third-seat',.5,.5,1],
  traininink:['third-seat',.5,.5,1],
  onepaper:['exam-a',.5,.485,.557],
  answerfirst:['study-pc',.499,.406,.522],
  oldcommuter:['study-pc',.499,.406,.522],
  pastfour:['fare',.519,.466,.306],
  thirdhour:['threeam',.5,.516,.309],
  replytime:['delay',.495,.481,.484],
  speechgift:['firstfile',.501,.388,.406],
  oneunder:['origami',.548,.526,.33],
  foldlines:['fullnote',.5,.491,.441],
  sill:['sill',.5,.627,.636],
  fourfold:['cranes',.5,.5,.634],
  oldkeys:['copied',.497,.459,.572],
  latecalc:['budget',.5,.5,1],
  returnsteps:['stonepath',.5,.5,925/1672],
  notdelivered:['onplatform',.737,.463,.389],
  justmybooks:['packing',.495,.472,.64],
  colleague:['namebadge',.495,.52,.408],
  mistakeone:['fogrules',.5,.49,.638],
  firstresponse:['firstword',.49,.48,.536],
  observations:['assign',.495,.477,.669],
  leftstars:['fourstars',.5,.487,.69],
  hundredmillion:['buses',.5,.445,.667],
  packlist:['packing',.495,.472,.64],
  andthebooks:['packing',.495,.472,.64],
  alwaysrain:['logbooks',.535,.482,.594],
  underglass:['lit-up',.529,.552,.65],
  stayshere:['numbered',.538,.746,.021],
  division:['buttons',.492,.50,.674],
  bookspine:['onbook',.504,.443,.10],
  twoledgers:['spending',.5,.475,.72],
  weeklist:['arrivals',.494,.49,.443],
  pleat:['putaway',.527,.495,.44],
  octoberleaf:['maple',.50,.49,.69],
  clearbag:['kilnslip',.575,.516,.034],
  twoandsix:['sumonhand',.39,.539,.053],
  smalltable:['blocksum',.5,.48,.68],
  nineteennights:['onwrist',.455,.486,.034],
  onepernotch:['thermometer',.5,.484,.625],
  tinyplaces:['precision',.5,.49,.633],
  thirdstroke:['weekday',.493,.513,.189],
  thirdsheet:['addresses',.493,.49,.548],
  kraft:['packages',.497,.49,.629],
  freeplace:['drinks',.5,.49,.655],
  saucerpage:['sharing',.5,.492,.61],
  sidepages:['compare',.5,.488,.697],
  tracing:['profile',.5,.48,.626],
  faintpencil:['imprint',.51,.493,.065],
  ninebeats:['stop-clock',.494,.479,.033],
  windsheets:['on-wind',.5,.5,1],
  soillabel:['tea-roast',.496,.596,.112],
  roasted:['tea-roast',.503,.517,.129],
  tabbook:['book-cover',.515,.454,.033],
  insidefolder:['blue-page',.51,.492,.032],
  thirdec:['rulings',.5,.468,.033],
  cupboardcake:['cake-slip',.493,.509,.039],
  unsent: ['unmailed', 0.5, 0.455, 0.041],
  nomoretime: ['sign-last', 0.476, 0.873, 0.0287],
  walkwith: ['sign-last', 0.495, 0.483, 0.0575],
  keepitems: ['training-list', 0.49, 0.472, 0.037],
  sketch: ['sketch', ...nightPage],
  memory: ['sketch', ...sleepyPage],
  overcoat: ['sketch', ...sleepyPage],
  tappedline: ['sketch', 0.486, 0.493, 0.031],
  mynotes: ['sketch', 0.5, 0.493, 0.031],
  monitor: ['lastdraw', 0.502, 0.331, 0.038],
  hushletter: ['confession', 0.49, 0.457, 0.0365],
  oldtime: ['timetable', 0.483, 0.425, 0.05],
  summerhour: ['timetable', 0.507, 0.452, 0.052],
  read: ['reading', 0.303, 0.515, 0.0205],
  grocery: ['shoplist', 0.498, 0.492, 0.044],
  newreceipt: ['cycle', 0.491, 0.55, 0.032],
  signedfor: ['family', 0.49, 0.485, 0.04],
  threebefore: ['three-strips', 0.5, 0.493, 0.056],
  firstnap:['printing',.5,.49,.86],
  turnonce:['printing',.5,.49,.86],
  afourthnight:['printing',.5,.49,.86],
  playcredits:['printing',.5,.493,.664],
  whalewatches:['printing',.57,.341,.418],
  twentydraws:['printing',.495,.492,.712],
  chartstock:['printing',.5,.489,.65],
  flightstage:['printing',.495,.47,.641],
  shadowpalms:['printing',.5,.498,.759],
  drawerfloor:['expert-tray',.498,.421,.432],
  pointcard:['printing',.498,.498,.68],
  aquarterinch:['printing',.499,.514,.648],
  pinkededges:['printing',.5,.494,.636],
  suncredit:['printing',.5,.502,.651],
  bythesix:['printing',.495,.511,.696],
  foldthepaper:['printing',.496,.507,.642],
  frontsign:['printing',.5,.371,.532],
  bytedrawer:['printing',.5,.414,.56],
  askthedragon:['printing',.5,.501,.561],
  pricetags:['printing',.499,.495,.645],
  songwritertable:['bell-ink',.5,.5,.65],
  whowroteit:['bell-ink',.5,.502,.646],
  twoknobs:['case-label',.498,.444,.52],
  fourhands:['lamp-notes',.48,.506,.676],
  foundachip:['whale-name',.417,.478,.03],
  lastrowquiet:['sea-tickets',.477,.852,.352],
  twokept:['sea-tickets',.486,.507,.625],
  twoseatsblue:['sea-tickets',.502,.555,.706],
  numberwheel:['sea-heads',.496,.462,.757],
  secondfrontrow:['paper-flight',.504,.364,.235],
  brokenline:['blue-reply',.5,.465,.742],
  tworeaders:['two-readers',.507,.493,.078],
  eclipsebox:['paper-flight',.5,.485,.754],
  mapofsleep:['whale-path',.5,.47,.779],
  foldedcoast: ['town-map', 0, 0, 1],
  houseplan: ['town-map', 0, 0, 1],
  firstedition: ['ticket-backs', 0.5, 0.492, 1],
  filedticket: ['codepage', 0.496, 0.553, 0.0241],
  backfare: ['codepage', 0.513, 0.473, 0.0274],
  slipbed: ['eight', 0.5, 0.451, 0.0355],
  twostacks: ['tower-ink', .498, .496, .653],
  present: ['sketch', .514, .897, .35],
  leftbythekettle: ['sketch', .307, .462, .531],
  familiarhand: ['plum',.497,.489,.041],
  teapaper: ['sketch', 0.477, 0.482, 0.628],
  lastnumber: ['number', 0.5, 0.394, 0.035],
  postscript: ['cards', 0.535, 0.542, 0.029],
  parasol: ['parasol', 0.498, 0.488, 0.023],
  agedrecipe: ['plum', 0.495, 0.493, 0.0325],
  kiln: ['kiln', 0.459, 0.661, 0.0275],
  foldednote: ['folded', 0.5, 0.488, 0.029],
  tunnel: ['rail', 669 / 1672, 437 / 941, 1000 / 1672],
  wish: ['wish', 0.5, 0.466, 0.063],
  onehint: ['onehint', 0.538, 0.312, 0.089],
  reminder: ['date', 0.5, 0.454, 0.0365],
  invitation: ['invitation', 0.504, 0.479, 0.045],
  may: ['may', 0.5, 0.45, 0.0305],
  register: ['scores', 0.5, 0.458, 0.025],
  littlechange: ['loop', 0.5, 0.437, 0.035],
  fog: ['slate', 0.5, 0.478, 0.039],
  answers: ['slate', 0.45, 0.45, 0.043],
  faircopy: ['ticket', 0.5, 0.426, 0.0365],
  slate: ['slate', 0.5, 0.5, 0.047],
  ablation: ['ablation', 0.5, 0.5, 0.031],
  notepage: ['shape', 0.5, 0.444, 0.029],
  uncovered: ['lookup', 0.5, 0.43, 0.029],
  ledger: ['ledger', 0.533, 0.69, 0.0315],
  handbill: ['handbill', 0.5, 0.414, 0.0305],
  handset: ['handset', 0.503, 0.407, 0.033],
}
export function inscribe(photo: HTMLImageElement, copy: string, id: string, tall=photo.naturalHeight>photo.naturalWidth) {
  const label = document.createElement('span')
  label.className = 'preserve-name'
  const [kind, x, y, em] = surfaces[id] ?? ['jar', 0.5, 0.456, copy === '是糖。是糖啊。' ? 0.041 : 0.0365]
  label.dataset.ink = kind
  const line = document.createElement('span')
  label.append(line)
  if(id==='postfromsea')line.append(replyCard())
  else if(id==='waitingstamp')line.append(thirdPlum())
  else if(id==='lastsheet'&&copy.startsWith('add|')){
    const [,choice,text]=copy.split('|')
    label.dataset.ink='impression'
    line.append(lastAddendum(Number(choice),text))
  }
  else if(kind==='blue-reply')line.append(blueReply(Number(copy)))
  else if(kind==='two-readers'){
    const [sister,both] = copy.split('\n')
    const postscript = document.createElement('small')
    for(const [i,ch] of [...both].entries()){
      const pen=document.createElement('span')
      pen.style.fontSize=(1 - i*.054)+'em'
      pen.style.transform='rotate('+[5,-3,0,-6,3,5,-2,-6][i]+'deg)'
      pen.textContent=ch
      postscript.append(pen)
    }
    line.append(sister,postscript)
  }
  else if(kind==='paper-flight') {
    const plane=flightAt(Number(copy))
    if(tall)plane.setAttribute('viewBox','0 -52 1000 563')
    line.append(plane)
  }
  else if(kind==='on-wind')line.append(windNotes())
  else if(kind==='sea-tickets') {
    line.append(admission(copy==='stars'||copy==='kept',copy==='stars'))
    if(tall)line.style.transform='translate(-50%,-50%)'
    if(id==='lastrowquiet')line.style.transform='translate(-50%,-50%) rotate(4.4deg) skew(-6deg) scaleY(.86)'
  }
  else if(id==='flightstage'||id==='shadowpalms')line.append(fifthBlade(+copy))
  else if(id==='firstnap'||id==='turnonce'||id==='afourthnight')line.append(paperShow(parseInt(copy),copy.endsWith('t')))
  else if(id==='frontsign'&&copy.startsWith('opening'))line.append(playbill(110,Number(copy.slice(7))))
  else if(id==='frontsign'&&copy.startsWith('show'))line.append(sign(+copy.slice(4)))
  else if(id==='playcredits')line.append(credits())
  else if(id==='whalewatches')line.append(replay(copy==='curtain'))
  else if(id==='twentydraws')line.append(lottery(+copy))
  else if(id==='chartstock')line.append(onDesk(+copy))
  else if(id==='drawerfloor')line.append(mailTray(+copy))
  else if(id==='pointcard')line.append(slopeInk(+copy))
  else if(id==='aquarterinch'||id==='pinkededges')line.append(needleInk(id,+copy))
  else if(id==='suncredit')line.append(wroteIt(153,true))
  else if(id==='bythesix'||id==='foldthepaper')line.append(counterInk(id,+copy))
  else if(kind==='printing')line.append(printLeaf(id,+copy))
  else if(kind==='bell-ink')line.append(id==='whowroteit'?wroteIt(+copy):tuneAt(+copy))
  else if(kind==='case-label')line.append(curtainLabel())
  else if(kind==='lamp-notes')line.append(plotted(Number(copy)))
  else if(kind==='sea-heads')line.append(notesOnDesk(Number(copy)))
  else if(kind==='whale-path')line.append(mapScene(copy))
  else if(kind==='town-map')mapNames(line, id==='houseplan')
  else if (kind === 'ticket-backs')
    turnTickets(line, Number(copy), ticketNames, chapters[0].lines.slice(52,55).map(row=>row.text))
  else if(kind==='profile')line.append(reportInk(Number(copy)))
  else if(kind==='thermometer')line.append(thermometer())
  else if(kind==='duty-two')line.append(id==='thefew'?stacks():folders())
  else if(kind==='layers-in-glass'){const [phrase,step]=firstBlock(Number(copy));line.append(blockInk(phrase,step))}
  else if(kind==='one-train')line.append(watchSheet(Number(copy)))
  else if(kind==='night-mail')line.append(id==='besideme'?bookEnd(copy):nightMail(copy))
  else if(kind==='crane-notes'){
    const shown=egretExample(Number(copy))
    line.append(shown.draw(shown.initial))
  }
  else if(id==='meantosee')line.append(craneNote(tall))
  else if(id==='bythekey')line.append(craneKey())
  else if(kind==='first-mobile'){
    if(id==='branchreply')line.style.transform='translate(-50%,-50%) rotate(8.1deg)'
    line.append(privateScreen(Number(copy)))
  }
  else if(kind==='tea-route')line.append(shortcut(Number(copy)))
  else if(kind==='folded-signs') {
    for (const word of eveningSlips) {
      const slip=document.createElement('span')
      slip.className='evening-slip'
      const face=document.createElement('span')
      face.textContent=word[0]
      slip.append(face)
      line.append(slip)
    }
  }
  else if(kind==='two-cards')line.append(twoCards(Number(copy)))
  else if(kind==='run-logs')line.append(reportScreen(Number(copy)))
  else if(kind==='mist')line.append(mist(Number(copy)))
  else if(kind==='my-question')line.append(myQuestion(Number(copy)))
  else if(kind==='third-seat')line.append(thirdSeat(Number(copy)))
  else if(kind==='exam-a')line.append(firstPaper(Number(copy)))
  else if(kind==='study-pc')line.append(homeScreen(Number(copy)))
  else if(kind==='fare')line.append(fareSlip())
  else if(kind==='threeam')line.append(bedside())
  else if(kind==='delay')line.append(clockFace(Number(copy)))
  else if(kind==='firstfile')line.append(oldProgram(Number(copy)))
  else if(kind==='origami'||kind==='fullnote')line.append(foldedReminder(copy))
  else if(kind==='sill')line.append(windowBirds(Number(copy)))
  else if(kind==='cranes')line.append(cranePaper(Number(copy)))
  else if(kind==='copied'||kind==='budget')line.append(paperAt(Number(copy)))
  else if(kind==='stonepath')line.append(stonePath(Number(copy)))
  else if(kind==='onplatform')line.append(railInk(JSON.parse(copy)))
  else if(kind==='namebadge')line.append(nameBadge())
  else if(kind==='fogrules')line.append(fogRule(Number(copy)))
  else if(kind==='firstword')line.append(firstLetter(Number(copy)))
  else if(kind==='assign'||kind==='fourstars')line.append(slipPage(Number(copy)))
  else if(kind==='buses')line.append(busScreen(Number(copy)))
  else if(kind==='packing')line.append(listInk(copy))
  else if(kind==='logbooks')line.append(weatherLabels())
  else if(kind==='lit-up')line.append(nightRoom())
  else if(kind==='buttons')line.append(nameTags(Number(copy)))
  else if(kind==='onbook'){
    line.className=copy==='roll'?'roll-once':'settled'
    line.append(nut())
  }
  else if(kind==='spending')line.append(ledgerInk(Number(copy)))
  else if(kind==='arrivals')line.append(weekList(Number(copy)))
  else if(kind==='putaway')line.append(pocketNote(copy==='七点'))
  else if(kind==='maple')line.append(turnInk(Number(copy)))
  else if(kind==='kilnslip'){
    const row=document.createElement('small')
    row.textContent=copy==='一对'?'白瓷。客人手绘，釉下彩。一对。':'　'
    line.append('窑房　　取件凭单',row)
  }
  else if(kind==='blocksum')line.append(streamInk(Number(copy)))
  else if(kind==='precision')line.append(scaleInk(Number(copy)))
  else if(kind==='weekday')line.append(wednesday(copy==='three'))
  else if(kind==='addresses'||kind==='packages')line.append(dispatchInk(Number(copy)))
  else if(kind==='drinks'||kind==='sharing'||kind==='compare')line.append(dishPage(Number(copy)))
  else if(kind==='book-cover')folderCover(line)
  else if(kind==='blue-page')recordLeaf(line,copy)
  else if(kind==='rulings')twoLines(line,Number(copy))
  else if(kind==='stop-clock')stopClock(line,copy)
  else if (kind === 'reading') {
    line.className = 'finger-line'
    const sample = document.createElement('span')
    sample.className = 'sample-line'
    sample.textContent = copy
    line.append(sample)
  } else if (kind === 'lastdraw' && copy.startsWith('trained|')) {
    const [, before, after, steps] = copy.split('|')
    line.className = 'two-lines'
    for (const [k, text] of ['训练前', before, '训练 ' + steps + ' 步后', after].entries()) {
      const row = document.createElement(k % 2 ? 'span' : 'small')
      row.textContent = text
      if (k === 3) row.className = 'sample-line'
      line.append(row)
    }
  } else if (kind === 'family') {
    const sheet = document.createElement('span')
    sheet.textContent = '雨夜　001　　训练清单'
    const cost = document.createElement('small')
    cost.textContent = '1 层　　1 头　　2,280 个参数'
    line.append(sheet, cost)
    const a = document.createElement('span')
    a.textContent = '训练负责人'
    const mine = document.createElement('b')
    if (copy !== 'sign') mine.textContent = '○'
    a.append(mine)
    const b = document.createElement('span')
    b.textContent = '陪同人身份'
    const ink = document.createElement('b')
    if (copy === 'both') ink.textContent = '家属'
    b.append(ink)
    line.append(a, b)
  } else if (kind === 'lastdraw' && copy.startsWith('screen|')) {
    line.className = 'model-vars'
    line.textContent = copy.slice(7)
  } else if (kind === 'sign-last') {
    if (id === 'nomoretime') line.className = 'across-table'
    line.append(modelLetters[23], dragonSeal(copy))
  } else if (kind === 'lastdraw' && copy.startsWith('names|')) {
    line.className = 'training-names'
    line.textContent = copy.slice(6)
  } else if (kind === 'training-list') {
    line.className = copy
    for (const entry of [
      '要保管的东西',
      '写下一封',
      '字表、权重、架构和配置',
      '从原地接着练',
      '另存优化器状态、步数、',
      '数据进度、随机数状态。',
      '记下环境和设置。',
    ]) {
      const item = document.createElement('span')
      item.textContent = entry
      line.append(item)
    }
  } else if (kind === 'unmailed') {
    if (copy.trim()) line.textContent = copy
  } else if (
    id === 'mynotes' ||
    id === 'tappedline' ||
    id === 'sketch' ||
    id === 'memory' ||
    id === 'overcoat'
  ) {
    if (id === 'memory' || id === 'overcoat') label.dataset.angle = 'rest'
    homework(line, Number(copy))
  } else if (kind === 'confession') {
    for (const [k, text] of copy.split('\n').entries()) {
      if (!text) continue
      const sentence = document.createElement('span')
      sentence.className = k === 5 ? 'extra-slip' : k === 4 ? 'last-four' : ''
      sentence.textContent = text
      line.append(sentence)
    }
  } else if (kind === 'lastdraw' && copy.startsWith('backup|')) {
    const [, amount, state] = copy.split('|')
    line.className = 'backing-up'
    const completed = state === 'done'
    const value = completed ? 100 : Number(amount)
    line.append(completed ? '备份完成' : '正在备份')
    const bar = document.createElement('span'),
      fill = document.createElement('i')
    fill.style.width = value + '%'
    bar.append(fill)
    const text = document.createElement('small')
    text.textContent = String(value) + '%'
    line.append(bar, text)
  } else if (kind === 'timetable') {
    const [top, center] = copy.split('\n')
    const header = document.createElement('span')
    header.textContent = top
    line.append(header, center)
    if (id === 'summerhour') line.className = 'summer-hour'
  } else if (kind === 'eight') {
    for (const row of copy.split('\n')) {
      const slip = document.createElement('span')
      slip.textContent = row
      if (row.includes('啦')) slip.className = 'special'
      line.append(slip)
    }
  } else if(kind==='tower-ink')line.append(towerInk(copy))
  else if (kind === 'sketch') {
    if(id==='present')line.dataset.foreshortened='true'
    line.append(kettleSketch(copy))
  }
  else if (kind === 'number') {
    line.append(copy)
    const digits = document.createElement('span')
    line.dataset.pressed = String(isAsset(photo.src,'/memory/flatnumber.webp'))
    digits.textContent = '07-••••-7322'
    digits.setAttribute('aria-label','电话号码中间有四位看不清')
    line.append(digits)
  } else if (kind === 'cards') {
    for (const text of [copy, '瓶子\n要弄干。', '多备\n点糖。']) {
      const card = document.createElement('span')
      card.textContent = text
      line.append(card)
    }
  } else if (kind === 'parasol') line.append(copy, catchPlums())
  else if (kind === 'plum') {
    if(id==='familiarhand')line.style.transform='translate(-50%,-50%) rotate('+(tall?-6:-3)+'deg)'
    const [first, second, last] = copy.split('\n')
    line.append(first, document.createElement('br'), second)
    if (last) {
      const correction = document.createElement('span')
      correction.textContent = last
      line.append(correction)
    } else line.dataset.medium = first.startsWith('上次') ? 'pencil' : 'ink'
  } else if (kind === 'rail') line.append(paperTrain(copy))
  else if (kind === 'wish') {
    const [theirs, mine, bloom] = copy.split('\n')
    for (const content of [mine, theirs]) {
      const strip = document.createElement('span')
      if (content.length > 4) strip.className = 'appended'
      for (const [index, ch] of [...content].entries()) {
        const glyph = document.createElement('span')
        glyph.textContent = ch
        if (bloom && content === theirs && index === 1) glyph.className = 'ink-flower'
        strip.append(glyph)
      }
      line.append(strip)
    }
  } else if (kind === 'date') line.append(calendar(copy))
  else if (kind === 'may' || kind === 'folded' || kind === 'three-strips') {
    for (const row of copy.split('\n')) {
      const record = document.createElement('span')
      record.textContent = row
      line.append(record)
    }
  } else if (kind === 'shape') line.append(shapeSketch(copy))
  else if (kind === 'scores') {
    const scores = document.createElement('table')
    const headings = scores.createTHead().insertRow()
    for (const title of ['第几次', '训练损失', '第几次', '验证损失']) {
      const cell = document.createElement('th')
      cell.textContent = title
      headings.append(cell)
    }
    const body = scores.createTBody()
    for (const row of copy.split('\n')) {
      const [i, tr, va, circled] = row.split(' ')
      const entry = body.insertRow()
      for (const column of [i, tr, i, va]) entry.insertCell().textContent = column
      if (circled) entry.className = 'circled'
    }
    line.append(scores)
  } else if (kind === 'lookup') {
    const grid = document.createElement('table')
    const names = grid.createTHead().insertRow()
    for (const [name, width] of [
      ['ID', 1],
      ['字', 1],
      ['向量', 3],
    ] as const) {
      const cell = document.createElement('th')
      cell.textContent = name
      cell.colSpan = width
      names.append(cell)
    }
    const body = grid.createTBody()
    for (const row of copy.split('\n')) {
      const tr = body.insertRow()
      if (row.startsWith('→')) tr.dataset.demo = 'true'
      for (const entry of row.replace(/^→/, '').split(' ')) tr.insertCell().textContent = entry
    }
    line.append(grid)
  } else if (copy === '是糖。是糖啊。') {
    const larger = document.createElement('b')
    larger.textContent = '糖'
    line.append('是糖。', document.createElement('br'), '是', larger, '啊。')
  } else line.textContent = copy
  if(kind==='expert-tray'&&tall)return mountInk(photo,label,.5,.373,.756)
  if(kind==='tower-ink'&&tall)return mountInk(photo,label,.5,.399,.865)
  if(id==='leftbythekettle'&&tall)return mountInk(photo,label,.5,.281,.869)
  if(id==='familiarhand'&&tall)return mountInk(photo,label,.506,.381,.053)
  if(id==='present'&&tall)return mountInk(photo,label,.5,.56,.59)
  if(kind==='blue-reply' && tall)return mountInk(photo,label,.5,.393,.884)
  if(kind==='two-readers' && tall)return mountInk(photo, label, .5, .362, .1)
  if(id==='twokept' && tall)return mountInk(photo,label,.474,.479,.737)
  if(kind==='sea-tickets' && tall)return mountInk(photo, label, .5, .53, .907)
  if(kind==='printing' && tall){
    if(id==='twentydraws')return mountInk(photo,label,.5,.38,.938)
    if(id==='playcredits')return mountInk(photo,label,.5,.421,.9)
    if(id==='whalewatches')return mountInk(photo,label,.496,.379,.622)
    if(id==='firstnap'||id==='turnonce'||id==='afourthnight')return mountInk(photo,label,.5,.432,.88)
    if(id==='chartstock')return mountInk(photo,label,.5,.435,.927)
    if(id==='pointcard')return mountInk(photo,label,.5,.441,.919)
    if(id==='aquarterinch')return mountInk(photo,label,.5,.45,.852)
    if(id==='pinkededges')return mountInk(photo,label,.5,.5,.903)
    if(id==='suncredit')return mountInk(photo,label,.5,.488,.827)
    if(id==='bythesix')return mountInk(photo,label,.5,.476,.887)
    if(id==='foldthepaper')return mountInk(photo,label,.5,.523,.891)
    if(id==='askthedragon')return mountInk(photo,label,.5,.488,.624)
    if(id==='frontsign')return mountInk(photo,label,.5,.506,.702)
    if(id==='pricetags')return mountInk(photo,label,.5,.491,.885)
    if(id==='bytedrawer')return mountInk(photo,label,.5,.49,.787)
  }
  if(kind==='bell-ink' && tall)return mountInk(photo,label,.5,id==='whowroteit' ? .475 : .506,id==='whowroteit' ? .919 : .896)
  if(kind==='lamp-notes' && tall)return mountInk(photo, label, .5, .477, .92)
  if(kind==='sea-heads' && tall)return mountInk(photo, label, .5, .474, .919)
  if(kind==='paper-flight' && tall)return mountInk(photo, label, .5, .466, .883)
  if(kind==='whale-path' && tall)
    return mountInk(photo, label, .5, .497, .885)
  return mountInk(photo, label, x, y, em, id === 'read' ? copy.length : 0)
}
