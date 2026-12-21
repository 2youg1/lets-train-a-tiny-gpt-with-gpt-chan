// SPDX-License-Identifier: MPL-2.0
// Browser exercise: a single-head, single-block decoder. All weights, including
// the embeddings and attention projections, are trained here with backpropagation.
export const lines = [
  "晚安，明天见。", "晚安，明天还来吗？", "晚安，雨停了。", "晚安，别熬夜。",
  "明天见。", "明天还会下雨吗？", "明天一起回家吧。", "明天记得带伞。",
  "雨停了就回家。", "雨停了，明天见。", "雨停了，一起回家吧。", "雨停了，晚安。",
  "一起回家吧。", "一起去看雨吧。", "一起等雨停。", "一起走吧。",
  "下雨了，记得带伞。", "下雨了，一起走吧。", "伞给你。", "我等你。",
  "我在等雨停。", "我在等你。", "我送你回家。", "我想和你一起走。",
]

export const vocab = [...new Set("\n" + lines.join(""))]
export const width = 12
export const contextLength = 12
const inner = width * 2
const vocabSize = vocab.length
const encode = (s: string) => [...s].map(c => vocab.indexOf(c))
const samples = lines.map(line => encode("\n" + line + "\n"))
const vector = (n: number) => new Float64Array(n)
type Vector = ReturnType<typeof vector>
type Param = { data: Vector; grad: Vector; m: Vector; v: Vector }

function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Matrices are row-major. Rows correspond to time in the input and output.
function linear(x: Vector, w: Param, steps: number, input: number, output: number) {
  const y = vector(steps * output)
  for (let t = 0; t < steps; ++t) {
    for (let i = 0; i < input; ++i) {
      const a = x[t * input + i]
      for (let j = 0; j < output; ++j) y[t * output + j] += a * w.data[i * output + j]
    }
  }
  return y
}

function linearBack(x: Vector, w: Param, dy: Vector, steps: number, input: number, output: number) {
  const dx = vector(steps * input)
  for (let t = 0; t < steps; ++t) {
    for (let i = 0; i < input; ++i) {
      let sum = 0
      for (let j = 0; j < output; ++j) {
        const g = dy[t * output + j]
        w.grad[i * output + j] += g * x[t * input + i]
        sum += g * w.data[i * output + j]
      }
      dx[t * input + i] = sum
    }
  }
  return dx
}

function add(a: Vector, b: Vector) {
  const c = a.slice()
  for (let i = 0; i < c.length; ++i) c[i] += b[i]
  return c
}

function normalize(x: Vector, steps: number) {
  const y = vector(x.length)
  const scales = vector(steps)
  for (let t = 0; t < steps; ++t) {
    const start = t * width
    let square = 0
    for (let i = start; i < start + width; ++i) square += x[i] ** 2
    scales[t] = 1 / Math.sqrt(square / width + 1e-5)
    for (let i = start; i < start + width; ++i) y[i] = x[i] * scales[t]
  }
  // RMSNorm without learned gains.
  function backward(dy: Vector) {
    const dx = vector(x.length)
    for (let t = 0; t < steps; ++t) {
      const start = t * width
      let dot = 0
      for (let i = start; i < start + width; ++i) dot += y[i] * dy[i]
      for (let i = start; i < start + width; ++i)
        dx[i] = scales[t] * (dy[i] - y[i] * dot / width)
    }
    return dx
  }
  return { y, backward }
}

function softmax(x: Vector, start: number, end: number) {
  let max = -Infinity
  for (let j = start; j < end; ++j) max = Math.max(max, x[j])
  let sum = 0
  for (let j = start; j < end; ++j) sum += x[j] = Math.exp(x[j] - max)
  for (let j = start; j < end; ++j) x[j] /= sum
}

