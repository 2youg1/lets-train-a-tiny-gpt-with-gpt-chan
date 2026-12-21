# SPDX-License-Identifier: MPL-2.0
"""Fourth Nap, small theatre in D. Full score and timing for the film.

A string is a bar of six eighths. D = D4, d = D5. C and F are sharp.
X is C natural, L is F natural, Y is B flat and K is G sharp. The two
melodic lines below are independent of the moving bass and harp patterns.
Section lengths are fixed to the cut. The tempo breathes within each one.
"""
from encore import Session

notes = dict(zip("CDEFGABXLKY", (61, 62, 64, 66, 67, 69, 71, 60, 65, 68, 70)))
notes.update({k.lower(): n + 12 for k, n in notes.items()})

# Below C sharp: B3, A3, G3, F sharp 3, E3.
notes.update(H=59, I=57, J=55, R=54, S=52)

# Bass, fifth or tenth, and three inner notes. Inversions keep the
# boat swaying underneath the held notes in the reeds.
voicings = {
    "D":   (38, 45, 54, 57, 62),
    "D9":  (38, 45, 54, 61, 64),
    "D2":  (38, 45, 54, 57, 64),
    "D6":  (38, 45, 54, 59, 62),
    "DF":  (42, 50, 57, 62, 66),
    "DA":  (33, 45, 50, 54, 62),
    "DC":  (36, 45, 54, 60, 64),
    "Em":  (40, 47, 55, 59, 66),
    "EG":  (43, 47, 52, 59, 62),
    "E":   (40, 47, 56, 62, 64),
    "EK":  (32, 40, 52, 59, 62),
    "Fm":  (30, 37, 45, 52, 57),
    "F":   (30, 37, 46, 52, 61),
    "F#":  (34, 42, 52, 58, 61),
    "G":   (31, 38, 47, 54, 59),
    "G9":  (31, 38, 50, 59, 69),
    "GB":  (35, 43, 50, 55, 62),
    "GD":  (38, 43, 50, 59, 62),
    "Gm":  (31, 38, 46, 52, 58),
    "Gm7": (31, 38, 46, 53, 58),
    "GA":  (33, 40, 50, 55, 59),
    "A":   (33, 40, 49, 57, 64),
    "AC":  (37, 45, 52, 57, 64),
    "A7":  (33, 40, 49, 55, 59),
    "As":  (33, 40, 50, 55, 64),
    "A6":  (33, 40, 49, 54, 59),
    "Bm":  (35, 42, 50, 57, 61),
    "BA":  (33, 42, 50, 59, 62),
    "BD":  (38, 47, 54, 59, 62),
    "B7":  (35, 42, 51, 57, 63),
    "Bb":  (34, 41, 50, 57, 60),
    "C":   (36, 43, 52, 55, 62),
    "Cm":  (37, 43, 52, 58, 61),
}

# Rows of a broken chord: attack position, voice, duration, relative touch.
# The two-against-three plucking works against the 6/8 instead of doubling it.
patterns = {
    "p": [(0,0,4,.77), (1,1,3.8,.45), (2,2,3.4,.47), (3,4,2.7,.4), (4.14,3,1.8,.34)],
    "q": [(0,0,4.6,.68), (.1,2,4.1,.45), (2.93,1,2.5,.41), (3.05,3,2.45,.39)],
    "r": [(0,0,5.9,.71), (1.91,1,3.7,.4), (2.03,2,3.64,.46), (4,3,1.94,.4)],
    "s": [(0,0,5.7,.72), (.09,1,4.8,.37), (.18,3,4.4,.43)],
    "h": [(0,1,3.2,.53), (.96,2,3.01,.46), (2,3,3.21,.56), (3,4,2.97,.6),
          (4.12,3,1.73,.44), (5.07,2,1.1,.35)],
    "o": [(.12,0,5.7,.52), (.44,1,4.78,.44), (1.5,3,3.14,.37), (4.02,4,1.91,.33)],
    "a": [(0,0,.92,.66), (3.01,1,.82,.49)],
    "b": [(.08,0,1.02,.75), (2.16,1,.48,.41), (4.07,2,.56,.52)],
    "c": [(1,3,.68,.47),(1.05,4,.68,.37),(4,2,.7,.39),(4.04,3,.7,.41)],
    "d": [(.91,3,.73,.43), (2,2,.57,.39), (3.95,4,.73,.62), (5.01,3,.68,.36)],
    "e": [(0,2,.85,.61), (1.96,3,.81,.49), (4.05,4,.8,.57)],
    "g": [(0,0,3.06,.62), (.61,1,2.73,.59), (1.08,2,2.4,.51), (1.55,3,2.63,.57),
          (2.05,4,3.23,.63), (3.09,3,2.74,.56), (3.61,2,2.44,.45), (4,1,1.7,.54), (5,3,1,.42)],
}
accent = (1., .74, .82, .929, .725, .79)


