# 来和GPT酱训练小GPT吧！

*Let’s Train a Tiny GPT with GPT-chan!*

一部能在浏览器里亲手训练 GPT 的**中文视觉小说**。会写 Python 的 `if` 和 `for` 就能开始。从猜下一个字到训练一个小型 Transformer，最后把它装进一个 `.py` 文件带回家。

**[下载离线便携版](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/releases/latest/download/Raintrain-portable.zip)** · [最新发行版](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/releases/latest) · [游玩指南](docs/playing.md) · [模型手册](docs/python.md) · [开发指南](docs/development.md)

![星见天文台雨夜的标题画面](docs/title.webp)

> 梅雨季，末班车停运了。你沿着一块刚写好的「茶 ↑」路牌，走进一座永久闭馆的海边天文台。白龙让你把伞放在左边，鞋放在右边。还有，把脚从她尾巴上挪开。

**双篇 15 章 · 60 个交互实验 · 两个结局 · 首轮预计约 8 小时**

## 第一次来天文台

完整解压 `Raintrain-portable.zip`，用桌面浏览器打开 `Raintrain.html`。请把它和 `media` 文件夹放在同一目录。剧情和实验都能离线完成，无需账号、API Key 或独立显卡。

- **想读故事**　选「开始故事」，点击或按空格继续。按 D 查术语，B 回看，Esc 打开菜单。
- **想先训练模型**　直接选「自由研究 → 上篇 → 第一次训练 · 让它接着写」，不用先通关。

## 「雨停」后面会是什么字？

点「训练 120 步」，用「雨停」开头，按「采样」。保持温度 0.8、随机种子 118，训练前后会看到这样的变化。

| 训练步数 | 模型写下的句子 | 损失 |
| ---: | --- | ---: |
| 0 | 雨停会和带天安在雨起夜雨 | 4.057 |
| 120 | 雨停了就回家。 | 0.730 |

浏览器用 24 句短句训练一个单层、单头的 Transformer，实际执行反向传播和 Adam 更新。「雨停了就回家。」就在训练集中。试试换成「晚安」，看看它还能不能接上一句通顺的话。

点「检查结果 → 收进手账」，再到「自由研究 → Python 练习本 → 我的 nanoGPT」下载 **`raintrain.py`**。字表和全部 2,280 个参数都在里面，只用 Python 3 标准库就能复现这次采样。想用自己的语料重新训练，可以下载同页的 PyTorch 教学版 `nanoGPT.py`，按[模型手册](docs/python.md)操作。

## 和 GPT 酱一起做实验

| 海边茶屋 | 在手账里比较两种训练安排的耗时 |
| --- | --- |
| ![白龙坐在茶屋窗边，窗外是晴天的海](docs/teashop.webp) | ![对比数据搬运与计算重叠前后的耗时](docs/overlap.webp) |

**上篇 · 从 Python 到自己的 nano-GPT**

给每个字编号，算出下一个字的概率，再用梯度修正预测。你会亲手挡住未来的字，拼出带残差连接的 Transformer，训练它续写短句。

**下篇 · 原来我也能 nanoGPT Speedrun！**

如果只允许改四处，怎样让训练更快？从混合精度、FlashAttention 到 Muon，沿着[公开纪录](docs/speedrun-reading.md)做取舍，再去《满分的末班车》里查出哪些考题混进了训练集。下篇的硬件、计时和成绩均为教学模拟。

**自由研究与番外**

主线 51 个实验都能重做。另有 5 个数据结构故事和 4 个[现代语言模型实验](docs/modern.md)，可以试试监督微调、偏好优化、检索增强与采样验证。想歇一会儿，就翻开[《灯下失物簿》](docs/ledger.md)，看看那只回来三次的红手套。

## 其他启动方式

<details>
<summary>用 npx 启动（Node.js 22 或更新版本）</summary>

```sh
npx lets-train-a-tiny-gpt-with-gpt-chan
```

首次运行需从 npm 和 GitHub 下载游戏资源。打开终端显示的本机地址，按 Ctrl+C 退出。安装完成后可用 `npx --offline lets-train-a-tiny-gpt-with-gpt-chan` 离线启动。端口占用时可加 `--port 3001`。存档跟随浏览器和端口，切换前请先[备份进度](docs/playing.md)。npm 版可能晚于 GitHub 发行版。

</details>

<details>
<summary>从源码启动（Bun 1.5.0、Node.js 24）</summary>

```sh
git clone https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan.git
cd lets-train-a-tiny-gpt-with-gpt-chan
bun install --frozen-lockfile
bun run dev
```

打开终端显示的本机地址。项目使用 SolidJS、TypeScript 和 Vite，仓库已包含插画、配乐和 Python 运行时。详见[构建、打包与测试](docs/development.md)。

</details>

## 原声与许可

[下载原声带](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/archive/refs/tags/ost-v0.2.1.zip) · [24 首器乐曲的曲目与配器](docs/music.md)

本项目采用 [MPL 2.0](LICENSE)。**白龙角色形象来自 ZipZipPipe，保留原许可。** 参考图未附原许可正文。项目授权范围和所含第三方软件、字体、音源详见 [NOTICE.md](NOTICE.md)。
