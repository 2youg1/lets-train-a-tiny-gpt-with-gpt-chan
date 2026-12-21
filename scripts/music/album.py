# SPDX-License-Identifier: MPL-2.0
"""Original themes, arrangements, keys, pacing and cues. See score.py."""

from score import Piece
from matinee import fourth_nap
from encore import wait_for_me, lanterns, ninth_crate

# The falling figure of the first raindrops, E – D – G – E, returns in
# 06, 09, 11 and 19. The last two bars are held back for the ending.
RAIN = "3---2-5- 3----21- A---1-3- 2----.G- 4---3-2- 3--5--1- 2-----1- G----..."
RAIN_H = "C9 G6/B Am9 Em7/G FM7 C/E Dm7 Gsus"
RAIN_R = ". ...G-1-- . .....A1B . ...G--A- F--A G-"


def title():
    s = Piece(0, 2, 59, 8, 0.56)
    s.theme("door", "C9 G/B Am7 FM7", "...G1235 2--1--G- 3--2 ....5-2-")
    s.theme("rain", RAIN_H, RAIN, RAIN_R, "piano")
    s.theme(
        "answer",
        "FM7 G/F Em7 Am7 Dm7 C/E F9 Gsus",
        "6---5-3- 2--35--- 7--56-5- 3---21-- 4--3--2- 3---5-1- A--1--G- 2----...",
    )
    s.theme("quiet", "Am7 Em/G FM7 C/E", "A---B-1- G--B--3- 1-..A-1- G--.")
    s.theme(
        "window",
        "FM7 G6 Em7 Am7 Dm7 Em7 FM7 G7",
        "6-5-3--5 2---56-- 7-6-5--3 6--5--3- 4-32--4- 5---3--2 1--23-54 2----.12",
    )
    s.theme("eve", "FM7 C/E Dm9 C9", "A---1-3- G-1- 2---1-G- 1---....")
    return s.form(
        ("door", "piano", "sparse", 0.62, 1, 0, 0.91),
        ("rain", "piano", "drops", 0.71),
        ("answer", "piano", "echo", 0.76),
        ("quiet", "piano", "petals", 0.58, 0, 0, 0.89),
        ("window", "piano", "rain diaphanous", 0.89, 0, 0, 1.04),
        ("rain", "piano", "drops reply", 0.70, 1),
        ("eve", "piano", "sparse", 0.54, 0, 0, 0.82),
    )


# The kettle. A six-pulse ostinato, answered late by a clarinet.
def rules():
    s = Piece(1, -2, 78, 6, 0.34)
    s.theme("kettle", "C6 G/B FM7 Gsus", "1.3.5. 7-5-2- 4-3-1- ..2-5-")
    s.theme(
        "post",
        "C9 Em7 F9 C/E Dm7 G7 C6 C7",
        "3--5.3 2-3-G- 1-4-6- 5---3. 4-2-1- B--G12 3--2-1 5---..",
        ". ..1-B- . ..G--1 A--F.. G-..B. . .",
        "clarinet",
    )
    s.theme("pots", "FM7 C/E Dm7 G6 Em7 Am7 Dm7 G7", "6--5-6 3--215 4.4-6- 5--2.. 3-57-5 6--3.. 2-34-3 2--G12")
    s.theme("steam", "Am7 Em7 F9 C/E Dm7 E7 Am7 Gsus", "6--3-1 5--2-3 4-3-1- G---.. A.1.2. 3-7-G#- A--1-3 2--.G.")
    s.theme("close", "FM7 G7 C6 C", "6-5-4- 2-17-5 3--2-- 1--...")
    return s.form(
        ("kettle", "marimba", "plucked", 0.65),
        ("post", "piano", "waltz", 0.77),
        ("pots", "clarinet", "pizz petals", 0.78),
        ("post", "piano", "valse reply", 0.80),
        ("steam", "oboe", "eddy silk", 0.74, 0, 0, 0.96),
        ("kettle", "pizz", "marimba", 0.69, 1),
        ("pots", "piano+flute", "plucked valse", 0.82, 0, 0, 1.04),
        ("post", "clarinet", "waltz glint", 0.65),
        ("close", "piano", "waltz", 0.61),
    )


# Two characters in 3/4, one always half a beat late.
def mischief():
    s = Piece(2, 3, 89, 6, 0.31, rubato=0.66)
    s.theme("shh", "Am E7 Am E7", "A..13. 2--B-. A.1.3. 2...B.")
    s.theme(
        "tail",
        "Am Am/G F9 E7 Am Dm7 E7 Am",
        "3.2.1. A--.13 4-3-2- B---.. 1.3.6. 4-.2.1 B--23- A--...",
        ". ...GA. . .3.B.. . ..A..G# . ..3-1-",
        "bassoon",
    )
    s.theme("tea", "C E7 Am C7 F C/E G7 C", "5-.3.1 7..56. 6-3-1- G-.1.3 4-6--5 3..1.1 2--B2- 1--...")
    s.theme("scales", "Dm7 G7 C6 FM7 Dm G7 C E7", "2-34.6 5.42.B 1-23-5 6---1. 2--4-6 7.56.5 3.21.G B--.G#.")
    s.theme("oops", "F9 E7 Am Am", "4..3-2 B--23- A....1 A.....")
    return s.form(
        ("shh", "bassoon", "steps", 0.73),
        ("tail", "clarinet", "pizz leggiero reply", 0.78),
        ("tea", "pizz", "valse plucked", 0.87),
        ("tail", "marimba", "pizz steps reply", 0.83, 1),
        ("scales", "piano", "jig shaker", 0.82),
        ("shh", "bassoon", "petals", 0.59, 0, 0, 0.78),
        ("tea", "clarinet", "pizz glint", 0.87, 0, 2, 1.02),
        ("scales", "marimba", "jig valse", 0.77, 1),
        ("tail", "piano", "pizz steps reply", 0.8),
        ("oops", "bassoon", "waltz", 0.65, 0, 0, 0.88),
    )


