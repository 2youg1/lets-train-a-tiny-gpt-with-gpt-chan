# SPDX-License-Identifier: MPL-2.0
"""Synthesize scene sounds from scratch. No field recordings or sound library."""

import math
import re
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal

S = 32000
D = Path(__file__).resolve().parents[2] / "public/sound"
rng = np.random.default_rng(753081)


def frames(length):
    return np.zeros((int(S * length), 2))


def time(length):
    return np.arange(int(S * length)) / S


def scalar(x):
    return x / np.std(x)


def waves(f):
    return np.sin((np.cumsum(f) * 2 * math.pi) / S)


def band(y, lo, hi):
    return signal.sosfilt(signal.butter(2, [lo, hi], btype="bandpass", fs=S, output="sos"), y, axis=0)


def noise(length, lo, hi):
    return scalar(band(rng.standard_normal((int(S * length), 2)), lo, hi))


def slow(t, period, phase=0):
    return 0.5 + 0.5 * np.cos(2 * np.pi * t / period + phase)


def pan(y, t, x, pos=0):
    i = int(t * S)
    w = min(len(x), len(y) - i)
    if w > 0:
        y[i : i + w] += x[:w, None] * np.array([math.sqrt(1 - pos), math.sqrt(1 + pos)])


def fade(t, when, attack, duration):
    x = np.maximum(t - when, 0)
    return np.minimum(1, x / attack) * np.exp(-x / duration)


def ceramic(y, t, f, vol, pos):
    x = time(1.8)
    for n, r, v, decay in [
        (1, 1.0, 1, 0.117),
        (2, 1.64, 0.53, 0.190),
        (3, 2.37, 0.21, 0.097),
        (4, 3.18, 0.16, 0.055),
    ]:
        sound = np.sin(x * 2 * np.pi * f * r) * np.exp(-x / decay) * np.minimum(x / 0.0008, 1)
        pan(y, t, sound * vol * v, pos)
    pan(y, t, noise(0.1, 770, 7700)[:, 0] * np.exp(-time(0.1) * 180) * vol * 0.68, pos)


def grit(seconds, hits, low, high):
    y = frames(seconds)
    idx = rng.integers(0, len(y), hits)
    drips = rng.uniform(0, 1, hits) ** 5
    pos = rng.uniform(-0.87, 0.87, hits)
    y[idx] = np.array([drips * (1 - pos), drips * (1 + pos)]).T
    return scalar(band(y, low, high).cumsum(axis=0))


def wet(y, decay=0.68, amount=0.18):
    t = time(decay)
    for side in range(2):
        room = band(rng.normal(size=len(t)), 170, 6700) * np.exp(-6.8 * t / decay)
        room *= np.minimum(1, np.maximum(0, t - 0.009) / 0.022)
        room *= amount / np.linalg.norm(room)
        y[:, side] += signal.oaconvolve(0.72 * y[:, side] + 0.28 * y[:, 1 - side], room)[: len(y)]
    return y


def rain():
    length = 31
    t = time(length)
    wind = 0.8 + 0.20 * slow(t, 11) + 0.12 * slow(t, 3.18) + 0.081 * slow(t, 1.66)
    y = (noise(length, 240, 890) * 0.37 + noise(length, 1500, 11300) * 0.36) * wind[:, None]
    y += noise(length, 80, 240) * (0.2 + slow(t, 14) * 0.2)[:, None]
    # Fine rain on the window, with isolated resonant drops against guttering.
    y += grit(length, 97000, 1100, 9300) * 0.15
    y += grit(length, 17000, 510, 5600) * 0.16
    for _ in range(1150):
        onset = rng.uniform(0, length)
        f = rng.uniform(570, 4700)
        x = time(rng.uniform(0.014, 0.055))
        tone = waves(f * (1 + 0.33 * x / x[-1])) * np.exp(-7 * x / x[-1])
        impact = band(rng.standard_normal(len(x)), 1200, 8900) * np.exp(-12 * x / x[-1])
        pan(y, onset, (tone * 0.75 + impact * 1.25) * rng.uniform(0.09, 2.9), rng.uniform(-0.78, 0.78))
    return wet(y, 0.45, 0.22)


