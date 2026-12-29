"""Things you gather from, the six gates, strongboxes, camps and the King's collection points."""
from kit import *
from stuff import *


def person_hat(m, x, y): pass


def gather(z):
    lo, hi = ROCK[z]; S = STEM[z]
    m = Mesh(50 + z); m.blob((0, 0, .25), (.62, .55, .5), lo, hi, sub=2, wob=.26, jit=.1); m.blob((.5, .2, .1), (.3, .28, .25), lo, hi, sub=1, wob=.3); m.mat = LUME if z == 7 else METAL
    for i in range(9): a = i * 2.4; el = .35 + .13 * (i % 5); m.blob((math.cos(a) * .53 * math.cos(el * .6), math.sin(a) * .47 * math.cos(el * .6), .2 + el * .55), (.13, .13, .12), shade(ORE[z], .75), ORE[z], sub=1, wob=.35, jit=.15)
    m.mat = VCOL; m.build(f'ore{z}', ao=.6)
    m = Mesh(60 + z); m.blob((0, 0, .1), (.55, .5, .3), lo, hi, sub=1, wob=.3); m.blob((-.35, .25, .15), (.3, .25, .35), lo, hi, sub=1, wob=.3); m.mat = GEM; c = GEM_[z]
    for i in range(7):
        a = i * 2.4; t = 0 if i == 0 else .6; p = (math.cos(a) * .25 * (i > 0), math.sin(a) * .22 * (i > 0), .2)
        if z in (2, 3): m.blob((p[0] * 1.3, p[1] * 1.3, p[2] + .15), .17 - .012 * i, shade(c, .7), mix(c, '#ffffff', .3), sub=2 if z == 2 else 1, wob=.04, jit=.12)
        else: m.crystal(p, (math.cos(a) * t, math.sin(a) * t, 1), .75 - .08 * i, .13 if z % 2 else .1, c, mix(c, '#ffffff', .45), 4 if z in (1, 5) else 6)
    m.mat = VCOL; m.build(f'gem{z}', ao=.4)
    m = Mesh(65 + z); [m.blob((x, y, .05), (r, r * .8, r * .55), lo, shade(hi, .85), sub=1, wob=.35, jit=.12) for x, y, r in ((0, 0, .34), (.4, .15, .2), (-.32, .2, .22), (.1, -.35, .18))]; m.build(f'spent{z}', ao=.4)
    # fibres
    m = Mesh(70 + z); f = FIB[z]
    if z == 1:  # flax
        for i in range(11): a = i * 2.4; r = .08 * i ** .5; h = .7 + .2 * ((i * .618) % 1); m.limb([polar(a, r), polar(a, r * 1.6, h)], [.016, .01], 3, S); m.loft([(*polar(a, r * 1.6)[:2], h, .02, .02), (*polar(a, r * 1.6)[:2], h + .05, .085, .085)], 5, f); m.orb(polar(a, r * 1.6, h + .06), .02, '#ffe88a')
    elif z == 2:  # silkweed pods
        for i in range(5): a = i * 1.3; m.limb([polar(a, .05), polar(a, .2, .5), polar(a, .35, .75)], [.03, .02, .015], 4, S); m.blob(polar(a, .36, .8), (.1, .1, .16), '#8a7ab0', '#c8b8e8', sub=1, wob=.05); [m.limb([polar(a, .36, .85), polar(a + d, .5, 1.05 - abs(d) * .3)], [.02, .003], 3, f) for d in (-.5, -.2, .2, .5)]
    elif z == 3:  # hemp
        for i in range(5): a = i * 1.3; m.limb([polar(a, .08), polar(a, .16, .9)], [.025, .012], 4, S); [m.leaf(polar(a, .1 + .08 * k, .2 + .22 * k), a + k * 2.1, .32, .05, S, .5, .7, 3, tip=f) for k in range(4)]
    elif z == 4:  # woolthistle
        for i in range(5): a = i * 1.26; m.limb([(0, 0, 0), polar(a, .22, .5)], [.035, .02], 4, S); m.rosette(polar(a, .22, .46), 6, .16, .03, S, .5, .2, segs=2); m.blob(polar(a, .22, .6), (.13, .13, .13), '#f0e8e8', '#ffffff', sub=1, wob=.2); m.blob(polar(a, .22, .72), (.06, .06, .06), f, f, sub=1, wob=.2)
    elif z == 5:  # cotton
        for i in range(6): a = i * 1.05; h = .4 + .12 * (i % 3); m.limb([(0, 0, 0), polar(a, .15, h * .6), polar(a, .3, h)], [.03, .02, .015], 4, '#8a6a3a'); m.blob(polar(a, .31, h + .07), (.13, .13, .11), '#e8e0d0', '#ffffff', sub=1, wob=.18)
        m.rosette((0, 0, .1), 6, .3, .08, S, .5, .6, segs=2)
    elif z == 6:  # icewool moss on a stone
        m.blob((0, 0, .15), (.42, .38, .28), lo, hi, sub=1, wob=.2); [m.limb([(math.cos(a) * .3, math.sin(a) * .28, .38), (math.cos(a) * .48, math.sin(a) * .44, .25), (math.cos(a) * .5, math.sin(a) * .46, .02)], [.06, .07, .01], 5, ('#ffffff', f)) for a in [i * .7 for i in range(9)]]; m.blob((0, 0, .42), (.35, .32, .12), f, '#ffffff', sub=1, wob=.2)
    else:  # gravesilk: veils on thorns
        for i in range(5): a = i * 1.26; m.limb([(0, 0, 0), polar(a, .2, .5), polar(a + .3, .38, .85)], [.035, .025, .004], 4, S); b = a + 1.26; m.quad([polar(a + .3, .36, .82), polar(b + .3, .36, .82), polar(b, .24, .4), polar(a, .24, .3)], f)
    m.build(f'fib{z}', ao=.3)
    # crops
    m = Mesh(80 + z); f = CROP[z]; d = shade(f, .7)
    if z == 1: [(m.blob((x, y, .1), .16, '#f8f0e8', f, sub=1, wob=.05), m.rosette((x, y, .22), 5, .4, .08, S, 1.4, .8, tip='#8ad05a', segs=3)) for x, y in ((0, -.05), (.4, .15), (-.38, .12), (.05, .42))]
    if z == 2: [m.blob((.25 * math.cos(i * 2.1), .25 * math.sin(i * 2.1), .25), (.28, .27, .26), S, '#5a9ac8', sub=1, wob=.2) for i in range(3)]; [m.orb((.48 * math.cos(i * 1.1), .45 * math.sin(i * 1.1), .22 + .14 * (i % 3)), .07, f) for i in range(9)]
    if z == 3: [(m.blob((x, y, .12), (.15, .15, .15), d, f, sub=1, wob=.03), [m.leaf((x, y, .24), a, .55, .035, '#8ab04a', 1.8, .7, 3) for a in (.5, 2.4, 4.4)]) for x, y in ((0, 0), (.38, .1), (-.35, .15), (.08, .42))]
    if z == 4: [(m.limb([(x, y, 0), (x, y, h)], [.07, .05], 6, '#f4e8d8'), m.cap((x, y, h), r, r * .8, f, '#f4e8d8', 9, '#fff0d8', spot_n=5)) for x, y, h, r in ((0, 0, .35, .28), (.36, .12, .22, .2), (-.32, .18, .25, .2), (.02, -.34, .16, .16))]
    if z == 5: m.limb([(0, 0, 0), (.05, 0, .45)], [.16, .12], 7, '#a87848', jit=.12); m.rosette((.05, 0, .45), 9, .7, .11, S, .7, 1.0, tip='#c8d06a'); [m.blob((.05 + .2 * math.cos(q), .2 * math.sin(q), .36 - .08 * k), .055, d, f, sub=1, wob=0) for q in (0, 1.5, 3, 4.5) for k in range(3)]
    if z == 6: [(m.rosette((x, y, .03), 8, .34, .14, '#4a8a8a', .9, .5, tip=f, segs=3), m.rosette((x, y, .1), 5, .22, .1, f, 1.6, .5, tip='#ffffff', segs=2)) for x, y in ((0, -.05), (.45, .25), (-.42, .2))]
    if z == 7:
        for x, y, r in ((0, 0, .3), (.48, .2, .2), (-.42, .28, .22)): m.loft([(x, y, 0, r * .6, r * .6), (x, y, r * .5, r, r), (x, y, r * 1.1, r * .9, r * .9), (x, y, r * 1.4, r * .3, r * .3)], 10, f, jit=.16); m.limb([(x, y, r * 1.35), (x + .04, y, r * 1.8)], [.04, .025], 5, '#7a6a3a'); m.mat = LUME; [m.box((x + e * r * .35, y - r * .93, r * .85), (r * .25, .04, r * .2), '#ff8a2a') for e in (-1, 1)]; m.box((x, y - r * .97, r * .45), (r * .7, .04, r * .12), '#ff8a2a'); m.mat = VCOL
        m.limb([(-.4, .3, .3), (0, .45, .1), (.5, .3, .25)], .025, 4, '#5a4a3a')
    m.build(f'crop{z}', ao=.4)
    # herbs
    m = Mesh(90 + z); f = HERB[z]
    if z == 1: [(m.limb([(0, 0, 0), polar(a, .15, .45), polar(a, .2, .65)], [.02, .015, .01], 4, S), [m.blob((polar(a, .2)[0] + .08 * math.cos(q), polar(a, .2)[1] + .08 * math.sin(q), .66 + .04 * (k % 2)), .055, d2, f, sub=1, wob=.2) for k, (q, d2) in enumerate(((0, '#e8d8a0'), (1.5, '#e8d8a0'), (3, '#e8d8a0'), (4.5, '#e8d8a0')))]) for a in (0, 1.6, 3.1, 4.7)]; m.rosette((0, 0, .02), 6, .3, .07, S, .7, .7, tip='#8ad05a')
    if z == 2: m.rosette((0, 0, .02), 7, .45, .12, '#2a4a5a', .8, .8, tip='#5a8a9a'); [(m.limb([(0, 0, .1), polar(a, .22, .4), polar(a, .3, .38)], [.02, .015, .01], 4, S), m.blob(polar(a, .3, .31), .07, '#2a1a5a', f, sub=1, wob=0), m.orb(polar(a, .3, .38), .025, '#c8a8ff')) for a in (0, 1.3, 2.6, 3.9, 5.1)]
    if z == 3: [m.leaf((0, 0, .03), i * .9, .42, .16, '#5a7a2a', .3, .3, 3, .1, tip=f) for i in range(7)]; [(m.limb([(0, 0, 0), polar(a, .1, .5)], .018, 4, S), m.loft([(*polar(a, .1)[:2], .48, .07, .07), (*polar(a, .1)[:2], .62, .1, .1), (*polar(a, .1)[:2], .7, .03, .03)], 7, '#d8b03a')) for a in (0, 2.1, 4.2)]
    if z == 4: [(m.limb([(0, 0, 0), polar(a, .2, .42 + .08 * (i % 2))], .016, 4, '#6a5a4a'), [m.leaf(polar(a, .06 + .05 * k, .12 + .11 * k), a + 1.6 * (-1) ** k, .17, .06, '#3a9a7a', .5, .4, 2, tip=f) for k in range(4)]) for i, a in enumerate((0, 1.0, 2.1, 3.2, 4.2, 5.3))]
    if z == 5: [(m.limb([(0, 0, 0), polar(a, .15, .4)], .02, 4, S), [m.leaf(polar(a, .15, .4), a + q, .22, .08, '#c81a1a', 1.2, .6, 3, tip='#ffc03a') for q in (0, 1.25, 2.5, 3.75, 5.0)], m.orb(polar(a, .15, .46), .04, '#ffe88a')) for a in (0, 2.1, 4.2)]
    if z == 6: [(m.limb([polar(a, .05), polar(a, .15, .42), polar(a, .27, .4)], [.016, .013, .01], 4, S), m.loft([(*polar(a, .28)[:2], .25, .1, .1), (*polar(a, .28)[:2], .33, .08, .08), (*polar(a, .28)[:2], .41, .025, .025)], 7, f), m.orb(polar(a, .28, .24), .03, '#8ad8ff')) for a in (0, 1.3, 2.5, 3.8, 5.0)]; m.rosette((0, 0, .02), 6, .28, .05, S, .8, .7)
    if z == 7: m.rosette((0, 0, .04), 8, .42, .09, '#3a1a24', .7, .7, tip=f); [m.limb([(0, 0, .1), polar(a, .18, .25), polar(a, .32, .04)], [.05, .04, .01], 5, (f, '#6a0a1a')) for a in (.4, 1.9, 3.5, 5.0)]; m.orb((0, 0, .2), .08, '#ff3a3a')
    m.build(f'herb{z}', ao=.3)
    m = Mesh(92 + z); m.rosette((0, 0, .01), 6, .28, .05, S, .8, .9, tip=mix(S, '#c8f0a0', .3), segs=2); m.build(f'sprout{z}', ao=.1)
    m = Mesh(95 + z); m.limb([(0, 0, -.1), (0, 0, .35)], [.32, .26], 8, BARKC[z], tip=WOODC[z]); [m.limb([(math.cos(a) * .15, math.sin(a) * .15, .15), (math.cos(a) * .5, math.sin(a) * .5, -.03)], [.13, .03], 5, BARKC[z]) for a in (.3, 1.9, 3.3, 4.8)]; m.build(f'stump{z}', ao=.4)
    # standing stones for essence, each with its own mark
    m = Mesh(100 + z); e = ESS[z]; m.blob((0, 0, 0), (.6, .55, .16), lo, hi, sub=1, wob=.2); m.at(0, 0, 0, ry=.05 * (-1) ** z, rz=.2 * z); m.loft([(0, 0, 0, .34, .24, lo), (0, 0, .5, .32 - .02 * (z % 3), .22), (0, 0, 1.05, .27, .19), (0, 0, 1.35 + .05 * (z % 4), .12, .1)], 5 + z % 3, hi, wob=.08, jit=.1); m.mat = LUME; y = -.235
    marks = {1: [((-.12, .9), (.05, 1.0), (.12, .88), (0, .82)), ((-.14, .65), (.06, .75), (.14, .62))], 2: [[(.09 * math.cos(q) , .8 + .13 * math.sin(q)) for q in (1.2, 2.2, 3.1, 4.1, 5.0)]], 3: [((0, 1.0), (-.1, .8), (0, .68), (.1, .8), (0, 1.0))], 4: [((-.13, .65), (0, .95), (.13, .65), (-.13, .65))], 5: [[(.09 * math.cos(q * .785), .82 + .09 * math.sin(q * .785)) for q in range(9)], ((0, .98), (0, 1.06)), ((0, .66), (0, .58))], 6: [((0, 1.0), (0, .62)), ((-.13, .92), (.13, .7)), ((.13, .92), (-.13, .7))], 7: [((-.13, .82), (0, .92), (.13, .82), (0, .72), (-.13, .82)), ((0, .84), (0, .8))]}[z]
    [m.limb([(x, y + .04 * (zz - .5), zz) for x, zz in l], .022, 4, e) for l in marks]; m.mat = VCOL; m.at(); [m.orb((.5 * math.cos(i * 2.1 + z), .5 * math.sin(i * 2.1 + z), .5 + .25 * i), .05, e) for i in range(3)]; m.build(f'ess{z}', ao=.5)