# Slow 4/4. The high notes enter on a different beat from the lower voice.
def northern_sky():
    s = Piece(3, -3, 56, 8, 0.68)
    s.theme("embers", "Am9 FM7 C9 G6", "....3-7- 6--.1-3- ...5--32 G----...")
    s.theme(
        "envelope",
        "Am9 FM7 C9 G6 Am9 FM7 C9 E7",
        "3---7--6 5---3--- ...2-3-5 2--.G--B 1---7-6- 6---..5- 3----2-- B------.",
        ". A--1 ...G---1 . ..3--1-- . G---1--2 .",
        "piano",
    )
    s.theme(
        "sail",
        "Dm7 Am/C G/B C F9 G/F Em7 Am",
        "4---6--- 3--1---2 5-----2- 3---1-.. 1--2-3-6 5---2-7- 3---2-5- 6-------",
    )
    s.theme(
        "sea", "FM7 C/E Dm7 Am/C Gsus G7 C9 C9", "3---6-5- 5-3-2-.. 4---2-1- A---1-3- 1--2-5-- 4--.2--B 1---.... ."
    )
    return s.form(
        ("embers", "piano", "petals", 0.59, 1),
        ("envelope", "flute", "stars foundation reply", 0.65),
        ("sail", "piano", "calm diaphanous", 0.75, 1),
        ("embers", "glock", "lace", 0.29, 1, 0, 0.93),
        ("envelope", "clarinet+violin", "drops glint reply", 0.78),
        ("sail", "violin+flute", "lace wings silk", 0.81, 0, 0, 1.04),
        ("sea", "piano", "sparse", 0.59, 0, 0, 0.91),
    )


# Paired hands on a warm cup. The kettle figure peeks through in the third phrase.
def teacup():
    s = Piece(4, 1, 68, 8, 0.39)
    s.theme("breath", "F9 G/F Em7 Am7", "..1-23-- 2--.G--B 3-5-3-2- 1--.A--G")
    s.theme(
        "palms",
        "FM7 G6 Em7 Am7 Dm7 G7 C9 C7",
        "1-2-3-6- 5---2--B 3--5-7-5 6---..3- 4---3-1- 2--4-2-- 1----G-- B~---G--.",
        ". ...B--2- . ..A-1-.. A-1-..G- . . ..3-2-1-",
        "clarinet",
    )
    s.theme(
        "steam",
        "FM7 C/E Dm9 Am/C FM7 G6 Em7 Am",
        "6---3-4- 5--2-1-- 4---3-2- 1----G-- A--1--3- 2--G--1- B--G--B- 1---..3-",
    )
    s.theme(
        "smiling",
        "Dm7 Em7 FM7 G6 Am Dm7 F9 G7",
        "4--6-5-4 3---5--7 6----5-3 2--.5--7 c---6--5 4---2-4- 6-5-4-1- 2----...",
    )
    s.theme("cup", "F9 G6 C9 C", "..1-23-- 2---G--B 1---3-2- 1--.")
    return s.form(
        ("breath", "piano", "sparse", 0.6),
        ("palms", "piano", "rain", 0.71),
        ("steam", "clarinet", "drops silk", 0.68),
        ("palms", "piano", "lace reply", 0.73, 1),
        ("smiling", "violin", "quartet broken", 0.83),
        ("steam", "piano+oboe", "echo", 0.78),
        ("palms", "piano", "drops reply", 0.68),
        ("cup", "piano", "calm", 0.54, 0, 0, 0.83),
    )