def station():
    length = 7
    t = time(length)
    # A muffled pneumatic air line, then the small overhead station speaker.
    y = noise(length, 330, 2400) * (0.064 * fade(t, 0.3, 0.46, 1.2))[:, None]
    for start, f in [(0.42, 698.46), (0.94, 523.25), (1.46, 587.33), (2.42, 349.23)]:
        x = time(2.8)
        f = f * (1 - 0.0011 * slow(x, 0.21))
        bell = waves(f) + 0.22 * waves(f * 2.001) + 0.05 * waves(f * 3.81)
        bell *= np.minimum(1, x / 0.026) * np.exp(-2.65 * x) * 0.34
        pan(y, start, bell, -0.34)
        pan(y, start + 0.174, bell * 0.19, 0.45)
        pan(y, start + 0.284, bell * 0.065, -0.62)
    return wet(y, 2.3, 0.96)


def train():
    length = 29
    t = time(length)
    y = noise(length, 37, 139) * 0.7 + noise(length, 145, 506) * 0.18 + noise(length, 940, 4800) * 0.053
    # Motor harmonics, acceleration and a double pulse from crossing each join.
    f = 52.5 + slow(t, 26) * 3.21 + slow(t, 7) * 0.27
    for n, a in [(1, 0.20), (2, 0.17), (4, 0.11), (9, 0.076), (16, 0.03)]:
        pan(y, 0, waves(f * n) * a, 0.12)
    pos = 0.17
    while pos < length:
        for delay, gain in [(0, 1), (0.151, 0.76), (0.54, 0.58), (0.686, 0.51)]:
            x = time(0.32)
            impact = waves(np.exp(-x * 20) * 64 + 53) + noise(0.32, 60, 230)[:, 0] * 0.67
            tick = noise(0.32, 500, 2570)[:, 0] * 0.59
            sound = (impact * np.exp(-x * 19) + tick * np.exp(-x * 75)) * gain * 2.0
            pan(y, pos + delay, sound, -0.16 if delay < 0.45 else 0.18)
        pos += 1.21 + (0.05 * math.sin(pos / 5.0)) + rng.uniform(-0.018, 0.018)
    # Air rushing past the tunnel mouth.
    y += noise(length, 160, 910) * (0.66 * fade(t, 6.2, 0.21, 1.24) + 0.5 * fade(t, 19, 0.31, 1.77))[:, None]
    y += (noise(length, 410, 1400) * slow(t, 8.23)[:, None]) * 0.11
    return wet(y, 0.31, 0.18)


def fans():
    length = 23
    t = time(length)
    y = noise(length, 330, 1120) * 0.23 + noise(length, 56, 205) * 0.41 + noise(length, 1650, 5100) * 0.11
    for i in range(4):
        rpm = rng.uniform(31, 39) + slow(t, 13 + i * 2, i) * 1.7 + 0.06 * slow(t, 0.93 + i * 0.16)
        for h, a in [(1, 0.14), (2, 0.21), (7, 0.14), (14, 0.057)]:
            pan(y, 0, waves(rpm * h) * a, rng.uniform(-0.52, 0.52))
    y *= 0.63 + 0.29 * slow(t, 23)[:, None]
    return y


def shore():
    length = 32
    t = time(length)
    y = noise(length, 58, 220) * 0.13
    for onset in (-2.4, 3.26, 10.37, 15.85, 21.98, 28.4):
        width = rng.uniform(1.2, 1.8)
        undertow = fade(t, onset - 0.4, 1.22, width * 1.83)
        foam = fade(t, onset + 1.28, 0.8, width)
        reflux = fade(t, onset + 3.2, 1.0, 1.0)
        y += noise(length, 83, 460) * undertow[:, None] * 0.68
        y += noise(length, 490, 2350) * foam[:, None] * 0.42
        y += noise(length, 1460, 9100) * (foam + 0.54 * reflux)[:, None] * 0.26
    return y


