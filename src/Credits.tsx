// SPDX-License-Identifier: MPL-2.0
import { asset } from './media'
import { tracks } from './audio'

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (sec: number) => Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60))

export function Credits() {
  return (
    <div class="credits">
      <h3>来和GPT酱训练小GPT吧！</h3>
      <p>
        白龙角色形象来自 <strong>ZipZipPipe</strong>，
        <a href={asset('/licenses/character.txt')} target="_blank" rel="noopener">
          保留原许可
        </a>
        。插画基于提供的角色设定，由内置图像工具生成。
      </p>
      <p>
        原创器乐配乐　·　{tracks.length} 首　·　
        {clock(Math.ceil(tracks.reduce((n, t) => n + t.duration, 0)))}
      </p>
      <p>
        教学参考　
        <a href="https://github.com/karpathy/nanoGPT" target="_blank" rel="noopener">
          nanoGPT
        </a>
        　/　
        <a href="https://github.com/KellerJordan/modded-nanogpt" target="_blank" rel="noopener">
          NanoGPT Speedrun
        </a>
      </p>
      <p>本地实验使用教学规模的模型。竞速关的硬件、时间和成绩为模拟值，不能提交真实榜单。</p>
      <p>
        程序　SolidJS 2 · Bun 1.5　|　
        <a href={asset('/licenses/MPL-2.0.txt')} target="_blank">
          MPL 2.0
        </a>
        　/　
        <a href={asset('/licenses/dependencies.txt')} target="_blank" rel="noopener">
          第三方许可
        </a>
      </p>
      <p>
        字体　
        <a href={asset('/licenses/sarasa-mono-sc.txt')} target="_blank" rel="noopener">
          更纱等宽 SC
        </a>
        　·　标题字稿　
        <a href={asset('/licenses/noto-serif-sc.txt')} target="_blank">
          Noto Serif SC
        </a>
        　/　
        <a href={asset('/licenses/ma-shan-zheng.txt')} target="_blank">
          Ma Shan Zheng
        </a>
        　·　SIL OFL
      </p>
    </div>
  )
}
