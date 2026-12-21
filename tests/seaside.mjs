// SPDX-License-Identifier: MPL-2.0
import { sceneTools } from './sceneTools.mjs'
import assert from 'node:assert/strict'
const { restore, check, at, next, errors, close } = await sceneTools(
  process.env.SEA_PORT || 4794,
  process.env.SEA_URL,
  process.env.SEA_SHOTS,
)
const start = (i) => restore({ c: 2, i, lap: 1 })
try {
  for (const [i, label] of [
    [31, '件'],
    [37, '0'],
    [39, '见'],
    [48, '"好": 2'],
    [88, '梅子可以多送两颗'],
    [145, '3 盒 × 2 行 × 3 列'],
    [172, '向量'],
    [174, '2 条 × 3 位置 × 3 分量'],
    [176, '2 条 × 3 位置 × 4 分量'],
  ]) {
    const p = await start(i)
    await check(p, i, '.preserve-name > span')
    assert.ok((await p.locator('.preserve-name').textContent()).includes(label))
    if (i === 172) {
      const rows = await p.locator('[data-ink=lookup] tbody tr').allTextContents()
      assert.equal(rows.length, 6)
      assert.equal(rows[2], '2雨0.60.2-0.5')
      assert.equal(rows[3], '3伞0.10.5-0.2')
    }
    await p.keyboard.press('h')
    await p.locator('.dialogue').waitFor({ state: 'hidden' })
    await p.locator('.preserve-name').waitFor()
    await p.close()
  }
  const tea = await start(101)
  await check(tea, 101, '.chest-demo', true)
  const act = async (label, n) => {
    await tea.getByRole('button', { name: label, exact: true }).click()
    assert.match(await tea.locator('.sachets [role=status]').innerText(), new RegExp('第 ' + n + ' 包'))
  }
  await act('顶盖取', 10)
  await act('顶盖取', 9)
  await next(tea, 102, 2)
  for (let n = 1; n <= 8; n++) await act('左门取', n)
  assert.ok(await tea.getByRole('button', { name: '顶盖取' }).isDisabled())
  await tea.getByLabel('全部放回茶匣').click()
  assert.equal(await tea.locator('.wrappers b').count(), 10)
  await act('左门取', 1)
  await act('顶盖取', 10)
  await tea.close()
  const p = await start(58)
  async function windowIs(s) {
    const actual = await p.locator('.ride-handle span').innerText()
    assert.equal(actual.replaceAll('　', ''), s)
    const positions = await p.locator('.enamel').evaluateAll((xs) =>
      xs
        .filter((x) => {
          const r = x.getBoundingClientRect()
          const frame = x.closest('.carriage-pane').getBoundingClientRect()
          return r.left >= frame.left && r.right <= frame.right
        })
        .map((x) => x.textContent),
    )
    assert.equal(positions.join(''), s)
  }
  await check(p, 58, '.ride-handle')
  await windowIs('345')
  for (const text of ['234', '123']) {
    await p.getByLabel('向前回看一格').click()
    await windowIs(text)
  }
  assert.ok(await p.getByLabel('向前回看一格').isDisabled())
  await p.getByLabel('向后读一格').click()
  await windowIs('234')
  for (let k = 59; k <= 66; k++) await next(p, k, 2)
  await check(p, 66, '.ride-handle')
  await windowIs('雨停了')
  for (const text of ['停了就', '了就回', '就回家']) {
    await p.getByLabel('向后读一格').click()
    await windowIs(text)
  }
  await at(p, 66, 2)
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    'Phone, ledger, two tea retrieval orders, three posts and six word positions checked at ten screen sizes.',
  )
} finally {
  await close()
}
