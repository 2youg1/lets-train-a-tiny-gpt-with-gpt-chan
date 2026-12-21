# SPDX-License-Identifier: MPL-2.0
"""Verify every published file, without the sample library or a Python venv."""

import hashlib
import json
import re
import subprocess
from pathlib import Path

from album import scores

home = Path(__file__).resolve().parent
files = home.parent.parent / "public/audio"
metadata = (home / "../../src/audio.ts").read_text()
album = re.findall(r'^  \["(.+?)", ([\d.]+), "(.+?)"\],$', metadata, re.M)
assert len(scores) == len(album) == len(list(files.glob("*.mp3"))) == 24
known = set()
total = 0
for i, (title, duration, _) in enumerate(album):
    path = files / f"{i:02d}.mp3"
    score = scores[i]().write()
    assert score.number == i
    assert abs(float(duration) - score.end) < 0.01
    sha = hashlib.sha256(path.read_bytes()).hexdigest()
    assert sha not in known
    known.add(sha)
    probe = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "stream=codec_name,channels,sample_rate:format=duration:format_tags=title",
            "-of",
            "json",
            str(path),
        ]
    )
    info = json.loads(probe)
    assert info["streams"] == [dict(codec_name="mp3", sample_rate="44100", channels=2)]
    assert info["format"]["tags"]["title"] == title
    seconds = float(info["format"]["duration"])
    assert abs(seconds - score.end) < 0.08
    total += seconds
    readout = subprocess.run(
        [
            "ffmpeg",
            "-xerror",
            "-hide_banner",
            "-nostats",
            "-i",
            str(path),
            "-af",
            "ebur128=peak=true",
            "-f",
            "null",
            "-",
        ],
        check=True,
        capture_output=True,
    ).stderr.decode()
    integrated = float(re.findall(r"I:\s+([\d.-]+) LUFS", readout)[-1])
    peak = float(re.findall(r"Peak:\s+([\d.-]+) dBFS", readout)[-1])
    lra = float(re.findall(r"LRA:\s+([\d.-]+) LU", readout)[-1])
    print(f"{i:02d} {seconds:6.2f}s {integrated:5.1f} LUFS  LRA {lra:4.1f}  Peak {peak:4.1f}  {title}", flush=True)
    assert -22 < integrated < -19
    assert peak < -0.3
assert total > 3600
print("Total", round(total, 1), "s /", sum(p.stat().st_size for p in files.glob("*.mp3")), "bytes")

sound = files.parent / "sound"
# Check the files used in the game, without importing the synthesis stack.
rooms = (home / "../../src/content/frames.ts").read_text().split("export type Bed = ")[1].splitlines()[0]
cues = (home / "../../src/ambience.ts").read_text().split("export type Cue =")[1].split("type Voice")[0]
expected = set(re.findall(r"'([A-Za-z]+)'", rooms + cues))
assert len(expected) >= 119
assert {p.stem for p in sound.glob("*.mp3")} == expected
for name in sorted(expected):
    readout = subprocess.run(
        [
            "ffmpeg",
            "-xerror",
            "-hide_banner",
            "-nostats",
            "-i",
            str(sound / f"{name}.mp3"),
            "-af",
            "ebur128=peak=true",
            "-f",
            "null",
            "-",
        ],
        check=True,
        capture_output=True,
    ).stderr.decode()
    integrated = float(re.findall(r"I:\s+([\d.-]+) LUFS", readout)[-1])
    peak = float(re.findall(r"Peak:\s+([\d.-]+) dBFS", readout)[-1])
    assert -36 < integrated < -22 and peak < -1.0
    print(f"{name:>10}  {integrated:5.1f} LUFS  Peak {peak:4.1f}")
