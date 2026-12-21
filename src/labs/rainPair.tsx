// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show } from 'solid-js'
import { pairOrder, rainPair, ticketWords, weights } from '../content/seaside'
import { type Lab, py, vector } from './firstKit'
import './rainPair.css'

// One row is hers. A ticket changes the order of the copies being read out,
// never the shared table. No answer is indicated before looking up the ID.
export function embed(): Lab {
  const [picked, setPicked] = createSignal(-1)
  const [turned, turn] = createSignal(false)
  const [rain, umbrella] = rainPair
  const good = () => picked() === umbrella
  const tried = () => picked() >= 0
  const order = () => (turned() ? [picked(), rain] : [rain, picked()])
  function mark(i: number) {
    setPicked(i)
    if (i !== umbrella) turn(false)
  }
  return {
    task: '「雨」已经查好了。用「伞」的票号取出另一行。拿到以后，可以对调两张票看看。',
    hint: '先在票上找编号，再去表的第一列对号。别把编号也抄进向量里，每张票只领右边的三个数。',
    view: () => (
      <>
        <div class="picked-pair" aria-live="polite">
          {[0, 1].map((k) => {
            const index = () => pairOrder(turned())[k]
            const row = () => order()[k]
            return (
              <div data-own={String(index() === umbrella)}>
                <b>
                  {ticketWords[index()]}　{index()} 号
                </b>
                <span>→</span>
                <code>{row() < 0 ? '[ ?, ?, ? ]' : vector(weights[row()])}</code>
              </div>
            )
          })}
        </div>
        <div class="fl-lookup" role="group" aria-label="按编号挑一行">
          {weights.map((row, i) => (
            <button
              type="button"
              data-given={String(i === rain)}
              aria-pressed={picked() === i ? 'true' : 'false'}
              onClick={() => mark(i)}
            >
              <strong>ID {i}</strong>
              {row.map((n) => (
                <span
                  style={{
                    background:
                      'rgb(' +
                      (n > 0 ? '87 201 231' : '222 163 102') +
                      ' / ' +
                      (0.12 + Math.abs(n) * 0.35) +
                      ')',
                  }}
                >
                  {n}
                </span>
              ))}
            </button>
          ))}
        </div>
        <div class="pair-actions">
          <span>
            {good() ? '2 行 × 3 个数' : tried() ? '刚取了 ' + picked() + ' 号' : '示范　雨 → ' + rain + ' 号'}
          </span>
          <Show
            when={good()}
            fallback={
              <button type="button" class="fl-quiet" disabled={!tried()} onClick={() => mark(-1)}>
                重选一行
              </button>
            }
          >
            <button type="button" onClick={() => turn((a) => !a)}>
              {turned() ? '换回原顺序' : '对调两张票'}
            </button>
          </Show>
        </div>
      </>
    ),
    demo: () => {
      mark(umbrella)
      turn(false)
    },
    check: () =>
      !tried()
        ? '「雨」取到了，还差一把「伞」。照着票号找一整行。'
        : picked() === rain
          ? '「雨」那一行，你取了两次。你倒是很喜欢下雨。看看「伞」的票号。'
          : !good()
            ? '你拿到的是「' + ticketWords[picked()] + '」的向量。看看「伞」那张票，照着它的编号再挑一行。'
            : '',
    result: () =>
      pairOrder(turned())
        .map((i) => ticketWords[i])
        .join('') + ' → 2 行，每行 3 个数',
    note: '每张票用自己的 ID 查一行，得到一个向量。把两张票对调，取出的两行也跟着换。嵌入表没动，表里的数等训练时才调整。',
    code: () => `import torch
from torch import nn

table = torch.tensor(${py(weights).replaceAll('], [', '],\n                      [')})
embed = nn.Embedding.from_pretrained(table, freeze=False)
print(embed(torch.tensor(${py(pairOrder(false))})))  # 雨伞
print(embed(torch.tensor(${py(pairOrder(true))})))  # 伞雨`,
  }
}
