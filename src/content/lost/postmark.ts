// SPDX-License-Identifier: MPL-2.0
import { scene } from '../scene'
import type { Episode } from '../../reading'

// The thirteenth leaf closes the ledger on the same table. It has no quiz.
// The first answer in this scene depends on the film cut mailed in chapter 12.
export const postmark: Episode = {
  chapter: 14,
  after: 1,
  title: '第三朵梅花',
  score: { 0: 15 },
  rooms: {
    0: ['breeze', 0.27],
    8: ['study', 0.28],
    13: ['breeze', 0.19],
    20: ['study', 0.17],
    31: ['breeze', 0.24],
  },
  presence: {
    0: 0.47,
    1: 0.69,
    7: 0.49,
    8: 0.73,
    11: 0.59,
    13: 0.43,
    17: 0.27,
    18: 0.42,
    21: 0.12,
    24: 0.37,
    28: 0.19,
    31: 0.48,
    34: 0.67,
    35: 0.42,
    38: 0.24,
  },
  minimum: { 0: 2550, 17: 1800, 21: 1600, 22: 1460, 28: 1320, 33: 1600, 38: 2230 },
  effects: {
    0: ['mailflap', 0.46],
    8: ['openTape', 0.59],
    11: ['bookroll', 0.5],
    12: ['page', 0.57],
    13: ['sleevefilm', 0.37],
    18: ['inkPad', 0.5],
    21: ['rustle', 0.41],
    22: ['thirdPlum', 0.78],
    28: ['tailTap', 0.57],
    29: ['scoot', 0.25],
    35: ['loosepages', 0.46],
  },
  lines: scene(`
@postfromsea
蓝信封里夹了一张小卡片。小满的字写得很大，一行就占了半张纸。
@sealplease
她|……小满拿到了？
我|嗯。小红到家了。
她|那就劳驾。把刚封好的那箱再拆开一下。
我|「封好了就不许再拆。」
她|谁说的？
我|你。
她|……那个人现在要用印泥。
@loosetape
胶带一划开，先翘起来一截褪了色的红带子。
我|你把书签都夹好了啊。
她|怕你找半天。
@silhouettes
不用找。左边一只，隔了把伞，又一只。右边，最底下那一格。三根小小的拇指，全朝着一边。
@printstwo
我把左边那页翻过来。两朵梅花，第一朵淡些，第二朵红些。
@handoverseal
她|喏。
我|我来盖？
她|头两回，都是我。
我|这回不也该你来吗？
她|……头两回，你又不在。
@waitingstamp
她把簿子翻到最后那只手套的背面。我接过印章，轻轻蘸了蘸印泥。
我|手套。登记过三次。领走几次？
她|你盖了，我再数。
她把那一格里的折痕，一点点抚平了。
咚。印章挨到纸面的时候，桌子轻轻动了一下。
我|……歪了。
@carefulwet
她|我头一回盖，也没按实。
我|你也有失手的时候？
她|那天，小满扒着桌沿，一个劲儿地蹦。非要看我盖。
我|那这回，谁晃的桌子？
@gladtable
咯噔。
@stillthere
桌子底下，有一截雪白的尾巴尖，正慢慢地离开桌腿。
我|……领走几次？
@carefulwet
她|三次。
我|那，咱们这儿还剩几只？
她|零。
我头一回听见有人把一个「零」念得这么高兴。
@notcloseyet
我正要合上簿子。她伸手一按，慢慢把那朵梅花转向自己。
我|哦。印泥还没干？
@lingerblue
她|干了。
她|……再给我看一会儿。
`),
}
