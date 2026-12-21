# SPDX-License-Identifier: MPL-2.0
"""Three pieces for the second edition. The first two breaths in #20 are
also playable cues. The film editor holds the silence at 6.32 and 9.48 s.
In the final carriage the C# falls to C natural instead of being interrupted.
"""
from dataclasses import dataclass
from random import Random

from score import Note


@dataclass
class Encore:
    number: int
    events: list[Note]
    end: float
    hall: float

    def write(self):
        return self


class Session:
    def __init__(self, number, space):
        self.number = number
        self.space = space
        self.t = 0.
        self.notes = []
        self.rng = Random(12345 + number)

    def put(self, sec, pitch, length, velocity, part="piano", exact=False):
        # Keep a small, repeatable window between the two hands.
        if not exact:
            sec += self.rng.uniform(-.013, .014)
            velocity *= self.rng.uniform(.943, 1.057)
        self.notes.append(Note(part, max(0, self.t + sec), length, pitch, min(1.01, velocity)))

    def bar(self, sec, lead, left, amp, instrument='piano', counter=(), spread=0.92):
        # The local clock slows at the ends of phrases. Note positions below
        # are fractional quarters, from zero to four even for triplet passages.
        q = sec / 4
        for at, note, sustain, touch in lead:
            self.put(q * at, note, sustain * q, amp * touch, instrument)
        for i, (at, note, touch) in enumerate(left):
            self.put(q * at, note, q * min(4 - at + .12, 2.8 * spread), amp * touch, 'piano')
        for at, note, sustain, touch, part in counter:
            self.put(q * at, note, sustain * q, amp * touch, part)
        self.t += sec

    def complete(self, tail=4):
        end = max(self.t + tail, max(n.start + n.duration for n in self.notes) + 2.7)
        return Encore(self.number, sorted(self.notes, key=lambda e: e.start), round(end, 3), self.space)


# Octaves of D at the two edges frame the opening E–D–G–E figure in D major.
# Each voicing is explicitly spelled, including inverted bass and color tones.
D = (38, 45, 54, 61, 64)
A_C = (37, 45, 52, 57, 62)
BM = (35, 42, 50, 57, 61)
C6 = (36, 43, 52, 57, 62)
A = (33, 40, 49, 57, 59)
G = (31, 38, 47, 54, 57)
EM = (40, 47, 55, 62, 66)
D_F = (30, 38, 45, 50, 57)
G_A = (33, 40, 50, 55, 59)
F_M = (30, 37, 45, 52, 57)
G_M = (31, 38, 46, 53, 57)
BB = (34, 41, 50, 57, 60)
Bm_A = (33, 42, 50, 57, 59)
A7 = (33, 40, 49, 55, 59)
D6 = (38, 45, 54, 59, 62)


def held(*notes):
    return [(i, n, .93 if i < len(notes) - 1 else 1.54, v)
            for i, (n, v) in enumerate(zip(notes, (1., .8, .92, .68)))]


def left(chord, variation=0):
    seq = [
        [(0, 0, .72), (.53, 1, .42), (.95, 2, .49), (2.16, 3, .44), (2.6, 2, .36)],
        [(0, 0, .71), (.05, 1, .39), (1.45, 2, .51), (1.49, 4, .39), (3.53, 1, .38)],
        [(0, 0, .62), (.6, 2, .39), (1., 3, .44), (1.51, 4, .31),
         (2.48, 3, .38), (3., 1, .50), (3.53, 2, .35)],
        [(0, 0, .64), (.045, 2, .42), (.10, 3, .4), (2.76, 1, .37)],
    ][variation % 4]
    return [(p, chord[i], v) for p, i, v in seq]