def tea():
    y = frames(5.8)
    ceramic(y, 0.16, 1450, 0.60, -0.24)
    ceramic(y, 0.203, 1360, 0.31, -0.24)
    length = 3
    start = 0.72
    t = time(length)
    profile = np.interp(t, [0, 0.04, 0.27, 1.5, 2.43, 2.63, 2.95], [0, 0.51, 0.80, 0.96, 0.72, 0.07, 0])
    body = noise(length, 880, 8200)[:, 0] * profile * 0.082
    pan(y, start, body, -0.15)
    # Small bubbles chirp upwards on collapse. The cup's air cavity rises in
    # pitch throughout the pour, with decreasing splash amplitude on release.
    for k in range(820):
        at = rng.uniform(0, 2.74)
        x = time(0.056)
        f = rng.uniform(410, 2220) + at * 204
        splash = waves(f * (1 + 8.4 * x)) * np.exp(-x * rng.uniform(85, 235))
        pan(y, start + at, splash * profile[int(S * at)] * rng.uniform(0.042, 0.29), rng.uniform(-0.30, 0.06))
    cavity = waves(510 + t * 183 + slow(t, 0.019) * 70) * (0.027 * profile)
    pan(y, start, cavity, -0.14)
    for at, f in [(3.68, 1010), (3.97, 1590)]:
        x = time(0.11)
        pan(y, at, waves(f * (1 + x * 5)) * np.exp(-x * 74) * 0.12, -0.19)
    ceramic(y, 4.43, 1104, 0.36, 0.29)
    ceramic(y, 4.465, 1511, 0.19, 0.29)
    return wet(y, 0.57, 0.22)


def page():
    t = time(1.67)
    y = frames(1.67)
    for start, attack, decay in [(0.10, 0.05, 0.14), (0.20, 0.16, 0.27), (0.54, 0.04, 0.064), (0.67, 0.019, 0.15)]:
        crackle = noise(1.67, 870, 6100) * 0.26 + grit(1.67, 7100, 2100, 11500) * 0.18
        y += crackle * fade(t, start, attack, decay)[:, None]
    y += noise(1.67, 190, 880) * (0.36 * fade(t, 0.21, 0.21, 0.26) + 0.39 * fade(t, 0.65, 0.028, 0.071))[:, None]
    return wet(y, 0.34, 0.12)


def done():
    y = frames(2.4)
    for i, f in enumerate([554.37, 830.61, 1108.73]):
        x = time(1.9)
        tone = np.sin(2 * np.pi * x * f) + 0.22 * np.sin(2 * np.pi * x * f * 2.006) * np.exp(-x * 6.6)
        tone *= np.minimum(1, x / 0.006) * np.exp(-x * (4.5 if i == 2 else 6.4))
        pan(y, 0.01 + i * 0.106, tone * [0.59, 0.46, 0.35][i], -0.18 + 0.17 * i)
    return wet(y, 1.04, 0.28)


def encode(name, mix, level, loop=False):
    if loop:
        # Overlap the ends for a continuous noise floor.
        n = int(0.49 * S)
        theta = np.linspace(0, np.pi / 2, n)[:, None]
        mix[:n] = np.sin(theta) * mix[:n] + np.cos(theta) * mix[-n:]
        mix = mix[:-n]
    else:
        n = int(0.17 * S)
        mix[-n:] *= np.linspace(1.0, 0.0, n)[:, None]
    args = ["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(S), "-ac", "2", "-i", "-"]
    report = subprocess.run(
        args + ["-af", "ebur128", "-f", "null", "-"],
        capture_output=True,
        input=mix.astype("float32").tobytes(),
        check=True,
    ).stderr.decode()
    initial = float(re.findall(r"I:\s+([-.0-9]+) LUFS", report)[-1])
    mix *= min(10 ** ((level - initial) / 20), 0.87 / abs(mix).max())
    print(name, "peak", round(abs(mix).max(), 2), flush=True)
    subprocess.run(
        args + ["-loglevel", "error", "-codec:a", "libmp3lame", "-q:a", "5", "-y", str(D / (name + ".mp3"))],
        input=mix.astype("float32").tobytes(),
        check=True,
    )


if __name__ == "__main__":
    D.mkdir(exist_ok=True)
    for fx, volume, loop in [
        (rain, -30, True),
        (station, -30, False),
        (train, -29, True),
        (fans, -33, True),
        (shore, -31, True),
        (tea, -25, False),
        (page, -29, False),
        (done, -25, False),
    ]:
        encode(fx.__name__, fx(), volume, loop)
