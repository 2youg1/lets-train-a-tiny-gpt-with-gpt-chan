# 离线放映室

游戏只取用 `public/cg` 中的 MP4 和静帧。场景的三维几何、镜头、材质和逐帧运动在这里生成，玩家无需安装渲染器。网页构建、便携版和自动发布都直接使用仓库里的成片。

## 重新渲染

在项目根目录运行。需要 Bash、g++（C++17 和 OpenMP）、带 libx264 与 WebP 支持的 FFmpeg，以及原有的 `public/art` 插画。

```sh
bash scripts/cg/render.sh moon
```

每次指定一个场景。默认使用四个 OpenMP 线程，可用 `OMP_NUM_THREADS` 调整。渲染会持续占用 CPU，按帧在标准错误输出进度。脚本把原画解码成临时纹理，直接把 RGB 帧送给编码器，成片和静帧都生成成功后才替换目标文件。无需保留整套无压缩序列。

| 场景名 | 对应位置 | 镜头内容 | 原画纹理 |
| --- | --- | --- | --- |
| `observatory` | 0.128 | 蓝鲸躯体与鳍的摆动，星点和尾迹 | projector |
| `moon` | 3.337 | 纸燕折翼，纸月边缘和金屑 | cutthemoon、seaofstars |
| `crossing` | 6.232 | 沿海电车、桥架及水面倒影 | twopromises、harbor |
| `tide` | 14.164 | 近处的雨滴、海湾灯塔和白鸟 | rain |
| `letter` | 第一次收信 | 纸面卷曲、烫金边缘 | writetop、hushletter |

`lens.h` 处理相机、三角形和合成。`render.cpp` 将帧号映射到包含两个端点的 0 至 1。正篇每段 216 帧，收信 39 帧。前者按 2880 × 1620 渲染，后者按 2304 × 1296 渲染，均缩小到 1920 × 1080、30 fps、H.264、BT.709、无音轨。修改时长也要同步调整 `src/cinema.ts`、收信动画的显示时机和相关测试。

## 接入与检查

- 剧情定位和鉴赏解锁见 [cinema.ts](../../src/cinema.ts)。按原剧情位置判定，注意复用插画的场次和重逢之夜的回声。
- [Screening.tsx](../../src/Screening.tsx) 管理剧情层和独立放映。短片按需加载，原插画留在下方。编码不受支持时显示静帧。移动或删除成片时请同步核对便携版和离线测试。
- 训练所得的文字由 [letterpress.tsx](../../src/labs/letterpress.tsx) 排在影片上层。影片里不写死样本。

```sh
ffprobe -v error -show_streams public/cg/moon.mp4
ffmpeg -v error -xerror -i public/cg/moon.mp4 -f null -
bun run build
node tests/cinema.mjs
```

浏览器测试也可以用 `FILM_URL` 指定已经运行的游戏，`FILM_ONLY=moon` 单测一个正篇镜头，`FILM_SHOTS` 指定截图目录。