def wait_for_me():
    s = Session(20, .46)
    # No pickup from the previous scene. This is the dry piano of the old PC.
    notes = [
        (.19, 78, 2.86, .55), (1.85, 76, 1.2, .38), (2.61, 81, 1.68, .52),
        (3.63, 78, 1.43, .39), (5.22, 74, .72, .26),
        (6.57, 85, .46, .32), (6.94, 88, .45, .31), (7.33, 90, .79, .43),
        (8.18, 85, 1.92, .51),
        # First note after the old backup prompt. The harmony changes beneath it.
        (9.69, 84, 1.7, .32), (9.72, 48, 2.16, .32), (9.79, 55, 2.1, .26),
        (9.84, 64, 1.97, .23), (11.94, 81, 1.12, .26), (12.62, 79, 1.29, .30),
    ]
    for t, pitch, d, level in notes:
        s.put(t, pitch, d, level, exact=True)
    s.t = 13.86
    cantabile = [
        (D_F, 4.14, [(0, 78, 2, .98), (1.6, 76, .54, .74), (2.2, 74, 1.51, .87)]),
        (G, 4.16, [(.09, 71, 1.5, .93), (1.46, 69, .65, .75), (2, 74, 1.78, .89)]),
        (D_F, 3.98, held(69, 66, 64, 62)),
        (EM, 4.38, [(.18, 67, 2.4, .87), (2.62, 66, .74, .71), (3.45, 64, .57, .64)]),
        (BM, 4.10, [(0, 62, 1.53, .94), (1.56, 64, .48, .68), (2, 66, 1.4, .82), (3.52, 69, .5, .70)]),
        (G, 4.14, held(71, 74, 73)),
        (G_A, 4.05, [(0, 71, 1.84, .93), (2.08, 69, .76, .77), (3, 64, .95, .64)]),
        (A, 4.95, [(.11, 64, 2.02, .68), (3.32, 61, .38, .58), (3.61, 64, .4, .54)]),
    ]
    for i, (ch, dur, line) in enumerate(cantabile):
        s.bar(dur, line, left(ch, i), [.52, .55, .53, .50, .61, .62, .56, .43][i])
    # The rain figure, first in the right hand, answered one octave down.
    question = [
        (D, 3.86, [(0, 78, 1.71, 1.), (1.9, 76, .84, .8), (2.85, 81, 1.03, .96)]),
        (A_C, 3.92, [(0, 78, 2.23, .85), (2.51, 76, .53, .68), (3.05, 74, .83, .77)]),
        (BM, 3.88, [(0, 71, 2.13, .97), (2, 74, .93, .9), (3, 78, 1, .96)]),
        (Bm_A, 4.16, [(0, 76, 2.45, .91), (3.14, 69, .7, .55)]),
        (G, 3.93, held(79, 78, 76, 74)),
        (D_F, 3.95, [(0, 78, 1.79, .94), (1.56, 81, 1.34, .95), (3.15, 74, .92, .66)]),
        (EM, 4.19, [(0, 76, 2.8, .87), (2.93, 74, .66, .73), (3.52, 71, .51, .72)]),
        (G_A, 4.20, [(0, 69, 3, .75), (3.54, 73, .53, .61)]),
    ]
    for i, (ch, dur, line) in enumerate(question):
        low = [(2.1, 66, .77, .35, "piano"), (2.98, 64, .84, .22, "piano")] if i in (1, 5) else []
        s.bar(dur, line, left(ch, i + 2), .68 - i * .008, counter=low)
    # Above the sea, a low sustained line draws the boat out of the fog.
    crossing = [
        (G, 3.66, (71, 74, 78, 79), 55),
        (A, 3.45, (81, 83, 76, 73), 52),
        (F_M, 3.56, (73, 76, 78, 81), 54),
        (BM, 3.61, (83, 81, 78, 76), 50),
        (EM, 3.48, (79, 78, 76, 71), 52),
        (D_F, 3.57, (69, 74, 76, 78), 54),
        (G, 3.55, (79, 81, 83, 86), 55),
        (A7, 4.62, (85, 81, 76), 57),
    ]
    for i, (ch, dur, line, pitch) in enumerate(crossing):
        s.bar(dur, held(*line), left(ch, 2), .73 + i * .019,
              counter=[(.14, pitch, 3.56, .39, 'cello')])
    for i, (ch, dur, line) in enumerate(question):
        echo = [(at+.31, p-12, length, v*.3, "harp") for at,p,length,v in line if at<3.2]
        s.bar(dur * .97, line, left(ch, 2 if i < 6 else 1), .83 - i * .038, counter=echo)
    for i, (ch, dur, line) in enumerate(cantabile[:6]):
        s.bar(dur * 1.06, line, left(ch, 3), .5 - .028*i)
    s.bar(4.48, held(71, 69, 67, 66), left(G_M, 3), .4)
    s.bar(5.10, [(0, 64, 2, .9), (3.1, 61, .74, .65)], left(A7, 0), .34)
    s.bar(5.36, [(0, 62, 3.5, .88), (1.54, 74, 3, .57)], left(D6, 3), .45)
    return s.complete()


