# SPDX-License-Identifier: MPL-2.0
"""Render the whole album, or supply a list of track numbers."""

import os
import re
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
from album import scores
from studio import HOME, render_track


def duration_map():
    path = HOME / "../../src/audio.ts"
    it = iter(scores)

    def read(match):
        return f"{match[1]}{next(it)().write().end:.2f},"

    updated = re.sub(r'(^  \[".+?", )\d+(?:\.\d+)?,', read, path.read_text(), flags=re.M)
    if next(it, None):
        raise ValueError("Missing albums in src/audio.ts")
    path.write_text(updated)


if __name__ == "__main__":
    for name in sys.argv[1:] or range(len(scores)):
        song = scores[int(name)]().write()
        assert song.number == int(name)
        render_track(song)
    duration_map()
