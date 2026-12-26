# 从源码启动

项目使用 Bun 1.5.0、SolidJS 2.0.5、TypeScript 和 Vite。开发、构建与浏览器测试的环境中同时有 Node.js 24。依赖由 `bun.lock` 锁定。

```sh
bun install --frozen-lockfile
bun run dev
```

在本机运行正式版可使用下列命令，默认在 [本机 3000 端口](http://127.0.0.1:3000/) 提供游戏。

```sh
bun run build
bun run start
```

- `bun run build` 只生成 `dist/`，部署时以该目录为网站根目录。Bun 静态服务器支持音乐和短片的范围请求。
- `bun run offline` 按 `package.json` 中的版本号构建，写出 `release/v0.3.0/Raintrain.html` 和 `_portable` 目录下的入口与媒体清单。脚本会检查单一 JS、CSS 与字体文件的打包约定，音频、短片和插画按需解码。主脚本包含完整剧本与实验，构建时会超过 Vite 默认的 500 kB 提醒阈值。
- 雨丝与星屑优先使用 WebGPU，不可用时回退到 Canvas 2D。可关闭动态演出。音效用 Web Audio，配乐由浏览器音频元素播放，输出跟随浏览器和操作系统。网页版没有直接调用 Windows WASAPI。
- 剧本和术语在 `src/content/`，实验在 `src/labs/`，章节、周目和存档格式见 `src/book.ts`。素材已放在 `public/`。开发和构建都无需图像生成服务。标题字稿可用装有 fontTools 的 Python 运行 `scripts/logo.py` 重新生成。游戏界面与代码使用 `src/fonts/` 中的更纱等宽 SC，来源及许可见 [NOTICE.md](../NOTICE.md)。

## 特殊 CG 与收信纸

四个正篇镜头和首次收信的短片已经离线渲染进 `public/cg/`。重做特定镜头的依赖、场景表和命令见[离线放映室](../scripts/cg/README.md)。一般开发、打包和发版只需要保留成片及静帧。

收信页用模型真实字表截取的手写字体。改动 `src/labs/firstModel.ts` 的字表后，安装项目开发依赖，用装有 fontTools 和 Brotli 的 Python 在根目录运行 `python3 scripts/letterfont.py`，也可以执行 `uv run --no-project --with fonttools --with brotli python scripts/letterfont.py`。如有字形缺失，脚本会在写入前报错。

## 自动发布便携版

从含有 [Release portable game 工作流](../.github/workflows/release-portable.yml) 的源码提交发布 GitHub Release 或预发布版后，Actions 会构建该提交、校验压缩包，并将 `Raintrain-portable.zip` 上传到该版本的 **Assets**。无需单独创建 `portable-*` 标签。仅推送标签或保存草稿不会触发上传。

给已有版本补包时，在 Actions → Release portable game → Run workflow 中填入该 Release 的源码标签（例如 `v0.3.0`）。工作流保留已有的同名附件。仓库需允许 Actions 写入 Release，且该版本允许添加附件。

## 制作离线包

先提交要发行的源码，再在干净的 Git 工作区执行下列命令。两个游戏版本、独立放映文件、源码包和原声包放在同一目录，文件名沿用 Raintrain。压缩脚本会校验各归档并输出 `release/v0.3.0/SHA256SUMS`。

```sh
bun run offline
bun scripts/evening.ts
bun scripts/matinee.ts
git archive --format=zip --prefix=lets-train-a-tiny-gpt-with-gpt-chan/ -o release/v0.3.0/Raintrain-source.zip HEAD
python3 scripts/release.py
```

## 制作 npm 包

在已推送到 GitHub 的干净提交上运行 `bun run pack:npm`。根目录的 `package.json` 保留 `private`，打包脚本会在 `release/v0.3.0/` 生成独立的 `.tgz`，不会自动发布。

npm 包包含启动器、编译后的网页、资源校验清单和许可。安装时，npm 按打包时的完整提交号从 GitHub 下载 `raintrain` 依赖。启动器只向本机提供清单内的游戏文件。安装完成后，运行 `npx --offline lets-train-a-tiny-gpt-with-gpt-chan --check` 可在断网时逐项校验。用 `--port 0` 可临时挑一个空闲端口。

## 检查

`bun test` 需要 Python 3。浏览器测试使用 Node.js、Playwright Core 和 Chromium，默认可执行文件为 `/usr/bin/chromium`，可用环境变量 `CHROMIUM` 指定。请在项目根目录运行。

```sh
bun run check
bun test
bun run offline
node tests/title.mjs
node tests/resumeTitle.mjs
node tests/feedback.mjs
node tests/interfaceFeedback.mjs
node tests/cinema.mjs
node tests/shortcuts.mjs
node tests/readingFlow.mjs
node tests/navigation.mjs
node tests/choiceLayout.mjs
node tests/practiceResume.mjs
node tests/labView.mjs
node tests/firstNight.mjs
node tests/fonts.mjs
node tests/journey.mjs
node tests/portability.mjs
node tests/keepsake.mjs
node tests/prints.mjs
node tests/lessonPrints.mjs
node tests/found.mjs
node tests/chimes.mjs
node tests/offline.mjs
python3 scripts/release.py --portable-only
node tests/releaseChecks.mjs
node tests/offline.mjs --folder
node tests/first.mjs
node tests/second.mjs
node tests/studio.mjs
node tests/studioBonus.mjs
node scripts/music/check-player.mjs
```

`journey` 在正式构建上加速走完两个周目。独立实验测试还会操作控件解题。`portability` 在两个隔离浏览器会话间迁移存档，并检查损坏文件和存储写入失败。`keepsake` 比较训练页、练习本与独立 Python 的续写。`offline` 仅在本机提供一次 HTML，随后关闭浏览器网络，检查插画、音乐与 Python。当前受管 Chromium 限制直接打开 `file://`，尚未在该环境验证双击启动。

`resumeTitle` 覆盖续读、插曲标题和多窗口存档。`readingFlow` 检查试读、暂停、快进和触屏手势。`navigation` 用真实存储重开页面，检查分支重选与回退。`choiceLayout` 遍历两种结局的全部选项，在最大字号下检查点击区域。`practiceResume` 覆盖两份实验暂存、查词和键盘确认，`labView` 检查 60 个实验的布局和交互。

`releaseChecks` 检查回看里的发件人、隐藏教学画面后保留的滑杆状态，以及在三种实验里查看结果与修改答案的区别。`offline --folder` 从解压目录启动一个不支持 HTTP 分段读取的本地服务，检查内嵌字体、Python、短片和音乐的播放与跳转。

额外的 PyTorch 和数字音频检查分别见[练习本手册](python.md)与[原声手册](music.md)。

## 教学画面的回看

画廊只显示该句对白已经给出的信息。黑板、窗上图示和练习纸取自正篇这一句刚出现时的状态，玩家临时拖动的控件不会写进存档。回看第六章参数清单时会保留当时所选的讲解顺序。

如果改动了这些场景，在正式构建后用 `node scripts/lessonprints.mjs` 重新生成透明图层和场次索引。脚本需要 Bun、Node.js、Chromium 和 FFmpeg。将 `public/memory/lesson-*.webp` 和 `src/content/lessonPrints.json` 一起核对，再运行 `bun test` 和 `bun run build`。普通构建无需重新生成图片。

## 本地文件

依赖、构建、发行包和计时记录分别放在 `node_modules/`、`dist/`、`release/`、`pace-report/`。这些目录与本机配置、导出的存档、测试截图、创作底稿均不入库。玩家进度存在浏览器里，继续使用原有的 Raintrain 存档格式。

`bun scripts/pace.ts` 统计对白、选择、实验和自动播放的理论用时。`node tests/defaultPace.mjs` 在普通速度下重放一周目，会运行数小时。再次计时时请为 `PACE_OUTPUT` 指定新的本地目录。

[返回项目首页](../README.md)
