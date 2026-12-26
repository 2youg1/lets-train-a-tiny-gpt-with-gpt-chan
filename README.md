# 来和GPT酱训练小GPT吧！

*Let’s Train a Tiny GPT with GPT-chan!*

梅雨季，末班车停运了。你沿着一块刚写好的「茶 ↑」路牌，走进一座永久闭馆的海边天文台。白龙让你把伞放在左边，鞋放在右边。还有，把脚从她尾巴上挪开。

会写 Python 的 `if` 和 `for` 就能开始。你负责猜下一个字、调参数、找出评测里的漏洞，GPT 酱会把你们做过的实验写进手账。最后，你可以把亲手训练的小模型带回家。

![星见天文台雨夜的标题画面](docs/title.webp)

中文视觉小说 · 双篇 15 章 · 两个结局 · 1,075 幅主图 · 60 个交互实验 · 4 段特殊 CG · 191 条术语 · 24 首器乐曲，共约 81 分 39 秒

## 开始游戏

**直接玩**　在[最新发行页](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/releases/latest)的 **Assets** 中下载 `Raintrain-portable.zip`，或[直接下载最新版便携包](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/releases/latest/download/Raintrain-portable.zip)。完整解压后把 `Raintrain.html` 和 `media` 留在一起，用桌面浏览器打开网页。游戏支持竖屏阅读，实验可离线完成，无需账号、API Key 或外部编辑器。

**剧情操作**　标题页按 R 从自动档续读。按 B 回看，H 隐藏会话栏。触屏上滑回看，下滑隐藏。用 1、2、3 选答复，想改选就去回看里点「只看选择」。按 A 自动播放，按住 Ctrl 快进，轻点画面停在当前句。Q 快存，连按两次 W 确认快读。按 C 可试读、调整底色和音效，也能在「操作」里查看快捷键。

**字体与排版**　游戏内置更纱等宽 SC。在「系统设置 → 字体与排版」可分别更换界面、正文和代码字体，调整对白大小、代码字号、行高与编程连字。支持浏览器字体、本机字体和自定义字体栈。

**用 npm 启动**　已安装 Node.js 22 或更新版的电脑可运行下列命令。

```sh
npx lets-train-a-tiny-gpt-with-gpt-chan
```

首次安装需从 npm 和 GitHub 下载约 750 MiB。打开终端显示的[本机地址](http://127.0.0.1:3000/)，按 Ctrl+C 退出。端口被占用时可加 `--port 3001`。存档跟随浏览器和端口，换地址前请先备份。安装完成后可用 `npx --offline lets-train-a-tiny-gpt-with-gpt-chan` 离线启动。

**从源码启动**　使用 Bun 1.5.0、Node.js 24 和 SolidJS 2.0.5。插画、配乐和 Python 运行时已经随仓库提供。

```sh
git clone https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan.git
cd lets-train-a-tiny-gpt-with-gpt-chan
bun install --frozen-lockfile
bun run dev
```

打开终端显示的本机地址，选「开始故事」。点击或按空格继续，按 D 查术语，按 Esc 打开菜单。想把进度发给朋友，可以在「存档」或「读档」里导出一格 JSON，对方从「继续故事」导入。换浏览器前请先在「系统设置」里备份全部进度。

[发行页](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/releases/latest) · [下载原声带](https://github.com/2youg1/lets-train-a-tiny-gpt-with-gpt-chan/archive/refs/tags/ost-v0.2.1.zip) · [游玩指南与存档互传](docs/playing.md) · [构建、打包与测试](docs/development.md) · [制作与许可](NOTICE.md)

| 海边茶屋 | 把数据搬运和计算叠在一起 |
| --- | --- |
| ![白龙坐在茶屋窗边，窗外是晴天的海](docs/teashop.webp) | ![在手账上对比两种训练安排的耗时](docs/overlap.webp) |

## 两篇故事

| 篇章 | 在天文台做的事 |
| --- | --- |
| 上篇《从 Python 到自己的 nano-GPT》 | 从 if 与循环开始，给字编号、查字典、排队、搭张量、算概率、分训练集和验证集。用梯度修正错误，挡住未来的字，拼出有残差连接的 Transformer。最后训练一只会续写的模型。 |
| 下篇《原来我也能 nanoGPT Speedrun！》 | 沿公开纪录的演变认识基线、耗时、批量、混合精度、FlashAttention、Muon、通信重叠、稀疏专家，再处理推理中的 KV 缓存、GQA 和推测采样。用四项改动的预算跑完模拟赛。 |
| 下篇第六章《满分的末班车》 | 专门留给 Eval 与 Benchmark。四个实验、十三步操作，涵盖数据泄漏、指标取舍、重复试验和预先锁定评测协议。设计时间约半小时。 |
| 灯下失物簿 | 失物招领处有一只回来三次的红手套。全册十四页，穿插在正文中，也能经「章节选择 → 失物簿」单独翻阅。[阅读与实验提示](docs/ledger.md) |
| 自由研究 | 主线 51 个实验可单独重做。另有栈、前缀树、最小堆、计算图、哈希表五个故事，以及监督微调、偏好优化、检索增强和采样验证四个实验。 |

**首轮按约 8 小时规划。** 两个结局合计 5,421 个剧情节点。首轮有 5,130 段普通对白和旁白、45 次选择、51 个实验。按默认打字和自动停留时间计算，只看普通对白约 6 小时。假设每次选择花 15 秒，平均每个实验用时不同，首轮预计如下。

| 每个实验平均用时 | 首轮合计 |
| --- | --- |
| 30 秒，多数看示范 | 约 6 小时 36 分钟 |
| 2 分 30 秒 | 约 8 小时 18 分钟 |
| 3 分钟 | 约 8 小时 44 分钟 |
| 4 分钟 | 约 9 小时 35 分钟 |

这些时间没有计入回看、复习、选修和重逢之夜。可用 `bun scripts/pace.ts` 复核基础统计。尚未做真人全程计时。

## 把第一只小模型带回家

不想提前读到剧情时，可以从「自由研究 → 上篇 → 第一次训练 · 让它接着写」直接试用。

1. 点「训练 120 步」，看损失曲线，再选一个开头按「采样」。浏览器用 24 句语料对单层、单头的微型 Transformer 做实际反向传播和 Adam 更新。
2. 「检查结果 → 收进手账」会保留此次采样、字表和 2,280 个参数。在「Python 练习本 → 实验笔记」可直接运行这份推理程序，换一个开头或温度。
3. 从「Python 练习本 → 我的 nanoGPT」下载 `raintrain.py`，这份模型只依赖 Python 标准库。另一个 `nanoGPT.py` 是两层四头的 PyTorch 教学版，适合换用自己的语料重新训练。两份模型的结构和用途不同。

下篇的硬件、用时与成绩均为教学模拟。游戏不会向真实榜单提交结果。评测实验和现代语言模型番外也使用本地小数据。

[练习本和模型手册](docs/python.md) · [Speedrun 史料索引](docs/speedrun-reading.md) · [现代语言模型实验](docs/modern.md) · [原声曲目与配器](docs/music.md)

## 制作与许可

本项目采用 [MPL 2.0](LICENSE)。**白龙角色形象来自 ZipZipPipe，保留原许可。** 参考图未附原许可正文。项目授权范围和所含第三方软件、字体、音源详见 [NOTICE.md](NOTICE.md)。
