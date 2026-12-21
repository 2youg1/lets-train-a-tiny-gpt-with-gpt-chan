# SPDX-License-Identifier: MPL-2.0
from pathlib import Path
import subprocess

import numpy as np

root = Path(__file__).resolve().parents[2]
bins = 90
out = [
    "// SPDX-License-Identifier: MPL-2.0",
    "export const waveforms = [",
]
for song in sorted((root / "public/audio").glob("*.mp3")):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(song),
        "-ar", "10000", "-ac", "2", "-f", "f32le", "-",
    ])
    samples = np.frombuffer(raw, dtype="<f4").reshape((-1, 2))
    power = np.array([np.mean(block**2) for block in np.array_split(samples, bins)])
    scale = np.maximum(1e-9, np.percentile(power, 99.5))
    energy = np.minimum(1., (power / scale)**.345)
    row = ", ".join(str(int(round(2 + 94 * float(v)))) for v in energy)
    out.append(f"  [{row}],")
out.append("]")
(root / "src/content/waveforms.ts").write_text("\n".join(out) + "\n")
