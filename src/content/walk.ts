// SPDX-License-Identifier: MPL-2.0
import type { Mark } from '../book'
import { route } from '../direction'

// Coordinates are fractions of each painted page, independent of aspect
// ratio. Only prints in this player's collection may turn up in the margin.
export type Place = {
  name: string
  x: number
  y: number
  way: string
  notes: string
  memory: [print: string, detail: string]
}
export const coast: Place[] = [
  {
    name: '星见',
    x: 17,
    y: 69,
    way: '沿海线 · 山脚下',
    notes: '候车室有两扇门。往海边那扇通站前街，往山里那扇通一长串石阶。',
    memory: ['bottomstep', '沿着灯光往上看，山顶上只有一扇窗是亮的。'],
  },
  {
    name: '天文台',
    x: 17,
    y: 36,
    way: '星见站后门 · 徒步上山',
    notes: '沿石阶爬到那棵歪脖子樟树。再往上十六级，铁门里有座铜绿的圆顶。',
    memory: ['waiting', '有一级石板，踩下去的声音跟别处不一样。站在门里，也能听得很清楚。'],
  },
  {
    name: '盐仓',
    x: 39,
    y: 73,
    way: '沿海线 · 离海最近的一站',
    notes: '从前有一条卖竹器的街。天晴时把竹匾全挂出来，走过一趟，衣服上全是圆圆的影子。',
    memory: ['salt', '她说，快到这里的时候叫她。我开口的时候，这两个字正从车窗边飞过去。'],
  },
  {
    name: '新港',
    x: 62,
    y: 53,
    way: '沿海线 · 盐仓的下一站',
    notes: '出站有条浅色石板路，一直通到海边。路旁的老榕树从别处搬来，连根下的泥土也一同带着。',
    memory: ['bells', '第三棵榕树左边，找到一面褪了色的茶旗。出了站，她记的路一步也没错。'],
  },
  {
    name: '码头',
    x: 85,
    y: 44,
    way: '沿海线 · 终点站',
    notes: '中间还有好些小站。坐到终点，认准画着船的路牌，再往右走。有家店一早就在卖鱼饵。',
    memory: ['harbor', '早雨才停。路牌指向右边。我跟着她走，听见鞋底踩在积水里的响声。'],
  },
  {
    name: '灯塔',
    x: 83,
    y: 84,
    way: '终点站 · 换船',
    notes: '从码头望过去，有座航标灯建在小岛上。日出以后才有船。',
    memory: ['kitten', '灯塔底下有一窝猫。最小的那只不肯自己挑鱼刺。'],
  },
]

export const house: Place[] = [
  {
    name: '铁门',
    x: 26,
    y: 72,
    way: '石阶尽头 · 门廊',
    notes: '伞放左边，鞋放右边。要敲门的话，两下就够了。',
    memory: ['ajar', '后来再经过这扇门，我总要先朝脚下看一眼。'],
  },
  {
    name: '茶室',
    x: 48,
    y: 71,
    way: '一楼 · 临窗',
    notes: '早就挂了歇业的牌子。要借电，找窗边第三个插座，别碰到水壶。',
    memory: ['meet', '窗前有两把椅子。灯一亮，玻璃上就也有了两把。'],
  },
  {
    name: '值班室',
    x: 74,
    y: 68,
    way: '一楼 · 茶室隔壁',
    notes: '这里收来信，也接电话。桌子里留着下一位值夜人要用的信封。',
    memory: ['besideme', '接起电话的人离我很近。她的声音从听筒里、也从肩头传过来。'],
  },
  {
    name: '二楼',
    x: 79,
    y: 30,
    way: '二楼 · 面朝石阶',
    notes: '书很多，也有张沙发。据说错过末班车的人可以睡在这里。',
    memory: ['niceattempt', '至于故意错过的，已经有一名申请者被驳回了。'],
  },
  {
    name: '圆顶',
    x: 52,
    y: 39,
    way: '顶层 · 观测室',
    notes: '有架旧望远镜。旁边那支电话早已撤走。站在这里看得见山脚下的车站。',
    memory: ['waiting', '有时候，望远镜指的地方比星星近得多。'],
  },
  {
    name: '机房',
    x: 63,
    y: 89,
    way: '书架后的矮门 · 地下层',
    notes: '提灯下螺旋梯。经过一排排手稿和茶盏，隔着玻璃就能看见柜子上的信号灯。',
    memory: ['underglass', '山上停电的时候，这里仍旧亮着八点小小的光。'],
  },
]

// The guide is geographical, not a spoiler-filled forecast of later scenes.
// Use only the place already reached at the current bookmark.
export function walkStart(m: Mark | undefined, inside: boolean) {
  if (!m) return 0
  const { c, lap } = m
  const i = route.extra(m)?.episode.after ?? m.i
  if (!inside && c === 2 && route.extra(m)) return 0
  if (inside) {
    if (c === 11 && i >= 38 && i <= 190) return 5
    if (c === 13 && i >= 229) return 2
    if (c === 3 && i >= 213) return 3
    if ((c === 0 && i < 32) || (c === 1 && i < 14)) return 0
    return 1
  }
  if ((c === 0 && i < 11) || (c === 1 && i < 5)) return 0
  if (c === 2 && i < 127) return i < 21 ? 0 : i < 78 ? 2 : 3
  if (c === 13 && i >= 103 && i <= 148) return 2
  if (c === 15) {
    if (lap === 2) return i >= 159 ? 4 : i >= 140 ? 0 : 1
    if (i >= 52 && i <= 58) return 5
    if (i >= 10) return 0
  }
  return 1
}
