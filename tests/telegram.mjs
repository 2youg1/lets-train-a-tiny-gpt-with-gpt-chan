// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { sceneTools } from './sceneTools.mjs'
const { restore, check, errors, close } = await sceneTools(
  process.env.CHATS_PORT || 4840,
  process.env.CHATS_URL,
  process.env.CHATS_SHOTS,
)
try {
  for (const [c, i] of [
    [0, 5],
    [0, 54],
    [0, 118],
    [0, 176],
    [1, 176],
    [2, 2],
    [4, 105],
    [5, 313],
    [13, 47],
  ]) {
    const p = await restore({ c, i, lap: 1 })
    await check(p, 'chat' + c + '-' + i, '.dialogue', true)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log('Checked message windows at large type and 10 screen sizes.')
} finally {
  await close()
}
