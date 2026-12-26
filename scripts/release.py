# SPDX-License-Identifier: MPL-2.0
from hashlib import sha256
from pathlib import Path
import re
import sys
import json
import zipfile

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
out = root / "release" / f"v{version}"
html = out / "Raintrain.html"
portable = out / "_portable"
folder_entry = portable / "Raintrain.html"
manifest = json.loads((portable / "media.json").read_text())
media = re.compile(
    r"(?:art|thumb|memory|portrait)/[a-zA-Z0-9_.-]+\.webp"
    r"|audio/[a-zA-Z0-9_.-]+\.mp3"
    r"|cg/[a-zA-Z0-9_-]+\.(?:mp4|webp)"
)


def guide(folder):
    entry = folder_entry if folder else html
    size = round(entry.stat().st_size / 1024 ** 2)
    how = (f"入口约 {size} MiB，插画、音乐和短片会按需从 media 文件夹载入。\n请让 Raintrain.html 和 media 始终放在一起。" if folder
           else f"单个网页约 {size} MiB，首次打开请稍等。")
    return f"""《来和GPT酱训练小GPT吧！》

请先完整解压，再用桌面浏览器打开 Raintrain.html。
{how}
游玩和实验所需的 Python 都在包内，无需联网或输入 API Key。

如果本机浏览器限制直接打开 HTML，可以在解压目录启动仅本机可见的服务。
已安装 Python 3 的电脑可执行下面这行命令。Windows 也可以把 python3 换成 py。

python3 -m http.server 8000 --bind 127.0.0.1

在浏览器里打开 http://127.0.0.1:8000/Raintrain.html 即可开始。

标题页按 R 续读，点击、空格或回车推进。按 1、2、3 选答复。
B 或上滑回看，H、右键或下滑隐藏会话栏。选「只看选择」可回到原题改选。
← 回退，按 End 返回原处。回看或读档里也可以选「回到刚才」。
A 自动播放，按住 Ctrl 快进，点画面暂停。Q 覆盖快速档，W 预览后再按 W 读取。
D 查术语，Esc 打开菜单。按 C 进入系统设置，在「操作」里查看快捷键。
短片会随剧情解锁，可在「特别鉴赏 → 特殊 CG」重映。空格暂停，H 隐藏控制条，Esc 退出。
在设置里可以关闭剧情短片。浏览器无法播放影片时，仍可看静帧和继续阅读。
实验中 H 看提示，Ctrl + Enter（Mac 用 ⌘ + Enter）确认当前步骤。
Esc 可暂时合上实验。关闭或刷新网页前，请把完成的实验收进手账。
在「存档」或「读档」里导出一格存档，就能发给另一位玩家。
搬家或更换浏览器前，请在「系统设置」中备份全部进度。
在 Python 练习本里自行编辑的草稿，请另行下载。

白龙角色形象来自 ZipZipPipe，保留原许可。
源码采用 MPL 2.0。游戏内「特别鉴赏 → 制作与许可」可查阅其他许可与致谢。
"""


def game_bundle(name, folder):
    with zipfile.ZipFile(out / name, "w", zipfile.ZIP_DEFLATED) as game:
        game.write(folder_entry if folder else html, html.name)
        if folder:
            for f in manifest:
                if not media.fullmatch(f):
                    raise ValueError(f)
                game.write(root / "dist" / f, "media/" + f, compress_type=zipfile.ZIP_STORED)
        game.writestr("开始前请读我.txt", guide(folder).encode("utf-8-sig"))
        game.write(root / "LICENSE", "MPL-2.0.txt")
        game.write(root / "public/licenses/character.txt", "白龙.txt")


game_bundle("Raintrain-portable.zip", True)
if "--portable-only" in sys.argv:
    with zipfile.ZipFile(out / "Raintrain-portable.zip") as package:
        assert package.testzip() is None
    print("Folder edition", len(manifest), "media files")
    raise SystemExit(0)

game_bundle("Raintrain-play.zip", False)
tracks = re.findall(r'^  \["(.+?)",', (root / "src/audio.ts").read_text(encoding="utf-8"), re.M)
assert len(tracks) == 24
with zipfile.ZipFile(out / "Raintrain-OST.zip", "w", zipfile.ZIP_DEFLATED) as music:
    playlist = ["#EXTM3U"]
    for i, title in enumerate(tracks):
        name = f"{i:02d} {title}.mp3"
        music.write(root / f"public/audio/{i:02d}.mp3", name)
        playlist.append(name)
    music.writestr("Raintrain.m3u8", "\n".join(playlist) + "\n")
    for file in ["docs/music.md", "LICENSE", "NOTICE.md"]:
        music.write(root / file, file)
    for file in sorted((root / "scripts/music").glob("*.py")):
        music.write(file, file.relative_to(root))

with (out / "SHA256SUMS").open("w", encoding="utf-8") as results:
    for entry in sorted(out.glob("Raintrain*")):
        if entry.suffix == ".zip":
            with zipfile.ZipFile(entry) as bundle:
                assert bundle.testzip() is None, entry
        digest = sha256()
        with entry.open("rb") as package:
            for data in iter(lambda: package.read(1024 * 1024), b""):
                digest.update(data)
        results.write(f"{digest.hexdigest()}  {entry.name}\n")
        print(entry.name, entry.stat().st_size)
