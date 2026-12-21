// SPDX-License-Identifier: MPL-2.0
// Follow one parameter in isolation. This is also used by the two-axis
// experiment. Chapter 6 uses the hyperparameters of RainModel.train().
export const turningPath = [2, -1, 2, -1] as const
export type PathOptions = { beta1?: number; beta2?: number; rate?: number }
export function footfalls(
  gradients: readonly number[],
  { beta1 = 0.9, beta2 = 0.999, rate = 0.014 }: PathOptions = {},
) {
  let first = 0,
    second = 0,
    distance = 0
  return gradients.map((g, j) => {
    const step = j + 1
    first = first * beta1 + g * (1 - beta1)
    second = second * beta2 + g * g * (1 - beta2)
    const direction = first / (1 - beta1 ** step)
    const squared = second / (1 - beta2 ** step)
    const scale = Math.sqrt(squared)
    const move = (-rate * direction) / (scale + 1e-8)
    distance += move
    return { g, step, first, second, direction, squared, scale, move, distance }
  })
}

// A first step starting with w=1. The L2 term is λw²/2. When it belongs
// to the loss, its derivative joins the gradient before normalization.
// With decoupled decay we shrink w independently of the two moment estimates.
export function decayStep(lambda: number, gradient = 0, rate = 0.1) {
  const before = 1
  const first = (g: number) => footfalls([g], { rate, beta2: 0.99 })[0]
  const penalty = first(gradient + lambda * before),
    plain = first(gradient)
  return { penalty, plain, l2: before + penalty.move, adamw: before * (1 - rate * lambda) + plain.move }
}