# Five beats, grouped 3+3+2+2. The marimba keeps an eye on the console.
def paper():
    s = Piece(5, 0, 98, 10, 0.32, rubato=0.47)
    s.theme("dots", "C2 Em7 FM7 G6", "G..1..2.5. 3..B..G... A..1..3.6. 5..2....B.")
    s.theme(
        "grid",
        "C9 Em/B Am7 F9 Dm7 C/E F9 Gsus",
        "3--5--2-1- B--3--5--- 6--3--1-3- 4---..1-3- 2--4--6-4- 3--1--G--- A--1--3-4- 2--G--....",
        ". B..G..B... . A...1--... F--A..1... . . G...B--...",
        "piano",
    )
    s.theme(
        "spiral",
        "Am9 Em7 FM7 C9 Am9 Em7 FM7 G6",
        "6-3--6-7-c 7--5--2--- 4-1--4-5-6 5--3--2--- 3--6--c-7- 5--7--3--- 6--4--3-1- 2----..G12",
    )
    s.theme(
        "fold",
        "Dm7 Am/C G/B C9 Dm9 Am/C F9 G6",
        "6--4---2-- 3--1---A-- B--2--3-5- 3----..... F--1--2-4- 3--1---A-- A--1--3-4- 5----2----",
    )
    s.theme("done", "FM7 G6 C9 C9", "A..1..3.4. 5..2..B... 1..3..G... 1---......")
    return s.form(
        ("dots", "marimba", "plucked", 0.68, 1),
        ("grid", "piano", "marimba", 0.72),
        ("spiral", "clarinet", "pizz stars", 0.7),
        ("fold", "harp", "marimba foundation", 0.72, 1),
        ("dots", "piano", "jig", 0.71, 1),
        ("grid", "flute", "marimba silk reply", 0.73, 0, 2),
        ("spiral", "piano", "rain plucked glint", 0.8, 0, 2),
        ("grid", "marimba", "waltz reply", 0.65, 1),
        ("done", "piano", "echo", 0.62),
    )


# A long melodic line that starts a bar after a confession goes unanswered.
def unspoken():
    s = Piece(6, -1, 58, 8, 0.53)
    s.theme("quiet", "FM7 Em7 Dm7 Gsus", ". ...G-1-3 2--A-1-- G----...")
    s.theme(
        "hesitate",
        "C9 G6/B Am7 Em7/G FM7 C/E Dm7 G7",
        "3--2--5- 3---2-1- A----1-3 2---..G- 1--2-3-6 5-3-1--G A-1-2-4- 2----...",
        "G---B-1- . . B--G--B- A--1---. . F-1--A-- G--B----",
        "cello",
    )
    s.theme(
        "ask",
        "FM7 G/F Em7 Am7 Dm7 Em7 FM7 G7",
        "6--5---3 2--3-5-- 7---5-3- 6---..3- 4---6-c- 7--5--7- 6-5-3-1- 2-------",
    )
    s.theme(
        "hand",
        "Am G6 F9 Em7 Dm9 Am/C Dm7 Gsus",
        "c---7--6 7-5-2-.. 6---5-4- 3---2-5- 4-----3- 3--1-G-- A--1--2- G--...",
    )
    s.theme("yes", "FM7 G6 Em7 Am7 Dm7 G7 C9 C", "6---5-3- 2--3--5- 7--56-5- 3---21-- 4----32- 2--G--B- 1------- .")
    return s.form(
        ("quiet", "piano", "sparse", 0.56),
        ("hesitate", "piano", "echo", 0.71),
        ("ask", "cello", "drops glint", 0.78, -1),
        ("hand", "piano", "silk eddy", 0.80),
        ("ask", "violin+piano", "quartet triplet", 0.86, 0, 0, 1.06),
        ("hesitate", "flute", "lace reply", 0.74, 0, 0, 0.97),
        ("yes", "piano", "sparse", 0.58, 0, 0, 0.85),
    )


DRAGON = "1---5--6 5---3--- 4--56-c- 7--.5-7- c---7-5- 6---5-3- 4--32-1- 2----..."
DRAGON_H = "C9 Em7 FM7 G6 Am7 Em/G F9 Gsus"
DRAGON_R = "G--1--3- . A-----1- 2---..3- 3---1--- . A---1-3- G----B--"


def sea():
    s = Piece(7, 2, 83, 8, 0.54, rubato=0.87)
    s.theme("bow", "C5 C5 FM7 Gsus", "1-..5--- . 4---6--- 5---2-..")
    s.theme("dragon", DRAGON_H, DRAGON, DRAGON_R, "cello")
    s.theme(
        "gale",
        "Am F9 C/E G6 Dm7 Am/C F9 G7",
        "6--7c--5 6---4--- 3---5--6 7--5--2- 4-32--4- 3---1-3- 6-5-4-1- 2-----5-",
        "3---1--- A---1--- . G-2-5--- A---2--- 1---A--- F---A--- G---2---",
        "horn",
    )
    s.theme(
        "blue",
        "FM7 G/F Em7 Am7 Dm7 C/E F9 Gsus",
        "1--23-6- 5----2-3 7---5-3- 6-----.. 4---6--5 3----2-1 A--1-3-4 5----...",
    )
    s.theme("ebb", "Am9 FM7 C9 G6", "3---7-6- 6---5-4- 3---2-1- G-2-")
    s.theme(
        "clouds",
        "Am7 F9 G6 C/E Dm7 Am/C FM7 G7",
        "c---6--- 4--56-c- d---7--- 5--67-c- 6---4--5 3----1-2 4-5-6-c- 7-----5-",
    )
    s.theme(
        "shore",
        "F9 G/F C/E Am7 Dm7 G7 C9 C5",
        "6---c-6- 5---2-5- 3---5-7- c------- 6---4-6- 7---5--- c------- ----....",
    )
    return s.form(
        ("bow", "horn", "foundation", 0.69),
        ("dragon", "horn", "quartet lace reply", 0.81),
        ("gale", "violin", "staccato silk reply drum", 0.85),
        ("blue", "oboe+violin", "quartet rain wings", 0.78),
        ("dragon", "violin+horn", "strings brass triplet drum soaring", 0.96),
        ("ebb", "piano", "petals", 0.59, 1, 0, 0.80),
        ("blue", "violin+flute", "quartet lace glint reply", 0.81),
        ("clouds", "horn+violin", "strings staccato boom wings", 0.95, 0, 2, 1.04),
        ("dragon", "violin+trumpet", "strings brass race boom soaring", 1.0, 0, 2),
        ("shore", "horn+violin", "quartet brass lace drum", 0.85, 0, 2, 0.89),
    )


