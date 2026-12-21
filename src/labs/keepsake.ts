// SPDX-License-Identifier: MPL-2.0
import { type RainModel, width, contextLength, vocab } from './firstModel'

// Keep the numbers exactly as trained. No pickle, backend, NumPy or active content
// is needed to restore seven row-major float64 matrices from the file.
export function keepsake(
  model: Pick<RainModel, 'step' | 'count' | 'loss' | 'inferenceWeights'>,
  prompt: string,
  temperature: number,
  seed: number,
  sample: string,
) {
  const weights = model.inferenceWeights()
  const rows = btoa(String.fromCharCode(...weights))
    .match(/.{1,76}/g)!
    .join('\n')
  return `# Raintrain 2280 · 第 ${model.step} 步 · 训练损失 ${model.loss().toFixed(3)}
# SPDX-License-Identifier: MPL-2.0
# ${prompt} → ${sample}
# 先运行一次，再改开头、温度或随机种子，猜一猜会有什么变化。
# 允许的字有　${vocab.slice(1).join('')}
prompt = ${JSON.stringify(prompt)}
temperature = ${temperature}
seed = ${seed}

import base64
import math
import struct

alphabet = ${JSON.stringify(vocab.join(''))}
width = ${width}
context = ${contextLength}


def add(a, b):
    return [x + y for x, y in zip(a, b)]


def norm(x):
    mean_square = sum(v * v for v in x) / len(x)
    scale = 1 / math.sqrt(mean_square + 0.00001)
    return [v * scale for v in x]


def linear(x, matrix):
    result = [0.0] * len(matrix[0])
    for i, value in enumerate(x):
        for j, weight in enumerate(matrix[i]):
            result[j] += value * weight
    return result


def softmax(scores):
    highest = max(scores)
    values = [math.exp(s - highest) for s in scores]
    total = sum(values)
    return [v / total for v in values]


def predict(ids, temp):
    # 每次只求最后一行，整段前文都在可见范围内。
    words, positions, qkv, projection, up, down, head = matrices
    x = [add(words[token], positions[i]) for i, token in enumerate(ids)]
    rows = [linear(norm(row), qkv) for row in x]
    q = rows[-1][:width]
    scores = []
    for row in rows:
        key = row[width:2 * width]
        score = sum(a * b for a, b in zip(q, key))
        scores.append(score / math.sqrt(width))
    values = [row[2 * width:] for row in rows]
    mixed = linear(softmax(scores), values)

    # 两次残差连接，最后把分数投影到字表。
    h = add(x[-1], linear(mixed, projection))
    hidden = [max(0.0, v) for v in linear(norm(h), up)]
    z = add(h, linear(hidden, down))
    logits = linear(norm(z), head)
    return softmax([v / temp for v in logits])


def complete(start, temp=0.8, state=118):
    if len(start) >= context or any(c not in alphabet[1:] for c in start):
        raise ValueError("请用字表里的字，开头最多 11 字。")
    if not math.isfinite(temp) or temp <= 0:
        raise ValueError("温度应大于零。")
    ids = [0] + [alphabet.index(c) for c in start]
    while len(ids) <= context:
        probabilities = predict(ids, temp)
        state = (1664525 * state + 1013904223) % (2 ** 32)
        draw = state / (2 ** 32)
        for token, probability in enumerate(probabilities):
            draw -= probability
            if draw <= 0:
                break
        if token == 0:
            break
        ids.append(token)
    return "".join(alphabet[i] for i in ids[1:])


def unpack(encoded):
    # 按训练时的顺序依次还原七张表，数据只含浮点数。
    stream = iter(struct.unpack("<${model.count}d", base64.b64decode(encoded)))

    def take(rows, columns):
        return [[next(stream) for _ in range(columns)] for _ in range(rows)]

    return (take(len(alphabet), width), take(context, width),
            take(width, 3 * width), take(width, width),
            take(width, 2 * width), take(2 * width, width),
            take(width, len(alphabet)))


# 下面是你训练得到的参数。这部分可以原样保留。
matrices = unpack("""
${rows}
""")

if __name__ == "__main__":
    print(complete(prompt, temperature, seed))
`
}

// A JSON backup can come from someone else. Only offer the one-click Python
// download if its entire program matches our local template, including weights.
// Other text remains a readable notebook entry.
export function isTrainingNote(source?: string) {
  return !!trainingInfo(source)
}
export function trainingInfo(source?: string) {
  if (!source || source.length > 50000) return undefined
  // Do not let a Python source-encoding declaration change how a text note is read.
  if (/coding[:=]/i.test(source.split('\n', 2).join('\n'))) return undefined
  const body = source.replace(/^(?:# [^\r\n]*\n){2}(?=# Raintrain 2280)/, '')
  const header = body.match(
    /^# Raintrain 2280 · 第 (\d{1,6}) 步 · 训练损失 (\d+\.\d{3})\n# SPDX-License-Identifier: MPL-2.0\n# (.{1,11}) → (.{1,12})\n/u,
  )
  const settings = body.match(/\ntemperature = ([.\d]+)\nseed = (\d+)\n/)
  const encoded = body.match(/matrices = unpack\("""\n([\nA-Za-z0-9+/=]+)\n"""\)/)
  if (!header || !settings || !encoded) return undefined
  const [, steps, loss, prompt, sample] = header
  if ([...(prompt + sample)].some((c) => !vocab.slice(1).includes(c))) return undefined
  const [, temperature, seed] = settings.map(Number)
  if (!Number.isSafeInteger(seed) || !(temperature > 0 && temperature < 10)) return undefined
  try {
    const weights = Uint8Array.from(atob(encoded[1]), (c) => c.charCodeAt(0))
    if (weights.length !== 2280 * 8) return undefined
    const model = {
      step: Number(steps),
      count: 2280,
      loss: () => Number(loss),
      inferenceWeights: () => weights,
    }
    if (keepsake(model, prompt, temperature, seed, sample) !== body) return undefined
    return { steps: Number(steps), prompt, temperature, seed, sample }
  } catch {
    return undefined
  }
}
