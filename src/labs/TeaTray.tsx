// SPDX-License-Identifier: MPL-2.0
import { seq } from './firstKit'
import { asset } from '../media'
import './teaTray.css'

// A cup from the proposed remainder stays blue. Those brought back are
// amber. Excess cups never fill a hole on a second, imaginary shelf.
export function TeaTray(p: { left: number; returned: number }) {
  const total = () => p.left + p.returned
  const state = (i: number) => i < p.left ? 'blue' : i < total() ? 'amber' : 'missing'
  const status = () => total() > 18 ? '多 ' + (total() - 18) + ' 只' :
    total() < 18 ? '缺 ' + (18 - total()) + ' 只' : '正好 18 只'
  return (
    <div class="tea-rack" style={{'--shelf': 'url("' + asset('/art/cups.webp') + '")'}}>
      <svg viewBox="0 0 350 174" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="tea-tray-edge" x1="0" x2="0" y2="1" y1="0">
            <stop stop-color="#f8c592"/>
            <stop offset=".32" stop-color="#824435"/>
            <stop offset=".8" stop-color="#4a2631"/>
            <stop offset="1" stop-color="#201528"/>
          </linearGradient>
          <linearGradient id="tea-cup-blue" x1="0" x2="1" y1=".3" y2=".6">
            <stop stop-color="#7591bc"/><stop offset=".2" stop-color="#f4f8f3"/>
            <stop offset=".44" stop-color="#d3ecf2"/><stop offset=".8" stop-color="#7496c1"/>
            <stop offset="1" stop-color="#abcdea"/>
          </linearGradient>
          <linearGradient id="tea-cup-amber" x1="0" x2="1" y1=".3" y2=".6">
            <stop stop-color="#b96e3b"/><stop offset=".2" stop-color="#fff2af"/>
            <stop offset=".44" stop-color="#ffdd89"/><stop offset=".8" stop-color="#f1a04e"/>
            <stop offset="1" stop-color="#ebc578"/>
          </linearGradient>
          <g id="tea-porcelain">
            <ellipse cy="14" rx="18" ry="4" fill="#180f20" opacity=".74"/>
            <path d="M-10 8L-9 14Q0 17 9 14L10 8Z" fill="#e4b786" stroke="#86584a"/>
            <path d="M-18 -9Q-17 6 -8 11Q0 14 8 11Q17 6 18 -9Z"/>
            <path d="M-15 1Q0 6 15 1M-13 5Q0 9 13 5" stroke="currentColor" stroke-width="1.2" fill="none"/>
            <path d="M-11 -6Q-10 2 -7 6" stroke="#fffaf6" stroke-width="3" opacity=".6" fill="none"/>
            <ellipse cy="-9" rx="18" ry="5" fill="currentColor" stroke="#ffefd2" stroke-width="1.4"/>
            <ellipse cy="-7.5" rx="14" ry="2.8" fill="#b96831"/>
            <ellipse cx="-6" cy="-8" rx="4" ry=".95" fill="#ffe9b7"/>
            <path d="M0 -2L3 2L0 6L-3 2Z" fill="currentColor"/>
          </g>
        </defs>
        {seq(3).map(row => (
          <g transform={'translate(0 ' + (29 + row * 55) + ')'}>
            <path d="M15 4H335L345 19H5Z" fill="#704032" stroke="#dda779"/>
            <path d="M5 19H345V23Q345 28 340 28H10Q5 28 5 23Z" fill="url(#tea-tray-edge)" />
            {seq(6).map(col => {
              const i = row * 6 + col
              return (
                <g transform={'translate(' + (40 + col * 54) + ' 0)'} data-cup={state(i)}>
                  <ellipse cy="10" rx="20" ry="5" stroke="#e2ab63" fill="#472939" stroke-dasharray="4 2"/>
                  <use href="#tea-porcelain" />
                </g>
              )
            })}
          </g>
        ))}
      </svg>
      <div class="tea-balance" data-exact={String(total() === 18)} role="status">
        <span>答 {p.left}　＋　还 {p.returned}</span>
        <strong>{status()}</strong>
      </div>
    </div>
  )
}