def stalls():
    C, G = '#5a2a6a', '#f0c84a'; W = '#8a6038'
    def coins(m, x, y, z, n=6): m.mat = METAL; [m.tube((x + .1 * math.cos(i * 2.4), y + .08 * math.sin(i * 2.4), z + .015 * i), (x + .1 * math.cos(i * 2.4), y + .08 * math.sin(i * 2.4), z + .015 * i + .025), .07, .07, 8, '#ffd04a') for i in range(n)]; m.mat = VCOL
    m = Mesh(1); m.box((0, 0, .45), (1.2, .7, .3), W, 1.12, jit=.12); [m.limb([(e * .45 + 0, .42, .3)] and [(e * .35 + math.cos(i * .785) * .26, -.4, .27 + math.sin(i * .785) * .26) for i in range(9)], .04, 4, '#5a3c28') for e in (-1, 1)]; [m.limb([(e * .25, .3, .4), (e * .25, 1.0, .25)], .03, 4, '#7a5434') for e in (-1, 1)]; [m.blob((-.3 + i * .3, .05 * (-1) ** i, .72), (.2, .18, .2), '#b89a60', '#e8d4a0', sub=1, wob=.12) for i in range(3)]; coins(m, .1, -.2, .62); m.build('stall1', ao=.6)
    m = Mesh(2); crate(m, -.3, 0, 0, .7, '#cfc8c0'); crate(m, .45, .15, 0, .55, '#b8a8c8'); [m.tube((-.55 + i * .17, -.3, .52), (-.55 + i * .17, .3, .52), .08, .08, 7, c) for i, c in enumerate(('#a86ae0', '#e8e0ff', '#6a9af0', '#f0a8d8'))]; m.limb([(.4, .1, .4), (.55, -.2, .35), (.6, -.4, .02)], [.12, .09, .1], 5, '#c88af0'); m.build('stall2', ao=.5)
    m = Mesh(3); barrelp(m, -.35, .1, .3, .7, '#7a5a34'); barrelp(m, .3, .2, .27, .62, '#8a6a3a'); m.at(.1, -.4, .24, ry=1.57); m.loft([(0, 0, -.35, .2, .2), (0, 0, 0, .25, .25), (0, 0, .35, .2, .2)], 9, '#6a4a2a', jit=.1); m.at(); m.box((-.35, -.17, .45), (.22, .05, .22), C); m.orb((-.35, -.2, .45), .05, G); m.build('stall3', ao=.5)
    m = Mesh(4); m.box((0, 0, .55), (1.4, .7, .08), W); [m.box((e * .6, 0, .27), (.1, .6, .54), '#6a4a34') for e in (-1, 1)]; m.box((0, 0, .6), (1.0, .6, .02), C); m.mat = GEM; [m.crystal((-.35 + i * .2, -.05 + .1 * (i % 2), .6), (.2 * (-1) ** i, 0, 1), .2, .06, c, '#ffffff') for i, c in enumerate(('#ffd84a', '#ff4a6a', '#6ac8ff', '#8aff9a', '#c88aff'))]; m.mat = METAL; m.tube((.55, .1, .6), (.55, .1, .95), .015, .015, 4, '#c8a04a'); m.tube((.4, .1, .9), (.7, .1, .95), .012, .012, 4, '#c8a04a'); [m.loft([(x, .1, .72, .03, .03), (x, .1, .76, .09, .09)], 7, '#e0b84a') for x in (.42, .69)]; m.mat = VCOL; m.build('stall4', ao=.4)
    m = Mesh(5); m.box((0, 0, .3), (1.1, .65, .55), '#a8703a', jit=.1); [m.box((x, 0, .3), (.08, .69, .58), G) for x in (-.4, .4)]; m.at(0, .3, .6, rx=-.9); m.box((0, 0, .2), (1.1, .1, .5), '#8a5a2e'); m.at(); [m.loft([(-.35 + i * .24, -.02, .55, .1, .1), (-.35 + i * .24, -.02, .72, .01, .01)], 7, c) for i, c in enumerate(('#e8502a', '#ffc03a', '#8a4a1a', '#d8e05a'))]; coins(m, .7, -.3, 0, 7); m.build('stall5', ao=.4)
    m = Mesh(6); [m.tube((e * .65, 0, 0), (e * .65, 0, 1.3), .05, .04, 5, '#7a5a44') for e in (-1, 1)]; m.tube((-.75, 0, 1.25), (.75, 0, 1.25), .04, .04, 5, '#7a5a44'); [m.extrude([(x - .16, -.03, 1.27), (x + .16, -.03, 1.27), (x + .22, -.05, .5), (x, -.05, .35), (x - .22, -.05, .5)], (0, .06, 0), c, jit=.1) for x, c in ((-.4, '#f0f4fa'), (0, '#8a6244'), (.4, '#5a6484'))]; [m.blob((-.3 + .5 * i, -.35, .1), (.28, .2, .12), a, b, sub=1, wob=.15) for i, (a, b) in enumerate((('#a87a50', '#d8b088'), ('#c8d0dc', '#ffffff')))]; m.build('stall6', ao=.4)
    m = Mesh(7); m.box((0, 0, .5), (1.5, .75, .1), '#4a3034'); m.box((0, 0, .56), (1.55, .5, .02), '#8a1a3a'); [m.box((e * .65, 0, .23), (.1, .6, .46), '#3a2428') for e in (-1, 1)]; m.mat = METAL; m.loft([(0, 0, .57, .3, .22), (0, 0, .61, .34, .26)], 11, '#d8b04a'); m.mat = VCOL; m.blob((0, 0, .72), (.24, .17, .14), '#a8542a', '#e89a4a', sub=1, wob=.05); [m.limb([(e * .18, -.05, .7), (e * .3, -.1, .8)], [.06, .03], 5, '#d8803a') for e in (-1, 1)]; [m.loft([(x, 0, .57, .04, .04), (x, 0, .65, .02, .02), (x, 0, .72, .07, .07), (x, 0, .82, .08, .08)], 8, '#e0b84a') for x in (-.55, .55)]; [m.blob((.4, .15 - .3 * i, .62), .07, c, shade(c, 1.3), sub=1, wob=0) for i, c in enumerate(('#a82a4a', '#6aa84a'))]; m.build('stall7', ao=.4)


