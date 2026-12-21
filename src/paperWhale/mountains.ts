// SPDX-License-Identifier: MPL-2.0
import { type Stage, at, night, ivory, cider, sun, whale } from './props'

function pine(p: Stage, x: number, y: number, sz: number) {
  p.group('fir', at(x, y, sz), () => {
    p.path('M-5 6V-56H4L8 7Z', night, 3, night)
    const fir = 'M0 -166L-37 -94L-19 -98L-46 -59L-22 -62L-58 -7Q-6 -20 57 -8L20 -65L45 -59L16 -101L32 -93Z'
    p.path(fir, night, 2, p.refs.pine)
    p.path(
      'M-28 -109L0 -166L24 -112L8 -123L0 -113L-9 -124Z M-36 -76L-18 -99L6 -109L-13 -84Z',
      'none',
      0,
      '#d6eddd',
    )
    p.path('M-50 -17L-28 -54L-10 -57M3 -15L-8 -19', '#77c2a7', 2.6)
  })
}

function camphor(p: Stage) {
  const { path, group, oval } = p
  group('tree', at(730, 353), () => {
    path(
      'M-38 16L-11 -33Q-4 -120 -45 -172L-8 -158L-4 -218L18 -144L48 -171Q12 -129 20 -56L53 10Z',
      '#4f2c3c',
      5,
      '#85482d',
    )
    path('M-14 3L2 -45L5 -129M12 -57L19 -17', '#e19a4f', 4)
    const lobes =
      'M-319 -160 C-383 -166 -352 -253 -291 -239 C-293 -316 -180 -328 -142 -298 C-84 -356 20 -314 12 -267 C76 -321 181 -250 150 -199 C236 -183 196 -89 127 -122 Q63 -85 25 -117 Q-17 -68 -85 -122 Q-140 -87 -160 -137 C-219 -88 -297 -108 -319 -160Z'
    path(lobes, '#205260', 4, '#267157')
    path(
      'M-306 -187Q-323 -230 -260 -214Q-266 -286 -144 -263Q-106 -315 -36 -290Q-110 -333 -142 -298Q-226 -334 -292 -261L-294 -240C-352 -254 -382 -164 -319 -162Z',
      'none',
      0,
      '#9ab953',
    )
    for (const [x, y] of [
      [-288, -212],
      [-218, -164],
      [-144, -233],
      [-70, -181],
      [26, -236],
      [105, -214],
      [-32, -256],
    ]) {
      group('green-spray', at(x, y, 0.83, x % 45), () => {
        path('M0 0Q-18 -48 -48 -29Q-48 3 0 0Q20 4 33 -23Q7 -31 0 0Z', 'none', 0, '#afcb65')
        oval(4, 16, 6, 6, 'none', '#f6d06b')
        oval(17, 16, 5, 5, 'none', '#ff9659')
      })
    }
    path('M-18 -145Q-112 -166 -172 -207M15 -136Q45 -182 92 -186', '#274c46', 6)
  })
  p.group('spring-leaf', at(225, 235, 0.79, 8), () => {
    p.path('M0 0Q-66 -5 -68 -34Q-15 -58 0 0Z', '#5f6826', 3, '#acc633')
    p.path('M13 5L-55 -29 M-22 -12L-25 -31 M-36 -19L-53 -17', '#3f6338', 3)
  })
}
function stall(p: Stage) {
  const { path, rect, oval, group } = p
  group('tea-shed', at(720, 357), () => {
    rect(-157, -178, 308, 179, cider, '#eeaf60', 2, 4)
    rect(-133, -145, 244, 115, night, '#623643', 3, 4)
    for (const x of [-148, 6, 119]) rect(x, -178, 15, 191, '#653244', '#974530', 0)
    for (const x of [-103, -60]) {
      path('M' + (x - 16) + ' -54h32l-6 24h-23Z', '#efe2af', 2, '#eee4c4')
      path('M' + x + ' -69q9 -10 0 -17t0 -22', '#ffffe889', 4)
    }
    path(
      'M-198 -167Q-129 -207 -114 -244L93 -244Q111 -203 195 -174L184 -152L-188 -151Z',
      night,
      5,
      p.refs.pine,
    )
    path('M-152 -181Q-100 -206 -81 -233M123 -177L63 -231M-8 -179L-8 -228', '#67a794', 5)
    path(
      'M-173 -158Q-167 -125 -149 -135Q-129 -124 -112 -135Q-86 -115 -63 -134Q-41 -121 -21 -137Q2 -112 21 -131Q50 -114 74 -135Q104 -121 130 -132Q146 -120 165 -134L169 -156Z',
      cider,
      3,
      '#bd332b',
    )
    rect(-172, -31, 348, 12, '#45253c', '#bf6b36')
    path('M165 -167v59', night, 4)
    oval(165, -94, 24, 31, cider, '#ffb037', 3)
    path('M143 -108H187M141 -94H189M144 -80H187', '#db5230', 4)
    path('M165 -64v23', cider, 5)
  })
  group('sugar-cube', at(561, 332, 1, 5), () => {
    path('M-42 -36L-8 -64L58 -55L31 -31Z', '#b19477', 3, ivory)
    path('M31 -31L58 -55L56 9L30 37Z', '#b19477', 3, '#edc890')
    path('M-42 -36L31 -31L30 37L-43 35Z', '#b19477', 3, '#fff6de')
    path('M-29 19l3 -3 M8 10l-4 2M18 22h1M-17 -8l-2 3', '#dfa568', 4)
  })
}

