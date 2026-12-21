# SPDX-License-Identifier: MPL-2.0
"""The small sounds in the text. Pure synthesis, no library recordings.

Run after foley.py and scene_sounds.py. Each gesture has a separate seed so
changes to one gesture never change another. The few named pairs are beats in
the script. Don't turn them into a single repeating bell or generic click.
"""

import numpy as np
import foley
from foley import D, S, frames, time, noise, band, slow, waves, pan, wet, fade, ceramic, encode
from scene_sounds import rub, body, rap, mechanism, metal, wood, ring

def truck():
    # A pair of air horns, heard through a window two floors up. Both notes
    # lose a few Hz at the end of a press, then a short reflection off masonry.
    y = frames(2.48)
    for a, d, amp in [(.04, .182, 1.), (.435, .248, .91)]:
        t = time(d + .22)
        env = np.minimum(1, (t/.024)**1.8)*np.exp(-np.maximum(0, t-d)/.026)
        hs = [(1,.38), (2,1.), (3,.48), (4,.24), (5,.074), (6,.054)]
        note = np.zeros_like(t)
        for f, strength in [(398, 1), (497, .72)]:
            pitch = f * (1-.039*np.exp(-t/.013)-.009*t/d-.03*np.maximum(0,t-d))
            note += strength * sum(v*waves(n*pitch) for n,v in hs)
        signal = (note + .034*noise(d+.22, 320, 3120)[:,0])*env*amp
        pan(y, a, signal, -.22)
        pan(y, a+.097, signal*.18, .48)
        rub(y, a, 120, 790, .16, -.3, .004, .069)
    return wet(band(y, 150, 2450), 1.85, .68)

def keyring():
    y = frames(2.15)
    for j, (a,v) in enumerate([(.015,.22), (.055,.5), (.081,.35), (.145,.29), (.191,.19), (.26,.14)]):
        for n, f in enumerate([1620, 2328, 3489, 5930, 7811]):
            body(y,a,f*(1+.067*(j%2)),v/(n+1),-.38+.16*j,.101+.025*n,metal)
        rub(y, a, 2200, 9200, v, -.1, .001, .009)
    rub(y,.16,119,1489,.29,.13,.063,.09)
    return wet(y,.82,.32)

def bump():
    y = frames(1.22)
    rub(y,.056,160,930,1,.01,.0032,.019)
    body(y,.061,167,1.54,.03,.052,wood)
    body(y,.058,239,.48,-.07,.049,wood)
    rub(y,.031,1900,6900,.13,-.08,.021,.051)
    return wet(y,.59,.27)

def drop():
    # Very small drop falling into an almost empty porcelain bowl.
    y = frames(1.53)
    t = time(.125)
    pan(y,.06,waves(1210+1630*(1-np.exp(-t/.021)))*fade(t,0,.002,.019),.09)
    rub(y,.051,1310,9510,.28,-.1,.002,.007)
    body(y,.052,1447,.12,.12,.22,metal)
    return wet(y,1.1,.4)

def rim():
    y = frames(1.71)
    for t,f,v in [(.06,1437,.83),(.39,1443,.53)]:
        ceramic(y,t,f,v,.14)
        body(y,t,748,.31*v,.16,.19,metal)
    return wet(y,.87,.23)

def cupEcho():
    y = frames(3.7)
    ceramic(y,.026,1213,.61,-.35)
    body(y,.048,739.99,.51,-.25,.41,metal,.025)
    pan(y,.152, y.copy()[:,0]*.45, .54)
    pan(y,.348, y.copy()[:,1]*.26, -.68)
    return wet(y,2.85,1.13)

def belowTwo():
    y = frames(2.46)
    for a,f in [(.14,95),(.452,99)]:
        rap(y,a,f,.9,.52)
    return wet(band(y,57,1470),1.84,.8)

def circuit():
    y = frames(2.97)
    t = time(2.97)
    f = 118*(1-.24*np.minimum(1,np.maximum(0,t-.3))**1.5)
    y += ((waves(f)+.25*waves(2.01*f)+.35*waves(3*f))*.24*fade(t,0,.081,.52))[:,None]
    y += noise(2.97, 111,1090)*(.32*fade(t,0,.052,.381))[:,None]
    mechanism(y,.055,.61,.27)
    return wet(y,1.27,.31)

def motors():
    # Nothing upstairs any more. Motors separated by a floor and six metres.
    length = 25
    t = time(length)
    y = noise(length, 40, 371)*(.42+.13*slow(t,5.8))[:,None]
    y += noise(length,300,982)*.19
    for f,vol,pos in [(92,.41,.35),(123,.62,-.41),(184,.29,.12),(278,.19,-.33)]:
        pan(y,0,vol*waves(f+.5*slow(t,4.9))*(.64+.24*slow(t,6.1)),pos)
    return wet(y,1.27,.3)

def wire():
    y = frames(3.42)
    t = time(3.42)
    y += noise(3.42,486,3220) * ((.71+.17*slow(t,.217)+.26*slow(t,1.02)) *
                              np.minimum(1,t/.14)*np.minimum(1,(t[-1]-t)/.47))[:,None]
    for _ in range(70):
        rub(y,rng.uniform(.02,3.1),650,3620,rng.uniform(.2,1.13),rng.uniform(-.42,.42),.001,.004)
    return y

def halfRing():
    # Only the first note and a little of the next one, a short decay.
    y = ring()[:int(.85*S)]
    t = time(.85)
    return y*np.exp(-np.maximum(0,t-.253)/.045)[:,None]

def phone():
    y = frames(1.15)
    for n,t in enumerate([.03,.15,.25,.365,.568]):
        body(y,t,710+(n%3)*113,.45,.36,.013,wood)
        rub(y,t,1124,5600,.31,.27,.0007,.0065)
    return wet(y,.37,.28)

def buzz():
    y = frames(1.01)
    t = time(.42)
    freq = 152+43*slow(t,.22,3.1)
    env = np.minimum(1,t/.052)*np.exp(-np.maximum(0,t-.213)/.041)
    pan(y,.02,(waves(freq)+.43*waves(2*freq)+.14*waves(3*freq))*env,.31)
    rub(y,.035,430,1200,.16,.25,.025,.113)
    return wet(y,.49,.24)

def smsMany():
    y = frames(1.72)
    for j,(a,f) in enumerate([(.023, 622),(.077,830),(.21,622),(.267,830),(.346,622),(.438,740),(.781,622),(.843,830)]):
        body(y,a,f,.32+.05*(j%2),-.24,.14,metal,.011)
    return wet(y,.63,.22)

def roller():
    y = frames(1.46)
    for a in [.038,.352]:
        rub(y,a,87,704,.53,.47,.069,.061)
        for n in range(4):
            body(y,a+n*.021,479+n*12,.24,.44,.016,wood)
        mechanism(y,a+.081,.64,.43)
    return wet(y,.69,.38)

def snap():
    y = frames(1.09)
    for n, (t, gain) in enumerate([(.027,.26),(.062,.58),(.067,1),(.091,.45),(.14,.27),(.219,.16)]):
        rub(y,t,1070,12100,gain,.34,.0007,.012)
        body(y,t,1240+n*57,gain*.71,.36,.017,wood)
    return wet(y,.34,.23)

def gatefall():
    # Fruit hits stone from uphill, followed by one firm impact on timber
    # and a metallic rattle from the loose lower catch.
    y = frames(2.48)
    for j, at in enumerate([.02,.09,.12,.16,.203,.255,.27,.327,.38,.457]):
        pos = .44 - .034*j
        rap(y,at,225+12*(j%3),.06+.027*j,pos)
        rub(y,at,373,1750,.084+j*.018,pos,.014,.035)
    rap(y,.522,98,1.47,-.07)
    body(y,.52,136,1.01,-.07,.21,wood)
    for at, v in [(.54,.27),(.594,.16),(.638,.21),(.79,.09)]:
        body(y,at,652,v,-.22,.12,metal)
        rub(y,at,660,5180,v*1.73,-.21,.001,.028)
    return wet(y,1.32,.46)

def spill(y, at, power, width, pos):
    rub(y,at,291,1700,power,pos,.012,.07)
    rub(y,at,1210,7190,power*.66,pos,.006,.052)
    for _ in range(35):
        p = pos+rng.uniform(-width,width)
        d = rng.gamma(2.9,.037)
        t = time(.11)
        f = rng.uniform(472,2932)*(1+.95*(1-np.exp(-t/.009)))
        v = power*rng.uniform(.038,.22)
        pan(y,at+d,waves(f)*fade(t,0,.001,.009)*v,p)
        rub(y,at+d,639,6210,v*1.3,p,.001,.007)

def faucet():
    y = frames(2.18)
    for t in [.037, .261]:
        rap(y,t,167,.35,.46)
        rub(y,t,340,2410,.73,.47,.018,.047)
        body(y,t,256,.23,.48,.073,metal)
    ceramic(y,.488,1768,.15,.04)
    rub(y,.45,1380,4800,.65,.13,.032,.18)
    spill(y,.479,1,.46,.06)
    return wet(y,.84,.27)

def splash():
    y = frames(1.61)
    rub(y,.006,456,4150,.63,.47,.113,.055)
    spill(y,.124,1.11,.91,0)
    return wet(y,.67,.24)

def plums():
    y = frames(3.36)
    # The first fruits strike a stretched umbrella. The last few rattle to a stop.
    for j in range(49):
        at = .06+rng.gamma(1.9,.28)
        pos = rng.uniform(-.89,.89)
        v = rng.uniform(.09,.53)
        for n in range(4):
            t = at+(1-.61**n)*.43
            body(y,t,rng.uniform(160,315),v*.62**n,pos,.06,wood)
            rub(y,t,430,3670,v*.49**n,pos,.0012,.019)
    rub(y,.009,1260,7312,.21,-.12,.057,.32)
    return wet(y,1.16,.34)