function attention(x: Vector, weights: Param, steps: number) {
  const d = width
  const scale = 1 / Math.sqrt(d)
  const qkv = linear(x, weights, steps, d, 3 * d)
  const probs = vector(steps * steps)
  const y = vector(steps * d)
  for (let t = 0; t < steps; ++t) {
    const row = t * steps
    // Only positions 0 through t are visible, even during teacher forcing.
    for (let s = 0; s <= t; ++s) {
      let score = 0
      for (let i = 0; i < d; ++i)
        score += qkv[3 * t * d + i] * qkv[(3 * s + 1) * d + i]
      probs[row + s] = score * scale
    }
    softmax(probs, row, row + t + 1)
    for (let s = 0; s <= t; ++s)
      for (let i = 0; i < d; ++i)
        y[t * d + i] += probs[row + s] * qkv[(3 * s + 2) * d + i]
  }

  function backward(dy: Vector) {
    const dqkv = vector(qkv.length)
    for (let t = 0; t < steps; ++t) {
      for (let s = 0; s <= t; ++s) {
        const p = probs[t * steps + s]
        let delta = 0
        for (let i = 0; i < d; ++i) {
          const v = (3 * s + 2) * d + i
          const g = dy[t * d + i]
          dqkv[v] += p * g
          delta += g * (qkv[v] - y[t * d + i])
        }
        const g = p * delta * scale
        for (let i = 0; i < d; ++i) {
          const q = 3 * t * d + i
          const k = (3 * s + 1) * d + i
          dqkv[q] += g * qkv[k]
          dqkv[k] += g * qkv[q]
        }
      }
    }
    return linearBack(x, weights, dqkv, steps, d, 3 * d)
  }
  return { y, backward }
}

export class RainModel {
  private random = randomStream(427)
  private params: Param[] = []
  private embedding = this.parameter(vocabSize, width, 0.4)
  private position = this.parameter(contextLength, width, 0.15)
  private qkv = this.parameter(width, 3 * width)
  private projection = this.parameter(width, width)
  private up = this.parameter(width, inner)
  private down = this.parameter(inner, width)
  private head = this.parameter(width, vocabSize)
  readonly count = this.params.reduce((n, p) => n + p.data.length, 0)
  step = 0

  // Report actual allocated weights, preserving the order of the signed sheet.
  inventory() {
    return [this.embedding.data.length, this.position.data.length,
      this.qkv.data.length + this.projection.data.length,
      this.up.data.length + this.down.data.length, this.head.data.length]
  }

  private parameter(rows: number, cols: number, scale = Math.sqrt(3 / rows)) {
    const n = rows * cols
    const p = { data: vector(n), grad: vector(n), m: vector(n), v: vector(n) }
    for (let i = 0; i < n; i++) p.data[i] = scale * (2 * this.random() - 1)
    this.params.push(p)
    return p
  }

  private forward(ids: number[], steps: number) {
    const x = vector(steps * width)
    for (let t = 0; t < steps; ++t)
      for (let i = 0; i < width; ++i)
        x[t * width + i] = this.embedding.data[ids[t] * width + i] + this.position.data[t * width + i]
    const a = normalize(x, steps)
    const mix = attention(a.y, this.qkv, steps)
    const h = add(x, linear(mix.y, this.projection, steps, width, width))
    const b = normalize(h, steps)
    const relu = linear(b.y, this.up, steps, width, inner)
    for (let i = 0; i < relu.length; ++i) relu[i] = Math.max(relu[i], 0)
    const z = add(h, linear(relu, this.down, steps, inner, width))
    const c = normalize(z, steps)
    const logits = linear(c.y, this.head, steps, width, vocabSize)
    const backward = (dy: Vector) => {
      const dz = c.backward(linearBack(c.y, this.head, dy, steps, width, vocabSize))
      const dr = linearBack(relu, this.down, dz, steps, inner, width)
      for (let i = 0; i < relu.length; ++i) if (!relu[i]) dr[i] = 0
      const dh = add(dz, b.backward(linearBack(b.y, this.up, dr, steps, width, inner)))
      const dm = linearBack(mix.y, this.projection, dh, steps, width, width)
      const dx = add(dh, a.backward(mix.backward(dm)))
      for (let t = 0; t < steps; ++t)
        for (let i = 0; i < width; ++i) {
          this.embedding.grad[ids[t] * width + i] += dx[t * width + i]
          this.position.grad[t * width + i] += dx[t * width + i]
        }
    }
    return { logits, backward, normalized: c.y, x, h, z }
  }

  private crossEntropy(ids: number[], training: boolean) {
    const steps = ids.length - 1
    const { logits, backward } = this.forward(ids, steps)
    let loss = 0
    for (let t = 0; t < steps; ++t) {
      const start = t * vocabSize
      const target = start + ids[t + 1]
      softmax(logits, start, start + vocabSize)
      loss -= Math.log(logits[target])
      logits[target] -= 1
    }
    if (training) backward(logits)
    return loss
  }