# Seven eighths. An omitted step in the pattern gradually becomes impossible
# to ignore. It returns in the accelerated middle section of the last race.
CLOCK_H = "Am Am/G F9 E7 Dm7 Am/C E7 Am"
CLOCK = "A-A-3-2 1--G--. F-F-1-A G#--B--. 2--3-4- 3--1-A- B---G#-- A---..."


def margin():
    s = Piece(8, -2, 88, 7, 0.47, rubato=0.49)
    s.theme("fault", "Am Am/G F9 E7", "A..A... G..G... F..F... E.....G#")
    s.theme("clock", CLOCK_H, CLOCK, ". 3---2-- . B--3--- A--2--- . 3--B--- .", "oboe")
    s.theme(
        "memory", "Dm7 Am/C Dm E7 Am G6 F9 E7", "4---2-1 3--A--. 4--2--4 3--B--. 6--7-c- 7--5--. 6--4-3- 3---..."
    )
    s.theme("edge", "FM7 G6 Em7 Am Dm F9 E7 E7", "6-5-43- 2--5--. 3-2-B3- A---.13 4--63-4 1-.A--1 B--3-2- B--G#--.")
    s.theme(
        "dark", "Am G6 F9 E7 Dm7 Am/C E7 Am", "3--.A-- 2--.G-- 1--.F-- B--.E-- A--.F-- 1--.E-- B---G#-- A--...."
    )
    return s.form(
        ("fault", "piano", "shiver", 0.66),
        ("clock", "cello", "motor", 0.71),
        ("memory", "clarinet", "marimba foundation", 0.7),
        ("clock", "piano", "staccato reply suspense", 0.78),
        ("edge", "horn", "silk race drum", 0.83),
        ("fault", "bassoon", "plucked", 0.59),
        ("dark", "oboe", "hush drops", 0.69, 0, 0, 0.87),
        ("memory", "violin", "shiver motor boom", 0.84),
        ("clock", "trombone", "strings staccato reply march", 0.91),
        ("edge", "violin+horn", "brass race boom", 0.89),
        ("dark", "piano", "foundation sparse", 0.61, 0, 0, 0.79),
    )


def departure():
    s = Piece(9, 0, 58, 6, 0.58)
    s.theme("here", "Am9 FM7 C9 G6", "3---2- 5-3--- 2---1- G---..")
    s.theme(
        "platform",
        "F9 C/E Dm7 Am/C G/B C9 FM7 Gsus",
        "1--3-6 5--3-- 4---2- 3-1--- B-1-2- 3---5- 1---.. 2-----",
        "A----. G--E-- F----. A---.. G--B-- . A----- G---..",
        "cello",
    )
    s.theme("name", "Am7 G6 FM7 C/E Dm7 Am/C Dm7 E7", "6----7 5--2-3 4---6- 3----- 2-1-2- 3-1-A- F--A1- B-----")
    s.theme("far", "FM7 G/F Em7 Am7 FM7 G6 C9 C7", "6---c- 7-5--- 7--5-3 6----. 4-3-1- 2-5-4- 3--2-- 1---..")
    s.theme("away", "FM7 G6 C9 C9", "..1-3- 2--G-- 1----- .")
    return s.form(
        ("here", "piano", "sparse", 0.62, 1),
        ("platform", "piano", "eddy", 0.66),
        ("name", "cello", "petals", 0.73, -1),
        ("here", "piano", "waltz diaphanous", 0.64),
        ("far", "oboe+piano", "waltz silk", 0.77),
        ("name", "violin", "quartet lace", 0.78),
        ("platform", "piano", "drops reply", 0.66, 1, 0, 0.96),
        ("away", "piano", "sparse", 0.51, 0, 0, 0.78),
    )


SPRINT_H = "Am7 FM7 G6 Em7 Am7 F9 Dm7 E7"
SPRINT = "3--3-567 6---4-1- 2--2-345 3---B--3 6--6-7c7 6---4-1- 2--34-2- 3--.B--."