def gates():
    def posts(m, lo, hi): [m.blob((s * 5.3, 0, .8), (1.0, 1.1, 1.7), lo, hi, sub=2, wob=.3) for s in (-1, 1)]
    for o in (0, 1):  # the toll gate
        m = Mesh(1); posts(m, *ROCK[1]); [(m.box((s * 3.6, 0, 1.6), (1.2, 1.3, 3.2), '#8a6038', .94, jit=.1), m.box((s * 3.6, 0, 3.25), (1.5, 1.6, .2), '#6e4526'), m.loft([(s * 3.6, 0, 3.3, 1.1, 1.1), (s * 3.6, 0, 4.3, .05, .05)], 4, '#5a2a6a', phase=.5), banner(m, s * 3.6, -.72, 2.8, 1.4, .7, '#5a2a6a', '#3a2a20', '#f0c84a')) for s in (-1, 1)]; m.box((0, 0, 3.0), (6.2, .5, .4), '#6e4526')
        for i in range(9): x = -2.6 + i * .65; z = 2.55 if o else 0; m.box((x, 0, (z + 2.9) / 2), (.16, .16, 2.9 - z), '#5a3c28'); m.limb([(x, 0, z + .05), (x, 0, z - .25)], [.09, .004], 4, '#6a6e78')
        if not o: [m.box((0, 0, h), (5.6, .2, .16), '#6e4526') for h in (.8, 1.8)]
        m.build('gate1' + 'o' * o, ao=1)
    for o in (0, 1):  # the great web
        m = Mesh(2); posts(m, *ROCK[2]); [m.limb([(s * 4.0, 0, -.1), (s * 4.3, 0, 1.6), (s * 3.6, 0, 3.4)], [.5, .35, .2], 8, ('#3a3a52', '#6a6a8a')) for s in (-1, 1)]; W = '#eef0ff'
        if not o:
            c = Vector((0, 0, 1.8)); ends = [Vector((math.cos(a) * 3.9, 0, 1.8 + math.sin(a) * 1.9)) for a in [i * .524 for i in range(12)]]; [m.tube(c, e, .03, .03, 3, W) for e in ends]
            for k in (.2, .38, .56, .74, .92): [m.limb([c.lerp(ends[i], k), c.lerp(ends[i].lerp(ends[(i + 1) % 12], .5), k * .9), c.lerp(ends[(i + 1) % 12], k)], .022, 3, W) for i in range(12)]
            [m.blob((x, -.05, z), (.22, .2, .4), '#c8cce0', '#ffffff', sub=1, wob=.12) for x, z in ((-1.6, 1.2), (1.3, 2.3), (.4, .7))]
        else: [m.limb([(s * 4.0, 0, 2.6), (s * 3.4, 0, 1.8), (s * 3.6, 0, .6)], [.03, .04, .01], 4, W) for s in (-1, 1)]
        m.build('gate2' + 'o' * o, ao=1)
    for o in (0, 1):  # the rockslide
        m = Mesh(3); posts(m, *ROCK[4]); L = [(-3.4, .7), (-2.3, 1.1), (-1.0, 1.4), (.3, 1.2), (1.5, 1.45), (2.7, 1.0), (3.6, .8)]
        if not o: [m.blob((x, .2 * (-1) ** i, r * .55), (r, r * .8, r * .9), *ROCK[4], sub=1, wob=.28, jit=.1) for i, (x, r) in enumerate(L)]; [m.blob((x, .1, 1.8 + .2 * i), (.75, .6, .6), *ROCK[4], sub=1, wob=.3) for i, x in enumerate((-1.5, .2, 1.4))]; m.at(.6, -1.0, 1.0, ry=.5); m.tube((-1.2, 0, 0), (1.2, 0, 0), .13, .13, 6, '#7a5434'); m.at()
        else: [m.blob((x, .5 * (-1) ** i, .15), (.45, .4, .3), *ROCK[4], sub=1, wob=.3) for i, x in enumerate((-4, -3.5, -3.7, 3.5, 3.9, 4.1))]; m.blob((0, 0, .0), (2.0, 1.0, .06), '#2a2420', '#4a4038', sub=1, wob=.15)
        m.build('gate3' + 'o' * o, ao=1)
    for o in (0, 1):  # the dwarven door
        m = Mesh(4); posts(m, *ROCK[5]); [m.box((s * 3.7, 0, 1.9), (1.4, 1.4, 3.8), '#8a7a6a', .9, jit=.08) for s in (-1, 1)]; m.box((0, 0, 3.75), (7.4, 1.2, .8), '#a08e78', .96); m.mat = METAL; [m.box((s * 3.7, -.72, 2.0), (.3, .06, 1.8), '#e0a03a') for s in (-1, 1)]; m.mat = LUME; [m.box((-1.8 + i * .9, -.62, 3.75), (.14, .05, .4), '#ffb04a') for i in range(5)]; m.mat = METAL
        for s in (-1, 1):
            if o: m.box((s * 2.95, -1.2, 1.7), (.25, 2.6, 3.2), '#8a5a34')
            else: m.box((s * 1.52, 0, 1.7), (3.0, .3, 3.2), '#8a5a34'); [m.box((s * 1.52, -.17, h), (3.0, .08, .2), '#e0a03a') for h in (.4, 1.7, 3.0)]; [m.tube((s * 1.52, -.2, 1.05 + k * 1.3), (s * 1.52, -.26, 1.05 + k * 1.3), .35, .35, 10, '#4a4e5a') for k in (0, 1)]
        if not o: m.tube((0, -.2, 1.7), (0, -.32, 1.7), .5, .5, 10, '#e0a03a'); m.box((0, -.34, 1.68), (.1, .05, .3), '#1a1410')
        m.mat = VCOL; m.build('gate4' + 'o' * o, ao=1)
    for o in (0, 1):  # the ice wall
        m = Mesh(5); posts(m, *ROCK[6]); m.mat = GEM
        if not o: [m.crystal((-4.2 + i * .68, .3 * (-1) ** i, -.1), (.15 * math.sin(i * 2), .1, 1), 2.6 + 1.1 * ((i * .618) % 1), .55, '#7ac0f0', '#f0fbff', 5) for i in range(13)]
        else: [m.crystal((s * 4.0 + .3 * k, .3 * k, -.1), (.1 * s, 0, 1), .8 - .3 * abs(k), .35, '#7ac0f0', '#f0fbff', 5) for s in (-1, 1) for k in (-1, 0, 1)]; m.blob((0, 0, 0), (2.4, 1.0, .05), '#6ab8e0', '#a8e0f8', sub=1, wob=.1)
        m.mat = VCOL; m.build('gate5' + 'o' * o, ao=1)
    for o in (0, 1):  # the Black Gate
        m = Mesh(6); posts(m, *ROCK[7])
        for s in (-1, 1): m.box((s * 3.9, 0, 2.3), (1.7, 1.7, 4.6), '#2e2830', .88, jit=.1); [m.limb([(s * 3.9 + x, y, 4.5), (s * 3.9 + x * 1.3, y * 1.3, 5.6)], [.22, .01], 4, '#1c1820') for x in (-.6, .6) for y in (-.6, .6)]; m.orb((s * 3.9, -.85, 3.3), .22, '#c86aff'); m.loft([(s * 3.9, -.9, 2.2, .3, .12), (s * 3.9, -.95, 2.5, .34, .16), (s * 3.9, -.9, 2.9, .2, .1)], 7, '#4a424e')
        m.box((0, 0, 4.0), (6.4, .8, .6), '#2e2830'); [m.limb([(-2.4 + i * .8, 0, 4.2), (-2.4 + i * .8, 0, 5.0 + .3 * (i % 2))], [.14, .01], 4, '#1c1820') for i in range(7)]
        if not o: m.mat = LUME; [m.box((0, 0, .5 + i * .6), (6.2, .05, .07), '#c86aff') for i in range(6)]; [m.box((-2.7 + i * .9, 0, 1.9), (.06, .05, 3.6), '#e0a8ff') for i in range(7)]; m.limb([(math.cos(i * .524) * 1.1, -.1, 2.0 + math.sin(i * .524) * 1.1) for i in range(13)], .07, 5, '#ffd0ff'); m.mat = VCOL
        else: m.mat = METAL; [m.box((s * 3.0, -.9, 1.7), (.16, 1.8, 3.3), '#3a343e') for s in (-1, 1)]; m.mat = VCOL
        m.build('gate6' + 'o' * o, ao=1)