def lanterns():
    # A 6/8 harbour dance, with the train's uneven joints in the bass.
    s = Session(21, .33)
    lamps = [
        (D, [2, 4, 7, 9, 7]), (A_C, [4, 2, -1]), (BM, [-3, -1, 2, 4, 2]),
        (G, [-1, -3, -5]), (D_F, [2, 4, 7, 9, 14]), (EM, [11, 9, 7, 4]),
        (G_A, [2, 7, 4]), (A7, [4, 1, -3]),
    ]
    wind = [
        (G, [11, 9, 7, 4, 7]), (A, [9, 4, 1]), (F_M, [1, 4, 6, 9]),
        (BM, [11, 9, 6, 4]), (EM, [4, 7, 11, 14]), (D_F, [9, 6, 4, 2]),
        (G, [7, 9, 11, 14, 16]), (G_A, [14, 11, 9]),
    ]
    for verse, (stanza, lead, strength, stretch, reply) in enumerate([
        (lamps,"harp",.54,1.24,False), (lamps,"flute",.68,1,True),
        (wind,"piano",.76,1,False), (lamps,"flute",.83,.95,True),
        (wind,"harp",.51,1.18,True), (wind,"flute",.80,1,True),
        (lamps,"piano",.92,.96,True), (lamps,"harp",.48,1.1,False)
    ]):
        for i,(ch, notes) in enumerate(stanza):
            d = stretch * (2.46 if i != 7 else 2.72)
            steps = {3:[0, 2, 4],4:[0, 1, 3, 4],5:[0, 1, 2, 3, 5]}[len(notes)]
            q = d / 6
            for j,(offset,pitch) in enumerate(zip(steps,notes)):
                dur = (steps+[6])[j+1] - offset
                s.put(offset*q, 72+pitch, q*dur*.91, strength*(1 if offset % 3 == 0 else .7), lead)
            # Alternating fourth and fifths, with a half-bar reply.
            for j,slot in enumerate([0,1,2,3,4,5]):
                if (verse in [0,4,7] and slot in [2,4]) or i==7 and slot>3:continue
                idx = [0, 1, 2, 3, 1, 2][j]
                s.put(q * slot, ch[idx], q * (2.65 if slot % 3 == 0 else 1.7),
                      strength * (.72 if not slot%3 else .46), 'piano' if lead=="harp" else 'harp')
            if reply:
                s.put(0., ch[0]+12, q*3.37, strength*.36, "cello")
                s.put(q*4.02, ch[2]+7+5, q, strength*.4)
                s.put(q*5.04, ch[3]+12, q*.88, strength*.33)
            if i in (0,4) and verse != 7:
                s.put(3*q, 86 + (0 if i==0 else 7), q*2.84, strength*.23, 'glock')
            s.t += d
    s.bar(4., [(0, 74, 2.85, .98), (1.5, 78, 1.9, .58)], left(D6, 3), .46, "harp")
    return s.complete()


def ninth_crate():
    # Dialogue for cello and upright. The second voice finally completes
    # the first voice's unfinished sentence rather than doubling it.
    s = Session(22, .64)
    a = [(BM, [59, 62, 64]), (D_F,[66, 62]), (G,[59,57,55,54]), (D,[54,57]),
         (EM,[55,59,62]), (A_C,[61,64,69]), (D,[66,64,62]), (D6,[59,57])]
    b = [(G,[67,66,62]), (A,[64,61,57]), (BM,[59,62,66,69]), (F_M,[68,66]),
         (EM,[64,62,59]), (G,[57,59,62]), (G_M,[58,62,65]), (A7,[67,64,61])]
    for v,(phrase,amp,dur,main) in enumerate([
            (a,.5,5.36,"piano"), (b,.62,4.83,"cello"),
            (a,.67,4.50,"cello"), (b,.78,4.23,"piano"),
            (b,.7,4.36,"cello"), (a,.48,5.11,"piano")]):
        for i,(ch,melody) in enumerate(phrase):
            offsets = {2:[0,2.5],3:[0,1.52,2.5],4:[0,1.5,2,3]}[len(melody)]
            lead = [(t,n+(12 if main=="piano" else 0), min(3.5, (offsets+[4])[j+1]-t)*.97,
                     1 if j == 0 else (.72 if j==1 else .85)) for j,(t,n) in enumerate(zip(offsets,melody))]
            counter = []
            if main=="cello":
                counter = [(2.08, ch[3]+12, 1.9, .59, 'piano'), (3.27, ch[4]+12, 1, .43, 'piano')]
            elif v in (3,5):
                counter = [(.4, ch[1]+12, 2.76, .66 if v==3 else .32, 'cello')]
            if v==4 and i%2==0:
                counter += [(t+.2, ch[j+1]+12, 1.85, .34, 'harp') for j,t in enumerate([0,.5,1,1.52])]
            s.bar(dur * ([1, .98, 1.04, 1.1, 1, .93, 1, 1.21][i]), lead,
                  left(ch, 3 if v in (0,5) else (i+v)), amp*(1 if i!=7 else .77), main, counter)
    s.bar(5.68, [(0,66,1.7,1.), (2.14,64,1.36,.8), (3.5,69,.5,.75)], left(G,3), .36)
    s.bar(6.64, [(0,66,3.12,.85)], left(D6,3), .35, counter=[(.08,50,3.17,.39,'cello')])
    return s.complete()