def sprint():
    s = Piece(10, 1, 133, 8, 0.41, rubato=0.34)
    s.theme("start", "Am F9 Dm E7", "A.A.A.13 4--3-1-A 2.2.2.4. 3--2-B-.")
    s.theme(
        "dash", SPRINT_H, SPRINT, "A--.1--- F--A--1- G----.2- B--3---- A---3--- F--4---- 2---A--- B--G#----", "horn"
    )
    s.theme(
        "tick",
        "F9 G6 Am7 Em/G F9 G7 C9 C/E",
        "4--5-656 5-2-2--- 3--5-676 5-3-3--- 4--5-6-c 7-6-5-2- 3--.G123 5----...",
    )
    s.theme(
        "air",
        "Dm9 Am/C C9 G/B Dm7 Am/C FM7 G7",
        "6---4--2 3---1--- 5---3--1 2------- 4---2--4 3---1--3 6--5-4-1 2----...",
    )
    s.theme(
        "catch",
        "Am7 G/B C9 Dm9 Em7 FM7 Gsus G7",
        "A.13A.13 B.25B.25 1.351.35 2.462.46 3.573.57 4.6c4.6c 5--6-5-2 4--2-B--",
    )
    s.theme(
        "lift",
        "F9 G6 Em7 Am7 Dm9 Em7 F9 G7",
        "6---c--6 7--5-2-- 5-6-7--5 c--7-6-- 4--56--4 5--67--5 6-c-6-5- 5-2-2---",
    )
    s.theme("finish", "F9 G6 C9 C5", "6---4-6- 7---5--7 c------- ----....")
    return s.form(
        ("start", "marimba", "motor", 0.70),
        ("dash", "piano", "staccato plucked", 0.81),
        ("tick", "violin", "quartet rain drum", 0.86),
        ("catch", "piano", "shaker staccato", 0.78),
        ("dash", "violin", "brass reply race boom", 0.91),
        ("lift", "horn+violin", "quartet staccato march", 0.96),
        ("air", "flute", "stars silk", 0.69, 0, 0, 0.82),
        ("tick", "piano", "triplet foundation", 0.78),
        ("start", "cello", "motor steps", 0.73),
        ("catch", "piano+violin", "race shiver boom", 0.88),
        ("dash", "trumpet+violin", "brass reply staccato march", 0.98, 0, 2),
        ("lift", "horn+violin", "strings soaring race boom", 1.0, 0, 2),
        ("finish", "violin+horn", "strings brass drum", 0.94, 0, 2, 0.84),
    )


# Through-composed ending. The rain, the train and the dragon intervals come
# together; the final voice is the piano alone before the last cup cools.
def closing():
    s = Piece(11, 2, 67, 8, 0.52)
    s.theme("open", "C9 G/B Am7 FM7", "...G1235 2--1--G- 3--2 ....5-2-")
    s.theme("rain", RAIN_H, RAIN, RAIN_R, "clarinet")
    s.theme(
        "room",
        "FM7 G/F Em7 Am7 Dm7 C/E F9 Gsus",
        "1--23-6- 5----2-3 7---5-3- 6-----.. 4---6--5 3----2-1 A--1-3-4 5----...",
    )
    s.theme(
        "night",
        "Am9 FM7 C9 G6 Am7 Em/G FM7 G7",
        "3--7-6-- 5--3--1- ..2-3-5- 2--.G--B 1---7-6- 5---3-5- 6---c--6 7----...",
    )
    s.theme(
        "song",
        "C9 G/B Am7 Em7/G FM7 C/E Dm7 G7",
        "c---5--6 7--5---3 6---3-1- 5-----3- 4--3-4-6 5---3--1 2---1-4- 2----.5-",
        "3---1--- 2---B--- 1---A--- B---G--- A---F--- G---1--- A---F--- G--B--2-",
        "horn",
    )
    s.theme("dragon", DRAGON_H, DRAGON, DRAGON_R, "cello")
    s.theme(
        "midnight",
        "Am9 Em/G FM7 C/E Dm9 C/E FM7 G7",
        "3---2-5- 3----21- A---1-3- 1---..G- 4---3-2- 3--5--1- A--1-3-4 2----...",
    )
    s.theme(
        "sun",
        "FM7 G6 Em7 Am7 Dm7 Em7 F9 G7",
        "6---c-6- 7---5-2- 5-6-7--5 c--7-6-- 4--56--4 5--67--5 6-c-6-5- 5-2-2---",
    )
    s.theme("last", "FM7 C/E Dm9 G7 C9 C9", "A---1-3- G-1- 2---1-G- 2---G--B 1------- .")
    return s.form(
        ("open", "piano", "sparse", 0.59, 1, 0, 0.78),
        ("rain", "piano", "drops reply", 0.68),
        ("room", "oboe", "lace silk", 0.73),
        ("night", "flute", "rain quartet", 0.75),
        ("song", "violin", "quartet triplet reply", 0.88, 0, 0, 1.05),
        ("dragon", "horn+violin", "strings brass lace drum soaring", 0.95, 0, 0, 1.08),
        ("midnight", "piano", "petals", 0.64, 0, 0, 0.8),
        ("sun", "violin+oboe", "quartet triplet wings", 0.86),
        ("song", "trumpet+violin", "strings brass reply staccato drum", 1.0, 0, 2),
        ("dragon", "violin+flute", "soaring quartet brass boom lace", 0.97, 0, 2),
        ("rain", "piano", "silk echo", 0.75, 1, 0, 0.88),
        ("last", "piano", "sparse", 0.55, 0, 0, 0.71),
    )