class Theatre(Session):
    def section(self, end, chords, ratios, heights):
        self.harmony = [voicings[n] for n in chords.split()]
        assert len(self.harmony) == len(ratios) == len(heights)
        self.bars = []
        here = self.t
        length = (end - self.t) / sum(ratios)
        for ratio, level in zip(ratios, heights):
            self.bars.append((here, length * ratio / 6, level))
            here += length * ratio
        self.t = end

    def sound(self, bar, at, note, keep, energy, part):
        start, unit, level = self.bars[bar]
        self.put(start - self.t + at * unit, note, keep * unit, energy * level, part)

    def line(self, part, bars, voice=0, gain=1., offset=0, legato=.91):
        for n, phrase in enumerate(bars.split()):
            if phrase == ".": continue
            assert len(phrase) == 6, (phrase, part)
            for j, ch in enumerate(phrase):
                if ch in "-.": continue
                duration = 1
                while j + duration < 6 and phrase[j + duration] == "-":
                    duration += 1
                push = .035 if j in (1,4) else -.012 if j == 3 else 0
                self.sound(n+offset, j+push, notes[ch]+voice, duration*legato,
                           accent[j]*gain, part)

    def arpeggio(self, part, pattern, gain=1., octave=0, offset=0):
        for n, key in enumerate(pattern):
            if key == '.': continue
            i = n + offset
            for at, index, duration, touch in patterns[key]:
                self.sound(i, at, self.harmony[i][index]+octave, duration, gain*touch, part)

    def sustain(self, part, which, gain, up=0, offset=0, attack=0, length=5.72):
        for n, char in enumerate(which):
            if char == '.': continue
            i = n+offset
            self.sound(i, attack, self.harmony[i][int(char)]+up, length, gain, part)

    def bell(self, stamp, pitch, volume):
        self.put(stamp-self.t, pitch, 1.42, volume, 'furin', exact=True)


