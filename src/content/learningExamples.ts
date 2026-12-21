// SPDX-License-Identifier: MPL-2.0
export const train = [2.8, 2.2, 1.5, 1.1, 0.9, 0.65, 0.45, 0.2]
export const val = [2.9, 2.28, 1.86, 1.52, 1.44, 1.56, 1.78, 2.12]
export const best = val.indexOf(Math.min(...val))