  loss() {
    let sum = 0, n = 0
    for (const ids of samples) {
      sum += this.crossEntropy(ids, false)
      n += ids.length - 1
    }
    return sum / n
  }

  // Rehearse the first four draws apart from the player's real model. A
  // score for the full stop depends on all twelve channels. The page follows
  // only the very first coefficient, accumulating over all valid positions.
  static firstReceipt(step: 1 | 2 = 1) {
    const model = new RainModel()
    if (step === 2) {
      model.train(1)
      for (const p of model.params) p.grad.fill(0)
    }
    const slot = vocab.indexOf("。")
    let positions = 0
    return Array.from({ length: 4 }, () => {
      const pick = Math.floor(model.random() * samples.length)
      const ids = samples[pick]
      const previous = model.head.grad[slot]
      model.crossEntropy(ids, true)
      positions += ids.length - 1
      const sum = model.head.grad[slot]
      return { line: lines[pick], count: ids.length - 1, part: sum - previous, sum, positions, average: sum / positions }
    })
  }

  train(steps: number) {
    for (let s = 0; s < steps; s++) {
      this.step++
      for (const p of this.params) p.grad.fill(0)
      let n = 0
      for (let i = 0; i < 4; i++) {
        const ids = samples[Math.floor(this.random() * samples.length)]
        this.crossEntropy(ids, true)
        n += ids.length - 1
      }
      // Adam with averaged gradients and bias correction.
      const mCorrection = 1 - 0.9 ** this.step
      const vCorrection = 1 - 0.999 ** this.step
      for (const {data, grad, m, v} of this.params) {
        for (let i = 0; i < data.length; i++) {
          const g = grad[i] / n
          m[i] = 0.9 * m[i] + 0.1 * g
          v[i] = 0.999 * v[i] + 0.001 * g * g
          data[i] -= 0.014 * (m[i] / mCorrection) / (Math.sqrt(v[i] / vCorrection) + 1e-8)
        }
      }
    }
  }

  inferenceWeights() {
    const bytes = new Uint8Array(this.count * 8)
    const view = new DataView(bytes.buffer)
    let offset = 0
    for (const {data} of this.params) {
      for (const value of data) {
        view.setFloat64(offset, value, true)
        offset += 8
      }
    }
    return bytes
  }

  // The four places in the illustration are literal character positions.
  // No padding or start token here. Nothing on this sheet trains the model.
  blockStates(text: string) {
    const ids = encode(text)
    if (!ids.length || ids.length > contextLength) throw new Error('输入长度不合适')
    if (ids.some(id => id < 0)) throw new Error('输入中含有字表之外的字符')
    const {x,h,z} = this.forward(ids, ids.length)
    return [x, h, z] as const
  }

  // One pass with the same parameters and leading newline as sample(). The
  // returned arrays are copies, so tracing a prediction cannot alter training.
  readout(prompt: string) {
    const ids = encode("\n" + prompt)
    if (ids.length > contextLength) throw new Error("开头超出了上下文长度")
    if (ids.some(id => id < 0)) throw new Error("提示中含有字表之外的字符")
    const { normalized, logits } = this.forward(ids, ids.length)
    const scores = logits.slice(-vocabSize)
    const probabilities = scores.slice()
    softmax(probabilities, 0, vocabSize)
    return { input: normalized.slice(-width), scores, probabilities }
  }

  sample(prompt: string, temperature: number, seed: number) {
    if (!Number.isFinite(temperature) || temperature <= 0) throw new Error("采样温度需要大于零")
    const roll = randomStream(seed)
    const ids = encode("\n" + prompt)
    if (ids.length > contextLength) throw new Error("开头超出了上下文长度")
    if (ids.some(id => id < 0)) throw new Error("提示中含有字表之外的字符")
    while (ids.length <= contextLength) {
      const { logits } = this.forward(ids, ids.length)
      const last = logits.subarray(logits.length - vocabSize)
      for (let i = 0; i < last.length; i++) last[i] /= temperature
      softmax(last, 0, last.length)
      let p = roll()
      let j = 0
      while (j + 1 < vocabSize && (p -= last[j]) > 0) ++j
      if (j === 0) break
      ids.push(j)
    }
    return ids.slice(1).map(id => vocab[id]).join("")
  }
}