def fourth_nap():
    s = Theatre(23, .552)

    # The little rack at the window. Three title cards, then an empty line.
    s.bell(.295, 74, .41)
    s.bell(.945, 81, .38)
    s.bell(1.571, 78, .22)
    s.bell(2.197, 74, .34)
    s.section(16, "D6 AC Bm G9", [1.23, .85, .86, 1.06], [.51, .58, .54, .48])
    s.line("piano", "...A-F E---.D C--.FA B--A--", 0, .95, legato=1.09)
    s.arpeggio("piano", ".qrs", .88)
    s.sound(0, 2.95, 38, 2.76, .73, "piano")
    s.sound(0, 3.10, 54, 2.84, .46, "piano")
    s.line('clarinet', ". . ..AB-d F--E--", -12, .52)
    s.arpeggio("harp", "...o", .67, 12)

    # The first snow. Clarinet above open fifths, then a reply from the flute.
    s.section(42, "D9 A6 G9 DA Em As D AC Bm DF G A7",
              [1.16,.97,.91,1.12,.89,1.18, .98,.89,.91,.95,1.04,1.16],
              [.57,.54,.56,.53,.55,.51, .66,.59,.63,.67,.72,.64])
    s.line("clarinet","D--A-F E-DC-H H--IJR I--.ED E-FG-B A---.. D--A-d c-BAGF F---.D E-FAdc B--F-G E---..",0,.89)
    s.line("flute",". . . ..FE-D . ....AB A----. E--.AF D-EF-A d---.A G-FE-D C--...",12,.46)
    s.arpeggio("piano","pqrqpsrphqpq", .89)
    s.sustain("cello","0.0001.00010",.56,12)
    s.sustain("viola","..23.222...3",.37,0)
    s.arpeggio("harp",".o..o..o..ho",.55,12)
    s.line("glock",". . ...D.. . . . ..DA.. . . ....D. . .",12,.25)
    s.sound(11, 5, 57, .71, .43, "bassoon")

    # A child calls down the mountain. The pizzicato players keep three
    # pulses while the bassoon tries to place two indignant replies.
    s.section(59,"D DA G9 A7 D DC GB A",
              [.94,.89,.91,1.08,.91,.89,1.09,1.29],
              [.73,.66,.7,.61,.76,.71,.68,.55])
    s.line("oboe","F-.AF. D-.D.. G-.BA. G-FE.. F-.Ad. c.BA.. B-AF.G E-....",0,.72,legato=.78)
    s.line("bassoon","...D.. ...F.A ...G.. .DC.II ...F.. ..FD.. D--.IJ I--...",-12,.92)
    s.arpeggio("pluck","aaaaaaba",.89)
    s.arpeggio("pizz","eecdeecd",.92,12)
    s.arpeggio("marimba","c.c.d.c.",.47)
    s.sustain("viola","..2.2323",.42,0)
    s.line("piano","..DA.F . ..DD.. ....GA ..FA.d . ...DEF E-....",12,.55)
    for k in (0,2,4):
        s.sound(k, .055, 62, .5, .33,"tap")
        s.sound(k, 3.04, 62, .32, .24,"tap")

    # A palm offered under the table. The tune drops an octave; the
    # other player finishes the phrase as the first one falls asleep.
    s.section(82,"D AC Bm BA G9 DF Em As D6 G9",
              [1.,.94,.91,.96,1.07,.95,1.02,1.05,1.01,1.18],
              [.53,.58,.61,.56,.55,.55,.57,.48,.52,.42])
    s.line("cello","D--A-F E--CD. D--F-A B--A.. G-FE-D A--F-E G--E-F E--D.. D----- .",-12,1.)
    s.line("clarinet",". ....IA . ...D-E B--AGF A----. G----. . E-D... .",0,.59)
    s.line("piano",".....A c--A.. ...Fd. c--B-A ...DE. . B--AGF E---.D . D----.",12,.70)
    s.arpeggio("piano","q..rq..ssq",.68)
    s.arpeggio("harp","ohh..hh.oo",.77)
    s.sustain("violin","..333.22..",.44,12)
    s.sustain("viola","..2322.2..",.39)
    s.bell(75.25,74,.25)
    s.bell(78.75,81,.23)

    # Sand in the mouth. A windmill has borrowed a whole afternoon
    # to come and find one of its own blades. A clarinet canon runs late.
    s.section(108,"D G DF E As A Bm F# Bm E Em Cm A7 As",
              [1.16,1.,.95,.91,.93,1.1, .99,.95,.92,.91,.96,.94,1.,1.21],
              [.59,.54,.62,.61,.59,.51,.66,.63,.7,.73,.74,.74,.68,.61])
    s.line("clarinet","F.D.EF G-Bd.. A.F.GA B-K.E. D.E.FG A-.... B-cd.F c-Y.F. D.E.FA K.B..K B-AGFE E-CD.E F-ED-C D-----",0,.84)
    s.line("bassoon","..D..I D---.D . ...EK. A--G.F E-C... B-FA.B c-FE.. B-AF.D E---K. G---B. Y-CE-G E..H.C I--...",-12,.77)
    s.line("flute",". F.D.EF G-Bd.. B---.. ..A..E C--... . ...FY. A-F.D. E--B.. ..B.AG . .E.C.D E----.",12,.49,legato=.78)
    s.arpeggio("pizz","cdedc.eddecdc.",.75,12)
    s.arpeggio("spic","aaaaaaabababaa",.72,12)
    s.arpeggio("pluck","a.a.b.a.b.a.a.",.76)
    s.arpeggio("marimba","...c.e..c.e.e.",.4)
    s.arpeggio("piano","...q.s..q..rps",.69)
    s.sustain("viola","......2.332233",.47)
    s.sustain("violin",".........23332",.51,12)
    s.sound(12, 3, 45, 2.7,.34,"timp")
    s.sound(13, 3.12, 45, 2.6,.31,"timp")
    s.sound(13, 5.04, 45, .87,.29,"timp")
    s.bell(83.92,78,.24)

    # The missing sail comes into view. The melody and the turning shaft
    # rejoin for one revolution, then take progressively longer breaths.
    s.section(129, "D6 AC Bm Fm G9 DF Em As",
              [.96,.9,.89,.91,.97,1.06,1.13,1.31],
              [.75,.78,.83,.78,.71,.63,.58,.43])
    s.line("violin","D--A-F E-DC-H D--F-A c-BAGF G--B-A A---.F G--E.. E--D--",12,.84,legato=1.03)
    s.line("horn","F--D-- C----. . E-A--- D----. . E----. .",0,.63)
    s.line("flute","..d.AF E-..Ac d-cB-A A--FE. d--B.. ...A.. B--E.. .",12,.61)
    s.line("cello","D--I-D E--I-C D---.I I--F.D E-DF-H D--E-F G----. I----.",-12,.81)
    s.arpeggio("harp","gghghh.o",.72,12)
    s.arpeggio("piano","prpqpqrs",.73)
    s.sustain("viola","23333232",.58)
    s.sustain("trem","...2....",.27,12)
    s.sound(0,0,38,2,.52,"timp")
    s.sound(0,.07,60,.44,.17,"crash")
    s.bell(109.1,74,.4)
    s.bell(116.72,74,.33)
    s.bell(119.51,81,.3)
    s.bell(125.04,78,.255)

    # Sunset. The falling rain figure remembers its older, minor answer.
    s.section(143,"G9 Gm D F# Bm Em", [1.16,.9,.89,.92,1.,1.13],
              [.49,.51,.56,.53,.47,.57])
    s.line("piano","B--A-F G--L-E F-ED-- C-.HI. D--.FE E---..",12,.79)
    s.line("clarinet","D---.E D--Y-- A---F. . F---.. E-DH--",0,.56)
    s.arpeggio("piano","rqhqpq",.91)
    s.sustain("cello","112121",.57)
    s.sustain("viola","2...32",.46,0)
    s.arpeggio("harp",".o..oh",.63,12)
    s.line("violin",". . . . D--EF- G-A-B-",12,.52)

    # A wave replaces the beach. On the missing fourth card even the
    # horns sing the first two notes of the bell tune, in augmentation.
    s.section(158,"C GB Bb As D2 D6", [1.02,.93,.96,1.07,.99,1.12],
              [.71,.74,.86,.9,.85,.57])
    s.line('violin','e--dcB A--B-d L--AYd e---.d d----- A----.',0,.97,legato=1.)
    s.line('flute','G-Ed.. B--G-. A-LD-- B--A-E F--A-- B--A..',12,.68)
    s.line('oboe','X----. D--G-F D----. E-DD-- F----. D---..',0,.63)
    s.line('horn','G---.E D--H-- L----. E---.. D----- A----.',0,.68)
    s.line('cello','X-EG-X H---JD D-LY-L G--E-D D----I D-----',-12,.82)
    s.sustain("viola","332332",.71)
    s.sustain("trem","2233..",.49,12)
    s.arpeggio('harp','ghggho',.76,12)
    s.arpeggio('piano','hqrhps',.95)
    for i, pitch in enumerate((36,35,34,33,38)):
        s.sound(i, .02,pitch+12,4.6,.46,'trombone')
    for i in range(3):
        s.sound(i,.06,(36,35,34)[i],1.34,.44,'timp')
    for j, v in enumerate((.43,.12,.18,.16,.25,.22,.26,.29,.31,.34,.37,.43)):
        s.sound(3,j/2,45,.42,v,"timp")
    s.sound(4,0,38,2.91,.64,'timp')
    s.sound(4,.08,59,1.33,.22,'crash')
    s.bell(153.23,74,.51)

    # A tiny bell and a knock are performed by the props, so there is
    # no percussion in this gap. A low string continues under the silence.
    s.section(169,"GD DA A6",[.91,1.3,.9],[.48,.38,.46])
    s.line('piano','B--A-- F---.. .....E',0,.84)
    s.arpeggio('harp','o..',.68)
    s.sustain('cello','212',.38)
    s.sustain('viola','33.',.3,0,0,.2,5.37)
    s.sound(1, .11, 38, 3.22,.48,"piano")
    s.sound(2, 3.13,49,2.7,.42,'piano')
    s.sound(2, 3.17,59,2.7,.56,'piano')

    # Home. The question passes from a single clarinet to the cello.
    s.section(187, "D6 DF G9 Em Bm GA", [1.06,.91,.97,.87,1.,1.12],
              [.54,.61,.65,.63,.58,.59])
    s.line('clarinet','D--I-H D--E-F G---.. . D--C-H E---.F',0,.9)
    s.line('cello','. . B--A-F G--E-D F--D-- E--I--',-12,.88)
    s.line('piano','F--E-- F-A--- B--A-D E---.D C--HI- D-....',12,.75)
    s.sustain('violin','...332',.36,12)
    s.sustain('viola','..232.',.4)
    s.arpeggio('harp','..oh.o',.59,12)
    s.arpeggio('piano','qroqpq',.79)

    # The sun has stayed up all day. A broad last phrase in the strings.
    # In the penultimate bar they stop counting at three.
    s.section(212,"D AC Bm G9 DF Gm7 DA As D6",
              [1.,.92,.91,.96,.94,1.12,1.01,1.19,1.36],
              [.68,.72,.77,.84,.85,.72,.59,.5,.41])
    s.line('violin','D--A-F E--DC- D-FABd B--A-G A--Dd- d-YG-E F--D-- E---.. D-----',12,.96,legato=1.)
    s.line('cello','F--D-- E--I-- D--F-- B--G-- A--D-- G--L-- F--..I D--C-- D-----',-12,.84)
    s.line('horn','A----. A--E-- F---.D D-EG-- F----. D----. . . .',0,.66)
    s.line('clarinet','...D-- C----. D----- B--G-D D--F-- D--Y-- A--F-- G--E-- D----.',0,.63)
    s.line('flute','. . ..DFA- d--B-- A----. G-E--- D----. . .',12,.63)
    s.sustain('viola','23232323.',.62)
    s.arpeggio('harp','ohgghh.o.',.67,12)
    s.arpeggio('piano','phhqhrpss',.82)
    s.sustain('trem','..222....',.29,12)
    for j, p in enumerate((38,37,35,31,42,43)):
        s.sound(j,.03,p,1.85,.56,'pluck')
    s.sound(3,.05,43,3.72,.52,'timp')
    s.sound(4,0,50,2.86,.34,'timp')
    s.line('piano','. . . . . . . ..ED.. D-----',12,.71)
    s.bell(209.15,86,.35)

    # Encore from the front row. Left hand stops. The piano remembers
    # four falling drops from the opening, and answers an octave lower.
    s.section(231,"G9 DA GA D6 D9", [1.09,.84,.9,.94,1.29], [.42,.51,.56,.52,.47])
    s.line("piano","....FE D--I-. G--E-D D--A-F E-D---",12,.9,legato=1.18)
    s.line("piano",". . ...D.H I--F-- D-----",0,.47)
    s.arpeggio("piano",".qsro",.84)
    s.line("cello",". . I----. F--E-- D----.",-12,.58)
    s.sound(4,1.89,38,4.46,.69,'piano')
    s.bell(227.98,74,.18)
    return s.complete(4.2)
