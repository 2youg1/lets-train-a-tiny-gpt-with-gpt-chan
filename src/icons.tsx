// SPDX-License-Identifier: MPL-2.0
const paths = {
  search: 'M18 10a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0M16 16l5 5',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
  expand: 'M3 9V4h5M3 15v5h5M21 9V4h-5m5 11v5h-5',
  shrink: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
  close: 'M5 5l14 14M5 19 19 5',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  repeat: 'M17 2l4 4-4 4M21 6H9a6 6 0 0 0-6 6m4 10-4-4 4-4M3 18h12a6 6 0 0 0 6-6M11 10l1-1v6',
  sequence: 'M4 6h16M4 12h9M4 18h9M17 12l5 3-5 3z',
  play: 'M6 4l13 8-13 8z',
  auto: 'M4 16a9 9 0 1 1 5 4.5 M3 21l1-5 5 1 M10 8l6 4-6 4z',
  forward: 'M3 5l9 7-9 7z M12 5l9 7-9 7z',
  pause: 'M8 5v14M16 5v14',
  home: 'M2 11 12 3l10 8M5 9v11h5v-6h4v6h5V9',
  export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  import: 'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
  save: 'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z M9 8h6m-3-3v6',
  load: 'M3 19h16l3-10H6z M3 19V5h6l2 2h8v2',
  log: 'M3.5 9a9 9 0 1 1 0 6M3 4v6h5M12 7v5l4 2',
  eye: 'M2 12Q12-3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
  menu: 'M3 6h18M3 12h18M3 18h18',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  note: 'M8 17V5l12-2v13M8 9l12-2M8 17a3 2.6-25 1 1-6 2a3 2.6-25 1 1 6-2m12-2a3 2.6-25 1 1-6 2a3 2.6-25 1 1 6-2',
  tune: 'M2 7h5m4 0h11M2 17h11m4 0h5M11 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
  star: 'M12 1Q13 11 21 12Q13 13 12 23Q11 13 3 12Q11 11 12 1Z',
  lab: 'M8 3h8M10 3v6L3 20q0 1 1 1h16q1 0 1-1L14 9V3 M7 14h10',
  check: 'M4 12l5 5L20 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  gallery: 'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M15 9a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0',
}
export type IconName = keyof typeof paths
export function Icon(p: { name: IconName }) {
  return (
    <svg
      class="ico"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      stroke-linejoin="round"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d={paths[p.name]} />
    </svg>
  )
}
export function Flourish() {
  return (
    <svg class="flourish" viewBox="0 0 60 32" fill="none" aria-hidden="true">
      <path d="M0 16h47m-25-5 6 5-6 5m22-12 8 7-8 7-8-7z" stroke="currentColor" stroke-width=".8" />
      <path d="M32 1Q33 15 45 16Q33 17 32 31Q31 17 19 16Q31 15 32 1" fill="currentColor" />
      <circle cx="12" cy="16" r="2" fill="currentColor" />
    </svg>
  )
}
