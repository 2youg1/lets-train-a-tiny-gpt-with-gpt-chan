# SPDX-License-Identifier: MPL-2.0
"""Hand-scored acoustic gestures and two looping rooms for the second edition.
All sources are synthetic. Times in seconds. The metal bell's partials return
in the first phone notification, the cassette and in the tea bowl at 7 pm.
"""
import numpy as np
from foley import D, S, frames, encode, pan, wet, noise, time, slow, fade, ceramic, waves

rng = np.random.default_rng(6382)


def body(y, onset, f, gain, pos, decay, mix, attack=.0015):
    t = time(min(5.4, max(.18, 7*decay)))
    b = np.zeros_like(t)
    for ratio, amplitude, sustain in mix:
        if ratio * f > S/2 - 400:
            continue
        b += np.exp(-t / (decay*sustain)) * amplitude * np.sin(2*np.pi*t*f*ratio)
    pan(y, onset, b * np.minimum(1, t / attack) * gain, pos)


def rub(y, at, low, high, vol, pos, a, r):
    t = time(a + r*7)
    x = noise(a + r*7, low, high)[:, 0]
    pan(y, at, x * fade(t, 0, a, r) * vol, pos)


wood = [(1, 1, 1), (1.41, .61, .68), (2.55, .24, .49), (4.21, .2, .28), (6.5, .07, .40)]
metal = [(1, 1, 1), (1.002, .25, .86), (1.98, .18, .52), (2.72, .24, .43), (4.15, .13, .23), (6.36, .033, .17)]


def rap(y, at, f, gain, pos):
    body(y,at,f,gain,pos,.073,wood)
    rub(y,at,116,1550,.45*gain,pos,.0017,.019)
    rub(y,at+.001,1100,4500,.18*gain,pos,.002,.009)


def knock():
    y=frames(1.8)
    rap(y,.045,130,1,-.16)
    rap(y,.35,139,.86,-.17)
    return wet(y,1.05,.59)


def below():
    y=frames(2.5)
    for t in [.19, .49, .795]:
        rap(y,t,90+rng.uniform(0,5),.88,.51)
    return wet(y,1.61,.74)


def latch():
    y=frames(2.35)
    for t, f, v in [(0.04,330,.82),(.1,710,.60),(.21,147,.88),(.45,128,.5)]:
        body(y,t,f,v,.37,.032,wood)
        rub(y,t,410,3510,v*.43,.37,.003,.022)
    t=time(1.05)
    v=1.8*fade(t,0,.28,.44)*(.46+.51*slow(t,.107))
    freq=288+63*np.sin(4*t) + 13*slow(t,.073)
    pan(y,.32,(waves(freq)+.33*waves(2*freq)+.14*waves(3*freq))*v*.16,.44)
    rub(y,.3,112,1300,.14,.35,.3,.27)
    return wet(y,.62,.28)


def mechanism(y, t, scale=1, pos=0):
    for delay, f, amp in [(0,536,.24),(.012,310,.9),(.02,1035,.27),(.056,286,.45)]:
        body(y,t+delay,f,.65*scale*amp,pos,.026,wood)
        rub(y,t+delay,705,6400,.48*amp*scale,pos,.0007,.009)


def rewind():
    y=frames(1.64)
    mechanism(y,.02,1.15,-.36)
    t=time(.65)
    f=370+470*np.sin(t*4.7)+30*slow(t,.085)
    env=np.sin(np.pi*t/t[-1])**.4
    pan(y,.1,(waves(f)+.47*waves(1.97*f)+.22*waves(2.99*f))*.054*env,-.29)
    rub(y,.08,1700,5600,.102,-.33,.07,.24)
    mechanism(y,.746,.66,-.32)
    return wet(y,.46,.23)


def crossing():
    y=frames(4.25)
    t=time(4.25)
    y+=noise(4.25,198,730)*(.071*fade(t,0,.65,1.08))[:,None]
    y+=noise(4.25,1160,4200)*(.04*fade(t,.06,.61,1.18))[:,None]
    for i,on in enumerate([.76,1.33,1.91]):
        body(y,on,739.99,[.95,.84,.63][i],-.16,.54,metal,.006)
    # Wavering tape transport, with reflections in the other ear.
    t=time(4.25)
    drag=np.arange(len(t)) + 2.13*np.sin(2*np.pi*3.83*t)+7.5*np.sin(2*np.pi*.82*t)
    for j in range(2):
        y[:,j]=np.interp(drag,np.arange(len(t)),y[:,j])
    return wet(y,1.86,.48)


def sms():
    y=frames(1.61)
    for a,f,amp in [(.01,740,.54),(.136,1109,.33)]:
        body(y,a,f,amp,.09,.158,metal,.009)
    return wet(y,.54,.24)


def ring():
    y=frames(3.24)
    for n in [0,1]:
        for i,f in enumerate([739.99,622.25,830.61]):
            body(y,.04+n*1.47+i*.193,f,.28,-.26,.156,metal,.016)
    return wet(y,.83,.36)