# Tea ceremony. The open intervals give the flute a little more space.
def tea():
    s = Piece(12, 5, 54, 6, 0.49, rubato=1.3)
    s.theme("steam", "C2 G5 Am7 C/E", "G---.. . ...A-1 3---..")
    s.theme(
        "leaf",
        "C9 G5 Am7 C9 C6 G2 Am7 C9",
        "3-2--1 G---.. A-1-3- 2-1--- ..3-5- 2---.. 1-2-A- G---..",
        "...G-1 . A---.. . G-1-3- . A---1- ..G---",
        "harp",
    )
    s.theme("roll", "Am7 C9 G2 C9 Am7 C9 G5 C6", "6---5- 3--2-- 5-2--G 1----- .A-1-3 5--3-- 2---G- 1---..")
    s.theme("light", "C9 G2 Am7 C/E Dm7 Am/C G5 C2", "3-5--6 5---2- 3--1-2 G---.. A--12- 3---1- 2---5- 1-----")
    s.theme("settle", "Am7 G5 C9 C2", "3---1- 2--G-- 1----- .")
    return s.form(
        ("steam", "harp", "", 0.64),
        ("leaf", "piano", "petals", 0.65, 1),
        ("roll", "flute", "sparse", 0.6),
        ("steam", "glock", "sparse", 0.29, 2, 0, 0.88),
        ("light", "piano", "stars foundation", 0.7),
        ("roll", "harp", "echo diaphanous", 0.68, 1),
        ("leaf", "flute", "reply", 0.64),
        ("settle", "piano", "sparse", 0.51, 0, 0, 0.86),
    )


# Through the carriage window. A different accent on each bridge joint.
def coast():
    s = Piece(13, -1, 106, 8, 0.34, rubato=0.61)
    s.theme("sun", "C6 G/B Am7 F9", "1.3.5--3 2--B.2.5 6-3-1--A F---..G-")
    s.theme(
        "train",
        "C9 Em7 F9 G6 Em7 Am7 Dm7 G7",
        "3.3-5--6 7-5-3-2- 1-2-4-6- 5---..2- 3.3-5--7 6-5-3-1- 4--3.2.1 B---..G-",
        ". ..B-2-3- A---1--- . . ..A-1-3- F---A--- .",
        "clarinet",
    )
    s.theme(
        "spark",
        "FM7 G6 Em7 Am7 Dm7 C/E F9 G7",
        "6-4-6-5- 2.2-5-2- 3--5--7- c-6-6-.. 4-2-4-3- 1.1-3-5- 6--5-4-1 2-----..",
    )
    s.theme(
        "shore",
        "C9 F9 Em7 Am7 Dm7 Am/C G/B G7",
        "c---5--3 6---4--- 5-3-2--5 6---3-.. 2--3--4- 3---1--- B--2-3-5 4-2-B-..",
    )
    s.theme(
        "bend",
        "Am7 Em7 F9 C/E Dm7 Em7 FM7 Gsus",
        "A.1.3-5- B.2.3-5- A-1-4-6- 5---3--- 2.4.6-4- 3.5.7-5- 6-4-3-1- 2-------",
    )
    s.theme("stop", "F9 G7 C6 C", "6--5.4.1 2--B.2.5 3---2--- 1---....")
    return s.form(
        ("sun", "piano", "plucked shaker", 0.72),
        ("train", "piano", "jig marimba reply", 0.77),
        ("spark", "flute", "valse plucked", 0.76),
        ("shore", "violin", "quartet broken", 0.78),
        ("train", "clarinet", "waltz shaker", 0.74),
        ("bend", "piano", "stars foundation glint", 0.77, 1, 0, 0.93),
        ("sun", "marimba", "pizz", 0.67),
        ("spark", "piano+oboe", "hush rain shaker", 0.8),
        ("train", "violin", "quartet staccato reply", 0.85, 0, 2),
        ("shore", "piano", "pizz drops", 0.73, 0, 2),
        ("stop", "clarinet", "waltz", 0.64, 0, 2, 0.9),
    )


# A low-register variant of the dragon's ascent over a pedal. Mixolydian colour.
def rings():
    s = Piece(14, 0, 58, 8, 0.66, rubato=1.16)
    s.theme("stone", "C5 C5 Bb/C F/C", "1-----G- 1-----.. B~----1-- F---A---")
    s.theme(
        "name",
        "C5 G/C Bb/C F/C Am7 Em7 F9 Gsus",
        "1---5--6 5---2--- 4--56-B~1 4---3-1- A------- B---G--- A---1--- 2----...",
        "G---1--- G------. F---B~--- . A---1--- G------. F---A--- G---2---",
        "cello",
    )
    s.theme(
        "dusk",
        "Dm Am/C Bb F/A Gm Dm/F E7 Am",
        "6--5--4- 3---1--- 2-----F- A---1--- 2---4-2- A---F--- G#--B--3- 1----...",
    )
    s.theme(
        "echo",
        "FM7 C/E Dm7 Am/C Bb F/A Gsus G7",
        "3------- 5---3--- 4--3--2- 1----A-- B~--1--2- 4---1--- 5------- 2---..G-",
    )
    s.theme("dust", "F/C G/C C5 C5", "1---4--- 2---G--- 1------- .")
    return s.form(
        ("stone", "bassoon", "foundation", 0.69),
        ("name", "horn", "hush petals reply", 0.78),
        ("dusk", "oboe", "quartet shiver", 0.75),
        ("echo", "piano", "stars diaphanous", 0.64, 1),
        ("name", "horn+violin", "brass quartet drum reply", 0.94),
        ("dusk", "violin", "soaring silk lace", 0.79),
        ("dust", "piano", "calm", 0.58, 0, 0, 0.80),
    )


