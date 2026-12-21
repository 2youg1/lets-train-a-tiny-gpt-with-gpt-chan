# SPDX-License-Identifier: MPL-2.0
"""Typeset the title as outlines so the lockup never flashes a fallback face."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from pathlib import Path

def font(name, weight):
    path=f'node_modules/@fontsource/{name}/files/{name}-chinese-simplified-{weight}-normal.woff'
    return TTFont(path)

song=font('noto-serif-sc', 700)
ink=font('ma-shan-zheng', 400)

svg = ['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 392" role="img" aria-label="来和GPT酱训练小GPT吧！">
<defs>
  <linearGradient id="ice" x1="0" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox">
    <stop stop-color="#f6ffff"/><stop offset=".46" stop-color="#caefff"/><stop offset=".89" stop-color="#88dcff"/><stop offset="1" stop-color="#d7faff"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox">
    <stop stop-color="#fffdeb"/><stop offset=".54" stop-color="#fff2c5"/><stop offset="1" stop-color="#f9c57f"/>
  </linearGradient>
  <path id="star" d="M0 -22Q2 0 15 0Q2 1 0 22Q-2 1-15 0Q-2 0 0-22Z"/>
</defs>
<g fill="none" stroke="#ffdfa9">
<path d="M56 286C-14 212 171 72 443 46C639 27 801 67 774 158" stroke-width="1.2"/>
<path d="M717 84Q817 152 668 230" opacity=".67"/>
<path d="M88 170Q122 125 182 96" opacity=".7"/>
</g>
<g fill="#ffe2aa">
<use href="#star" transform="translate(91,165) scale(1.25)"/>
<use href="#star" transform="translate(115,171) scale(.4)"/>
<use href="#star" transform="translate(771,135) scale(.6)"/>
<use href="#star" transform="translate(744,120) scale(1.2)"/>
<use href="#star" transform="translate(505,37) scale(.8)"/>
<circle cx="490" cy="25" r="2"/><circle cx="750" cy="75" r="3"/>
<circle cx="120" cy="126" r="3"/>
</g>
<g transform="rotate(-4 420 200) skewX(-4)" fill="#fffdf7">''']

def glyph(ch,f,x,y,sz,clr='',tilt=0):
    gset=f.getGlyphSet()
    pen=SVGPathPen(gset)
    gset[f.getBestCmap()[ord(ch)]].draw(pen)
    scale=sz/1000
    fill=f' fill="url(#{clr})"' if clr else ''
    svg.append(f'<path{fill} transform="translate({x},{y}) rotate({tilt}) scale({scale},-{scale})" d="{pen.getCommands()}"/>')

glyph('来',ink,144,137,88,'',-8)
glyph('和',ink,227,140,82,'',-4)
for ch,x in zip('GPT',[315,410,496]):
    glyph(ch,song,x,144,128,'gold')
glyph('酱',song,592,142,108)
for ch,x,y,sz in [('训',52,293,127),('练',177,294,128),('小',305,289,130)]:
    glyph(ch,song,x,y,sz,'ice' if ch=='小' else '')
for ch,x in zip('GPT',[433,520,597]):
    glyph(ch,song,x,287,114,'ice')
glyph('吧',ink,682,294,110,'',-4)
glyph('！',ink,756,297,128,'gold',10)
svg.append('''<g fill="#fff0bf">
<use href="#star" transform="translate(300,318) scale(.8)"/>
<use href="#star" transform="translate(69,308) scale(.55)"/>
<use href="#star" transform="translate(676,163) scale(.65)"/>
<use href="#star" transform="translate(812,300) scale(.5)"/>
</g>
<path fill="#ffecbd" d="M260 355Q490 295 799 325Q564 293 260 355"/>
</g>
</svg>''')
Path('public/title.svg').write_text('\n'.join(svg))