export function mountain(p: Stage, i: number, tea: boolean) {
  const { group, path, oval, refs } = p
  sun(p, 187, 134, 51)
  group('wintry-tops', '', () => {
    path('M-23 341L185 159L238 199L378 114L576 316L790 115L1020 332V514H-22Z', 'none', 0, refs.sky)
    path(
      'M115 220L185 159L238 199L378 114L493 232L385 176L362 202L336 169L239 232L203 205L193 215L179 198Z M695 205L790 115L898 218L821 168L790 183L775 155Z',
      'none',
      0,
      '#fffcdb',
    )
    path('M-18 325Q74 216 293 333L422 427L627 416Q926 222 1021 278V517H-18Z', 'none', 0, '#457386')
    for (const x of [31, 153, 813, 943]) pine(p, x, 362, 0.64 + (x % 7) / 20)
    if (i !== 102) {
      group('summit-dome', at(759, 322, 1.04), () => {
        p.rect(-69, -78, 138, 89, night, '#b66840', 2, 4)
        path('M-84 -74 C-82 -194 84 -194 84 -74Z', night, 5, refs.pine)
        path('M-73 -105 Q-19 -194 67 -118Q19 -146 -21 -128Q-31 -111 -48 -118Z', ivory, 4, ivory)
        path('M-14 -161v-34M-23 -193l33 5l-22 6M11 -148Q49 -133 49 -81M-9 -146Q-37 -128 -38 -84', night, 5)
        path('M-83 -77H83', '#f3ba60', 5)
        for (const x of [-46, -3, 40]) p.rect(x - 9, -49, 24, 37, cider, '#ffe082', 11, 4)
        path('M-83 -67H86', night, 7)
      })
    }
    path(
      'M-10 363Q185 294 252 330C387 372 567 287 758 322Q827 339 1010 292V532H-10Z',
      '#c6e7e3',
      4,
      i === 102 ? '#e6bb61' : '#fff6d7',
    )
    path(
      'M-9 387Q99 327 261 406Q443 459 651 391T1018 379V525H-11Z',
      'none',
      0,
      i === 102 ? '#b78945' : '#95c3c2',
    )
    for (const [x, y] of [
      [56, 422],
      [108, 388],
      [947, 402],
      [884, 457],
    ])
      pine(p, x, y, 1 + (x % 5) / 10)
  })
  const atStop = i === 102
  const r = atStop ? (tea ? 335 : 321) : 433
  p.oval(r, 359, 115, 15, 'none', '#24102b36')
  whale(p, r, atStop ? 253 : 235, atStop ? 0.85 : 0.97, i === 101 ? -9 : 5, false, i === 101)
  if (atStop) {
    if (tea) stall(p)
    else camphor(p)
  } else {
    const count = i < 95 ? 13 : 37
    group('first-flurry', '', () => {
      for (let n = 1; n <= count; n++) {
        const x = 20 + ((n * 211 + n * n * 57) % 959),
          y = (n * 837) % 414,
          r = 3.5 + 3 * Math.sin(n * 91)
        if (x > 286 && x < 544 && y > 151 && y < 304) continue
        const snow = oval(x, y, r, r, '#d1d9cc', ivory, 1.2)
        snow.style.setProperty('--delay', String(-n * 0.585) + 's')
      }
    })
  }
  if (i === 101) {
    for (let j = 0; j < 3; j++) {
      const xx = 298 - j * 42,
        yy = 179 - j * 49
      path('M' + xx + ' ' + yy + 'h-31l28 -27h-28', night, 5)
    }
  }
}
