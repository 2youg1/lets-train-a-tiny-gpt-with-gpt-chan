# SPDX-License-Identifier: MPL-2.0
"""Small notation and orchestration tools for the Raintrain soundtrack.

Everything is in eighth notes (the pulse). Scores use relative pitches so the
same theme can be quoted in different keys and meters. Numeric pitches 1..7 =
C4..B4, lower case c..b = C5..B5 and upper case C..B = C3..B3 before transpose.
A dot is silence, hyphen holds a note. An abridged bar stretches to fit.
"""

import random
import re
from dataclasses import dataclass, field
from math import cos, pi, sin

NAMES = "CDEFGAB1234567cdefgab"
SCALE = [0, 2, 4, 5, 7, 9, 11]
NOTES = {c: 36 + 12 * (n // 7 + 1) + SCALE[n % 7] for n, c in enumerate(NAMES)}
EXT = {
    "": [0, 4, 7],
    "m": [0, 3, 7],
    "M7": [0, 4, 7, 11],
    "7": [0, 4, 7, 10],
    "m7": [0, 3, 7, 10],
    "9": [0, 4, 7, 14],
    "m9": [0, 3, 7, 14],
    "6": [0, 4, 7, 9],
    "m6": [0, 3, 7, 9],
    "sus": [0, 5, 7],
    "2": [0, 2, 7],
    "dim": [0, 3, 6],
    "dim7": [0, 3, 6, 9],
    "5": [0, 7],
}


def accidental(name):
    return NOTES[name[0]] + int("#" in name) - int("b" in name)


@dataclass
class Chord:
    root: int
    bass: int
    steps: list[int]

    @classmethod
    def read(cls, word, key):
        what, _, low = word.partition("/")
        m = re.fullmatch(r"([A-G][#b]?)(.*)", what)
        root = (accidental(m[1]) + key - 43) % 12 + 43
        bass = (accidental(low or m[1]) + key - 34) % 12 + 34
        return cls(root, bass, EXT[m[2]])

    def voicing(self, lo=52, hi=79):
        return sorted(
            {
                (self.root + i - lo) % 12 + lo + octv
                for i in self.steps
                for octv in range(0, hi - lo + 1, 12)
                if (self.root + i - lo) % 12 + lo + octv <= hi
            }
        )


@dataclass
class Note:
    channel: str
    start: float
    duration: float
    pitch: int
    energy: float


def parse_voice(text, w, key):
    result = []
    for bar, word in enumerate(text.split()):
        notes = re.findall(r"[\w.\-][#~]?", word)
        assert "".join(notes) == word, word
        pulse = w / len(notes)
        for step, token in enumerate(notes):
            if token == "-":
                if result:
                    result[-1][1] += pulse
            elif token != ".":
                note = NOTES[token[0]] + int("#" in token) - int("~" in token)
                result.append([bar * w + step * pulse, pulse, note + key])
    return result


@dataclass(frozen=True)
class Part:
    name: str
    lead: str
    texture: str
    level: float
    octave: int = 0
    shift: int = 0
    tempo: float = 1.0


@dataclass
class Piece:
    number: int
    key: int
    bpm: int
    width: int = 8
    hall: float = 0.38
    phrases: dict[str, tuple] = field(default_factory=dict)
    arrangement: list[Part] = field(default_factory=list)
    events: list[Note] = field(default_factory=list)
    end: float = 0.0
    rubato: float = 1.0

    def theme(self, label, chords, melody, counter="", solo="flute"):
        bars = chords.split()
        assert len(melody.split()) == len(bars), (self.number, label, "melody", melody, len(bars))
        assert not counter or len(counter.split()) == len(bars), (self.number, label, "counter")
        self.phrases[label] = (bars, melody, counter, solo)

    def form(self, *parts):
        self.arrangement.extend(Part(*p) for p in parts)
        return self

    def write(self):
        self.events.clear()
        rng = random.Random(888 + self.number * 4093)
        w = self.width
        pos = 0.36
        for count, part in enumerate(self.arrangement):
            key = self.key + part.shift
            harmony, lead, answer, foil = self.phrases[part.name]
            n = len(harmony)
            end = count == len(self.arrangement) - 1
            steps = part.texture.split()
            # Conductor. A little ebb and flow in every phrase, more at cadences.
            ticks = [pos]
            for i in range(w * n):
                x = i / w
                ebb = self.rubato * (0.026 * cos(pi * x / 2) + 0.018 * sin(pi * x) + 0.011 * rng.uniform(-1, 1))
                if i >= n * w - w:
                    ebb += self.rubato * (0.45 if end else 0.10) * ((x + 1 - n) ** 2)
                ticks.append(ticks[-1] + (1 + ebb) * 30 / (self.bpm * part.tempo))
            pos = ticks[-1]

            def at(i):
                k = max(0, min(int(i), len(ticks) - 2))
                return ticks[k] + (i - k) * (ticks[k + 1] - ticks[k])

            def play(inst, start, length, pitch, strength, *, early=0.0):
                start += offset
                swell = 1 - 0.08 * cos(2 * pi * (start / w + 0.7) / 4) - 0.046 * cos(2 * pi * start / (n * w))
                energy = part.level * strength * swell * rng.uniform(0.939, 1.056)
                delay = rng.gauss(0, 0.011 if self.bpm < 100 else 0.007)
                begin = at(start) + delay + early
                duration = max(0.061, at(start + length) - at(start))
                self.events.append(Note(inst, begin, duration, pitch, energy))

            offset = 0
            for melody, instrument, octaves, amp in [(lead, part.lead, part.octave, 1.0), (answer, foil, 0, 0.63)]:
                if not melody or instrument == "-":
                    continue
                if melody == answer and "reply" not in steps:
                    continue
                for time, length, note in parse_voice(melody, w, key):
                    accent = 1.04 if time % w == 0 else 1 if time % 2 == 0 else 0.92
                    if length > 3:
                        accent *= 1.06
                    if "leggiero" in steps:
                        length *= 0.53
                    for i, inst in enumerate(instrument.split("+")):
                        transpose = 0
                        if inst.endswith("^"):
                            transpose, inst = 12, inst[:-1]
                        if inst.endswith("_"):
                            transpose, inst = -12, inst[:-1]
                        stretch = (
                            max(1.75, length * 1.14)
                            if inst == "piano" and "leggiero" not in steps
                            else length * 0.99
                        )
                        play(
                            inst,
                            time,
                            stretch,
                            note + octaves * 12 + transpose,
                            amp * accent * (0.68 if i else 1.0),
                        )
            prev = []
            for b, sym in enumerate(harmony):
                offset = b * w
                ch = Chord.read(sym, key)
                v = ch.voicing()
                prev = accompany(steps, play, ch, v, prev, b, w, n, rng, end)
        self.end = pos + 4.7
        self.events.sort(key=lambda n: n.start)
        return self


def accompany(parts, play, ch, v, prev, b, w, n, rng, end):
    # av = an open chord that follows the bass, v = close-voiced chord
    # centred on the middle of the keyboard. Keep the first two notes wide.
    bass = ch.bass
    av = [bass] + ch.voicing(bass + 6, bass + 42)
    low = [bass, av[1], av[2], av[3], av[4]]
    # Stepwise motion in the inner parts
    chord = ch.voicing(50, 78)
    middle = min(
        [chord[o : o + 3] for o in range(len(chord) - 2)],
        key=lambda t: sum(abs(p - q) + 0.35 * abs(p - a) for p, q, a in zip(t, prev or [54, 60, 66], [54, 60, 66])),
    )
    last = end and b == n - 1
    for style in parts:
        if style in (
            "sparse",
            "drops",
            "ripples",
            "lace",
            "waltz",
            "chimes",
            "echo",
            "valse",
            "rain",
            "calm",
            "eddy",
            "stars",
            "petals",
            "broken",
            "marimba",
        ):
            inst = {"lace": "harp", "stars": "harp", "petals": "harp", "marimba": "marimba"}.get(style, "piano")
            if style == "sparse":
                pattern = [(0, bass, 0.50), (w / 4, av[1], 0.31), (w * 0.5, av[2], 0.29)]
                if b % 2 == 0:
                    pattern = pattern[:2]
            if style == "drops":
                pattern = [
                    (0, bass, 0.51),
                    (w * 0.125, av[1], 0.39),
                    (w * 0.25, av[2], 0.41),
                    (w * 0.50, av[4], 0.32),
                    (w * 0.75, av[3], 0.34),
                ]
                if b % 4 == 3:
                    pattern = pattern[:3]
            if style == "echo":
                pattern = [
                    (0, bass, 0.49),
                    (0.04, av[1], 0.36),
                    (w * 0.25, v[1], 0.37),
                    (w * 0.25 + 0.05, v[2], 0.32),
                    (w * 0.75, v[1], 0.25),
                ]
            if style in ("calm", "petals"):
                pattern = [(0, bass, 0.53), (0.07, av[1], 0.39), (0.12, av[2], 0.39)]
                if b % 2 == 0:
                    pattern.extend([(w * 0.5, v[1], 0.35), (w * 0.5 + 0.05, v[2], 0.29)])
            if style == "chimes":
                pattern = [(w * 0.50, v[2] + 12, 0.28), (w * 0.75, v[1] + 12, 0.27)]
                if b % 2 == 0:
                    pattern = [(w * 0.875, v[3] + 12, 0.26)]
            if style in ("waltz", "valse"):
                pattern = [(0, bass, 0.60)]
                for t in range(2, w, 2):
                    if b % 4 == 3 and t > 2:
                        continue
                    pattern += [(t, v[0], 0.35), (t + 0.02, v[1], 0.31)]
                    if style == "valse":
                        pattern += [(t + 0.04, v[2], 0.32)]
            if style in ("ripples", "rain", "lace", "eddy", "broken", "stars", "marimba"):
                notes = {
                    "ripples": [0, 1, 2, 3, 5, 4, 3, 2],
                    "rain": [0, 1, 2, 4, 3, 2, 1, 3],
                    "lace": [0, 1, 2, 3, 4, 5, 6, 7],
                    "eddy": [0, 2, 3, 4, 3, 2],
                    "broken": [0, 2, 3, 1, 2, 3, 4, 2],
                    "stars": [1, 3, 4, 5, 6, 4, 3, 5],
                    "marimba": [1, 2, 4, 2, 3, 4, 2, 3],
                }[style]
                if b % 2 and style == "lace":
                    notes = [0, 1, 3, 4, 6, 5, 3, 2]
                pattern = [
                    (t, av[notes[t % len(notes)]], 0.5 if t == 0 else 0.39 if t % 2 == 0 else 0.30)
                    for t in range(w)
                ]
            for j, (t, p, a) in enumerate(pattern):
                if last and t >= w * 0.5:
                    continue
                play(inst, t, (1.16 if style in ("valse", "waltz", "marimba") else max(1.6, w - t - 0.15)), p, a)
        if style == "glint":
            if b % 2 == 0:
                play("glock", 0, 3, v[1] + 24, 0.22)
            elif b % 4 == 3:
                play("glock", w - 1, 2, v[0] + 24, 0.21)
        if style == "wings":
            if b % 4 == 3 and not last:
                for i, p in enumerate(ch.voicing(49, 93)[:10]):
                    play("harp", w - 2 + i * 0.18, 1.7, p, 0.25 + 0.045 * i)
        if style in ("pizz", "jig", "plucked"):
            play("pluck", 0, 1.8, bass, 0.82)
            if not last:
                if style != "plucked":
                    for t in range(2, w, 2) if style == "pizz" else range(1, w, 2):
                        for x in [0, 1]:
                            play("pizz", t, 1.3, v[x], 0.42 if x == 0 else 0.33)
                if style != "pizz" or w == 8:
                    play("pluck", w * 0.5, 1.5, av[1], 0.49)
        if style in ("silk", "quartet", "strings", "diaphanous"):
            vel = {"silk": 0.32, "quartet": 0.47, "strings": 0.62, "diaphanous": 0.21}[style]
            if style != "diaphanous":
                play("cello", 0, w - 0.08, bass, vel * 1.16)
            play("viola", 0, w - 0.10, middle[0], vel * 0.75)
            if style != "silk":
                play("viola", 0.02, w - 0.10, middle[1], vel * 0.66)
            play("violin", 0, w - 0.1, middle[2], vel * 0.81)
        if style == "soaring":
            play("violin", 0, w - 0.1, middle[1] + 12, 0.35)
            play("violin", 0, w - 0.1, middle[0] + 12, 0.27)
        if style == "foundation":
            play("cello", 0, w - 0.1, bass, 0.50)
        if style == "hush":
            play("bassoon", 0, w - 0.15, bass, 0.41)
            play("clarinet", 0.04, w - 0.18, v[1], 0.32)
        if style == "brass":
            play("trombone", 0, w - 0.3, bass, 0.71)
            play("horn", 0, w - 0.4, middle[0], 0.53)
            play("horn", 0.02, w - 0.32, middle[1], 0.44)
        if style == "fanfare":
            for t, l in [(0, 3)] if b % 2 == 0 else [(0, 2), (w * 0.50, 1), (w * 0.75, 1.6)]:
                play("trumpet", t, l, v[2], 0.46)
                play("horn", t, l, v[0], 0.50)
        if style in ("staccato", "race", "motor"):
            if last:
                continue
            step = 0.5 if style == "race" else 1.0
            for i in range(int(w / step)):
                t = i * step
                k = [0, 1, 1, 0, 2, 1, 0, 1][(i + 2 * (b % 2)) % 8]
                a = 0.57 if i % 4 == 0 else 0.42 if i % 2 == 0 else 0.32
                if style != "motor":
                    play("short", t, 0.98, v[k] + (12 if style == "race" else 0), a * 0.82)
                if t % 1 == 0:
                    play("spic", t, 1.06, low[0 if t % 4 == 0 else 1], a * 1.05)
        if style == "shiver":
            play("trem", 0, w - 0.22, v[2], 0.40)
        if style in ("drum", "boom", "march", "suspense"):
            if b == 0 and style in ("boom", "march"):
                play("crash", 0, w, 60, 0.64)
            if style != "suspense" or b % 2 == 0:
                play("drum", 0, w, 60, 0.93 if style != "suspense" else 0.5)
            if style == "drum" or last:
                continue
            for i in [0, 3, 4, 6] if style == "march" else [0, 3, 5] if style == "boom" else [0, 4]:
                if i >= w:
                    continue
                play("timp", i, 2.6, bass if i % 2 == 0 else av[1], 0.79 if i == 0 else 0.57)
            if style == "march":
                for i in [2, 6, 7, 7.5] if b % 4 == 3 else [2, 6]:
                    if i < w:
                        play("snare", i, 1.35, 60, 0.55 if i % 2 == 0 else 0.36)
        if style == "steps":
            for t in range(1, w, 2):
                play("tap", t, 0.9, 60, 0.27 if t == w - 1 else 0.16)
        if style == "shaker" and not last:
            for t in range(0, w, 2):
                play("shake", t, 0.9, 60, 0.25 if t % 4 == 2 else 0.15)
        if style == "triplet" and not last:
            for i in range(12):
                play(
                    "piano",
                    w * i / 12,
                    2.4,
                    av[[0, 1, 2, 4, 3, 2, 1, 2, 3, 5, 4, 2][i]],
                    0.46 if i % 3 == 0 else 0.30,
                )
    return middle
