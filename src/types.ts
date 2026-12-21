// SPDX-License-Identifier: MPL-2.0
export type Line = {
  who: '' | 'GPT酱' | '我' | '终端'
  text: string
  /** Message seen on the handset while the narrator speaks. */
  handset?: string
  art?: string
  music?: number
  lab?: string
  choices?: {text: string,reply: string}[]
  echo?: string
}
export type Chapter = {title: string, subtitle: string, lines: Line[]}
