// SPDX-License-Identifier: MPL-2.0
export const examples = [
  {
    title: '雨后会是什么字？',
    tip: '给列表再添两条「雨停」。当「雨」出现时，最常跟在后面的字会变吗？',
    code: `# 数一数「雨」后面紧跟的字
words = ["雨天", "雨夜", "雨天", "雨停"]
counts = {}

for word in words:
    char = word[1]
    if char not in counts:
        counts[char] = 0
    counts[char] += 1

for char in counts:
    p = counts[char] / len(words)
    print("雨" + char, f"{p:.0%}")`,
  },
  {
    title: '替白龙调一调温度',
    tip: '把温度从 1.0 改成 0.2 或 2.0，观察候选字的概率如何变化。最高分的字会换吗？',
    code: `from math import exp

temp = 1.0  # 温度必须大于 0
scores = {"茶": 3, "水": 2, "汤": 1}
weights = {}
for char, score in scores.items():
    weights[char] = exp((score - max(scores.values())) / temp)

total = sum(weights.values())
for char, weight in weights.items():
    print("喝" + char, f"{weight / total:.1%}")`,
  },
  {
    title: '沿着梯度下山',
    tip: '把学习率从 0.2 换成 1.1，会越走越远吗？注意每次打印的误差都是更新前的值。',
    code: `# 让猜测值 x 靠近目标值 7
x = 1.0
rate = 0.2
for step in range(8):
    loss = (x - 7) ** 2
    slope = 2 * (x - 7)
    print(step, f"x={x:.2f}  误差={loss:.3f}")
    x -= rate * slope`,
  },
  {
    title: '不能偷看未来',
    tip: '把两个位置的关联分数互换。能参与加权的字有哪些？未来的字为什么仍然拿不到权重？',
    code: `from math import exp

text = "山顶有雾"
scores = [2, 1, 0, 3]  # 这一次查询的分数
position = 2           # 下标从 0 开始
weights = []
for i, value in enumerate(scores):
    if i <= position:
        weights.append(exp(value))
    else:
        weights.append(0.0)

for char, value in zip(text, weights):
    print(char, f"{value / sum(weights):.1%}")`,
  },
  {
    title: '谁更会预测下一字？',
    tip: '两个模型都猜对了两次。把 B 的最后一个概率降到 0.001，看看一次过度自信的错误有多大影响。',
    code: `from math import log

# 二选一任务中，模型给「正确答案」的概率
models = {"A": [0.8, 0.9, 0.4],
          "B": [0.9, 0.9, 0.1]}
for name, probs in models.items():
    hits = 0
    loss = 0
    for p in probs:
        if p > 0.5:
            hits += 1
        loss -= log(p)
    print(name, "猜对", hits, "次")
    print("平均交叉熵", round(loss / len(probs), 3))`,
  },
  {
    title: '空白练习本',
    tip: '试着用 print() 打印一段话。每次运行都会创建新的解释器，变量只在这一次里有效。',
    code: '',
  },
]