def kettle():
    y=frames(1.32)
    rub(y,0,690,7050,.16,.4,.05,.13)
    mechanism(y,.17,1.47,.34)
    body(y,.182,577,.24,.42,.122,metal)
    return wet(y,.7,.42)


def shutter():
    y=frames(1.22)
    for t,v in [(.02,1.),(.082,.41),(.168,.81)]:
        mechanism(y,t,v,-.13)
        rub(y,t,2100,7450,.39*v,-.15,.001,.018)
    return wet(y,.53,.14)


def keyboard():
    y=frames(1.86)
    for i,on in enumerate([.03,.169,.26,.51,.596,.68,.94]):
        p=.08*np.sin(2*i)-.24
        v=rng.uniform(.6,1)
        body(y,on,rng.uniform(260,340),.5*v,p,.025,wood)
        rub(y,on,1610,7020,.24*v,p,.001,.015)
        rub(y,on+.041,910,4400,.26*v,p,.001,.005)
    return wet(y,.5,.23)


def chime():
    y=frames(5.64)
    for t,pitch,gain,pos in [(0.14,1238,.72,-.47),(.43,1480,.53,-.2),(1.13,1238,.24,-.47),
                             (2.6,2217,.14,-.09),(2.87,1480,.21,-.22)]:
        body(y,t,pitch,gain,pos,.84,metal)
    rub(y,.08,2600,4700,.025,-.2,.46,.58)
    return wet(y,1.41,.64)


def clock():
    y=frames(5.22)
    mechanism(y,.025,.44,-.39)
    body(y,.21,293.665,.89,-.3,1.09,metal)
    body(y,.232,586.17,.17,-.4,.89,metal)
    return wet(y,2,.83)


def backup():
    y=frames(2.0)
    body(y,.006,1108.73,.6,-.19,.215,[(1,1,1),(2.007,.23,.58),(3.1,.11,.4)],.012)
    return wet(y,.62,.27)


def cups():
    y=frames(3.55)
    ceramic(y,.068,1498,.6,-.46)
    ceramic(y,.082,1213,.5,.39)
    body(y,.083,739.99,.175,.12,.77,metal,.004)
    return wet(y,1.78,.58)


def clap():
    y=frames(1.36)
    for j in range(12):
        t=.028+rng.exponential(.006)
        rub(y,t,530+rng.uniform(0,570),rng.uniform(3100,9100),.24,.31,.0006,.008)
    rub(y,.036,240,790,1.3,.29,.002,.019)
    body(y,.032,372,.28,.27,.022,wood)
    return wet(y,1.13,.61)


def rumble():
    y=frames(6.41)
    t=time(6.41)
    for a,s in [(.04,1.),(.58,.68),(1.1,.32)]:
        y+=noise(6.41,38,122)*(fade(t,a,.22,1.1)*s)[:,None]
        y+=noise(6.41,124,470)*(fade(t,a,.35,.94)*s*.38)[:,None]
    rub(y,.35,540,2030,.077,-.51,.078,.31)
    return wet(y,1.8,.55)


def breeze():
    y=frames(33)
    t=time(33)
    y+=noise(33,91,621)*(.37+.51*slow(t,14.42)+.37*slow(t,6.1))[:,None]
    y+=noise(33,877,6301)*(.16+.36*slow(t,13.1)+.11*slow(t,1.7))[:,None]
    for _ in range(230):
        rub(y,rng.uniform(0,33),1800,7850,rng.uniform(.04,.5),rng.uniform(-.9,.9),.026,.054)
    for a in (1.2,2.58,10.19,21.8,26.1):
        pos=rng.uniform(-.71,.71)
        for n in range(rng.integers(1,4)):
            t=time(.148)
            pan(y,a+n*.263,waves(2700+420*np.sin(5.7*t/t[-1]))*.37*np.sin(np.pi*t/t[-1]),pos)
    return wet(y,1.47,.19)


def study():
    y=frames(36)
    t=time(36)
    y+=noise(36,63,201)*(.5+.24*slow(t,10))[:,None]+noise(36,550,2960)*.18
    # An old weight-driven clock at the far side of the room.
    for i in range(36):
        body(y,.22+i,965+120*(i%2),1.74,-.52,.032,wood)
        rub(y,.225+i,1050,5060,.81,-.56,.002,.025)
        rub(y,.263+i,1750,5000,.48,-.56,.002,.009)
    return wet(y,.84,.35)


if __name__ == '__main__':
    D.mkdir(exist_ok=True)
    for fn,level in [(knock,-25),(below,-27),(latch,-26),(rewind,-27),(crossing,-27),
                     (sms,-28),(ring,-30),(kettle,-26),(shutter,-26),(keyboard,-28),
                     (chime,-29),(clock,-29),(backup,-26),(cups,-27),(clap,-25),
                     (rumble,-29),(breeze,-34),(study,-35)]:
        encode(fn.__name__, fn(), level, fn in (breeze,study))
