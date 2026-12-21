# SPDX-License-Identifier: MPL-2.0
"""A deterministic, offline sampler, concert room and stereo master."""

import math
import re
import subprocess
from dataclasses import dataclass
from fractions import Fraction
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

from score import NOTES

HOME = Path(__file__).resolve().parent
BANK = HOME / ".cache/vsco"
OUTPUT = HOME.parent.parent / "public/audio"
SR = 44100


@dataclass(frozen=True)
class Desk:
    patch: str
    pan: float
    gain: float
    tail: float
    mode: str = "bow"  # bow, pluck, percussion, short
    warmup: float = 0.045  # lead time of the player's breath or bow motion


instruments = {
    "furin": Desk("", 0, 1., 1.52, "pluck", 0),
    "piano": Desk("Keys/Upright Piano/Player", 0.0, 1.0, 0.54, "pluck", 0),
    "harp": Desk("Strings/Harp/KSHarp", -0.29, 0.86, 0.60, "pluck", 0),
    "glock": Desk("Percussion/Glock/glock", 0.30, 0.65, 1.4, "pluck", 0),
    "marimba": Desk("Percussion/Marimba/Marimba", 0.24, 1.0, 0.34, "pluck", 0),
    "cello": Desk("Strings/Cello Section/susvib/", 0.32, 0.97, 0.49, "bow", 0.076),
    "viola": Desk("Strings/Viola Section/susvib/", 0.17, 0.82, 0.42, "bow", 0.073),
    "violin": Desk("Strings/Violin Section/susVib/", -0.33, 0.78, 0.43, "bow", 0.075),
    "trem": Desk("Strings/Violin Section/Trem/", -0.39, 0.70, 0.36),
    "pluck": Desk("Strings/Solo Contrabass/Pizz/", 0.35, 1.4, 0.38, "short", 0.008),
    "pizz": Desk("Strings/Violin Section/Pizz/", -0.38, 1.1, 0.35, "short", 0.008),
    "short": Desk("Strings/Violin Section/Spic/", -0.34, 0.87, 0.20, "short", 0.028),
    "spic": Desk("Strings/Cello Section/spic/", 0.31, 1.07, 0.28, "short", 0.039),
    "clarinet": Desk("Woodwinds/Clarinet/susLong/", 0.12, 0.87, 0.22, "bow", 0.055),
    "oboe": Desk("Woodwinds/Oboe/Vib/", 0.22, 0.78, 0.28, "bow", 0.048),
    "flute": Desk("Woodwinds/Flute/susvib/", -0.16, 0.88, 0.24, "bow", 0.045),
    "bassoon": Desk("Woodwinds/Bassoon/sus/", 0.29, 1.0, 0.26),
    "horn": Desk("Brass/F Horn/sus/", -0.17, 1.0, 0.44, "bow", 0.067),
    "trumpet": Desk("Brass/Trumpet/susvib/", -0.09, 0.73, 0.25),
    "trombone": Desk("Brass/Tenor Trombone/sus/", 0.24, 1.16, 0.40),
    "timp": Desk("Percussion/Timpani/Timpani", 0.24, 1.16, 0.59, "short", 0.006),
    "drum": Desk("Percussion/BDrumNewhit", 0.09, 1.4, 0.72, "percussion", 0.010),
    "snare": Desk("Percussion/Snare2-HitSN", -0.26, 0.86, 0.44, "percussion", 0),
    "crash": Desk("Percussion/cymbal-crash1", 0.3, 0.88, 2.35, "percussion", 0),
    "tap": Desk("Percussion/Claves1_Hit", 0.27, 0.8, 0.15, "percussion", 0),
    "shake": Desk("Percussion/Tamb1-Shake", 0.23, 0.56, 0.13, "percussion", 0),
}


@lru_cache(None)
def index(part):
    patch = instruments[part]
    files = sorted(BANK.glob(patch.patch + "*.wav"))
    layers = []
    for f in files:
        stem = f.stem
        if part == "piano":
            pitch = 21 + 2 * int(stem[-3:])
            layer = int(stem[10])
        elif patch.mode == "percussion":
            # Use predominantly mid-dynamic recordings.
            weight = {"drum": "v5", "tap": "v1", "snare": "v5", "crash": "mf", "shake": "v1"}
            if weight[part] not in stem:
                continue
            pitch, layer = 60, 1
        elif part == "timp":
            pitch = [0, 41.6, 46.8, 49.5, 52.4, 54.5][int(stem[7])]
            if "_v3_" not in stem:
                continue
            layer = 1
        else:
            name = re.search(r"_([A-G])(#?)(\d)", stem)
            pitch = NOTES[name[1]] - 48 + 12 * int(name[3]) + int(bool(name[2]))
            pitch += 12 if part == "harp" else 24
            dyn = re.search("_v([0-9])", stem)
            layer = int(dyn[1]) if dyn else 1
        layers.append((pitch, layer, f))
    if not layers:
        raise ValueError(f"Missing {part} samples in {patch.patch}")
    return layers