def odds():
    C, G = '#5a2a6a', '#f0c84a'
    m = Mesh(1); [m.blob((x, y, .08), (r, r * .8, r * .7), '#3a3e48', '#8a90a0', sub=1, wob=.4, jit=.2) for x, y, r in ((0, 0, .26), (.35, .15, .18), (-.3, .2, .2), (.1, -.32, .16), (-.25, -.2, .14))]; m.build('flint', ao=.4)
    for o in (0, 1):
        m = Mesh(10); m.box((0, 0, .2), (.8, .5, .4), '#4a3a5a', .96, jit=.08); m.mat = METAL; [m.box((x, 0, .2), (.08, .54, .42), G) for x in (-.3, .3)]
        if o: m.mat = VCOL; m.box((0, 0, .41), (.66, .38, .02), '#1a1420'); m.at(0, .3, .42, rx=-1.2); m.box((0, 0, .1), (.8, .5, .2), '#4a3a5a'); m.at()
        else: m.mat = VCOL; m.box((0, 0, .48), (.82, .52, .16), '#5a4a6e', .85); m.mat = METAL; [m.box((x, 0, .49), (.085, .55, .17), G, .85) for x in (-.3, .3)]; m.tube((0, -.26, .36), (0, -.31, .36), .09, .09, 9, '#c8ccd8'); m.box((0, -.32, .35), (.025, .02, .06), '#1a1420'); m.mat = VCOL
        m.build('box' + 'x' * o, ao=.4)
    m = Mesh(11); m.blob((0, 0, 0), (.6, .45, .14), '#5a4030', '#8a6a4a', sub=1, wob=.12); m.box((0, .2, .5), (.09, .07, 1.0), '#7a5434'); m.box((0, .19, .72), (.5, .06, .09), '#7a5434'); m.blob((.05, -.15, .2), (.26, .22, .2), '#a87a4a', '#d8a868', sub=1, wob=.1); m.limb([(-.05, -.15, .36), (.12, -.15, .36)], .04, 5, '#c8443a'); m.orb((-.3, -.2, .16), .05, '#ffb84a'); m.build('grave', ao=.3)
    # the campsite you begin at
    m = Mesh(12); [m.blob(polar(i * .7, .55, .05), .13, *ROCK[1], sub=1, wob=.2) for i in range(9)]; [m.limb([polar(a, .42, .05), polar(a, .06, .25)], [.075, .06], 5, '#6a4a34') for a in (0, 1.05, 2.1, 3.15, 4.2, 5.25)]; m.mat = LUME; [m.limb([polar(i * 1.57, .1, .15), polar(i * 1.57, .15, .38), polar(i * 1.57 + .6, .03, .7)], [.11, .09, .005], 5, ('#ff7a2a', '#ffd860')) for i in range(4)]; m.mat = VCOL; [m.limb([(e * .75, 0, 0), (e * .7, 0, .95)], .03, 5, '#7a5434') for e in (-1, 1)]; m.limb([(-.8, 0, .95), (.8, 0, .95)], .025, 5, '#7a5434'); m.loft([(0, 0, .62, .1, .1), (0, 0, .7, .17, .17), (0, 0, .86, .18, .18)], 9, '#2e3038'); m.build('st_range0', ao=.4)
    m = Mesh(13); A, B = '#d8b884', '#c09a64'; m.extrude([(-1.1, -1.2, .02), (0, -1.2, 1.5), (.03, -1.2, 1.46), (-1.04, -1.2, .02)], (0, 2.4, 0), A); m.extrude([(1.1, -1.2, .02), (0, -1.2, 1.5), (-.03, -1.2, 1.46), (1.04, -1.2, .02)], (0, 2.4, 0), B); [m.box((-.5 + i * 1.0, -1.18, .5), (.35, .02, .28), '#c86a4a', 1, .1) for i in range(2)] and None; m.tube((0, -1.3, 1.5), (0, 1.3, 1.5), .04, .04, 5, '#6e4526'); [m.tube((0, y, 0), (0, y, 1.55), .045, .04, 5, '#6e4526') for y in (-1.2, 1.2)]; [m.tube((e * 1.05, y, .1), (e * 1.4, y * 1.15, 0), .012, .012, 3, '#e8dcc0') for e in (-1, 1) for y in (-1.1, 1.1)]; m.box((-.35, 0, .09), (.6, 1.8, .14), '#5a7a9a'); m.box((-.35, .7, .2), (.5, .35, .12), '#f0e8d8'); m.build('camp_tent', ao=.6)
    m = Mesh(14); m.at(0, 0, .2, ry=1.57); m.loft([(0, 0, -.7, .22, .22), (0, 0, 0, .24, .24), (0, 0, .7, .21, .21)], 9, '#7a5030', jit=.12); m.at(); [m.tube((e * .7, 0, .2), (e * .71, 0, .2), .19, .19, 9, '#e0b880') for e in (-1, 1)]; m.build('camp_log', ao=.3)
    m = Mesh(15); m.blob((0, 0, .24), (.28, .22, .28), '#8a5a34', '#c08a54', sub=2, wob=.05); m.limb([(-.32, .05, .52), (.32, .05, .52)], .1, 8, '#4a7a9a', tip='#c8d8e8'); m.box((0, -.2, .22), (.24, .08, .2), '#a87040'); m.mat = METAL; m.loft([(.4, -.15, 0, .1, .1), (.4, -.15, .12, .12, .12)], 8, '#8a8e9a'); m.mat = VCOL; m.build('camp_pack', ao=.3)
    m = Mesh(16); m.box((0, 0, .62), (1.9, 1.1, .12), '#8a6038'); [m.box((0, e * .55, .85), (1.9, .06, .4), '#a87848') for e in (-1, 1)]; m.box((-.95, 0, .85), (.06, 1.1, .4), '#a87848'); [m.limb([(math.cos(i * .524) * .5, e * .68, .5 + math.sin(i * .524) * .5) for i in range(13)], .05, 5, '#5a3c28') for e in (-1, 1)]; [m.tube((0, e * .68, .5), (math.cos(a) * .5, e * .68, .5 + math.sin(a) * .5), .025, .025, 4, '#6e4526') for e in (-1, 1) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.24)]; [m.tube((.95, e * .35, .6), (2.0, e * .3, .15), .04, .035, 5, '#6e4526') for e in (-1, 1)]; crate(m, -.4, 0, .68, .6, '#9a6638', '#e8b84a'); m.blob((.4, .1, .9), (.3, .3, .25), '#b89a60', '#e8d4a0', sub=1, wob=.12); m.build('camp_cart', ao=.7)
    # where the King collects, in seven climates; and where his men sleep, badly
    for z in range(1, 8):
        p = PAL[z]; m = Mesh(20 + z); m.box((0, 0, .1), (2.8, 2.4, .2), p['stone']); [m.tube((x, y, 0), (x, y, 2.0 if y < 0 else 2.4), .07, .06, 6, p['beam']) for x in (-1.2, 1.2) for y in (-.95, .95)]; m.box((0, -.6, .6), (2.0, .5, .9), p['wood'], jit=.1); m.box((0, -.62, 1.08), (2.2, .65, .08), shade(p['wood'], 1.2)); m.box((0, 1.0, 1.1), (2.4, .1, 1.9), p['wall'])
        if z in (2, 5): m.loft([(0, 0, 2.1, 2.0, 1.8), (0, 0, 2.5, 1.2, 1.1), (0, 0, 3.3, .06, .06)], 8, C); m.orb((0, 0, 3.35), .1, G)
        elif z in (4, 7): [m.box((0, 0, 2.3 + i * .25), (2.9 - i * .6, 2.5 - i * .6, .26), mix(C, '#1a1020', i * .15)) for i in range(4)]
        else: gable(m, 0, 0, 2.15, 2.5, 2.0, 1.0, shade(C, .8), mix(C, '#ffffff', .15), .3, 3)
        banner(m, 0, -.92, 1.02, .75, .8, C, G, G); m.mat = METAL; [m.tube((.6 + .02 * i, -.6, 1.12 + i * .03), (.6 + .02 * i, -.6, 1.145 + i * .03), .09, .09, 8, '#ffd04a') for i in range(4 + z % 3)]; m.mat = VCOL; m.box((-.5, -.6, 1.16), (.4, .3, .08), ['', '#8a3a3a', '#3a5a8a', '#6a6a2a', '#8a5a2a', '#2a8a8a', '#4a6a9a', '#7a1a2a'][z]); m.build(f'post{z}', ao=.9)
    for k in (1, 2, 3):
        m = Mesh(30 + k)
        if k == 1: m.loft([(0, 0, 0, 1.4, 1.4, shade(C, .8)), (0, 0, 1.2, 1.25, 1.25, C), (0, 0, 1.3, 1.45, 1.45, G), (0, 0, 1.4, 1.35, 1.35, mix(C, '#ffffff', .12)), (0, 0, 2.6, .06, .06)], 8, C); m.extrude([(-.35, -1.3, 0), (.35, -1.3, 0), (0, -1.2, 1.2)], (0, .1, 0), '#1e1024'); m.tube((0, 0, 2.5), (0, 0, 3.2), .03, .03, 4, '#5a3c28'); m.extrude([(0, 0, 3.15), (.6, 0, 3.0), (0, 0, 2.85)], (0, .03, 0), G)
        if k == 2: [m.limb([(-1.6 + i * .4, .8, 0), (-1.6 + i * .4, .8, 1.6)], [.17, .03], 5, '#7a5434') for i in range(9)]; [m.extrude([(e * 1.3, -.8, .02), (e * .05, -.8, 1.5), (e * .05, -.8, 1.42), (e * 1.2, -.8, .02)], (0, 1.5, 0), mix(C, '#ffffff', .1 * (e > 0))) for e in (-1, 1)]; banner(m, 1.6, .7, 2.2, 1.0, .6, C, '#3a2a20', G); m.tube((1.6, .75, 0), (1.6, .75, 2.3), .05, .04, 5, '#5a3c28')
        if k == 3: [m.tube((x, y, 0), (x * .8, y * .8, 2.4), .08, .07, 5, '#6e4526') for x in (-.9, .9) for y in (-.9, .9)]; m.box((0, 0, 2.4), (1.9, 1.9, .14), '#8a6038'); [m.box((x, y, 2.75), (.1 if x else 1.8, .1 if y else 1.8, .1), '#7a5434') for x, y in ((-.9, 0), (.9, 0), (0, -.9), (0, .9))]; m.loft([(0, 0, 3.4, 1.4, 1.4), (0, 0, 4.2, .05, .05)], 4, C, phase=.5); [m.tube((x, y, 2.4), (x, y, 3.45), .05, .05, 4, '#6e4526') for x in (-.85, .85) for y in (-.85, .85)]; [m.tube((-.25 if e else .25, -1.15, 0), (-.25 if e else .25, -.9, 2.4), .035, .035, 4, '#7a5434') for e in (0, 1)]; [m.box((0, -1.13 + i * .035, .3 + i * .32), (.5, .05, .05), '#7a5434') for i in range(7)]
        [m.limb([(1.3 - .5, -1.3, .05), (1.3 + .3 * math.cos(a), -1.3 + .3 * math.sin(a), .1)], [.05, .04], 4, '#5a3c28') for a in (0, 2, 4)]; m.orb((1.1, -1.3, .16), .1, '#ff9a3a'); m.build(f'crown{k}', ao=.9)


def make(root):
    for z in range(1, 8): gather(z)
    stalls(); gates(); odds(); finish('nodes', root, 11)