# Four-bar postcards built around rests. Two voices rarely meet on the beat.
def crossed():
    s = Piece(15, 3, 51, 6, 0.48, rubato=1.27)
    s.theme("letter", "Am9 Em/G F9 C/E", "..A-B- 3---.. ...A1- G---..")
    s.theme(
        "sideA",
        "Dm7 Am/C G/B C9 FM7 C/E Dm7 E7",
        "2---1- A----- ...B2- 3---.. 1---A- G----- F-1-2- B---..",
        "..A--- ....1- G--2-- ....5- . ..G-1- . G#--B--",
        "harp",
    )
    s.theme("sideB", "Am7 FM7 Em7 Dm7 G6 Am7 Dm7 E7", "...3-6 6---4- 5---3- 2----- .2-5-- 3---1- A--1-2 B---..")
    s.theme("tear", "FM7 G/F Em7 Am7 Dm7 Am/C E7 Am", "6---c- 7---5- 3---7- 6----- 4-3-2- 1---A- B---G#- A-----")
    s.theme("post", "Dm7 E7 Am9 Am9", "..A-1- B---G#- A----- .")
    return s.form(
        ("letter", "piano", "sparse", 0.58, 1),
        ("sideA", "piano", "petals", 0.61),
        ("sideB", "clarinet", "echo", 0.66),
        ("letter", "harp", "calm", 0.54, 1),
        ("tear", "piano", "eddy silk", 0.78),
        ("sideA", "piano", "sparse reply", 0.59, 1),
        ("post", "piano", "sparse", 0.52, 0, 0, 0.72),
    )


# The last train has long passed. An exposed bassoon fades into a distant
# response high above the low strings.
def mist():
    s = Piece(16, 2, 51, 8, 0.66, rubato=1.23)
    s.theme("mist", "Dm Dm/C Bb Asus", "F------- . F---2--- A---....")
    s.theme(
        "horn",
        "Dm Am/C Bb F/A Gm7 Dm/F E7 Asus",
        "2------- A---1--- B~--1-2-- 1------- G---A-B~- A---F--- E----G#-- A----...",
        "....4--- . ....2--- . 2---.... . B------- .",
        "clarinet",
    )
    s.theme(
        "lantern",
        "F9 Gm7 Am7 Dm7 Bb Gm7 Asus A7",
        "1-----.. 2---4--- 3--5--3- 4------- 2----B~-1 2---4--- 3---2--- 1#-----..",
    )
    s.theme(
        "lights",
        "Dm9 Bb F/A Am Gm7 Dm/F E7 Am",
        "4-----6- 4---2--- 1----A-- G--A---- B~---2--- A---F--- B---G#--- A----...",
    )
    s.theme("door", "Gm7 A7 Dm9 Dm9", "2---B~--- 1#---A--- 2------- .")
    return s.form(
        ("mist", "bassoon", "foundation", 0.62),
        ("horn", "cello", "hush reply", 0.71),
        ("lantern", "piano", "petals diaphanous", 0.66, 1),
        ("lights", "oboe", "silk echo", 0.75),
        ("horn", "bassoon", "quartet reply", 0.72),
        ("door", "piano", "sparse", 0.58, 0, 0, 0.72),
    )


def atlas():
    s = Piece(17, -3, 87, 8, 0.50, rubato=0.82)
    s.theme("pin", "FM7 G/F Em7 Am7", "..1-3-6- 5---2-.. ..B-3-5- 6---1-..")
    s.theme(
        "paper",
        "FM7 G6 C/E Am7 Dm7 G6 C9 C7",
        "1--3--6- 5--2--5- 3--1--G- A---..1- 2-3-4-6- 5---2-7- 5-3-2-1- 3-----..",
        ". G--B-2-- . A--1-3-- F---A--- . . .",
        "clarinet",
    )
    s.theme(
        "ink",
        "Am9 C/G FM7 G6 Am7 Em/G F9 Gsus",
        "3..6--7- c--7--5- 6--5--3- 2-----.. 6--7-c-- 7--5-3-- 4-3-1-A- G-1-2---",
    )
    s.theme(
        "fold",
        "Dm9 C/E FM7 G6 C9 Am7 FM7 G7",
        "2---4--6 5-3-1--- A--1-3-6 5---2--- 3--5-7-c 6---3--- 1--3-6-4 2----...",
    )
    s.theme(
        "sphere",
        "C9 G6/B Am7 Em7/G F9 Em7 Dm7 G7",
        "c---5--- 7---2--5 6--3--1- 5-----.. 4--3--4- 5--3--7- 6-4-2-4- 2---.G12",
    )
    s.theme("home", "FM7 G6 C9 C", "6--5--3- 2---5--- 3---2--- 1---....")
    return s.form(
        ("pin", "piano", "stars", 0.69),
        ("paper", "flute", "marimba reply foundation", 0.71),
        ("ink", "piano", "triplet silk", 0.75),
        ("fold", "clarinet", "valse glint plucked", 0.70),
        ("pin", "harp", "sparse", 0.66, 1),
        ("sphere", "oboe+violin", "quartet lace wings", 0.81),
        ("ink", "piano", "rain foundation glint", 0.74, 0, 2),
        ("fold", "violin+flute", "strings staccato drum", 0.86, 0, 2),
        ("paper", "piano", "stars reply", 0.7, 1),
        ("home", "piano", "calm", 0.6, 0, 0, 0.82),
    )