@lru_cache(maxsize=320)
def sample(part, pitch, layer, rr):
    desk = instruments[part]
    if part == "furin":
        # The prop's pitch, ring and panning are the same as the instrument
        # the player tuned by the window. Only the concert hall is different.
        from details import _furin
        import foley
        bell = (74, 78, 81, 86).index(pitch)
        original = foley.rng
        try:
            foley.rng = np.random.default_rng(240803 + bell)
            dry = foley.frames(2.89)
            _furin(dry, 0, bell, .214)
        finally:
            foley.rng = original
        return signal.resample_poly(dry, SR, foley.S, axis=0).astype("float32")
    pool = index(part)
    nearest = min(pool, key=lambda r: abs(r[0] - pitch) * 10 + abs(r[1] - layer))
    variants = [row for row in pool if row[:2] == nearest[:2]]
    note, _, path = variants[rr % len(variants)]
    with sf.SoundFile(path) as file:
        fs = file.samplerate
        source = file.read(
            int(fs * (6.5 if desk.mode in ("bow", "pluck") else 4.5)), dtype="float32", always_2d=True
        )
    if source.shape[1] == 1:
        source = np.repeat(source, 2, axis=1)
    # Reject rumble; keep the lowest double-bass and timpani fundamentals.
    cutoff = max(28, min(170, 0.52 * 440 * 2 ** ((pitch - 69) / 12))) if desk.mode != "percussion" else 28

    def filt(kind, f, sr, order=2):
        return signal.butter(order, f, btype=kind, fs=sr, output="sos").astype(np.float32)

    source = signal.sosfilt(filt("highpass", cutoff, fs), source, axis=0)
    speed = 2 ** ((pitch - note) / 12)
    ratio = Fraction(SR / (fs * speed)).limit_denominator(250)
    if ratio != 1:
        source = signal.resample_poly(source, ratio.numerator, ratio.denominator, axis=0)
    # Trim only leading silence. Keep attacks and trim mastering to short RMS.
    on = abs(source[:SR, :]).max(axis=1)
    first = np.argmax(on > max(0.00001, on.max() * (0.08 if desk.mode == "bow" else 0.026)))
    source = source[max(0, first - int(SR * 0.005)) :].copy()
    window = source[: int(SR * (0.58 if desk.mode == "bow" else 0.36))]
    rms = np.sqrt((window**2).mean())
    # Quiet articulations darken, particularly at the piano.
    if layer == 1:
        ceiling = 5650 if part == "piano" else 9200
        source = signal.sosfilt(filt("lowpass", ceiling, SR), source, axis=0)
    # Peak compensation keeps impulse-like percussion from dominating the master.
    gain = 0.12 / max(rms, abs(source).max() * 0.114, 1e-6)
    pan = desk.pan + (0.006 * (pitch - 62) if part == "piano" else 0)
    source *= np.array([math.sqrt(1 - pan), math.sqrt(1 + pan)]) * gain * desk.gain
    return source


def render(piece):
    mix = np.zeros((round(piece.end * SR), 2), dtype=np.float32)
    for i, e in enumerate(piece.events):
        desk = instruments[e.channel]
        at = max(0, round((e.start - desk.warmup) * SR))
        # Dynamics select the performance layer before smaller fine gain changes.
        level = e.energy
        if e.channel == "piano":
            layer = 1 if level < 0.58 else 2 if level < 1.02 else 3
        else:
            layer = 1 if level < 0.53 else 2 if level < 0.88 else 3
        rr = i % 2 if desk.mode in ("short", "percussion") else 0
        wave = sample(e.channel, e.pitch, layer, rr)
        duration = e.duration + desk.warmup
        release = desk.tail
        if desk.mode == "bow":
            release = min(release, 0.097 + duration * 0.225)
        size = min(round((duration + release) * SR), len(wave), len(mix) - at)
        body = min(round(duration * SR), int(0.88 * size))
        if size <= 0:
            continue
        shape = np.ones(size, dtype="float32")
        if desk.mode == "bow":
            # Swelling held notes and short transitions at the bow change.
            attack = min(int(0.28 * body), int(0.11 * SR))
            shape[:attack] = np.linspace(0, 1, attack)
            shape *= np.interp(np.arange(size), [0, 0.53 * body, body, size], [0.64, 1, 0.71, 0.55])
        else:
            shape[:80] = np.linspace(0, 1, 80)
        shape[body:] *= np.linspace(1, 0, size - body, dtype="float32") ** 1.86
        mix[at : at + size] += wave[:size] * (level * shape[:, None])
    return room(mix, piece.hall, piece.number + 5)