def chalk():
    y = frames(2.16)
    t = time(1.63)
    x = noise(1.63,1040,8790)[:,0]
    env = np.minimum(1,t/.045)*np.minimum(1,(t[-1]-t)/.13)
    x = (x+.17*waves(2490+95*slow(t,.237)))*env*(.19+.31*slow(t,.081)+.51*slow(t,.746))
    for i in range(16):
        j = i*len(t)//16
        pan(y,.06+j/S,x[j:(i+1)*len(t)//16],-.71+i*.092)
    body(y,.042,783,.83,-.71,.027,wood)
    return wet(y,.83,.29)

def tear():
    y = frames(1.65)
    for i in range(135):
        t = .047+.75*(i/135)**.83
        rub(y,t,1800,9300,rng.uniform(.07,.81),-.43+i*.005,.0007,.0061)
        rub(y,t,311,2550,rng.uniform(.21,.63),-.66+i*.007,.0009,.009)
    rub(y,.799,220,3710,.58,.39,.002,.053)
    return wet(y,.69,.26)

def collapse():
    y = frames(1.25)
    for t,g in [(.02,.24),(.081,.42),(.126,.16),(.141,.35),(.18,.95),(.232,.29),(.267,.18),(.37,.22)]:
        rub(y,t,920,8760,g,.13,.002,.014)
        body(y,t,247,.43*g,.11,.033,wood)
    return wet(y,.71,.27)

def paperKnock():
    y = frames(1.15)
    body(y,.029,733,.95,-.28,.032,wood)
    body(y,.03,219,.94,-.28,.028,wood)
    rub(y,.029,1105,6200,.54,-.21,.002,.014)
    return wet(y,.69,.36)

def tailTap():
    y = frames(1.25)
    body(y,.082,117,.67,.28,.056,wood)
    rub(y,.052,150,1060,.5,.31,.031,.033)
    rub(y,.055,2100,5200,.098,.32,.048,.048)
    return wet(y,.92,.31)

def shoe():
    y = frames(1.69)
    for t,g in [(.047,.91),(.54,1)]:
        body(y,t+.024,194,.54*g,.2,.036,wood)
        rub(y,t,208,2180,.41*g,.24,.026,.031)
        rub(y,t,1340,7200,.138,.26,.03,.054)
    return wet(y,.68,.28)

def breath():
    y = frames(1.93)
    t = time(1.93)
    env = np.minimum(1,t/.27) * np.exp(-np.maximum(0,t-.27)/.35)
    y += noise(1.93,132,610)*env[:,None]
    y += noise(1.93,530,1420)*(.53*env)[:,None]
    y += noise(1.93,1500,4550)*(.17*env)[:,None]
    return wet(y,.38,.18)

def socket():
    y = frames(1.07)
    for a, f in [(.018,750),(.056,1020),(.096,420)]:
        body(y,a,f,.71,.13,.027,wood)
        rub(y,a,1922,6530,.35,.14,.0007,.011)
    return wet(y,.7,.36)

def spacebar():
    y = frames(1.27)
    for a in [.04,.32]:
        mechanism(y,a,.85,.11)
        body(y,a+.072,266,.46,.11,.042,wood)
        body(y,a+.058,1169,.076,-.07,.11,metal)
    return wet(y,.62,.25)

def vending():
    y = frames(2.8)
    mechanism(y,.017,.9,-.68)
    t = time(2.8)
    env = np.minimum(1,t/.38)*np.exp(-t/.92)
    pan(y,.048,(waves(122+.86*slow(t,.71))+.27*waves(361+.65*slow(t,.27)))*env*.34,-.54)
    return wet(y,1.56,.66)

def coupling():
    y = frames(1.93)
    for at, f in [(.018,91),(.215,145)]:
        rub(y,at,52,640,.93,-.35,.007,.054)
        rub(y,at,1040,5000,.27,-.36,.005,.017)
        body(y,at,f,.78,-.38,.12,metal)
    return wet(y,.55,.12)

def traction():
    # Approaching train: a rising traction tone and the air pushed ahead of it.
    y = frames(5.8)
    t = time(5.8)
    env = np.minimum(1,(t/2.5)**1.7)*np.exp(-np.maximum(0,t-2.76)/.89)
    y += (noise(5.8,67,310)*.91+noise(5.8,439,2380)*.32)*env[:,None]
    f = 290+93*slow(t,9.,3.54)
    pan(y,0,(waves(f)+.31*waves(2*f))*env*.23,-.31)
    for j in range(6):
        for off in [0,.156]:
            a = .99+j*.55+off
            rub(y,a,250,1600,.63,-.7+.21*j,.012,.046)
            body(y,a,135,.54,-.7+.21*j,.09,metal)
    return wet(y,1.22,.24)

def closing():
    y = frames(2.21)
    t = time(1.19)
    pan(y,.025,noise(1.19,430,2970)[:,0]*np.sin(np.pi*t/t[-1])*.31,.26)
    for at,f in [(.837,124),(.888,188),(.923,254)]:
        rub(y,at,163,815,.77,.12,.003,.035)
        body(y,at,f,1,.16,.066,metal)
    return wet(y,1.32,.38)

def flange():
    y = frames(4.84)
    t = time(4.84)
    env = np.minimum(1,t/.46)*np.exp(-np.maximum(0,t-.74)/.86)
    y += (noise(4.84,87,551)*.54+noise(4.84,630,3120)*.27)*env[:,None]
    f = 1430-42*t+36*slow(t,.71)+6*slow(t,.21)
    pan(y,.045,(waves(f)+.31*waves(1.008*f)+.21*waves(2*f))*env*(.09+.065*slow(t,.127)),.41)
    return wet(y,1.72,.38)

def awning():
    y = frames(4.1)
    y += (noise(4.1,590,3990)*.49+noise(4.1,340,910)*.44)
    for _ in range(135):
        a = rng.uniform(.029,3.81)
        v = rng.uniform(.08,1.01)
        pos = rng.uniform(-.95,.95)
        body(y,a,rng.uniform(460,1410),v,pos,.029,metal)
        rub(y,a,1100,4610,v*1.63,pos,.001,.013)
    t = time(4.1)
    y *= np.minimum(1,t/.031)[:,None]*np.minimum(1,(t[-1]-t)/.53)[:,None]
    # Narrow cassette loudspeaker, heard mostly to the left.
    x = band(np.mean(y,axis=1),331,4090)
    z = frames(4.1)
    pan(z,0,np.tanh(.64*x),-.41)
    return wet(z,.9,.36)

def goodnight():
    y = frames(2.76)
    t = time(2.76)
    f = 4680*np.exp(-t/.119)+92
    pan(y,.016,waves(f)*fade(t,0,.011,.059)*.17,-.09)
    y += (noise(2.76,81,451)*.27+noise(2.76,320,1640)*.13)*np.exp(-t/.67)[:,None]
    mechanism(y,.026,.9,-.13)
    return wet(y,.88,.32)

def nib():
    # Four clusters of strokes. Pause before the last dot. Keep the desk
    # resonance below the much shorter friction noise from the point.
    y = frames(2.29)
    for j,(start,strokes) in enumerate([(.032,4),(.396,5),(.833,4),(1.23,6)]):
        pos=-.23+.144*j
        for k in range(strokes):
            a = start+k*.062+rng.uniform(-.016,.012) + (.145 if j==3 and k==5 else 0)
            gain = rng.uniform(.36,.78)
            time_down = rng.uniform(.007,.03)
            rub(y,a,1070,6300,gain,pos,time_down,.013)
            rub(y,a+.007,435,1820,gain*.77,pos,.003,.031)
            body(y,a,211,gain*.17,pos,.033,wood)
    return wet(y,.53,.16)

def mailflap():
    # The hinge lifts, a thin envelope passes, then the lip falls shut.
    y = frames(1.91)
    for t,g in [(.03,.6),(.094,.37),(.641,.91),(.70,.23)]:
        body(y,t,268,.65*g,-.14,.057,wood)
        body(y,t,1290,.32*g,-.11,.063,metal)
        rub(y,t,880,5500,g*.59,-.11,.003,.022)
    rub(y,.117,1140,6810,.38,-.01,.145,.084)
    rub(y,.484,326,2670,.58,.19,.033,.091)
    body(y,.645,130,.47,-.16,.07,wood)
    return wet(y,.91,.29)

def penfall():
    # First the lacquer end, then the brass clip. Each rebound is shorter.
    y = frames(1.74)
    for j,(t,g) in enumerate([(.045,1),(.087,.77),(.219,.58),(.304,.31),(.342,.19),(.381,.1)]):
        pos = .05-.041*j
        body(y,t,306+.47*j,.87*g,pos,.039,wood)
        body(y,t,697 if j%2==0 else 1190,.41*g,pos,.051,metal)
        body(y,t,2614,.15*g,pos,.065,metal)
        rub(y,t,920,7610,g*.41,pos,.001,.011)
    for j in range(22):
        t = .44+j*.016+j*j*.00058
        rub(y,t,450,1540,(1-j/23)*.074,-.21-.017*j,.003,.014)
    body(y,.846,551,.11,-.55,.031,wood)
    return wet(y,.93,.43)

def finechain():
    # Two fine gold chains at the listener's ears, slightly out of sync.
    y = frames(1.63)
    for side,start in [(-.81,.041),(.84,.189)]:
        rub(y,start,490,2800,.14,side,.126,.089)
        rub(y,start+.07,3670,8300,.07,side,.084,.071)
        for j in range(13):
            t = start+.115*j/4+rng.uniform(0,.038)
            f = rng.choice([1806,2251,3442,4463,6219])*rng.uniform(.983,1.017)
            body(y,t,f,rng.uniform(.036,.18),side,.023,metal)
            rub(y,t,5400,10990,.054,side,.001,.007)
    return wet(y,.41,.09)

def creases():
    # Short uneven crackles as a paper star is turned back into a receipt.
    y = frames(2.35)
    for k,(at,pos,amp) in enumerate([(.03,-.37,.47),(.167,-.25,.5),(.402,-.13,.8),(.68,.1,.86),(.86,.21,.52)]):
        rub(y,at,760,4120,.16*amp,pos,.051,.069)
        for j in range(14):
            t = at + rng.uniform(.031,.139)
            rub(y,t,933,9260,amp*rng.uniform(.044,.41),pos,.0006,.008)
            body(y,t,rng.uniform(391,1054),.14*amp,pos,.008,wood)
    rub(y,1.067,1020,3720,.33,.16,.11,.06)
    rub(y,1.136,160,960,.31,.22,.072,.08)
    return wet(y,.57,.12)

def loosepages():
    y = frames(3.05)
    rub(y,.03,113,610,.21,.11,.43,.21)
    for j in range(7):
        at = .19+j*.103 + .01*j*j
        pos = .45-.096*j
        for k in range(5):
            rub(y,at+.013*k,640,6011,.17*(9-j)/8,pos,.009,.023)
        body(y,at+.054,239,.23,pos,.026,wood)
        rub(y,at+.065,210,1210,.48,pos,.003,.037)
    return wet(y,.76,.24)

def jointap():
    # The old hard drives are in separate sleeves in one wooden drawer.
    y = frames(2.06)
    rub(y,.029,135,711,.43,-.4,.087,.124)
    for t,g in [(.212,.7),(.338,.49),(.759,.89),(.802,.36),(1.12,.66)]:
        rub(y,t-.022,870,4910,g*.38,-.34,.013,.035)
        body(y,t,198,g*.56,-.44,.032,wood)
        body(y,t+.012,919,g*.27,-.28,.025,metal)
        body(y,t+.014,1738,g*.16,-.43,.03,metal)
    return wet(y,.71,.25)

def rustle():
    y = frames(1.47)
    rub(y,.01,790,5810,.42,-.33,.059,.178)
    rub(y,.16,170,1100,.78,.07,.033,.095)
    rub(y,.261,1330,5700,.14,.14,.065,.089)
    return wet(y,.46,.13)

def wings():
    y = frames(3.46)
    for _ in range(23):
        a = rng.uniform(.035,.91)
        pos = rng.uniform(-.75,.71)
        for j in range(6):
            rub(y,a+.26*j,278,1420,rng.uniform(.17,.9)*.89**j,pos,.032,.036)
            rub(y,a+.26*j+.05,1480,4670,.34*.89**j,pos,.032,.033)
    return wet(y,1.45,.39)


def wingstretch():
    # One pair unfolds in two small waves, with a narrow reflection from the pane.
    y = frames(1.52)
    for sign, t in [(-1, .042), (1, .09)]:
        for n in range(6):
            a = t + .029*n + .002*n*n
            p = sign*(.12+.11*n)
            rub(y, a, 105, 620, .72-.066*n, p, .067, .10)
            rub(y, a+.052, 900, 3140, .16-.018*n, p, .053, .059)
        body(y, t+.35, 181, .24, sign*.47, .052, wood, .009)
        rub(y, t+.43, 480, 3450, .12, sign*.63, .07, .13)
    return wet(y,.94,.18)

def teabase():
    # A rough foot ring moving over polished wood, and half a turn later a stop.
    y = frames(1.92)
    for j in range(28):
        t = .038 + .008*j + .00049*j*j
        p = -.13 + .01*j
        v = (.12 + .22*np.sin(j*np.pi/28)) * rng.uniform(.51,1)
        rub(y,t,261,1711,v,p,.005,.023)
        body(y,t,176+19*np.cos(j/11),v*.57,p,.022,wood)
        body(y,t,1172,v*.32,p,.031,metal)
    rub(y,.095,156,468,.17,.01,.14,.19)
    ceramic(y,.682,1328,.29,.15)
    body(y,.683,204,.38,.15,.037,wood)
    return wet(y,.49,.16)

def pendulum():
    # A quite different register to the chime. A pair of pallet impacts with
    # a little knock in the long case every other beat.
    y = frames(3.38)
    for j in range(6):
        t = .052+j*.50
        k = j%2
        p = -.42+.06*k
        body(y,t,547-193*k,.62-.08*j,p,.016,wood)
        body(y,t+.006,2194-300*k,.24-.021*j,p,.018,metal)
        rub(y,t,840,5200,.31-.025*j,p,.001,.005)
        if k: body(y,t+.014,153,.33-.03*j,-.33,.06,wood)
    return wet(y,1.2,.49)

def springopen():
    # Extend a folding umbrella, lift runner, stretch ribs, latch.
    y=frames(2.03)
    rub(y,.034,367,3355,.18,-.22,.076,.06)
    mechanism(y,.216,.46,-.19)
    for n in range(8):
        p = -.38+n*.105
        t = .35+.029*n
        rub(y,t,114,822,.32,p,.039,.086)
        rub(y,t+.014,802,6410,.14,p,.026,.032)
        body(y,t+.16,642+87*n,.09,p,.049,metal)
    body(y,.59,89,1.7,.13,.089,wood,.005)
    rub(y,.57,130,951,.61,.12,.009,.052)
    mechanism(y,.64,.56,.08)
    return wet(y,.7,.15)

def coatfall():
    y=frames(2.07)
    for t,p,level in [(.03,-.28,.79),(.28,-.14,1),(.58,.28,.67),(.86,.43,.23)]:
        rub(y,t,108,583,level,p,.086,.153)
        rub(y,t+.031,552,2647,.37*level,p,.084,.085)
        rub(y,t+.019,2049,6288,.084*level,p,.12,.137)
    for t,v in [(.54,.39),(.614,.18),(.696,.083)]:
        body(y,t,392,v,.42,.038,wood)
        body(y,t,692,.31*v,.51,.022,metal)
    return wet(y,.42,.12)

def chessman():
    # Felt base slides on walnut. Settle one square away.
    y=frames(1.26)
    rub(y,.024,190,1090,.16,-.32,.044,.06)
    rub(y,.036,1402,4420,.07,-.32,.042,.071)
    for t,v in [(.243,.68),(.267,.24),(.29,.07)]:
        body(y,t,322,.82*v,-.16,.046,wood)
        body(y,t+.003,609,1.13*v,-.17,.028,wood)
        body(y,t+.009,140,.57*v,-.11,.079,wood)
        rub(y,t,650,3610,.33*v,-.17,.001,.017)
    return wet(y,.6,.21)

def tinleaf():
    # A half-full caddy turns. Dried leaves slide down along the tin.
    y=frames(1.73)
    rub(y,.042,87,522,.45,.21,.063,.121)
    for n in range(50):
        t=.08+.26*n/50+rng.uniform(0,.055)
        v=.034+.079*np.sin(np.pi*n/50)
        p=.3-.29*n/50
        rub(y,t,rng.uniform(1905,2530),7590,v,p,.0017,.016)
        body(y,t,892+240*np.cos(n),.38*v,p,.027,metal)
    for j,v in enumerate([.42,.15]):
        t=.452+j*.037
        body(y,t,238,.86*v,.01,.054,wood)
        body(y,t+.001,610,.82*v,.04,.11,metal)
        body(y,t+.004,1220,.51*v,.05,.063,metal)
        rub(y,t,520,5126,v,.06,.002,.009)
    return wet(y,.62,.17)

def hotwater():
    # Switch, heating element, and a time-lapse of rising bubbles. The
    # automatic switch-off is the next, separately timed beat.
    y=frames(3.92)
    mechanism(y,.039,.71,.28)
    body(y,.047,282,.54,.26,.138,metal)
    rub(y,.112,210,986,.27,.26,.64,.82)
    rub(y,.21,890,4887,.17,.28,1.2,.99)
    for n in range(131):
        a=.2+rng.random()**.68*2.81
        base=rng.uniform(485,1711)
        t=time(.072)
        v=rng.uniform(.018,.094)*np.sqrt(a/3)
        bubble=waves(base*(1.49-.49*np.exp(-t/.007)))*fade(t,0,.001,.009)
        pan(y,a,v*bubble,rng.uniform(.1,.48))
    return wet(band(y,102,6310),.66,.21)

def stationpress():
    # The worn printer wakes up. Flywheel and stepper motor spin up,
    # paper passes the pickup rollers, the tray snaps back into place.
    y=frames(2.86)
    t=time(1.95)
    ramp=np.clip((t-.041)*5.5,0,1)*np.clip((1.86-t)*4.6,0,1)
    v=158+55*ramp+1.7*np.sin(t*34)+.83*np.sin(t*77)
    track=(waves(v)+.23*waves(3.02*v)+.11*waves(v*6))*.14
    pan(y,.05,track*ramp**2,-.31)
    rub(y,.083,178,2318,.34,-.31,.24,.54)
    for j in range(26):
        a=.23+j*.048
        k=j%4
        rub(y,a,289,3120,.072+.028*k,-.28,.003,.013)
        body(y,a,428+k*8,.063,-.27,.012,wood)
    for t,amp in [(.04,.42),(.39,.47),(1.472,.72),(1.546,.45)]:
        mechanism(y,t,.65*amp,-.27)
        body(y,t+.018,191,amp,-.34,.067,wood)
    rub(y,1.09,940,8821,.28,-.29,.26,.37)
    rub(y,1.677,213,1786,.49,-.21,.03,.072)
    return wet(y,.58,.24)

def shortbread():
    # Short dry crack in a crumbly biscuit. Ends with the tiniest crumbs
    # falling on a plate.
    y=frames(1.32)
    for t,v in [(.025,.21),(.077,.57),(.093,.83),(.108,.31),(.148,.12)]:
        rub(y,t,235,2452,v,.06,.001,.009)
        rub(y,t+.002,2370,8765,.81*v,.13,.001,.006)
        body(y,t,549,v,.17,.013,wood)
    for t,v in [(.244,.047),(.291,.025),(.365,.032)]:
        body(y,t,1768,v,-.24,.044,metal)
        rub(y,t,1800,5200,v,-.15,.001,.005)
    return wet(y,.41,.16)

def ovendone():
    # The switch, a single spring hammer and its first reflection behind a
    # half-open door. Beating from the two modes of the small steel dome.
    y = frames(2.57)
    mechanism(y,.022,.52,.42)
    partials = [(1.,1.,1.),(1.004,.49,.92),(1.64,.3,.73),(2.851,.24,.5),(3.93,.14,.32)]
    for t,a in [(.091,.54),(.119,.12),(.152,.087)]:
        rub(y,t,1241,6074,a,.48,.0006,.006)
        body(y,t,1272,a,.42,.338,partials)
        body(y,t+.019,1272,a*.155,-.28,.34,partials)
    return wet(band(y,152,4920),1.08,.39)

def underhill():
    # One coach length in a rock cutting. The pressure and early repeats
    # vanish suddenly when the line returns to the coast.
    y=frames(2.45)
    t=time(2.45)
    e=np.minimum(1,(t/.18)**2)*np.exp(-np.maximum(0,t-1.32)/.128)
    y+=(noise(2.45,48,241)*.9+noise(2.45,320,1170)*.32+noise(2.45,1348,3360)*.16)*e[:,None]
    for j in range(3):
        for d in [0,.124,.159]:
            a=.102+j*.47+d
            body(y,a,113,.56,.41-j*.25,.084,metal)
            rub(y,a,136,2350,.3,-.18,.005,.041)
    return wet(y,.62,.38)

def furniture(y, at, begin, end, distance, weight):
    # Slipping, briefly catching on the grain and settling back on four feet.
    for n in range(2):
        start = at + .026*n
        a = start
        while a < start + distance:
            k = (a-start)/distance
            x = begin+(end-begin)*k
            speed = np.sin(np.pi*k)**.69
            f = (165 + 77*n + 56*speed + rng.uniform(-14,14))/weight
            v = (.11+.23*speed)*rng.uniform(.56,1.06)
            body(y,a,f,v,x,.026*weight,wood,.002)
            rub(y,a,188,1090,v*.51,x,.004,.026)
            rub(y,a,1332,4115,.092*v,x,.004,.013)
            a += (.008+.026*(1-speed))*rng.uniform(.8,1.16)
        body(y,a,129/weight,.38,end,.067*weight,wood)
    rub(y,at,1200,5600,.12,begin,.042,.089)

def scoot():
    y = frames(2.12)
    furniture(y,.068,-.66,-.2,.29,1.)
    furniture(y,.642,.61,.18,.19,.92)
    return wet(y,1.,.23)

def heavycase():
    y = frames(3.46)
    furniture(y,.09,.38,.15,.414,1.63)
    furniture(y,.84,.15,-.44,1.23,1.74)
    for n in range(6):
        a=1.92+rng.uniform(0,.32)
        body(y,a,199+n*48,.19,-.5,.049,wood)
        rub(y,a,470,2553,.11,-.4,.002,.025)
    body(y,2.14,73,.55,-.43,.13,wood)
    return wet(y,1.28,.39)

def receiver():
    y = frames(1.89)
    # First the spring contact, then the much heavier receiver comes to rest.
    rub(y,.042,200,2412,.21,-.22,.021,.019)
    body(y,.096,893,.46,-.25,.022,metal)
    rub(y,.104,2603,8350,.41,-.24,.001,.008)
    for a,v in [(.146,1.),(.187,.36),(.21,.11)]:
        for f,g in [(276,.68),(607,.42),(1291,.31)]:
            body(y,a,f,v*g,-.18,.024,wood)
        rub(y,a,310,3712,v*.44,-.19,.001,.017)
    body(y,.148,108,.52,-.22,.079,wood)
    body(y,.149,1046,.055,-.23,.133,metal)
    return wet(y,.91,.29)

def bookroll():
    # One chestnut on two curved pages. Faster and brighter as it falls
    # into the crease; softer and closer together on successive passes.
    y=frames(3.12)
    for t,x,a in [(.10,-.72,.75),(.22,-.72,.26),(.64,.01,1.0),(1.18,.06,.69),
                  (1.63,.05,.38),(1.94,.04,.29),(2.20,.09,.19),(2.39,.08,.11)]:
        body(y,t,191,1.3*a,x,.026,wood)
        body(y,t+.002,504,.85*a,x,.019,wood)
        rub(y,t,146,2387,.65*a,x,.002,.017)
        rub(y,t+.013,3340,8900,.145*a,x,.001,.018)
    for j,(t,d,x1,x2) in enumerate([(.32,.61,-.78,.54),(.93,.49,.54,-.32),
                                   (1.42,.4,-.32,.18),(1.82,.31,.18,-.11),(2.13,.22,-.11,.04)]):
        for q in np.arange(.03,d,.016):
            f=q/d
            amp=np.sin(np.pi*f)*.21*.72**j
            x=x1+(x2-x1)*.5*(1-np.cos(np.pi*f))
            rub(y,t+q,210,1543,amp,x,.003,.017)
            body(y,t+q,rng.uniform(244,308),amp*.47,x,.018,wood)
    return wet(y,.64,.28)

def splitshell():
    y=frames(1.58)
    rub(y,.01,352,2860,.3,.28,.08,.056)
    for t,a in [(.172,.51),(.190,.93),(.22,.72),(.238,.45),(.317,.19)]:
        rub(y,t,1560,7420,a,.28,.0008,.0061)
        body(y,t,683,1.12*a,.28,.009,wood)
        rub(y,t+.003,462,1730,a,.28,.0007,.017)
    for n in range(8):
        t=.31+n*.034+rng.uniform(0,.058)
        x=rng.uniform(-.43,.35)
        v=rng.uniform(.083,.38)
        for a,m in [(t,1.),(t+.05,.38),(t+.087,.12)]:
            rub(y,a,1345,9244,v*m,x,.0009,.005)
            body(y,a,921-n*54,.78*v*m,x,.008,wood)
    return wet(y,.62,.27)

def slippers():
    y=frames(2.45)
    for j in range(6):
        x=-.62+.18*j
        t=.07+.242*j+.078*max(0,j-3)
        a=.61+.08*j
        rub(y,t,193,1423,.43*a,x,.018,.022)
        rub(y,t+.041,1452,3924,.26*a,x,.007,.013)
        body(y,t+.039,164+15*(j%2),a,x,.044,wood)
        body(y,t+.087,312-29*(j%2),a*.55,x,.022,wood)
        rub(y,t+.13,480,4400,.07*a,x,.012,.033)
    return wet(y,1.,.43)

def threechoices():
    y=frames(2.86)
    for j,a in enumerate([.054,.825,1.61]):
        x=-.6+j*.6
        for n in range(45-6*j):
            t=a+rng.uniform(0,.265)
            v=rng.uniform(.034,.115)
            rub(y,t,1703+260*j,7610,v,x,.001,.014)
            body(y,t,714+273*j+72*np.sin(n),v,x,.018,metal)
        body(y,a+.385,431+173*j,.49,x,.062,metal)
        body(y,a+.391,239,.57,x,.025,wood)
    return wet(y,.62,.21)

def heelback():
    # A light shoe slips back over lacquered wood, then a neat little heel tap.
    y=frames(1.54)
    for i in range(28):
        a=.061+i*.011
        v=(.32+.68*np.sin(i*.112))*(1+.12*rng.normal())
        x=-.48+i*.028
        rub(y,a,203,1763,.33*v,x,.002,.012)
        rub(y,a+.009,800,5100,.084*v,x,.004,.018)
        body(y,a,166+i*.63,.18*v,x,.037,wood)
    for a,v in [(.442,.98),(.487,.23)]:
        body(y,a,480,v,.41,.022,wood)
        body(y,a,132,v*.56,.38,.054,wood)
        rub(y,a,860,5200,.4*v,.34,.001,.011)
    return wet(y,.86,.32)

def soydrops():
    # One drop onto the left cracker, then two to the right.
    y=frames(2.26)
    for a,x,f in [(.106,-.46,883),(.787,.26,929),(1.078,.48,1018)]:
        t=time(.067)
        ping=waves(f*(1+.73*(1-np.exp(-t/.016))))*fade(t,0,.0012,.009)
        pan(y,a,ping*.47,x)
        body(y,a,445,.67,x,.012,wood)
        body(y,a+.002,1590,.115,x,.036,metal)
        rub(y,a,875,7150,.51,x,.0014,.011)
    return wet(y,.84,.27)

def sleevefilm():
    # Two layers of a clear receipt sleeve sliding against one another.
    y=frames(2.19)
    for j in range(48):
        a=.08+j*.018+.168*(j>=23)+.004*rng.normal()
        x=.32*np.cos(j*.12)
        v=rng.uniform(.3,1)*(.31+.69*np.sin(j*.149)**2)
        rub(y,a,4900,11720,.27*v,x,.002,.012)
        rub(y,a,1425,5390,.64*v,x,.0008,.007)
        body(y,a,rng.uniform(300,720),.31*v,x,.016,wood)
    return wet(y,.46,.29)

def smearstars():
    # Four graphite stars smudged in one pass, soon after the last point.
    y=frames(1.82)
    for i in range(5):
        a=.032+i*.045
        rub(y,a,1750,7590,.38,-.12,.009,.011)
        body(y,a,247,.11,-.12,.034,wood)
    t=time(.88)
    v=np.sin(np.pi*t/.88)**1.7*(.73-.22*np.cos(2*np.pi*t/.192))
    g=noise(.88,415,1890)[:,0]+.44*noise(.88,1510,4620)[:,0]
    pan(y,.338,v*g*.31,-.17)
    for j in range(39):
        a=.375+.018*j
        rub(y,a,155,760,.32*v[int(j*.018*S)],-.15+j*.008,.017,.031)
    return wet(y,.47,.19)

def twostamps():
    # A desk stamp hits twice. Very short contact with the paper and the
    # red rubber lifting off again, then the low resonance in the drawer.
    y=frames(2.24)
    for a,p,g in [(.129,-.27,.89),(.68,.28,1)]:
        rub(y,a-.08,390,1930,.145,p,.061,.033)
        body(y,a,182,g,p,.047,wood)
        body(y,a+.002,98,g*.53,p,.062,wood)
        body(y,a+.01,685,g*.09,p,.027,metal)
        rub(y,a,380,5920,.41*g,p,.0027,.016)
        rub(y,a+.114,850,6070,.19*g,p,.002,.017)
    return wet(y,1.09,.37)

def openTape():
    # Cut along the seam, two irregular paper fibres pulling apart, a
    # light brush with the underside of the half-open cardboard flap.
    y = frames(2.58)
    body(y,.045,346,.28,-.3,.063,wood)
    for j in range(57):
        u=j/56
        a=.114+.44*(u**.82)
        p=-.37+.68*u
        rub(y,a,470+900*u,3680+3000*u,.14+.18*rng.random(),p,.003,.014)
        if j in (8,9,22,36,49):
            rub(y,a,720,7020,.47,p,.001,.013)
            body(y,a,631*(1+u),.093,p,.018,metal)
    rub(y,.598,130,925,.33,.14,.086,.124)
    body(y,.795,132,.4,.21,.079,wood)
    return wet(y,.8,.25)

def inkPad():
    # Thin brass lid turning to one side, two soft dabs on the red pad.
    y=frames(2.11)
    body(y,.052,1420,.165,.329,.117,metal)
    rub(y,.05,610,5520,.154,.33,.008,.073)
    body(y,.23,241,.32,.409,.032,wood)
    for at,g in [(.488,.86),(.7,.59)]:
        body(y,at,274,.53*g,.18,.026,wood)
        body(y,at,818,.15*g,.18,.047,metal)
        rub(y,at,280,4200,.44*g,.19,.0018,.015)
        rub(y,at+.084,1390,5500,.19*g,.2,.001,.02)
    return wet(y,.51,.18)

def thirdPlum():
    # Same stamp as the first two flowers. Now very close and solitary.
    y=frames(1.86)
    rub(y,.006,310,1880,.131,-.02,.054,.023)
    body(y,.079,182,1.03,-.012,.053,wood)
    body(y,.081,98,.58,-.012,.082,wood)
    body(y,.088,685,.097,-.012,.033,metal)
    rub(y,.079,380,5920,.44,-.012,.0027,.018)
    rub(y,.262,860,6070,.235,.02,.0017,.019)
    rub(y,.295,480,3600,.105,.04,.025,.045)
    return wet(y,1.09,.29)

def oldbox():
    # Tiny catch, tarnished pins sliding against the hinge, lid on wood.
    y=frames(2.36)
    for a,p,g in [(.027,-.08,.64),(.1,-.08,.77)]:
        body(y,a,1922,g*.32,p,.044,metal)
        body(y,a,552,g*.56,p,.036,wood)
        rub(y,a,1562,8331,g*.54,p,.001,.013)
    for j in range(23):
        a=.236+j*.014+.002*rng.normal()
        f=893+408*np.sin(j*.104)+15*rng.normal()
        g=.095+.064*np.sin(.66*j)
        body(y,a,f,g,.09,.021,metal)
        rub(y,a,161,1041,.67*g,.13,.001,.014)
    rap(y,.629,348,.56,.04)
    rub(y,.72,1730,5103,.14,-.08,.04,.081)
    return wet(y,.92,.42)

def firstword():
    # Six halting strokes of 有. The hook catches in the paper.
    y=frames(2.74)
    for j,(a,width) in enumerate([(.064,.122),(.38,.147),(.658,.093),(.905,.255),(1.524,.109),(1.809,.092)]):
        body(y,a,222,.17,.14,.025,wood)
        rub(y,a,780,4050,.51,.14,width,.017)
        rub(y,a,310,1440,.31,.12,.015,width*.59)
        if j==3:
            for k in range(5):
                rub(y,a+.231+k*.009,912,6531,.43,.21,.002,.012)
            body(y,a+.26,216,.47,.21,.03,wood)
    return wet(y,.68,.18)

def cleartext():
    # Phone key, touch down with a quieter release. No outgoing message.
    y=frames(.91)
    body(y,.043,466,.48,.01,.016,wood)
    body(y,.072,308,.21,-.09,.017,wood)
    rub(y,.03,2740,6725,.23,.01,.003,.012)
    return wet(y,.34,.19)

def platformdoors():
    # Brakes stop whining, two pockets of air release to opposite sides.
    y=frames(2.86)
    t=time(1.4)
    hum=waves(660+304*slow(t,1.83))
    pan(y,0.,(.27*hum+noise(1.4,219,5100)[:,0])*.74*fade(t,0,.025,.31),.38)
    rub(y,.38,340,4320,.88,.22,.018,.194)
    for j in range(24):
        q=j/24.
        for sign in [-1,1]:
            p=sign*.76*(.5-.5*np.cos(q*np.pi))
            rub(y,.534+.028*j,190,1370,.21,p,.002,.018)
    for a,f,p in [(1.163,123,-.74),(1.215,158,.73)]:
        body(y,a,f,.62,p,.067,metal)
        rub(y,a,180,2710,.39,p,.002,.039)
    return wet(y,1.21,.28)

def lastcoach():
    # Two-note local line chime from the platform. The train leaves both
    # listeners standing; let the last axle disappear off to their right.
    y=frames(5.63)
    for a,f in [(.03,988),(.322,740)]:
        body(y,a,f,.88,-.39,.195,metal,.008)
    pan(y,.746,closing().mean(axis=1)*.87,-.13)
    t=time(3.4)
    env=np.minimum(1,t/.69)*np.exp(-np.maximum(0,t-.8)/.87)
    pan(y,1.65,(noise(3.4,56,466)[:,0]*.34+waves(149+132*t)*.12)*env,.38)
    for j,a in enumerate([2.12,2.37,2.98,3.16,3.62,3.74]):
        p=-.27+.205*j
        body(y,a,126,.53*(.83**j),p,.078,metal)
        rub(y,a,130,1805,.57*(.81**j),p,.006,.031)
    return wet(y,1.24,.39)

def camphor():
    y=frames(1.32)
    rub(y,.042,380,1690,.21,.24,.042,.06)
    rub(y,.159,2130,9180,.45,.07,.011,.016)
    rub(y,.317,312,2690,.46,-.06,.002,.015)
    rub(y,.326,2282,7604,.73,-.12,.006,.023)
    body(y,.34,324,.29,-.07,.057,wood)
    t=time(.049)
    pan(y,.317,waves(761+1590*(1-np.exp(-t/.01)))*fade(t,0,.0012,.008)*.21,-.09)
    return wet(y,.57,.42)

def stoneflight(count):
    y=frames(1.15+.476*count)
    for j in range(count):
        a=.065+.48*j+.019*(j%2)
        p=.15*(-1)**j
        v=1-j*.07
        rub(y,a,89,750,.76*v,p,.005,.05)
        rub(y,a+.096,320,3400,.46*v,p,.024,.043)
        body(y,a,122+23*(j%2),.46*v,p,.043,wood)
        if j==count-1 and count==5:
            body(y,a+.017,221,.74,p,.12,wood)
        else:
            rub(y,a+.166,1510,7520,.24*v,p,.025,.011)
    return wet(y,.87,.46)

def stepthree():
    return stoneflight(3)

def stepfour():
    return stoneflight(4)

def stepfive():
    return stoneflight(5)

def cranechips():
    # Two sets of little squares slide into the space under her palm.
    y=frames(1.95)
    for t,where in ((.034,-.33),(.192,.32)):
        for n in range(2):
            at=t+.039*n
            rub(y,at,540,6350,.27,where,.043,.066)
            rub(y,at+.043,153,1950,.15,where,.057,.061)
            body(y,at+.147,459+n*76,.11,where,.019,wood)
    return wet(y,.6,.19)

def inkbirds():
    # First two tip against the wood. After a pause the other two
    # flutter past the lip of the shelf, one under the chair.
    y=frames(4.28)
    for j,(t,where,weight) in enumerate(((.08,-.54,.53),(.618,-.2,.45),(1.735,.19,.68),(1.948,.5,.7))):
        rub(y,t,320,4860,.27*weight,where,.023,.111)
        for n in range(5):
            at=t+.107+n*.044
            rub(y,at,1120,8410,weight*rng.uniform(.13,.31),where,.006,.018)
        if j<=1:
            body(y,t+.378,493,.23,where,.018,wood)
            rub(y,t+.365,450,4800,weight*.38,where,.002,.037)
        else:
            for n in range(4):
                rub(y,t+.305+.096*n,581,6842,.23*(4-n)/4,where,.021,.044)
            rub(y,t+.84,870,6800,.41,where,.008,.033)
            body(y,t+.85,311,.23,where,.037,wood)
            body(y,t+.889,560,.19,where,.026,wood)
    return wet(y,.73,.32)

def oldwatch():
    # A single clapper swinging loosely against the lip of an old
    # brass bell. The cloth inside its travelling case damps the tail.
    y=frames(4.8)
    rub(y,.06,492,3070,.078,-.43,.07,.16)
    body(y,.124,530,.14,-.4,.026,wood)
    for pitch,amp,decay in [(494,.49,.79),(499.1,.21,.70),(1065,.32,.57),(1433,.18,.51),(2414,.14,.47),(3349,.07,.28)]:
        t=time(3.9)
        swing=waves(pitch+np.exp(-t/.037)*2.2)*amp*np.minimum(1,t/.003)*np.exp(-t/decay)
        pan(y,.129,swing,-.38)
        pan(y,.25,swing*.18,.44)
    return wet(y,2.1,.43)

def housebell():
    # Old electromechanical chime, bar and striker audible from the study.
    y=frames(2.45)
    for at,f,g in [(.052,659.4,.72),(.496,523.1,.93)]:
        body(y,at-.027,131,.072,-.46,.039,wood)
        rub(y,at,471,2083,.13,-.47,.0008,.014)
        for r,v,s in [(1.,.79,.31),(1.014,.18,.26),(2.728,.19,.16),(4.995,.067,.109)]:
            body(y,at,f*r,g*v,-.38,s,[(1.,1.,1.)])
            body(y,at+.071,f*r,g*v*.17,.22,s,[(1.,1.,1.)])
    return wet(band(y,150,3224),1.07,.59)

def kitchen():
    # Refrigerator seal catches, then shuts. The little cabinet is much higher.
    y=frames(2.68)
    rub(y,.047,260,1540,.37,-.31,.032,.061)
    body(y,.079,160,.47,-.35,.08,wood)
    rub(y,.31,180,715,.22,-.34,.21,.15)
    for n in range(3):
        body(y,.622+.043*n,93+84*n,.8/(n+1),-.29,.093,wood)
        rub(y,.63+.041*n,195,1070,.34/(n+1),-.3,.002,.041)
    rap(y,1.05,517,.33,.3)
    for j in range(9):
        p=1.074+j*.018
        body(y,p,657+86*np.sin(j*.46),.088,.29,.012,wood)
    rap(y,1.55,262,.59,.35)
    rap(y,1.593,339,.19,.29)
    ceramic(y,1.68,1173,.095,.34)
    return wet(y,.72,.25)

def boilingover():
    # Small aluminum lid chattering above the foam. Remove it,
    # bubbles pop, then a short hiss as the foam hits the hot metal.
    y=frames(2.41)
    for j in range(4):
        at=.016+.085*j
        body(y,at,572,.27,.045,.072,metal)
        body(y,at+.013,1631,.15,.046,.045,metal)
        rub(y,at,422,4580,.23,.045,.002,.021)
    for _ in range(73):
        at=rng.uniform(.05,1.52)
        t=time(.13)
        f=rng.uniform(270,1588)
        pan(y,at,waves(f*(1+.71*np.minimum(1,t/.045)))*fade(t,0,.001,.013)*rng.uniform(.031,.23),rng.uniform(-.23,.34))
    rub(y,.32,1890,7800,.17,-.15,.226,.32)
    rub(y,.29,480,1720,.25,-.03,.267,.44)
    rub(y,.71,2700,6730,.15,.33,.055,.24)
    body(y,1.085,637,.165,.4,.12,metal)
    return wet(y,.68,.23)

def threebowls():
    y=frames(2.35)
    rub(y,.052,670,3750,.15,-.2,.22,.54)
    for j,at in enumerate((.148,.599,1.083)):
        pos=-.13+.115*j
        pitch=(1068,1194,1082)[j]
        ceramic(y,at,pitch,.44,pos)
        body(y,at+.005,146,.21,pos,.049,wood)
        ceramic(y,at+.062,pitch*.982,.17,pos)
        rub(y,at+.13,450,2900,.095,pos,.051,.052)
    return wet(y,.72,.23)

def warmhands(longer):
    # Air across cupped fingertips, very near centre. Arms reach past
    # the silk cuffs the first time. The second breath lasts a beat longer.
    seconds = 2.16 if longer else 1.94
    y = frames(seconds)
    if not longer:
        rub(y,.041,390,3950,.15,.17,.021,.064)
        rub(y,.109,160,820,.21,-.21,.041,.057)
        for freq in (2861,4218,5723):
            body(y,.147,freq,.022,.19,.063,metal)
    a = .092 if longer else .244
    t = time(seconds-a)
    attack = .149 if longer else .167
    release = .8 if longer else .51
    wind = np.sin(np.clip(t/attack,0,1)*np.pi/2)**2
    wind *= np.exp(-np.maximum(0,t-release)/.19)
    wind *= .86 + .13*slow(t,.45,.41) + .04*slow(t,.129,1.34)
    hum = noise(seconds-a,185,665)[:,0] * (.83+.29*slow(t,.94,.21))
    mid = noise(seconds-a,565,1241)[:,0] * (.50+.25*slow(t,.56,1.2))
    hiss = noise(seconds-a,1350,4820)[:,0] * (.12+.10*slow(t,.41,-1.3))
    pan(y,a,(hum+mid+hiss)*wind,-.055 if longer else .024)
    y[int(a*S):int(a*S)+len(t)] += noise(seconds-a,480,1920)*(.16*wind)[:,None]
    return wet(y,.44,.16)

def warmonce():
    return warmhands(False)

def warmtwice():
    return warmhands(True)

def steamyglass():
    # A line downwards and one across the inside of a wet train window.
    # Friction sticks for a moment as each finger leaves the pane.
    y=frames(1.89)
    for a,d,x,f in [(.06,.49,-.27,544.),(.78,.57,-.17,611.)]:
        body(y,a,248,.38,x,.059,wood)
        body(y,a,964,.074,x,.11,metal)
        t=time(d)
        z=t/d
        env=np.sin(np.pi*z)**.52
        grip=np.exp(-((z-.74)/.19)**2)*.72+0.09
        pitch=f*(1.+.15*np.sin(z*4.5)+.024*np.sin(z*37))
        friction=waves(pitch)*(.24+.19*np.sin(z*58))+.21*waves(pitch*2.014)
        dry=noise(d,610,1810)[:,0]*.27
        for side in [0,1]:
            w=1. if x<-.2 else (1-z if side==0 else z)
            pan(y,a,(friction*grip+dry)*env*w*.41,x+side*.3)
    return wet(band(y,169,2820),.73,.22)

def fallenumbrella():
    # Wood handle, a steel ferrule about a metre away, then a diminishing
    # bounce. Wet folded cloth damps the third strike.
    y=frames(2.4)
    rub(y,.018,470,3700,.28,.13,.068,.045)
    for at,g,x in [(.183,1.,.006),(.358,.59,-.15),(.456,.26,-.24),(.524,.114,-.29)]:
        body(y,at,218,g*.7,x,.051,wood)
        body(y,at+.005,129,g*.33,x,.085,wood)
        rub(y,at,658,3400,.33*g,x,.001,.027)
        body(y,at+.029,1494,g*.23,.32,.048,metal)
        rub(y,at+.03,1790,6510,.24*g,.33,.001,.014)
    rub(y,.47,260,1640,.22,.02,.08,.133)
    rub(y,1.15,509,2950,.31,-.26,.085,.084)
    body(y,1.39,185,.31,-.13,.058,wood)
    rub(y,1.39,418,2472,.27,-.15,.009,.044)
    return wet(y,.88,.29)

def loosecap(y,t,v,x,f):
    # Thin hollow plastic shell and the little cross socket inside it.
    body(y,t,f,.38*v,x,.016,wood)
    body(y,t+.0006,2.28*f,.21*v,x,.009,wood)
    rub(y,t,2222,8300,.38*v,x,.0007,.004)

def raildrawer():
    y=frames(1.86)
    body(y,.034,1492,.077,.08,.041,metal)
    body(y,.061,195,.51,.04,.065,wood)
    # Friction on two wooden runners. The initial tug is stronger.
    t=time(.71)
    motion=np.minimum(1,t/.063)*np.clip((.69-t)/.106,0,1)*(.76+.24*np.cos(40*t))
    for x,h in [(-.22,177),(.18,211)]:
        glide=h*(1+.081*np.sin(17*t)+.086*np.sin(5*t))
        grain=noise(.71,143,1094)[:,0]
        pan(y,.091, (.121*grain+.033*waves(glide)+.018*waves(3.51*glide))*motion,x)
    body(y,.772,124,.88,.04,.076,wood)
    body(y,.785,271,.58,.07,.039,wood)
    rub(y,.778,426,2520,.38,.07,.002,.032)
    for start,g in [(.11,.12),(.779,.37)]:
        for j in range(17):
            a=rng.exponential(.043)
            loosecap(y,start+a,g*np.exp(-a/.115),rng.uniform(.05,.38),rng.uniform(1190,1950))
    return wet(y,.75,.25)

def keycaps():
    y=frames(1.57)
    # One slips off the stem; align both, then push the caps home.
    for at,g,x,f in [(.038,.81,.19,1612),(.085,.5,.15,1390),(.116,.28,.16,1821)]:
        loosecap(y,at,g,x,f)
    for t,g,x,f in [(.34,1.,-.17,1470),(.81,.82,-.05,1635)]:
        loosecap(y,t,.54*g,x,f)
        rub(y,t+.037,713,3855,.089*g,x,.016,.041)
        loosecap(y,t+.093,g,x,f*.79)
        body(y,t+.094,369,.48*g,x,.023,wood)
        rub(y,t+.095,252,2120,.43*g,x,.001,.015)
        body(y,t+.157,873,.13*g,x,.016,metal)
    return wet(y,.58,.13)

# Sea of a hundred fish. The seventh pulse goes missing at the watch desk.
# In the blue cup we can hear the seventh pulse. B and C match the two
# in-game accompaniments, tracks 06 and 14, both 58 beats a minute.
def counting_fish(in_cup):
    y=frames(4.35)
    unit=60/58/3
    root=72 if in_cup else 59
    for n,(d,step,g) in enumerate([(0,.82,.64),(4,.81,.67),(7,.92,.88),
                                    (9,.81,.72),(4,.88,.69),(2,.84,.85),
                                    (4,.85,.54),(0,1.97,.76)]):
        if not in_cup and n==6:
            continue
        at=.057+unit*n+(.09 if n>=6 else 0)
        f=440*2**((root+d-69)/12)
        pos=.19 if not in_cup else (.12-.043*n)
        if in_cup:
            body(y,at,f,g*.67,pos,.21 if n<7 else .43,[(1.,1.,1.),(2.9,.173,.33),(4.5,.053,.146)],.008)
            rub(y,at,1339,4953,.028*g,pos,.001,.007)
            body(y,at+.025,2.002*f,.075*g,pos,.18,metal,.004)
        else:
            # A very soft closed-pipe melody filtered by the old receiver.
            duration=unit*step
            t=time(duration+.17)
            pitch=f*(1+.0038*np.sin(30.1*t+n)-.038*np.exp(-56*t))
            start=np.clip(t/.036,0,1)
            end=np.exp(-np.maximum(0,t-duration+.069)/.065)
            note=waves(pitch)+.32*waves(2*pitch)+.14*waves(3*pitch)+.04*waves(5*pitch)
            air=noise(duration+.17,637,2420)[:,0]
            pan(y,at,(note+.041*air)*g*start*end,pos)
    if in_cup:
        pan(y,.211,y.copy()[:,1]*.147,.39)
    else:
        y=band(y,222,2460)
        pan(y,.119,y.copy()[:,0]*.112,-.34)
    return wet(y,1.9 if in_cup else 1.15,.48 if in_cup else .31)

def sixthfish():
    return counting_fish(False)

def seventhfish():
    return counting_fish(True)

def wool_tone(y, at, vol, pos, damp):
    # The two halves of a tiny split bell keep a faint beating between
    # adjacent modes. Pressed into the yarn the bright upper modes disappear.
    for f, amp, duration in [(1484,.88,.142),(1511,.51,.185),(2531,.72,.201),(3713,.27,.169),(6316,.14,.075),(7046,.13,.055)]:
        gain = vol * amp * (.14 if damp and f>3000 else 1.)
        body(y, at, f, gain, pos, duration*(.42 if damp else 1), [(1,1,1)], .0015)
    rub(y,at,767,6107,.13*vol,pos,.0014,.0037)

def mittenInside():
    y=frames(1.5)
    rub(y,.023,116,1273,.29,-.35,.035,.033)
    wool_tone(y,.129,.8,-.19,True)
    wool_tone(y,.163,.23,-.16,True)
    return wet(band(y,100,3290),1.13,.32)

def mittenOutside():
    # The same bell falls out, skips along the desktop, and bumps the cup.
    y=frames(2.12)
    rub(y,.012,153,1857,.21,-.41,.028,.055)
    for t, v, pos in [(.081,1,-.36),(.239,.69,-.19),(.342,.46,.01),(.409,.29,.10)]:
        rap(y,t,370,v*.54,pos)
        wool_tone(y,t+.003,v,pos,False)
    rub(y,.433,207,1236,.1,.21,.019,.105)
    wool_tone(y,.604,.49,.34,False)
    body(y,.606,2125,.35,.35,.22,metal)
    body(y,.606,532,.26,.28,.074,wood)
    return wet(y,1.01,.35)

def clasps():
    # Old theatre. Release left thumb first, then right. Half spring and
    # half hinged wood. Let the small brass resonances outlast the wood.
    y = frames(1.95)
    for t,pos,k in ((.033,-.38,.957),(.323,.41,1.04)):
        rub(y,t,480,2810,.21,pos,.004,.026)
        mechanism(y,t+.027,.52,pos)
        body(y,t+.044,1147*k,.125,pos,.096,metal)
        rap(y,t+.065,262*k,.22,pos)
        body(y,t+.094,1457*k,.051,pos,.064,metal)
    rub(y,.46,160,1288,.09,.0,.129,.098)
    rap(y,.79,232,.12,.06)
    return wet(y,.81,.21)

def pull_line(shoot=False):
    # The same slider, caught on a brass detent / hitting its far end
    # / stopped halfway by a hand. Tension rises as the two spools unwind.
    y = frames(1.70)
    count = 6 if shoot else 4
    for i in range(count):
        k = i/(count-1)
        t = .022+(.178 if shoot else .33)*k**.79
        x = -.39+.58*k
        rub(y,t,360,1811,.16,x,.004,.021)
        body(y,t,285+120*k,.145,x,.016,wood)
        body(y,t,1019+241*k,.045,x,.021,metal)
    end = .234 if shoot else .394
    rap(y,end,217 if shoot else 249,.38,.23)
    if shoot:
        for i in range(3):
            body(y,end+.035+.049*i,2000-311*i,.131/(i+1),.31,.053,metal)
    else:
        rub(y,end+.076,620,4100,.093,.32,.023,.096)
    return wet(y,.78,.21)

def slideLow():
    return pull_line()

def slideHigh():
    return pull_line(True)

def peck():
    y = frames(2.36)
    # Bird tapping gold foil followed by the little shimmer of the moon.
    body(y,.044,437,.42,-.17,.046,wood)
    body(y,.057,672,.18,.02,.013,wood)
    rub(y,.053,1110,6704,.21,.07,.003,.029)
    body(y,.123,987.77,.077,.31,.173,metal,.015)
    body(y,.351,1479.98,.029,.37,.198,metal,.039)
    return wet(y,1.23,.48)

def windpaper():
    # Slightly bent folded paper blades tapping a pin on every other turn.
    y=frames(2.48)
    for i,t in enumerate((.023,.108,.195,.298,.409,.54,.694,.879,1.126,1.482)):
        x=-.36+.022*i
        k=(1.-.059*i)*(.68 if i%2 else 1.)
        rub(y,t,913,5318,k*.185,x,.004,.014+i*.002)
        body(y,t+.002,637+(i%2)*41,.16*k,x,.020,wood,.003)
        if i%2==0: body(y,t+.004,2317,.048*k,x,.077,metal)
    rub(y,.033,151,1244,.122,.34,.255,.253)
    rub(y,.486,170,1888,.113,.32,.149,.158)
    return wet(band(y,130,6450),.84,.27)

def leadpencil():
    y=frames(1.85)
    for i in range(8):
        pos=-.37+.096*i
        at=.03+i*.086+i*i*.002
        body(y,at,436+i*8,.12,pos,.018,wood)
        body(y,at,1306,.049,pos,.024,wood)
        rub(y,at,520,4107,.083,pos,.003,.012)
    rap(y,1.112,307,.134,.32)
    rub(y,1.114,237,1810,.11,.33,.018,.07)
    return wet(y,.67,.21)

def switchboard(sides):
    # The toggles have individual resonances. Keep the left/right assignment
    # identical through both mistakes, the first solo attempt and the blackout.
    y=frames(1.37)
    for j, side in enumerate(sides):
        x=.55*side
        at=.032+j*.056
        rub(y,at,264,2201,.31,x,.004,.013)
        body(y,at,670+side*42,.131,x,.031,metal)
        rap(y,at+.028,221+side*16,.56,x)
        body(y,at+.031,1810+side*128,.13,x,.054,metal)
        rub(y,at+.043,1008,6901,.21,x,.001,.008)
    return wet(y,.76,.27)

def twoClicks():
    return switchboard([-1,1])

def myClick():
    return switchboard([-1])

def herClick():
    return switchboard([1])

def threeKnuckles():
    y=frames(1.82)
    for n,k in enumerate([.013,.262,.507]):
        rap(y,k,324-18*n,.83,.42-.15*n)
        rub(y,k,606,2208,.34,.4-.13*n,.002,.012)
        body(y,k+.004,171+n*13,.37,.45-.12*n,.067,wood)
    return wet(y,.75,.228)

def sleevesTwice():
    y=frames(1.59)
    for a,x in ((.056,-.25),(.475,-.49)):
        rub(y,a-.04,175,910,.23,x,.042,.025)
        rub(y,a,196,1449,.78,x,.003,.037)
        body(y,a,182,.4,x,.05,wood)
        rub(y,a+.021,400,3800,.21,x,.006,.029)
    return wet(band(y,92,2771),.62,.18)

def teacupSea():
    # An occluded shell heard against one ear. The high, distant waves give
    # way to the low resonance of the cup. Keep some of both in mono.
    n=5.23
    y=frames(n)
    t=time(n)
    shore=noise(n,129,3640)
    swell=.35+.58*np.sin(1.63*t-1.43)**2
    chamber=band(shore,244,312)*.78+band(shore,499,573)*.51+band(shore,930,1036)*.139
    dist=np.clip(.93*t,0,1)
    env=(swell*np.minimum(t/.49,1)*np.minimum((n-t)/1.56,1))[:,None]
    y+=env*(shore*(.151-.1*dist)[:,None]+chamber*(.35+1.73*dist)[:,None])*[1.21,.414]
    rub(y,.02,240,1420,.154,-.5,.146,.113)
    ceramic(y,.144,1474,.087,-.69)
    body(y,.201,772,.056,-.65,.47,metal,.19)
    return wet(y,1.16,.15)

# Nocturne for the little wind chimes. Their four stems are solo moments
# in the scene and the actual instrument played by the in-game sequencer.
# Positions match the painted rack, amber, blue, pink, celadon.
_pitch = (587.3295358, 739.9888454, 880., 1174.6590717)
_azimuth = (-.51,-.15,.17,.48)

def _furin(dst, at, bell, loudness):
    f=_pitch[bell]
    pos=_azimuth[bell]
    t=time(2.86)
    for index,(ratio,amp,decay) in enumerate([(1.,.96,.48),(1.004,.29,.37),(2.039,.19,.295),
                                               (2.687,.087,.19),(3.941,.061,.095),(5.187,.032,.064)]):
        hz=f*ratio*(1+(.0052 if index<2 else .009)*np.exp(-t/.011))
        shape=fade(t,0,.0019+.00014*index,decay*(1.09-.059*bell))
        pan(dst,at,waves(hz)*shape*amp*loudness,pos)
    rub(dst,at,890,7480,.115*loudness,pos,.00095,.012)
    rub(dst,at+.005,315,850,.061*loudness,pos,.003,.026)

def _individual(n):
    y=frames(2.96)
    _furin(y,.028,n,1.)
    return wet(y,1.65,.39)

def goldSwallow(): return _individual(0)
def blueWave(): return _individual(1)
def roseSwallow(): return _individual(2)
def greenWave(): return _individual(3)

def _short_song(score):
    y=frames(5.48)
    for i,row in enumerate(score):
        for index,level in enumerate(row):
            if level:
                _furin(y,.074+i*.634+index*.008,index,level*.31)
    return wet(y,1.82,.44)

def firstSong(): return _short_song([[2,0,0,0],[0,0,2,0],[0,1,0,0],[2,0,0,0]])
def finalSong(): return _short_song([[2,0,0,0],[1,0,3,0],[0,1,0,0],[4,0,2,0]])
def teacupQuestion():
    y=frames(1.56)
    ceramic(y,.045,1174.66,.85,.22)
    rub(y,.04,220,660,.71,.18,.002,.023)
    return wet(y,.76,.41)
def teacupAnswer():
    y=frames(1.79)
    ceramic(y,.041,1318.51,.81,-.21)
    rub(y,.04,220,660,.58,-.17,.002,.023)
    return wet(y,.83,.42)

def littleShears():
    # Embroidery scissors. A soft frictional stroke accelerates into the latch.
    y=frames(1.61)
    for t,x,w,k in ((.054,-.26,.196,.77),(.486,-.12,.149,1)):
        rub(y,t,1284,8874,.24*k,x,.027,w*.57)
        for j in range(17):
            q=j/16
            rub(y,t+w*(1-(1-q)**1.5),1234+1956*q,6290+4070*q,
                (.067+.081*q)*k,x+.14*q,.001,.014)
        body(y,t+w,3513,.48*k,x+.1,.029,metal)
        body(y,t+w+.004,1046,.54*k,x+.1,.014,metal)
        rub(y,t+w+.009,430,2040,.38*k,x+.05,.003,.019)
    return wet(y,.67,.23)

def balancePan():
    y=frames(2.75)
    rub(y,.06,118,1050,.6,-.22,.028,.12)
    body(y,.168,214,.74,-.16,.053,wood)
    for t,x,k in ((.176,-.48,.45),(.235,.47,.38),(.497,.41,.16),(.79,-.52,.077)):
        for gap,partial in enumerate((3402,4241,6979,9243)):
            body(y,t+.019*gap,partial+x*221,.23*k,x,.053,metal)
        body(y,t+.004,1318.51 if x<0 else 1975.53,k*.42,x,.283,metal)
    return wet(y,1.1,.39)

def _dropTitle(x, note):
    # Wooden tabs release from the header, from left to right.
    y=frames(1.33)
    body(y,.028,491,.43,x,.021,wood)
    rub(y,.045,1280,7110,.13,x,.03,.054)
    body(y,.138,352,.31,x,.028,wood)
    rub(y,.134,328,3248,.45,x,.005,.028)
    body(y,.14,note,.145,x,.178,metal,.005)
    return wet(y,1.14,.36)

def dropSmall(): return _dropTitle(-.5,587.33)
def dropRed(): return _dropTitle(-.19,880.)
def dropHomeward(): return _dropTitle(.19,739.99)

def fillTin():
    # A little waxed parcel settles into a box with a papery rustle.
    y=frames(1.22)
    rub(y,.011,870,7730,.219,-.16,.045,.066)
    body(y,.085,207,.88,-.04,.041,wood)
    body(y,.092,478,.22,.074,.027,wood)
    for i in range(13):
        rub(y,.074+.0073*i,1400+53*i,5142,.24/(i*.21+1),.08,.00097,.008)
    return wet(y,.37,.12)

def crispyPaper():
    y=frames(1.84)
    for j,(start,d,x) in enumerate([(.025,.21,-.33),(.318,.24,-.08),(.7,.16,.3)]):
        rub(y,start,640,3150,.5,x,.061,.067)
        for xfr in np.sort(rng.uniform(0,d,32)):
            aa=rng.uniform(.096,.49)
            spot=x+xfr*.6
            rub(y,start+xfr,1200,7520,aa,spot,.0011,.008)
            body(y,start+xfr,415+rng.uniform(0,660),aa*.32,spot,.009,wood)
    return wet(y,.37,.19)

def breadTongs():
    y=frames(2.18)
    for t,k in ((.039,.57),(.156,.36),(.716,.93),(.761,.45)):
        body(y,t,1616,k,-.33+t*.43,.071,metal)
        body(y,t+.009,783,k*.61,.025,.044,metal)
        body(y,t,3924,k*.41,-.31+t*.43,.238,metal)
        rub(y,t,871,6136,k,.04,.002,.027)
    rub(y,.644,321,1464,.6,.13,.076,.118)
    body(y,.723,261,.96,.14,.067,wood)
    return wet(y,1.32,.37)

def morningCall():
    # Tiny three-octave phone speaker. This is the exact recording from
    # the previous lesson, now heard across the stall.
    return wet(band(finalSong(),612,4000),.42,.23)

def smallGuest():
    # The original cracked, split brass bell from the drawer, in free air.
    y=frames(1.75)
    rub(y,.012,158,1197,.25,.21,.031,.052)
    wool_tone(y,.075,.88,.16,False)
    wool_tone(y,.084,.17,.13,False)
    return wet(y,.82,.29)

def oldAnswer():
    # The lip hits the scuff on a low stool. The cloth kills the treble,
    # but the seat and the floor answer separately.
    y=frames(1.43)
    rub(y,.009,128,2187,.243,.07,.021,.027)
    for at,f,vol,duration in ((.06,402,.57,.054),(.064,235,.68,.071),(.077,139,.26,.112)):
        body(y,at,f,vol,.07,duration,wood,.00091)
    wool_tone(y,.061,.076,.078,True)
    rub(y,.09,187,1380,.124,.1,.014,.059)
    return wet(y,.82,.29)

def tightThread():
    y=frames(1.83)
    rub(y,.018,880,4910,.26,-.32,.002,.014)
    for k,v in enumerate((.7,.42,.16,.049,.023,.02),1):
        body(y,.027,369.994*k*(1+.003*k*k),v,-.19,.137/(k**.55),[(1,1,1)],.002)
    rub(y,.072,197,1843,.084,-.18,.003,.151)
    return wet(y,.82,.29)

def lampCord():
    y=frames(1.68)
    for k in range(7):
        x=-.34+.006*k
        rock=.014*k+.008
        body(y,rock,2949+55*k,.079,x,.011,metal)
        rub(y,rock,1456,8252,.064,x,.001,.004)
    rap(y,.113,564,.66,-.33)
    body(y,.12,3410,.114,-.32,.105,metal)
    rub(y,.126,1480,7279,.311,-.32,.002,.016)
    rap(y,.232,699,.23,-.34)
    for k in range(3):
        body(y,.292+.116*k,2476,.125/(k+1),-.35+.05*k,.077,metal)
    return wet(y,.82,.258)

def lampStop():
    y=frames(1.58)
    rub(y,.012,133,1565,.245,.41,.024,.064)
    rap(y,.092,395,.71,.33)
    body(y,.1,2661,.26,.32,.062,metal)
    body(y,.101,1539,.16,.34,.171,metal)
    rub(y,.105,1224,6280,.14,.32,.017,.034)
    return wet(y,.85,.31)

def frontSeat():
    # One pair of palms, softly cupped. Two tentative taps, then four more.
    y=frames(3.4)
    for j,(t,k,x) in enumerate(((.057,.78,.28),(.42,.91,.24),(.982,.73,.24),(1.287,.95,.17),(1.577,1,.14),(1.941,.68,.1))):
        rub(y,t,286,1853,.52*k,x,.0016,.014)
        rub(y,t+.003,1118,4787,.416*k,x,.0011,.008)
        rub(y,t+.004,4080,8153,.201*k,x,.0014,.011)
        body(y,t+.006,612+j*14,.32*k,x,.022,[(1,1,1),(1.43,.42,.56),(3.2,.055,.43)],.001)
        rub(y,t+.066,126,951,.065*k,x,.026,.066)
    return wet(y,1.29,.43)

def _cycle(lower, taps):
    # A clamped brass bell, with a split first mode and the tiny return
    # of the spring. The upstairs one is a shade brighter and quite close.
    y=frames(taps[-1]+2.65)
    p=.34 if lower else -.3
    f=1174.66 if lower else 1321.4
    for i,t in enumerate(taps):
        gain= (1,.88,.96)[i]
        rap(y,t,663,.13,p)
        rub(y,t+.026,546,3850,.32,p,.0024,.014)
        for ratio,amt,length in [(1,.58,.371),(1.005,.26,.314),(1.92,.052,.19),(2.734,.185,.182),(3.786,.073,.106),(5.375,.018,.117)]:
            for echo,level,x in [(0,1,p),(.072,.213,-p),(.158,.093,p*.58)]:
                body(y,t+.035+echo,f*ratio,gain*amt*level,x,length,[(1,1,1)],.00122)
        rub(y,t+.133,782,5120,.119,p,.003,.009)
        body(y,t+.138,f*.4,.13,p,.026,metal)
    return wet(y,1.9 if lower else 1.38,.61 if lower else .35)

def oneFloor():
    return _cycle(True,[.04])

def twoFlights():
    return _cycle(False,[.049,.411])

def lowerIt():
    return _cycle(False,[.05])

def goingUp():
    return _cycle(True,[.05,.45])

def meetHalfway():
    # Two taps at the habitual speed, then a slightly late third.
    return _cycle(True,[.05,.45,1.095])

def windItUp():
    y=frames(2.68)
    for i,t in enumerate([.061,.23,.384,.51,.639,.755,.887,1.038,1.22,1.446]):
        pos=-.41+.04*i
        rub(y,t,215,1720,.3,pos,.008,.063)
        body(y,t,349-3*i,.31,pos,.038,wood)
        body(y,t+.009,954+1.3*i,.065,pos,.064,metal)
        rub(y,t+.046,1094,5159,.084,pos,.003,.009)
    rub(y,.04,244,957,.41,-.25,.316,.424)
    rap(y,1.468,216,.78,.16)
    body(y,1.481,523,.31,.22,.074,wood)
    return wet(y,1.68,.39)

def looseStep():
    y=frames(2.73)
    for x,at in ((-.28,.037),(.28,.409)):
        rub(y,at,161,1823,.37,x,.003,.07)
        body(y,at,111,.81,x,.09,wood)
        body(y,at+.023,264,.34,x,.049,wood)
    # Two close bends of iron on the second footfall.
    for at,a,b,p in ((.445,241,321,.26),(.642,306,229,.19)):
        t=time(.214)
        ph=2*np.pi*np.cumsum(a+(b-a)*np.sin(np.minimum(1,t/.166)*np.pi*.5)+2*np.sin(t*86))/S
        env=np.sin(t/.214*np.pi)**2
        pan(y,at,(np.sin(ph)+.28*np.sin(2.081*ph)+.22*np.sin(3*ph))*env*.13,p)
        rub(y,at+.012,178,1542,.24,p,.026,.042)
    return wet(y,2.08,.48)

def rind():
    y=frames(2.12)
    for t,k,p in [(.026,.52,.36),(.372,.83,.18),(.742,1,-.03),(.966,.53,-.14)]:
        rub(y,t,587,3453,.41*k,p,.018,.037)
        rub(y,t+.003,138,1821,.42*k,p,.022,.069)
        for a in sorted(rng.uniform(.022,.115,13)):
            x=p-.93*a
            rub(y,t+a,1120,8355,.27*k,x,.0008,.009)
            body(y,t+a,rng.uniform(514,2300),k*.104,x,.006,wood)
    return wet(y,.84,.24)

def dropHome(): return _dropTitle(.51,587.33)

def lensCap():
    # The spring clips catch the two ends of the lens ring.
    y=frames(1.13)
    rub(y,.019,225,2468,.37,-.074,.025,.048)
    for t,x,f,k in ((.125,-.12,681,.63),(.179,.08,773,.59),(.22,-.022,503,.19)):
        rub(y,t,1113,8498,.38*k,x,.0016,.012)
        body(y,t,f,k,x,.022,wood,.00079)
        body(y,t+.002,3682,k*.24,x,.027,metal)
    return wet(y,.7,.29)

def _tally(on):
    # The LED switch and the camera's soft piezo acknowledgment.
    y=frames(1.12)
    rub(y,.012,176,1820,.43,.14,.016,.025)
    for t,k in ((.047,.93),(.1,.56)):
        body(y,t,483,k,.12,.036,wood)
        rub(y,t,1302,7146,k*.51,.11,.00091,.009)
    for j,f in enumerate((1174.66,1760) if on else (1318.51,880)):
        t=time(.086)
        env=np.sin(np.pi*t/.086)**3
        pan(y,.139+.076*j,.15*env*(np.sin(t*2*np.pi*f)+.1*np.sin(t*4*np.pi*f)),.17)
    return wet(y,.88,.23)

def recordOn(): return _tally(True)
def recordOff(): return _tally(False)

def paperSun():
    # The cutout falls beyond the strip of sea. The real paper catches
    # on the rim, then a very small, imaginary splash answers from below.
    y=frames(2.28)
    rub(y,.029,773,4937,.29,.38,.03,.092)
    rub(y,.196,317,2118,.42,.32,.006,.038)
    body(y,.21,205,.48,.29,.06,wood)
    for at,k,f in ((.246,.91,359),(.348,.41,563),(.432,.34,747),(.511,.17,1087)):
        t=time(.26)
        hz=f*(1+.86*np.minimum(1,(t/.119)**1.13))
        pan(y,at,k*waves(hz)*fade(t,0,.003,.037),.38-1.27*(at-.246))
    for j in range(29):
        at=.253+.53*(j/29)**1.3
        rub(y,at,633,7255,.136*(1-j/29),.2+rng.uniform(-.4,.32),.009,.067)
    return wet(y,1.41,.38)

def goingAround():
    # From the far side of the table round to the empty seat.
    y=frames(3.39)
    for j,(t,x,k) in enumerate(((.032,.64,.6),(.428,.45,.78),(.76,.17,.94),(1.19,-.14,.99),(1.611,-.35,.71))):
        rub(y,t,118,1051,.48*k,x,.002,.052)
        body(y,t,115+8*(j%2),k,x,.08,wood)
        body(y,t+.011,326-14*(j%2),.22*k,x,.034,wood)
        rub(y,t+.026,312,3880,.19*k,x-.066,.086,.132)
        if j<4:
            rub(y,t+.224,102,1369,.068*k,x+.06,.051,.081)
    return wet(y,1.69,.42)

def parcelKnot():
    y=frames(2.36)
    for k,t,x in [(1,.024,-.4),(.68,.281,.32),(.74,.628,-.21),(.97,.818,.06)]:
        rub(y,t,427,3212,.41*k,x,.11,.054)
        for j in range(18):
            at=t+.146*(j/18)**.74
            body(y,at,630+14*j,.138*k,x,.007,wood)
            rub(y,at,1216,8260,.223*k,x,.0012,.0069)
    body(y,1.16,291,.21,.019,.094,wood)
    rub(y,1.153,134,1228,.49,.05,.002,.058)
    wool_tone(y,1.14,.185,.074,True)
    return wet(y,.96,.33)

# Ambient bed and gestures have independent trims in the game.
sounds = [
    (dropHome,-30), (lensCap,-31.5), (recordOn,-31.2), (recordOff,-31.7), (paperSun,-29.4), (goingAround,-29.8), (parcelKnot,-31.5),
    (oneFloor,-30), (twoFlights,-30), (lowerIt,-30), (goingUp,-31), (meetHalfway,-29.8), (windItUp,-30.2), (looseStep,-31), (rind,-33.1),
    (lampCord,-31), (lampStop,-31), (frontSeat,-30),
    (smallGuest,-29.2), (oldAnswer,-28.8), (tightThread,-30.2),
    (fillTin,-29), (crispyPaper,-33), (breadTongs,-32), (morningCall,-29),
    (littleShears,-32), (balancePan,-31), (dropSmall,-31), (dropRed,-31), (dropHomeward,-30),
    (goldSwallow,-31), (blueWave,-31), (roseSwallow,-31), (greenWave,-32), (firstSong,-29), (finalSong,-29), (teacupQuestion,-30), (teacupAnswer,-30),
    (twoClicks,-32), (myClick,-33), (herClick,-33), (threeKnuckles,-32), (sleevesTwice,-32), (teacupSea,-32),
    (windpaper,-31), (leadpencil,-34),
    (clasps,-31), (slideLow,-34), (slideHigh,-32), (peck,-33),
    (mittenInside,-33), (mittenOutside,-31),
    (truck,-29), (keyring,-29), (bump,-27), (drop,-29), (rim,-28),
    (cupEcho,-29), (belowTwo,-27), (circuit,-30), (motors,-33),
    (wire,-33), (halfRing,-29), (phone,-30), (buzz,-31), (smsMany,-31),
    (roller,-27), (snap,-28), (plums,-27), (chalk,-31), (tear,-28),
    (faucet,-29), (splash,-28), (gatefall,-28),
    (nib,-31), (mailflap,-29), (jointap,-30),
    (penfall,-29), (finechain,-34), (creases,-30), (loosepages,-31),
    (collapse,-28), (paperKnock,-29), (tailTap,-28), (shoe,-28),
    (breath,-33), (socket,-28), (spacebar,-27), (vending,-30),
    (coupling,-28), (traction,-30), (closing,-29), (flange,-31),
    (awning,-30), (goodnight,-29), (rustle,-31), (wings,-30),
    (wingstretch,-31), (teabase,-30), (pendulum,-33), (springopen,-30), (coatfall,-32),
    (chessman,-29), (tinleaf,-30), (hotwater,-29), (stationpress,-29), (shortbread,-32),
    (scoot,-32), (heavycase,-30), (receiver,-30),
    (bookroll,-30), (splitshell,-31), (slippers,-30), (threechoices,-30),
    (ovendone,-30), (underhill,-30), (heelback,-30), (soydrops,-29), (sleevefilm,-32),
    (smearstars,-31), (twostamps,-29), (openTape,-30), (inkPad,-32), (thirdPlum,-28),
    (oldbox,-31), (firstword,-33), (cleartext,-32),
    (cranechips,-31), (inkbirds,-31), (oldwatch,-33), (warmonce,-32), (warmtwice,-32),
    (housebell,-30), (kitchen,-30), (boilingover,-30), (threebowls,-30),
    (sixthfish,-30), (seventhfish,-31),
    (steamyglass,-32), (fallenumbrella,-30), (raildrawer,-30), (keycaps,-32),
    (platformdoors,-30), (lastcoach,-30), (camphor,-32), (stepthree,-30), (stepfour,-30), (stepfive,-30),
]
if __name__ == '__main__':
    D.mkdir(exist_ok=True)
    for fn, target in sounds:
        seed = 4000 + sum((i+1)*ord(c) for i,c in enumerate(fn.__name__))
        foley.rng = np.random.default_rng(seed)
        rng = np.random.default_rng(seed+180)
        encode(fn.__name__, fn(), target, fn is motors)
