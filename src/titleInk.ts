// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import { bytes, cut, columns, letters, together } from './content/letterscore'

const tar = '#382432',
  sea = '#214d5b',
  rust = '#933421',
  gold = '#ba7337',
  milk = '#ffedbb'
const invoice = together(cut)

// Give the 回 a literal round porthole. The fourth position stays empty
// after 回 until the windmill player brings the last card to the stage.
export function playbill(i: number, opening?: number) {
  const count = i < 111 ? 4 : Math.min(3, i - 110)
  const title = letters(cut[0]).slice(0, count)
  const { svg, label, rect, oval, path, mark } = page(820, 290, title)
  const members = opening ?? (i >= 38 && i < 111 ? 2 : 4)
  if (opening) svg.dataset.pieces = String(opening)
  const w = 820 / members
  for (let k = 0; k < members; k++) {
    const cx = (k + 0.5) * w
    if (k >= count) continue
    const pieces = [
      path('M' + cx + ' 0v78', '#692915', 6),
      path('M' + cx + ' 0v73', '#eabb76', 3),
      rect(cx - w / 2 + 13, 70, w - 16, 200, 'none', '#32091686', 10),
      rect(cx - w / 2 + 8, 62, w - 16, 200, '#fdc374', '#feeac2', 9),
      rect(cx - w / 2 + 16, 70, w - 32, 184, gold, '#fff6e175', 6, 2),
      oval(cx, 81, 6, 6, '#bd742b', '#a34f2b'),
      path('M' + cx + ' 72v8', '#fff3ca', 4),
    ]
    const g = mark('g', { transform: 'rotate(' + [-2, 2, -1, 2][k] + ' ' + cx + ' 64)' })
    g.append(...pieces)
    for (let part = 0; part < 4 / members; part++) {
      const no = (k * 4) / members + part
      const x = (no + 0.5) * 205
      if (no === 2) {
        g.append(path('M' + (x - 51) + ' 120l100 -2 -2 100 -96 1Z', sea, 10))
        g.append(oval(x, 168, 24, 24, sea, '#ebdfb9', 7))
        g.append(path('M' + (x - 16) + ' 172q9 -5 18 0t15 0', sea, 3))
      } else {
        const text = label(x, 217, title[no], 134, no === 1 ? rust : sea)
        text.setAttribute('font-family', 'var(--serif)')
        g.append(text)
      }
    }
    if (opening || (i >= 111 && k === i - 111)) g.classList.add('fd-arrive')
  }
  return svg
}

function numberblock(i: number) {
  const ready = i >= 80
  const { svg, rect, label } = page(840, 356, ready ? '焙 · UTF-8 编码，三个字节' : '焙')
  if (!ready) {
    label(420, 221, '焙', 177, milk).setAttribute('font-family', 'var(--serif)')
    return svg
  }
  label(420, 68, '焙　·　UTF-8', 58, milk)
  for (const [j, b] of bytes('焙').entries()) {
    const x = 14 + j * 274
    const row = b.toString(2).padStart(8, '0')
    label(x + 131, 134, '字节 ' + (j + 1), 39, '#d6fbfb')
    rect(x, 161, 260, 62, '#8dc5ca', 'none', 4)
    for (let k = 0; k < 8; k++) {
      const v = row[k]
      rect(x + k * 32.5 + 2, 164, 28, 55, 'none', v === '1' ? '#f1c17d' : '#315769', 2)
      label(x + 16 + k * 32.5, 207, v, 37, v === '1' ? tar : '#dcffff')
    }
  }
  if (i >= 82) label(420, 307, '1 字节 ＝ 8 比特', 50, milk)
  return svg
}

export function printLeaf(id: string, i: number) {
  if (id === 'frontsign') return playbill(i)
  if (id === 'bytedrawer') return numberblock(i)
  if (id === 'askthedragon') {
    const { svg, label } = page(720, 190, '周五再来')
    const text = label(360, 139, '周 五 再 来', 120, '#654244')
    text.setAttribute('font-family', 'var(--serif)')
    text.setAttribute('transform', 'rotate(-2,360,90)')
    return svg
  }
  const { svg, label, path, rect } = page(800, 485, '两家印刷铺')
  const head = (s: string) => {
    label(400, 65, s, 49, sea)
    path('M51 87H749', gold, 2)
  }
  if (i < 64) {
    head('印　工')
    for (const [j, parts] of cut.entries()) {
      const y = 181 + j * 152
      const c = j ? sea : rust
      label(68, y, columns[j], 52, c)
      const dx = 304 / parts.length
      parts.forEach(([text], n) => {
        rect(129 + dx * n, y - 59, dx - 7, 81, c, j ? '#bed6cc' : '#f5c0a2', 8)
        label(125 + dx * (n + 0.5), y + 2, text, 51, c)
      })
      label(602, y, '每片 ' + invoice[j].average + ' 元', 44, tar)
      if (i >= 45)
        label(
          612,
          y + 58,
          parts.length + ' × ' + invoice[j].average + ' = ' + invoice[j].total + ' 元',
          38,
          c,
        )
    }
  } else if (i < 83) {
    head('猜一次的扣分')
    label(400, 161, '−log₂ ( p )', 62, rust)
    path('M42 261H758', gold, 2)
    label(139, 235, '概率', 42, sea)
    label(139, 327, '扣分', 42, sea)
    for (let j = 1; j <= 3; j++) {
      label(185 + j * 159, 235, '1/' + 2 ** j, 49, tar)
      label(185 + j * 159, 327, i < 66 && j === 3 ? '？' : String(j), 56, rust)
    }
    if (i >= 67) label(400, 433, '这里的单位是比特', 41, sea)
  } else if (i < 102) {
    head('小　红　回　家')
    if (i >= 84) {
      for (let j = 0; j < 4; j++) {
        const x = 95 + j * 163
        for (let k = 0; k < 3; k++) rect(x + 45 * k, 107, 39, 40, sea, j % 2 ? '#bcd6ca' : '#c0d6e9', 3)
      }
    }
    if (i >= 85) label(400, 207, '原文　' + invoice[0].bytes + ' 字节', 43, tar)
    if (i >= 87) {
      for (const [j, row] of invoice.entries()) {
        const y = 294 + 74 * j
        label(90, y, columns[j], 49, j ? sea : rust)
        const amount = i >= 87 + 2 * j ? row.bpb.toFixed(2) : '？'
        label(448, y, row.total + ' ÷ ' + row.bytes + (j ? ' = ' : ' ≈ ') + amount, 54, j ? sea : rust)
      }
    }
    if (i >= 90) label(400, 456, 'BPB　每字节的比特数', 44, tar)
  } else if (i === 102) {
    head('印刷铺　·　换单位')
    label(400, 185, '每词元平均损失', 48, tar)
    label(400, 289, '3.28', 82, rust)
    label(400, 420, '每字节呢？', 52, sea)
  } else if (i === 103) {
    head('猜中的概率是 1/2')
    label(400, 184, '旧账　ln 2 ≈ 0.69', 55, tar)
    label(400, 283, '新账　1 比特', 55, rust)
    path('M63 329H737', gold, 2)
    label(400, 422, '只知道 3.28，够吗？', 49, sea)
  } else {
    head('三点二八　·　换单位')
    label(400, 163, '3.28 × 计分词元数', 52, tar)
    path('M63 189H737', gold, 2)
    label(400, 252, 'ln 2 × 对应原文的字节数', 46, tar)
    label(400, 345, '＝ BPB', 54, sea)
    label(400, 439, '3.28 是用自然对数算的每词元损失', 36, rust)
  }
  return svg
}
