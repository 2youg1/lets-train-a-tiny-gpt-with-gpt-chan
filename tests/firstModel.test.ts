// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { contextLength, lines, RainModel, vocab } from '../src/labs/firstModel'

const ids = (s: string) => [...s].map((c) => vocab.indexOf(c))

test('tiny decoder can fit all exercise samples and train without leaving the browser', () => {
  const model = new RainModel()
  expect(model.count).toBe(2280)
  expect(lines.every((s) => s.length + 1 <= contextLength)).toBe(true)
  const initial = model.loss()
  model.train(120)
  expect(model.loss()).toBeLessThan(initial * 0.25)
  expect(model.sample('雨停', 0.8, 118)).toBe('雨停了就回家。')
  model.train(240)
  expect(model.step).toBe(360)
  expect(model.loss()).toBeLessThan(0.8)
})

test('the same visible prefix has identical scores regardless of future characters', () => {
  const model = new RainModel()
  const a = ids('\n明天见。')
  const b = ids('\n明天还会下雨吗？')
  const prefix = (x: number[]) => model['forward'](x, x.length).logits.slice(0, 3 * vocab.length)
  expect(prefix(a)).toEqual(prefix(b))
})

test('each trainable matrix has a gradient that matches a finite difference', () => {
  const model = new RainModel()
  const sentence = ids('\n晚安，明天见。\n')
  const compute = (train: boolean) => model['crossEntropy'](sentence, train)
  compute(true)
  const eps = 1e-5
  for (const { grad, data } of model['params']) {
    const i = grad.reduce((best, v, j) => (Math.abs(v) > Math.abs(grad[best]) ? j : best), 0)
    expect(Math.abs(grad[i])).toBeGreaterThan(1e-4)
    const initial = data[i]
    data[i] = initial + eps
    const plus = compute(false)
    data[i] = initial - eps
    const minus = compute(false)
    data[i] = initial
    expect(grad[i]).toBeCloseTo((plus - minus) / (2 * eps), 6)
  }
})

test('portable Python weights match the browser at different checkpoints', async () => {
  const { keepsake } = await import('../src/labs/keepsake')
  const model = new RainModel()
  for (const step of [120, 240, 360]) {
    model.train(120)
    const prompts = ['雨停', '我', '明天', '晚安', '一起', '等', '我想和你', '回家']
    const checks = prompts.map((prompt, i) => {
      const temperature = 0.3 + 0.2 * i
      const seed = 118 + 307 * i
      return [prompt, temperature, seed, model.sample(prompt, temperature, seed)]
    })
    const code = keepsake(model, '雨停', 0.8, 118, model.sample('雨停', 0.8, 118))
    expect(code.length).toBeLessThan(49000)
    expect(code).toContain('第 ' + step + ' 步')
    const test =
      code +
      '\nfor p, t, s, expected in ' +
      JSON.stringify(checks) +
      ':\n    assert complete(p, t, s) == expected, (p,t,s,expected)\n'
    const run = Bun.spawnSync([process.env.PYTHON || 'python3', '-I', '-S', '-B', '-'], {
      stdin: Buffer.from(test),
    })
    expect(run.stderr.toString()).toBe('')
    expect(run.exitCode).toBe(0)
  }
})

test('the forty-one scores in the story are the exact projection of the last twelve normalized features', () => {
  for (const steps of [0, 120]) {
    const model = new RainModel()
    model.train(steps)
    const weights = model.inferenceWeights()
    const head = model['head'].data
    for (const prefix of ['晚', '晚安', '晚安，', '明天', '我想']) {
      const { input, scores, probabilities } = model.readout(prefix)
      expect(input.length).toBe(12)
      expect(vocab.length).toBe(41)
      expect(scores.length).toBe(41)
      const den = scores.reduce((s, x) => s + Math.exp(x), 0)
      for (let j = 0; j < 41; j++) {
        const expected = input.reduce((a, x, i) => a + x * head[i * 41 + j], 0)
        expect(scores[j]).toBeCloseTo(expected, 10)
        expect(probabilities[j]).toBeCloseTo(Math.exp(expected) / den, 10)
      }
      expect(probabilities.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12)
      input.fill(50)
      scores.fill(3)
      probabilities.fill(4)
      expect(model.inferenceWeights()).toEqual(weights)
    }
    expect(() => model.readout('晚安啦')).toThrow(/字表/)
    expect(() => model.readout('晚'.repeat(contextLength))).toThrow(/长度/)
  }
})

test('the four paper slips are the first minibatch of the model, averaged by predicted position', () => {
  const slips = RainModel.firstReceipt()
  const first = new RainModel()
  first.train(1)
  const k = vocab.indexOf('。')
  expect(slips.length).toBe(4)
  const n = slips.reduce((s, row) => s + row.line.length + 1, 0)
  const grad = slips.reduce((g, row) => g + row.part, 0)
  expect(slips.at(-1)!.positions).toBe(n)
  expect(grad).toBeCloseTo(first['head'].grad[k], 12)
  expect(slips.at(-1)!.average).toBeCloseTo(first['head'].m[k] / 0.1, 12)
  expect(slips.at(-1)!.average).toBeCloseTo(grad / n, 12)
  expect(slips).toEqual(RainModel.firstReceipt())
})

test('the second receipt uses the updated model and excludes the previous raw gradient', () => {
  const a = RainModel.firstReceipt()
  const b = RainModel.firstReceipt(2)
  const k = vocab.indexOf('。')
  const model = new RainModel()
  model.train(2)
  expect(b[3].positions).toEqual(32)
  expect(b[3].sum).toBeCloseTo(model['head'].grad[k], 12)
  expect(a[3].sum + b[3].sum).not.toBeCloseTo(model['head'].grad[k], 5)
  expect(a[3].average * 0.1 * 0.9 + b[3].average * 0.1).toBeCloseTo(model['head'].m[k], 12)
  expect(b[3].average).toBeCloseTo(-0.01768134588830019, 12)
})

test('the signed count is based on the live matrices, with no extra bias or norm parameters', () => {
  const m = new RainModel()
  const weights = m.inventory()
  expect(weights).toEqual([41 * 12, 12 * 12, 4 * 12 * 12, 2 * 24 * 12, 12 * 41])
  expect(weights.reduce((n, b) => n + b, 0)).toBe(m.count)
  expect(m.count).toBe(2280)
})

test('all twelve cells on the desk are computed from a single unpadded forward pass', () => {
  const m = new RainModel()
  const a = m.blockStates('我想回家')
  const b = m.blockStates('我想等你')
  const c = m.blockStates('一起回家')
  for (let index = 0; index < 3; index++) {
    expect(a[index]).toHaveLength(48)
    expect(a[index].slice(0, 24)).toEqual(b[index].slice(0, 24))
    expect(a[index].slice(24)).not.toEqual(b[index].slice(24))
    if (index === 0) expect(a[index].slice(24)).toEqual(c[index].slice(24))
    else expect(a[index].slice(24)).not.toEqual(c[index].slice(24))
  }
  const z = a[2].slice(36)
  a[2].fill(0)
  expect(m.blockStates('我想回家')[2].slice(36)).toEqual(z)
  expect(m.step).toBe(0)
  expect(() => m.blockStates('')).toThrow(/长度/)
  expect(() => m.blockStates('陌')).toThrow(/字表/)
})