def dawning():
    s = Piece(18, 0, 104, 8, 0.55, rubato=0.68)
    s.theme("ignite", "A5 F9 Dm E7", "A---3--- 1------- 2---4--- 3---B---")
    s.theme(
        "dash", SPRINT_H, SPRINT, "A--.1--- F--A--1- G----.2- B--3---- A---3--- F--4---- 2---A--- B--G#----", "horn"
    )
    s.theme("shadow", CLOCK_H, CLOCK, ". 3---2-- . B--3--- A--2--- . 3--B--- .", "oboe")
    s.theme(
        "wings",
        "Am7 F9 C9 G6 Dm9 C/E FM7 G7",
        "6---7--c 6---4-1- 5---3--- 2----.5- 6---c--- 7-5-3-5- 6-5-3-4- 2-----..",
    )
    s.theme("dragon", DRAGON_H, DRAGON, DRAGON_R, "cello")
    s.theme(
        "doubt",
        "Am9 Em7 FM7 C/E Dm7 Am/C FM7 Gsus",
        "3---2-5- 3----2-1 A---1-3- G---..1- 2---4--- 3---1--- A--1-3-4 2-----..",
    )
    s.theme(
        "count",
        "Am7 G/B C9 Dm7 Em7 FM7 Gsus G7",
        "A.13A.13 B.25B.25 1.351.35 2.462.46 3.573.57 4.6c4.6c 5--6-5-2 4--2-B--",
    )
    s.theme(
        "flight",
        "C9 G6/B Am7 Em/G F9 C/E Dm7 G7",
        "c---7--5 2--5-7-- 6---c--- 7---5-3- 6---4--6 5---3-5- 4-2-4-6- 7-----5-",
        "1---3--- 2------- 3---1--- B--3---- 1---A--- G---1--- A---F--- G---2---",
        "horn",
    )
    s.theme(
        "rising",
        "FM7 G6 Em7 Am7 Dm7 Em7 F9 G7",
        "4---5-6- 7---2--- 3--5-7-- c------- 6---4-6- 7---5-7- c-6-4-6- 5---2-5-",
    )
    s.theme("air", "F9 G6 C9 C5", "6---4-6- 7---5--7 c------- ----....")
    return s.form(
        ("ignite", "trombone", "shiver drum", 0.69, 0, 0, 0.72),
        ("shadow", "cello", "motor suspense", 0.75),
        ("dash", "piano", "staccato shaker reply", 0.77),
        ("wings", "violin", "quartet lace boom", 0.86),
        ("shadow", "horn", "strings race reply march", 0.91, 0, 0, 1.07),
        ("dash", "trumpet+violin", "brass race march wings", 1.0, 0, 0, 1.07),
        ("doubt", "piano", "sparse", 0.59, 1, 0, 0.60),
        ("dragon", "horn", "quartet lace reply", 0.80, 0, 0, 0.84),
        ("count", "piano", "shiver motor boom", 0.83),
        ("flight", "violin+trumpet", "strings reply staccato march wings", 0.96),
        ("rising", "horn+violin", "brass strings race drum", 0.98),
        ("flight", "violin+oboe", "quartet triplet reply wings", 0.83, 0, 2, 0.91),
        ("dragon", "violin+horn", "brass strings race march soaring", 1.0, 0, 2),
        ("air", "horn+violin", "strings brass drum", 0.87, 0, 2, 0.74),
    )


def seven():
    s = Piece(19, 2, 54, 8, 0.51, rubato=1.36)
    s.theme("seven", "C9 G6/B Am7 FM7", "3---2-5- 3----21- A---1-3- 1----...")
    s.theme("rain", RAIN_H, RAIN)
    s.theme(
        "open",
        "FM7 G/F Em7 Am7 Dm7 C/E FM7 G7",
        "1--3--6- 5---2--- 3---5-7- 6------- 4-3-2--4 3--1--G- A---1-3- 2----...",
    )
    s.theme("dragon", DRAGON_H, DRAGON)
    s.theme("last", "FM7 C/E Dm9 G7 C9 C9", "A---1-3- G-1- 2---1-G- 2---G--B 1------- .")
    return s.form(
        ("seven", "piano", "sparse", 0.58, 1),
        ("rain", "piano", "echo", 0.66),
        ("open", "piano", "rain", 0.77),
        ("dragon", "piano", "drops", 0.71),
        ("rain", "piano", "calm", 0.58, 1, 0, 0.94),
        ("last", "piano", "sparse", 0.52, 0, 0, 0.78),
    )


scores = [
    title,
    rules,
    mischief,
    northern_sky,
    teacup,
    paper,
    unspoken,
    sea,
    margin,
    departure,
    sprint,
    closing,
    tea,
    coast,
    rings,
    crossed,
    mist,
    atlas,
    dawning,
    seven,
    wait_for_me,
    lanterns,
    ninth_crate,
    fourth_nap,
]
