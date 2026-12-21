// SPDX-License-Identifier: MPL-2.0
import { page } from './pageTools'
import './thirdSeat.css'

const red = '#a72c24',
  graphite = '#403951',
  blue = '#334c68'
// The close-up is the right-hand scrap. Reuse both zeroes and the split
// underline at every stage, including when a bookmark skips the animation.
export function thirdSeat(i: number) {
  const split = i < 98,
    car = i >= 100,
    curled = i >= 101
  const p = page(
    1000,
    562.5,
    split
      ? '红笔写的一百分，从一和两个零中间断开。'
      : curled
        ? '两个红圈成了车轮。向海第三扇窗里，蜷着一条打瞌睡的小白龙。'
        : car
          ? '她拿起铅笔，沿着两个红圈画出一节车厢。'
          : '撕下来的半张纸。两个红色的零。',
  )
  if (split) {
    p.label(286, 171, '沿 海', 27, blue)
    p.path('M207 190L358 190', blue, 1.4)
    p.path('M297 298 Q312 286 317 269 Q316 314 322 358', red, 12)
    p.path('M263 378Q306 383 351 382', red, 6.2)
  }
  const mark = p.mark('g', {
    'data-scrap': '00',
    transform: split ? 'translate(267 103) scale(.662)' : 'translate(0 0)',
  })
  mark.append(
    p.label(234, 104, '线　 ・　 试 卷 A', 41, blue, 'start'),
    p.path('M194 132L767 132', blue, 2),
    p.path('M309 262C275 249 250 392 297 394C348 399 349 254 309 260C282 265 289 302 304 319', red, 14),
    p.path('M556 263C525 243 489 385 541 393C590 405 605 249 556 262Q525 274 548 317', red, 14),
    p.path('M205 423Q485 430 693 397', red, 8.5),
  )
  if (!car) return p.svg
  const pencil = (d: string, ms: number, duration = 480, width = 4.1, fill = 'none', stroke = graphite) => {
    const path = p.path(d, stroke, width, fill)
    path.classList.add('seat-stroke')
    path.setAttribute('pathLength', '1')
    path.style.setProperty('--stroke-delay', ms + 'ms')
    path.style.setProperty('--stroke-time', duration + 'ms')
    return path
  }
  const body = p.mark('g', { 'data-car': 'salt', 'data-draw': String(i === 100) })
  body.append(
    pencil(
      'M225 334L223 209Q222 176 250 173Q407 168 737 180Q773 183 772 217L769 342L241 339Q217 339 225 328',
      0,
      870,
      6,
      '#f9e6ce',
    ),
    pencil('M227 195Q344 186 758 198M231 315Q428 313 763 322', 680, 450, 5.5, 'none', '#346674'),
    pencil(
      'M319 163L322 151L389 151L393 163M440 164L502 149L559 164M483 148H524M699 297L763 299',
      960,
      410,
      3.6,
    ),
    pencil(
      'M312 164Q341 158 398 161M264 345L276 358M528 348L534 364M481 353L434 352M244 356L226 355',
      1130,
      340,
      3.2,
    ),
  )
  // Ink obscured by the body is still visible in front of its lower edge.
  for (const x of [303, 548]) {
    body.append(pencil('M' + (x - 15) + ' 360q15 -18 25 0q-5 17 -20 9t-1 -15', 1230, 310, 3.6))
  }
  if (!curled) return p.svg
  const fittings = p.mark('g', { 'data-windows': 3, 'data-draw': 'true' })
  for (const [j, x] of [242, 382, 522].entries()) {
    fittings.append(
      pencil(
        'M' + x + ' 225q1 -13 10 -13l91 2q12 0 13 12l-2 58q-2 12 -13 11l-91 -2q-9 0 -9 -12Z',
        j * 213,
        365,
        4.8,
        '#c7deec',
      ),
    )
    fittings.append(
      pencil(
        'M' + (x + 7) + ' 268q43 -5 100 -1M' + (x + 21) + ' 277l24 -1m12 6l22 -2',
        160 + 213 * j,
        255,
        3.5,
        'none',
        '#3b7598',
      ),
    )
  }
  fittings.append(
    pencil(
      'M667 335L664 225Q664 214 679 215L729 217Q744 217 743 232L745 339M675 229L731 231L731 265L675 262Z',
      620,
      480,
      4.6,
    ),
    pencil('M704 272V333M693 281v13M716 281v13M234 305H648M754 306l14 0', 990, 340, 3.7),
    pencil('M268 242q9 -10 21 -1q4 -9 13 -9M436 234q7 -6 11 -1q4 -6 10 -6M384 292q55 -9 116 2', 980, 290, 3),
  )
  const dragon = p.mark('g', { 'data-dragon': 'third' })
  dragon.append(
    p.path(
      'M569 273C594 242 629 249 634 273C644 298 596 298 578 291L565 282Q526 302 493 287Q476 279 484 265Q480 289 557 273Z',
      graphite,
      3.6,
      '#fffaf0',
    ),
    p.path(
      'M599 265Q592 248 609 230Q610 241 626 244Q621 255 600 266ZM602 260Q607 250 618 246',
      graphite,
      3.5,
      '#f5ebfa',
    ),
    p.path(
      'M541 258Q531 248 535 226Q542 240 555 240Q567 237 576 243Q585 240 586 227Q593 233 590 251L605 248L591 264Q599 289 569 290Q538 293 536 270L522 253Z',
      graphite,
      3.7,
      '#fffcf4',
    ),
    p.path(
      'M544 265Q548 269 553 265M567 265Q572 269 577 264M557 276Q560 278 562 275Q563 278 566 276M552 246q14 -21 16 0',
      graphite,
      3.4,
    ),
    p.path(
      'M537 288Q540 278 551 284Q558 289 552 296Q539 297 537 288ZM582 288Q586 281 594 285Q600 290 593 295Q579 298 582 288Z',
      graphite,
      3,
      '#fff9f4',
    ),
    p.path('M608 214h11l-10 12h11m10 -34h17l-17 16h18', graphite, 3),
  )
  return p.svg
}
