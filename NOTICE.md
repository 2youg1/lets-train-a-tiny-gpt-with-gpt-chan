# 制作与许可

**白龙角色形象来自 ZipZipPipe，保留原许可。** 本项目的 MPL-2.0 不覆盖白龙角色原形象。参考图未附原许可全文或版本号，项目未替原作者另行授权。含白龙形象的插画和截图沿用该形象的原许可。插画由内置图像生成工具结合提供的角色设定制作。

《来和GPT酱训练小GPT吧！》项目的原创源码、剧本、乐谱脚本与其他原创文件按 [Mozilla Public License 2.0](LICENSE) 提供。源文件在随附的 Raintrain-source.zip 内。独立 HTML 为构建产物，生成方法见 [README](README.md)。下列第三方内容保留各自的许可。

- 特殊 CG 与训练后的收信短片由项目的离线渲染程序和已有场景图制作。模型、材质、镜头和编码脚本见 [scripts/cg](scripts/cg)，影片本身不含音轨。
- 前端依赖包含 Solid、Solid Web、Solid Signals、Seroval 与 Seroval Plugins。版权声明和 MIT 许可见 [dependencies.txt](public/licenses/dependencies.txt)。
- 游戏内置[更纱等宽 SC 1.0.44](https://github.com/be5invis/Sarasa-Gothic/releases/tag/v1.0.44) 的 Regular 与 SemiBold 字重，取自 SarasaMonoSC-TTF-Unhinted，使用 fontTools 转为 WOFF2。[字体许可（SIL OFL 1.1）](public/licenses/sarasa-mono-sc.txt)。
- 标题 SVG 字稿使用 Noto Serif SC 与 Ma Shan Zheng。训练实验与番外纸条中的手写字使用 Ma Shan Zheng 的字表子集 Rain Letter，由 `scripts/letterfont.py` 提取。原字体分别附有 [Noto Serif SC](public/licenses/noto-serif-sc.txt) 和 [Ma Shan Zheng](public/licenses/ma-shan-zheng.txt) 的 SIL Open Font License 1.1 文本。
- 练习本附带 Pyodide、CPython、Emscripten。上游源码入口和原许可见 [运行时声明](public/python/runtime/NOTICE.txt) 及同目录的许可文件。
- 配乐使用 Versilian Studios / Sam Gossner 的 VSCO 2 Community Edition 乐器采样，含 Ivy Audio / Simon Dalzell 录制的立式钢琴，采样库采用 CC0 1.0。曲谱、渲染说明与音源链接见 [原声手册](docs/music.md)。场景音效由程序合成。界面反馈使用 Sound 生成的木琴和拇指琴短音，经裁切、淡出、重采样后由 Web Audio 分层播放。
- nanoGPT、NanoGPT Speedrun 与研究论文用作教学参考。见[竞速资料](docs/speedrun-reading.md)和[现代语言模型实验](docs/modern.md)。竞速关使用虚构的天文台模拟赛，未连接公开榜单。