def room(mix, amount, seed):
    # Two statistically independent decay fields. Darker reflections trail
    # longer than bright ones; the nearest arrivals precede the diffuse field.
    rng = np.random.default_rng(seed)
    n = int(SR * (1.7 + amount * 3.7))
    t = np.arange(n, dtype="float32") / SR
    for c in (0, 1):

        def filtered(samples, cut):
            sos = signal.butter(2, cut, fs=SR, output="sos").astype(np.float32)
            return signal.sosfilt(sos, samples)

        noise = rng.normal(size=n).astype(np.float32)
        ir = filtered(noise, 7800) * np.exp(-t * 13 / (1.0 + amount * 3.0))
        ir += filtered(noise, 2200) * 1.7 * np.exp(-t * 6.6 / (1.0 + amount * 3.3))
        ir *= np.clip((t - 0.023) / 0.05, 0, 1)
        ir *= 0.83 / np.linalg.norm(ir)
        for delay, energy in [(20, 0.23), (32, 0.19), (53, 0.21), (89, 0.14), (130, 0.11)]:
            ir[int((delay + rng.uniform(-2.0, 3.0)) * SR / 1000.0)] += energy
        # Reduce bass build-up and retain an intelligible direct stereo image.
        hp = signal.butter(1, 150, btype="highpass", fs=SR, output="sos").astype("float32")
        wet = signal.sosfilt(hp, 0.65 * mix[:, c] + 0.35 * mix[:, 1 - c])
        mix[:, c] += signal.oaconvolve(wet, ir)[: len(mix)] * amount
    n = min(int(SR * 2.3), len(mix))
    mix[-n:] *= np.linspace(1.0, 0.0, n, dtype=np.float32)[:, None]
    return mix


def measure(audio):
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-nostats",
        "-f",
        "f32le",
        "-ar",
        str(SR),
        "-ac",
        "2",
        "-i",
        "-",
        "-af",
        "ebur128",
        "-f",
        "null",
        "-",
    ]
    p = subprocess.run(cmd, input=audio.tobytes(), capture_output=True, check=True)
    return float(re.findall(r"I:\s+([-.0-9]+) LUFS", p.stderr.decode())[-1])


def encode(mix, source, name, title):
    target = -20.5
    initial = measure(mix)
    mix *= 10 ** ((target - initial) / 20)
    # Compress accents gently, then bound isolated transients before encoding.
    mix = 0.91 * np.tanh(mix / 0.91)
    args = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-f",
        "f32le",
        "-ar",
        str(SR),
        "-ac",
        "2",
        "-i",
        "-",
        "-codec:a",
        "libmp3lame",
        "-q:a",
        "4",
        "-metadata",
        "title=" + title,
        "-metadata",
        "album=来和GPT酱训练小GPT吧！",
        "-metadata",
        "track=" + str(source.number + 1),
        "-map_metadata",
        "-1",
        "-y",
        str(name),
    ]
    subprocess.run(args, input=mix.tobytes(), check=True)


def render_track(piece):
    num = piece.number
    out = OUTPUT / f"{num:02d}.mp3"
    title = re.findall(r'^  \["(.+?)",', (HOME / "../../src/audio.ts").read_text(), re.M)[num]
    print("Render", num, title, round(piece.end, 2), "s /", len(piece.events), "notes", flush=True)
    mix = render(piece)
    encode(mix, piece, out, title)
    print(f"→ {out.name}  {out.stat().st_size / 1e6:.2f} MB", flush=True)


if __name__ == "__main__":
    for name in instruments:
        files = index(name)
        print(name, min(files)[0], max(files)[0], len(files))
