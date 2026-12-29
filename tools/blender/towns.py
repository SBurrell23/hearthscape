"""Seven towns: every building, plus the wells, carts, lamps and oddments standing about."""
from kit import *


class Vale(Style):  # thatch and timber
    def base(s, m, w, d): masonry(m, 0, 0, -.1, w + .26, d + .26, .32, '#8f897c', .5, .16, .04)
    def wall(s, m, x, y, z, w, d, h):
        b = s.p['beam']; masonry(m, x, y, z, w, d, h, s.p['wall'], .46, .25, .04, odd=('#a89a84', '#d8c49a', '#b8a08a'))
        for e in (-1, 1):
            for f in (-1, 1): m.box((x + e * w / 2, y + f * d / 2, z + h / 2), (.17, .17, h), b, jit=.12)
            m.box((x, y + e * d / 2, z + h - .07), (w, .14, .14), b); m.box((x + e * w / 2, y, z + h - .07), (.14, d, .14), b)
    def roof(s, m, x, y, z, w, d, h=1.2): boards(m, x, y, z, w, d, h, '#a87848', s.along); return shingled(m, x, y, z, w, d, h, *s.p['roof'], .36, s.along, .31, .06, odd=s.p['odd'])
    def tower(s, m): turret(m, [(.1, 1.0, 1.0), (2.3, .85, .85)], s.p['wall'], .42, .27, .04, odd=('#a89a84', '#d8c49a')); turret(m, [(2.35, 1.1, 1.1), (3.2, 1.05, 1.05)], '#a87848', .22, .85, .03, n=8); [m.loft([(0, 0, zz, 1.16, 1.16), (0, 0, zz + .12, 1.16, 1.16)], 14, s.p['beam']) for zz in (2.3, 3.12)]; turret(m, [(3.12, 1.45, 1.45), (3.6, 1.05, 1.05), (4.2, .5, .5), (4.7, .06, .06)], lambda a, t: mix(*s.p['roof'], t), .3, .24, .055, kind='tile', odd=s.p['odd']); s.win(m, 0, -1.09, 2.75, .4, .4); m.limb([(0, 0, 4.6), (0, 0, 5.0)], .03, 4, s.p['beam']); m.mat = METAL; m.extrude([(-.3, 0, 4.95), (.3, 0, 5.05), (.15, 0, 4.85)], (0, .03, 0), '#c8a04a'); m.mat = VCOL; [m.rosette((e * .9, -1.0, .1), 6, .3, .08, '#5a9a4a', .9, .7, tip='#c88ae0', segs=2) for e in (-1, 1)]
    def touch(s, m, k):
        if k == 'hall': m.box((0, 0, 3.55), (.7, .7, .7), '#a87848'); turret(m, [(3.86, .6, .6), (4.5, .04, .04)], s.p['roof'][1], .22, .18, .04, kind='tile', n=8); m.mat = METAL; m.loft([(0, -.36, 3.36, .2, .1), (0, -.36, 3.6, .1, .08)], 8, '#d8a83a'); m.mat = VCOL
        if k == 'homea': [m.blob((1.25, -1.1, .3 + i * .45), (.22, .16, .3), '#3a7a34', '#6ab84a', sub=1, wob=.2) for i in range(2)]
        if k == 'inn': [m.blob((-1.3 + i * 1.0, -1.55, 1.75), (.3, .13, .12), '#3a7a34', ['#e0506a', '#f0c84a'][i % 2], sub=1, wob=.3) for i in range(4)]


class Elf(Style):  # silver curves held up by living birches
    def base(s, m, w, d): turret(m, [(-.1, w * .67, d * .73), (.2, w * .62, d * .68)], s.p['stone'], .5, .15, .03)
    def wall(s, m, x, y, z, w, d, h):
        turret(m, [(z, w * .5, d * .52), (z + h * .5, w * .53, d * .55), (z + h, w * .5, d * .52)], s.p['wall'], .5, .27, .025, odd=('#c8d0e8', '#f4f0f8', '#d0c8e0'), core=.75, x=x, y=y)
        for e in (-1, 1):
            for f in (-1, 1): X, Y = x + e * w * .45, y + f * d * .44; m.limb([(X * 1.05, Y * 1.05, z), (X, Y, z + h * .5), (X * 1.03, Y * 1.03, z + h + .2)], [.11, .08, .1], 6, '#f4f0ea', jit=.12); [m.box((X, Y - .085, z + h * k), (.09, .02, .03), '#4a4650') for k in (.3, .55, .8)]
    def roof(s, m, x, y, z, w, d, h=1.2):
        lo, hi = s.p['roof']; H = h * 1.6; turret(m, [(z - .15, w * .72, d * .76), (z + .02, w * .66, d * .7), (z + H * .3, w * .42, d * .46), (z + H * .62, w * .2, d * .23), (z + H, w * .07, d * .08), (z + H * 1.35, .02, .02)], lambda a, t: mix(lo, hi, min(1, t * 1.3)), .34, .26, .05, kind='tile', x=x, y=y, odd=s.p['odd']); [m.leaf((x + math.cos(a) * w * .66, y + math.sin(a) * d * .7, z - .08), a, .4, .12, hi, .1, -.8, 3) for a in [i * 1.047 + .3 for i in range(6)]]; m.orb((x, y, z + H * 1.38), .09, s.p['glow']); return z + H
    def door(s, m, x, y, z=.2, w=.7, h=1.15): m.at(x, y - .06, z); a = [(-w * .62, 0, 0), (w * .62, 0, 0), (w * .62, 0, h * .7), (0, 0, h * 1.25), (-w * .62, 0, h * .7)]; m.extrude(a, (0, .1, 0), '#c8a86a'); m.extrude([(q[0] * .8, -.03, q[2] * .93) for q in a], (0, .1, 0), '#5a6ab0'); m.at(); m.orb((x, y - .12, z + h * .75), .07, s.p['glow'])
    def win(s, m, x, y, z, w=.46, h=.5): m.mat = LUME; m.tube((x, y + .05, z), (x, y - .08, z), w * .5, w * .5, 10, s.p['glow']); m.mat = VCOL; m.limb([(x + math.cos(i * .628) * w * .52, y - .08, z + math.sin(i * .628) * w * .52) for i in range(11)], .035, 4, '#c8a86a')
    def chimney(s, m, x, y, z, h=1.2, w=.5): m.limb([(x, y, z), (x + .1, y, z + h * .6), (x + .05, y, z + h * 1.1)], [w * .3, w * .22, w * .26], 7, '#f4f0ea'); m.orb((x + .05, y, z + h * 1.12), .1, s.p['glow'])
    def post(s, m, x, y, h, r=.07): m.limb([(x, y, 0), (x * .97, y, h * .5), (x, y, h)], [r * 1.3, r, r * 1.2], 6, '#f4f0ea', jit=.12)
    def lamp(s, m, x, y, z): m.limb([(x, y, z + .3), (x, y, z + .1)], .012, 3, '#c8a86a'); m.orb((x, y, z), .12, s.p['glow'])
    def tower(s, m): m.limb([(0, 0, 0), (.1, .1, 1.3), (-.05, .1, 2.6), (0, 0, 3.6)], [1.05, .7, .62, .7], 10, '#f2eee8', jit=.1); m.loft([(0, 0, 3.0, 1.3, 1.3, '#c8a86a'), (0, 0, 3.12, 1.3, 1.3), (0, 0, 3.15, .8, .8, '#e6e6f0'), (0, 0, 4.0, .85, .85)], 12, '#c8a86a'); Elf.roof(s, m, 0, 0, 4.0, 1.6, 1.6, 1.0); s.win(m, 0, -.88, 3.6, .5); [m.limb([polar(a, .9, .1), polar(a + 1.6, .85, 1.1), polar(a + 3.0, .8, 2.1), polar(a + 4.2, 1.0, 3.0)], [.06, .05, .05, .04], 5, '#5a9a7a') for a in (0, 3.14)]; [m.orb(polar(i * 1.26, 1.2, 2.85), .08, '#c8b0ff') for i in range(5)]
    def touch(s, m, k):
        if k in ('hall', 'lodge', 'inn'):
            for e in (-1, 1): m.limb([(e * 2.3, .8, -.1), (e * 2.0, .9, 2.0), (e * 2.3, .7, 3.5)], [.2, .14, .08], 7, '#f4f0ea', jit=.14); [m.blob((e * 2.3 + math.cos(a) * .5, .7 + math.sin(a) * .5, 3.6 + .2 * math.sin(a * 3)), (.5, .5, .35), '#4a7ab0', '#b8d8f8', sub=1, wob=.2) for a in (0, 1.6, 3.1, 4.7)]


class Mud(Style):  # stilts, mud and hope
    def base(s, m, w, d): [m.limb([(x * w * .42, y * d * .42, -.2), (x * w * .4, y * d * .4, .4)], .1, 6, s.p['beam']) for x in (-1, 0, 1) for y in (-1, 1)]; m.box((0, 0, .22), (w + .5, d + .5, .12), s.p['wood'], jit=.16)
    def wall(s, m, x, y, z, w, d, h):
        turret(m, [(z, w * .54, d * .56), (z + h * .5, w * .57, d * .58), (z + h, w * .5, d * .52)], '#7a745a', .44, .3, .06, odd=('#5f7a3a', '#8a6a40', '#928a70'), x=x, y=y)
        for i in range(7): a = i * .9 + .4; m.at(x + math.cos(a) * w * .55, y + math.sin(a) * d * .56, z + h * (.3 + .5 * ((i * .618) % 1)), rz=a + 1.57, ry=.3 * math.sin(i * 3)); m.box((0, 0, 0), (.5, .06, .16), shade(s.p['wood'], .8 + .1 * (i % 4))); m.at()
    def roof(s, m, x, y, z, w, d, h=1.2):
        lo, hi = s.p['roof']; turret(m, [(z - .2, w * .72, d * .76), (z + h * .35, w * .5, d * .52), (z + h * .8, w * .22, d * .24), (z + h * 1.25, .06, .06)], lambda a, t: mix(lo, hi, t), .4, .3, .085, kind='tile', x=x, y=y, odd=s.p['odd'])
        m.limb([(x + .15, y, z + h * 1.1), (x + .2, y, z + h * 1.25 + .6)], .025, 4, s.p['beam']); m.extrude([(x + .2, y, z + h * 1.25 + .6), (x + .75, y, z + h * 1.25 + .45), (x + .2, y, z + h * 1.25 + .28)], (0, .02, 0), s.p['acc']); return z + h
    def door(s, m, x, y, z=.2, w=.7, h=1.15): m.at(x, y - .12, z + h / 2, ry=.05); m.box((0, 0, 0), (w + .2, .1, h + .14), s.p['beam']); m.box((0, -.05, 0), (w, .08, h), '#a06a3a', jit=.1); [m.box((0, -.1, k), (w * 1.05, .03, .1), '#5a4426') for k in (-.35, .3)]; m.at(); m.blob((x, y - .2, z + h + .2), (.14, .1, .13), '#d8ceb0', '#fff8e4', sub=1, wob=.05); [m.blob((x + e * .05, y - .29, z + h + .2), .032, '#1a1410', '#1a1410', sub=1, wob=0) for e in (-1, 1)]
    def win(s, m, x, y, z, w=.46, h=.5): m.mat = LUME; m.blob((x, y - .04, z), (w * .5, .08, h * .48), s.p['glow'], s.p['glow'], sub=1, wob=.12, jit=.03); m.mat = VCOL; m.at(x, y - .13, z, ry=.4); m.box((0, 0, 0), (.07, .04, h * 1.3), s.p['beam']); m.at(x, y - .13, z, ry=-.6); m.box((0, 0, 0), (.06, .04, h * 1.2), s.p['wood']); m.at()
    def chimney(s, m, x, y, z, h=1.2, w=.5): m.mat = METAL; m.limb([(x, y, z), (x + .1, y, z + h * .5), (x - .1, y, z + h)], w * .28, 7, '#8a7a5a'); m.mat = VCOL; m.orb((x - .1, y, z + h + .03), w * .2, s.p['glow'])
    def tower(s, m): [m.limb([(x * .9, y * .9, -.2), (x * .6, y * .6, 1.6)], .1, 6, s.p['beam']) for x in (-1, 1) for y in (-1, 1)]; m.at(.08, 0, 0, ry=.05); Mud.wall(s, m, 0, 0, .3, 1.7, 1.7, 1.3); m.box((0, 0, 1.7), (2.3, 2.3, .12), s.p['wood'], jit=.15); Mud.wall(s, m, 0, 0, 1.75, 1.5, 1.5, 1.1); Mud.roof(s, m, 0, 0, 2.9, 1.7, 1.7, 1.5); s.win(m, 0, -.82, 2.35); m.at(); m.limb([(1.0, -.6, 1.8), (1.4, -.9, 1.9), (1.4, -.9, 1.4)], .025, 4, s.p['beam']); m.mat = GEM; m.blob((1.4, -.9, 1.2), (.17, .17, .2), '#5a9a2a', '#c8ff5a', sub=1, wob=0); m.mat = VCOL; [m.orb((1.4 + .1 * i, -1.0, 1.15 + .1 * i), .03, '#f0ffb0') for i in (-1, 0, 1)]
    def touch(s, m, k):
        if k == 'hall': [m.limb([(e * 2.2, -1.5, -.1), (e * 2.0, -1.6, 1.4), (e * 1.5, -1.7, 2.2)], [.12, .1, .01], 6, '#f0e8d0') for e in (-1, 1)]
        if k == 'homeb': [m.tube((-1.9, -.9, .1 + i * .05), (-1.4, -1.3, .1 + i * .05), .05, .05, 5, '#7a5434') for i in range(2)]; m.mat = METAL; m.loft([(1.7, -1.1, 0, .22, .22), (1.7, -1.1, .3, .25, .25)], 9, '#8a8e98'); m.mat = VCOL


class Deep(Style):  # squared stone, bronze and runes
    def base(s, m, w, d): m.box((0, 0, .1), (w + .5, d + .5, .34), s.p['beam'])
    def wall(s, m, x, y, z, w, d, h):
        masonry(m, x, y, z, w, d, h, s.p['wall'], .62, .34, .05, odd=('#8a8078', '#b8a890'))
        [m.box((x + e * w / 2, y + f * d / 2, z + h / 2), (.34, .34, h + .04), s.p['beam'], .9) for e in (-1, 1) for f in (-1, 1)]
    def roof(s, m, x, y, z, w, d, h=1.2):
        lo, hi = s.p['roof']
        W, D, U, V = w / 2 * 1.16 + .12, d / 2 * 1.16 + .12, w * .2, .05; m.box((x, y, z + .02), (W * 2 - .1, D * 2 - .1, .12), shade(lo, .6))
        for q in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
            (a, b), (c, e) = q; P = lambda s_, t: (x + (a + (c - a) * s_) * (W + (U - W) * t), y + (b + (e - b) * s_) * (D + (V - D) * t), z + .06 + h * t)
            m.quad([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], shade(lo, .6)); clad(m, P, max(5, round(math.hypot(h, D - V) / .25)), lambda t: max(2, abs((c - a) * (W + (U - W) * t) + (e - b) * (D + (V - D) * t)) / .34), lambda s_, t: mix(lo, hi, t), 'tile', .06, .02, odd=s.p['odd']); m.mat = METAL; m.limb([Vector(P(0, 0)) + Vector((0, 0, .06)), Vector(P(0, 1)) + Vector((0, 0, .06))], .045, 5, shade(s.p['acc'], .85)); m.mat = VCOL
        m.mat = METAL; m.box((x, y, z + h * .98 + .06), (w * .44, .2, .1), shade(s.p['acc'], .85)); [m.box((x + e * (w * .56 + .1), y - d * .56 - .1, z + .14), (.2, .2, .34), s.p['acc']) for e in (-1, 1)]; m.mat = VCOL; return z + h
    def door(s, m, x, y, z=.2, w=.7, h=1.15): m.box((x - w * .68, y - .1, z + h / 2), (.24, .24, h), s.p['beam']); m.box((x + w * .68, y - .1, z + h / 2), (.24, .24, h), s.p['beam']); m.box((x, y - .1, z + h + .12), (w * 1.9, .3, .28), s.p['beam']); m.mat = METAL; m.box((x, y - .03, z + h / 2), (w * 1.1, .1, h), '#a8723a'); [m.box((x, y - .09, z + h * k), (w * 1.1, .04, .07), s.p['acc']) for k in (.2, .8)]; m.mat = LUME; [m.box((x + i * .2, y - .26, z + h + .12), (.07, .02, .14 - .04 * abs(i)), s.p['glow']) for i in (-1, 0, 1)]; m.mat = VCOL
    def win(s, m, x, y, z, w=.46, h=.5): m.box((x, y - .02, z), (w + .26, .12, h + .2), s.p['beam']); m.mat = LUME; [m.box((x + i * w * .33, y - .07, z), (w * .2, .04, h), s.p['glow']) for i in (-1, 0, 1)]; m.mat = VCOL
    def chimney(s, m, x, y, z, h=1.2, w=.5): m.box((x, y, z + h / 2), (w, w, h), s.p['beam'], .8); m.mat = METAL; m.box((x, y, z + h), (w * .95, w * .95, .1), s.p['acc']); m.mat = VCOL; m.orb((x, y, z + h + .08), w * .25, s.p['glow'])
    def post(s, m, x, y, h, r=.07): m.box((x, y, h / 2), (r * 3, r * 3, h), s.p['beam'], .8); m.box((x, y, .1), (r * 4.4, r * 4.4, .2), s.p['stone'])
    def tower(s, m): [masonry(m, 0, 0, .18 + i * 1.05, 2.0 - i * .28, 2.0 - i * .28, 1.05, shade(s.p['wall'], .9 + .08 * i), .5, .33, .04) for i in range(3)]; m.mat = METAL; [m.box((0, 0, 1.25 + i * 1.05), (2.06 - i * .28, 2.06 - i * .28, .1), s.p['acc']) for i in range(3)]; m.mat = LUME; [m.box((x, -.93 + .14 * k, 2.2 + k * .95 - .3), (.09, .06, .34), s.p['glow']) for k in range(2) for x in (-.4, 0, .4)]; m.mat = GEM; m.crystal((0, 0, 3.3), (0, 0, 1), 1.0, .34, '#e8963a', '#ffe0a0'); m.mat = VCOL; [m.limb([(e * .5, f * .5, 3.3), (e * .62, f * .62, 3.8), (e * .35, f * .35, 4.1)], [.09, .07, .02], 5, s.p['beam']) for e in (-1, 1) for f in (-1, 1)]
    def touch(s, m, k):
        if k == 'hall': [(m.box((e * 2.0, -1.75, .5), (.5, .5, 1.0), s.p['stone']), m.blob((e * 2.0, -1.75, 1.25), (.26, .24, .3), '#7a726a', '#c8beb0', sub=1, wob=.08), m.loft([(e * 2.0, -1.95, .75, .05, .04), (e * 2.0, -1.92, 1.1, .2, .12)], 6, '#a89e90')) for e in (-1, 1)]


class Sand(Style):  # sun-baked walls, domes and shade
    def base(s, m, w, d): m.box((0, 0, .08), (w + .4, d + .4, .28), s.p['stone'])
    def wall(s, m, x, y, z, w, d, h):
        masonry(m, x, y, z, w, d, h, s.p['wall'], .56, .28, .03, odd=('#d8a868', '#f4dcae', '#d0b080')); n = round(w / .28)
        for i in range(n): m.box((x - w / 2 + (i + .5) * w / n, y - d / 2 - .02, z + h * .82), (w / n - .03, .06, .12), s.p['acc'] if i % 2 else '#f4e4c0')
        for e in (-1, 1): [m.box((x + e * (w / 2 + .02), y - d / 2 + (i + .5) * .28, z + h * .82), (.06, .25, .12), s.p['acc'] if i % 2 else '#f4e4c0') for i in range(round(d / .28))]
        [m.tube((x + (i - 1.5) * w * .24, y - d / 2 + .1, z + h - .12), (x + (i - 1.5) * w * .24, y - d / 2 - .22, z + h - .12), .05, .05, 6, s.p['beam']) for i in range(4)]
    def roof(s, m, x, y, z, w, d, h=1.2):
        m.box((x, y, z + .08), (w * 1.02, d * 1.02, .22), s.p['stone']); clad(m, lambda a, t: (x - w * .49 + w * .98 * a, y - d * .49 + d * .98 * t, z + .19), round(d / .42), w / .42, s.p['stone'], 'brick', .02, .02); [m.box((x + e * w * .49, y, z + .26), (.12, d * 1.0, .16), s.p['wall']) for e in (-1, 1)]; [m.box((x, y + e * d * .49, z + .26), (w * 1.0, .12, .16), s.p['wall']) for e in (-1, 1)]; [m.box((x + e * w * .46, y + f * d * .44, z + .28), (.3, .3, .3), s.p['wall'], .6) for e in (-1, 1) for f in (-1, 1)]; r = min(w, d) * .36; H = h * .9
        turret(m, [(z + .15, r * .98, r * .98), (z + .38, r * 1.0, r * 1.0)], s.p['wall'], .3, .23, .03, x=x, y=y); turret(m, [(z + .35, r * 1.03, r * 1.03), (z + .35 + H * .4, r * .95, r * .95), (z + .35 + H * .75, r * .6, r * .6), (z + .35 + H, r * .1, r * .1)], lambda a, t: mix(s.p['acc'], '#ffffff', t * .28), .26, .19, .035, kind='tile', x=x, y=y, odd=s.p['odd']); m.mat = METAL; m.limb([(x, y, z + .3 + H), (x, y, z + .7 + H)], [.05, .008], 5, '#e8b83a'); m.blob((x, y, z + .5 + H), .08, '#c8902a', '#ffd86a', sub=1, wob=0); m.mat = VCOL; return z + h
    def door(s, m, x, y, z=.2, w=.7, h=1.15): m.at(x, y - .05, z); a = [(-w * .7, 0, 0), (w * .7, 0, 0), (w * .74, 0, h * .7), (w * .45, 0, h * 1.02), (0, 0, h * 1.22), (-w * .45, 0, h * 1.02), (-w * .74, 0, h * .7)]; m.extrude(a, (0, .12, 0), s.p['acc']); m.extrude([(q[0] * .8, -.03, q[2] * .9) for q in a], (0, .1, 0), '#7a4426'); m.at()
    def win(s, m, x, y, z, w=.46, h=.5): m.at(x, y - .03, z - h * .5); a = [(-w * .5, 0, 0), (w * .5, 0, 0), (w * .5, 0, h * .6), (0, 0, h * 1.1), (-w * .5, 0, h * .6)]; m.extrude([(q[0] * 1.3, 0, q[2] * 1.15 - .05) for q in a], (0, .08, 0), s.p['beam']); m.mat = LUME; m.extrude([(q[0], -.03, q[2]) for q in a], (0, .06, 0), s.p['glow']); m.mat = VCOL; m.at()
    def chimney(s, m, x, y, z, h=1.2, w=.5): m.loft([(x, y, z, w * .5, w * .5), (x, y, z + h * .7, w * .36, w * .36), (x, y, z + h * .9, w * .5, w * .5), (x, y, z + h, w * .4, w * .4)], 8, s.p['wall']); m.orb((x, y, z + h), w * .25, '#ff9a3a')
    def tower(s, m): turret(m, [(.1, 1.0, 1.0), (2.7, .78, .78)], s.p['wall'], .46, .28, .03, odd=('#d8a868', '#f4dcae')); m.loft([(0, 0, 2.7, .78, .78), (0, 0, 2.75, 1.1, 1.1, s.p['stone']), (0, 0, 2.95, 1.1, 1.1, s.p['stone']), (0, 0, 2.96, .62, .62), (0, 0, 3.6, .6, .6)], 10, s.p['wall']); [m.loft([(0, 0, z, r, r), (0, 0, z + .14, r - .01, r - .01)], 14, s.p['acc']) for z, r in ((1.0, .98), (1.9, .915))]; turret(m, [(3.55, .7, .7), (3.9, .85, .85), (4.3, .5, .5), (4.8, .04, .04)], lambda a, t: mix(s.p['acc'], '#ffffff', t * .3), .24, .17, .035, kind='tile', odd=s.p['odd']); m.orb((0, 0, 4.92), .12, s.p['glow']); s.win(m, 0, -.86, 2.3, .36); [m.orb(polar(i * 1.05, .64, 3.3), .07, s.p['glow']) for i in range(6)]
    def touch(s, m, k):
        if k in ('inn', 'homea', 'lodge'): w = 1.6; y = -1.35; [m.extrude([(-1.9 + i * .3, y, 1.35), (-1.6 + i * .3, y, 1.35), (-1.6 + i * .3, y - .75, 1.1), (-1.9 + i * .3, y - .75, 1.1)], (0, 0, .04), s.p['acc'] if i % 2 else '#fff4dc') for i in range(5)]
        if k in ('homea', 'homeb', 'shop'): [m.loft([(1.75 + .1 * i, -1.35 + .35 * i, 0, .12, .12), (1.75 + .1 * i, -1.35 + .35 * i, .2, .2, .2), (1.75 + .1 * i, -1.35 + .35 * i, .38, .09, .09), (1.75 + .1 * i, -1.35 + .35 * i, .46, .13, .13)], 9, ['#b8623a', '#2a9a9a'][i]) for i in range(2)]


class North(Style):  # great logs under great snow
    def base(s, m, w, d): masonry(m, 0, 0, -.1, w + .4, d + .4, .34, s.p['stone'], .55, .17, .05)
    def wall(s, m, x, y, z, w, d, h):
        if z < 1: masonry(m, x, y, z, w + .16, d + .16, h * .46, s.p['stone'], .48, .23, .05, odd=('#a8b0bc', '#6f7a8c')); z += h * .46; h *= .54
        n = max(3, round(h / .3)); r = h / n / 2
        for i in range(n):
            for e in (-1, 1): m.tube((x - w / 2 - .18, y + e * d / 2, z + r + i * r * 2), (x + w / 2 + .18, y + e * d / 2, z + r + i * r * 2), r * 1.08, r * 1.08, 7, shade(s.p['wall'], .9 + .12 * (i % 2)), cap='#d8b080'); m.tube((x + e * w / 2, y - d / 2 - .18, z + r + i * r * 2), (x + e * w / 2, y + d / 2 + .18, z + r + i * r * 2), r * 1.05, r * 1.05, 7, shade(s.p['wall'], .86 + .12 * (i % 2)), cap='#d8b080')
        m.box((x, y, z + h / 2), (w - .1, d - .1, h - .02), shade(s.p['wall'], .6))
    def roof(s, m, x, y, z, w, d, h=1.2):
        h *= 1.35; boards(m, x, y, z, w, d, h, s.p['wood'], s.along); q = m.r.uniform(0, 6)
        drift = lambda a, t: '#f4f9ff' if t > .42 + .2 * math.sin(a * 9 + q) + .1 * math.sin(a * 23 + q) else '#dce8f4' if t > .34 + .2 * math.sin(a * 9 + q) + .1 * math.sin(a * 23 + q) else mix('#4c4654', '#6e6470', t)
        lo, hi = s.p['roof']; t = shingled(m, x, y, z, w, d, h, '#4c4654', '#6e6470', .42, s.along, .32, .06, odd=(), ridge='#eef4fc', col=drift)
        for k in (-1, 1):
            q = ((w if s.along == 'x' else d) / 2 + .32) * k
            for e in (-1, 1): P = lambda a, zz: (x + q, y + a * e, zz) if s.along == 'x' else (x + a * e, y + q, zz); m.limb([P(.35, t - .4), P(-.05, t + .15), P(-.3, t + .5), P(-.45, t + .5)], [.07, .07, .06, .03], 5, s.p['acc'])
        return t
    def door(s, m, x, y, z=.2, w=.7, h=1.15): w *= 1.15; h *= 1.25; m.box((x, y - .1, z + h / 2), (w + .3, .16, h + .2), s.p['beam']); m.box((x, y - .17, z + h / 2), (w, .1, h), '#a8703c', jit=.1); m.mat = METAL; [m.box((x, y - .23, z + h * k), (w, .03, .08), '#5a6070') for k in (.2, .75)]; m.limb([(x + w * .25 + math.cos(i * .785) * .08, y - .26, z + h * .5 + math.sin(i * .785) * .08) for i in range(9)], .018, 4, '#c8a04a'); m.mat = VCOL
    def win(s, m, x, y, z, w=.46, h=.5): super().win(m, x, y - .14, z, w, h); m.box((x, y - .22, z - h * .5 - .08), (w + .24, .16, .09), '#ffffff')
    def chimney(s, m, x, y, z, h=1.2, w=.5): super().chimney(m, x, y, z, h * 1.25, w); m.box((x, y, z + h * 1.25 + .1), (w * .9, w * .9, .08), '#ffffff', .8)
    def tower(s, m): turret(m, [(.1, 1.05, 1.05), (2.6, .85, .85)], s.p['stone'], .45, .28, .05, odd=('#a8b0bc', '#6f7a8c')); [m.tube((0, 0, 2.6 + i * .26), (0, 0, 2.86 + i * .26), 1.05, 1.05, 8, shade(s.p['wall'], .9 + .1 * (i % 2))) for i in range(3)]; turret(m, [(3.3, 1.48, 1.48), (3.5, 1.4, 1.4), (4.2, .75, .75), (5.2, .04, .04)], lambda a, t: '#f4f9ff' if t > .36 + .12 * math.sin(a * 12.57) else '#5c5462', .32, .26, .055, kind='tile'); s.win(m, 0, -.82, 2.95, .4, .36); [m.limb([polar(i * 1.57 + .78, 1.2, 3.35), polar(i * 1.57 + .78, 1.65, 3.6), polar(i * 1.57 + .78, 1.7, 3.9)], [.08, .06, .01], 5, s.p['acc']) for i in range(4)]; m.mat = LUME; [m.box((x, -.99 + .03 * i, 1.7 + .24 * (i % 2)), (.06, .03, .3), '#7ae0ff') for i, x in enumerate((-.45, -.15, .15, .45))]; m.mat = VCOL
    def touch(s, m, k):
        if k == 'hall': [m.limb([(e * 2.4, -1.6, 0), (e * 2.35, -1.65, 1.6), (e * 2.2, -1.9, 2.3), (e * 2.2, -2.2, 2.35)], [.17, .15, .13, .05], 7, s.p['acc']) for e in (-1, 1)]; [m.blob((-1.2 + i * .8, -1.63, 1.55), (.23, .07, .23), ['#c23a3a', '#e8c04a', '#3a6ab0', '#e8e0d0'][i], ['#c23a3a', '#e8c04a', '#3a6ab0', '#e8e0d0'][i], sub=2, wob=0) for i in (0, 3)]
        if k in ('homea', 'homeb', 'inn'): [m.tube((1.9, -1.2 + .02 * j, .1 + .18 * j), (1.9, -.6, .1 + .18 * j), .1, .1, 7, '#9a7048', cap='#e0bc88') for j in range(3)]; m.blob((-1.9, -1.3, .05), (.5, .4, .22), '#dce8f6', '#ffffff', sub=1)


class Ash(Style):  # what is left, held together with canvas
    def base(s, m, w, d): m.box((0, 0, .05), (w + .5, d + .4, .24), s.p['stone'], jit=.14)
    def wall(s, m, x, y, z, w, d, h):
        masonry(m, x, y, z, w, d, h, shade(s.p['wall'], 1.18), .46, .28, .05, odd=('#4a424a', '#7a6e76', '#6a4a4a')); r = m.r
        for e in (-1, 1): [m.box((x + e * w * .47, y + f * d * .46, z + h / 2), (.3, .3, h + .1), s.p['stone'], .92, jit=.12) for f in (-1, 1)]
    def roof(s, m, x, y, z, w, d, h=1.2):
        q = m.r.uniform(0, 6); k = {'x': (w, d), 'y': (d, w)}[s.along]; P = lambda u, v, zz: (x + u, y + v, zz) if s.along == 'x' else (x + v, y + u, zz); boards(m, x, y, z, w, d, h * .9, '#5a4a46', s.along)
        gone = lambda a, t: math.sin(a * 11 + q) * math.sin(t * 7 + q * 2) > .62; t = shingled(m, x, y, z, w, d, h * .9, '#3a3440', '#6a5e6c', .3, s.along, .32, .06, odd=s.p['odd'], skip=gone, ridge='#4a4048')
        a, b, R = -k[0] * .3, k[0] * .12, k[1] / 2 + .3
        for i in range(3): u, v = a + (b - a) * i / 3, a + (b - a) * (i + 1) / 3; m.quad([P(u, -R - .05, z - .08), P(v, -R - .05, z - .12), P(v, -.1, z + h * .9 + .14), P(u, -.1, z + h * .9 + .16)], ('#a08c70', '#8a4a44', '#a08c70')[i], jit=.1)
        [m.limb([P(e, -R - .12, z - .1), P(e, -.1, z + h * .9 + .2)], .025, 4, s.p['beam']) for e in (a, b)]; return t
    def lamp(s, m, x, y, z): super().lamp(m, x, y, z)
    def tower(s, m): turret(m, [(.1, 1.05, 1.05), (1.4, .95, .95), (2.6, .92, .92)], shade(s.p['wall'], 1.18), .44, .28, .05, odd=('#4a424a', '#7a6e76')); [m.box((math.cos(a) * .8, math.sin(a) * .8, 2.6 + h / 2), (.5, .5, h), s.p['stone'], .8, jit=.1) for a, h in ((.3, 1.4), (1.1, 1.9), (1.9, 1.2), (2.7, .6), (5.8, .5))]; m.at(-.2, -.2, 2.85, rx=-.35, ry=.1); m.box((0, 0, 0), (1.7, 1.5, .06), '#8a4a44'); m.at(); s.win(m, 0, -.96, 1.9, .4); [(m.tube((x, -.95, 2.62), (x, -.95, 2.62 + h), .05, .045, 6, '#f4ead0'), m.orb((x, -.95, 2.7 + h), .06, s.p['glow'])) for x, h in ((-.5, .2), (-.3, .32), (.45, .24))]
    def touch(s, m, k):
        [(m.tube((x, y, 0), (x, y, h), .05, .045, 6, '#f4ead0'), m.orb((x, y, h + .07), .055, s.p['glow'])) for x, y, h in ((-1.7, -1.6, .2), (-1.55, -1.7, .12), (1.75, -1.55, .26))]
        if k == 'hall': m.limb([(0, 1.2, 2.0), (0, 1.2, 4.2)], [.4, .3], 6, s.p['stone']); m.mat = LUME; m.tube((0, 1.0, 3.0), (0, .9, 3.0), .55, .55, 10, '#c86a8a'); m.mat = VCOL; m.limb([(math.cos(i * .628) * .58, .88, 3.0 + math.sin(i * .628) * .58) for i in range(11)], .08, 5, s.p['stone']); [m.limb([(0, .86, 3.0), (math.cos(a) * .55, .86, 3.0 + math.sin(a) * .55)], .03, 4, s.p['stone']) for a in (.5, 1.57, 2.6, 3.7, 4.71, 5.8)]


STYLES = {1: Vale, 2: Elf, 3: Mud, 4: Deep, 5: Sand, 6: North, 7: Ash}


def bank(z, p):
    """The town's strongbox: scarred oak and plain iron, with other people's work in it."""
    S, WD = p['stone'], p['wood'] if z != 2 else '#a88a6a'; WD = mix(WD, '#8a6440', .35); iron = '#4c505c' if z != 7 else '#767a86'; worn = shade(iron, 1.45); m = Mesh(z)
    planks(m, (0, .02, .06), (1.7, 1.12, .1), shade(WD, .72), 6); [m.box((e * .6, .02, .02), (.12, 1.0, .06), shade(WD, .5)) for e in (-1, 1)]
    for i in range(4): m.box((0, 0, .18 + i * .14), (1.26, .74, .13), shade(WD, (.82, 1.0, .9, 1.06)[i]), jit=.09)
    [m.box((-.5 + .33 * i, -.375, .2 + .14 * j), (.012, .012, .1), shade(WD, .55)) for i in range(4) for j in range(4) if (i + j) % 2]
    m.mat = METAL; [m.box((x, 0, .4), (.12, .8, .6), iron) for x in (-.44, .44)]; m.box((0, 0, .7), (1.32, .8, .05), iron); [m.box((e * .625, f * .365, .4), (.07, .07, .6), iron) for e in (-1, 1) for f in (-1, 1)]
    [m.blob((x, -.405, zz), .022, worn, worn, sub=1, wob=0) for x in (-.44, .44) for zz in (.18, .32, .46, .6)]; m.box((0, -.395, .55), (.24, .04, .26), iron); m.limb([(-.07, -.43, .52), (-.07, -.44, .63), (.07, -.44, .63), (.07, -.43, .52)], .016, 5, worn); m.box((0, -.44, .48), (.2, .05, .13), worn); m.mat = VCOL; m.box((0, -.468, .48), (.025, .01, .06), '#14100c')
    [m.limb([(e * .66, -.15, .5), (e * .73, -.13, .4), (e * .73, .13, .4), (e * .66, .15, .5)], .026, 5, '#b89a68') for e in (-1, 1)]
    # what is in it: sacks, a bolt of cloth, tools, a few bars and a purse
    m.box((0, 0, .66), (1.12, .62, .06), shade(WD, .45)); sack = ('#b89c6c', '#d8c294')
    for x, y, r in ((-.36, .06, .2), (-.02, .12, .17)): m.blob((x, y, .74), (r, r * .85, r * .8), *sack, sub=2, wob=.09); m.loft([(x, y, .74 + r * .6, r * .3, r * .3), (x, y, .74 + r * .8, r * .2, r * .2), (x, y, .74 + r * 1.15, r * .42, r * .38)], 7, sack[1], wob=.1); m.loft([(x, y, .74 + r * .74, r * .25, r * .25), (x, y, .74 + r * .86, r * .25, r * .25)], 7, '#7a5a34')
    m.tube((.2, .16, .78), (.54, .16, .78), .09, .09, 9, p['acc'], cap=shade(p['acc'], .7)); m.tube((.22, .0, .74), (.52, .0, .74), .065, .065, 9, '#c8b48a', cap='#8a7450')
    m.mat = METAL; [m.box((.3 + .02 * i, -.18 + .07 * (i % 2), .72 + .05 * i), (.3, .1, .05), ('#8a7a68', '#b8763a', '#8a7a68')[i], .85) for i in range(3)]; m.at(-.2, -.17, .8, rx=.2, rz=.35); m.mat = VCOL; m.tube((-.3, 0, 0), (.16, 0, 0), .018, .018, 6, '#a87c4c'); m.mat = METAL; m.box((.18, 0, 0), (.08, .16, .08), worn); m.at(); m.mat = VCOL
    # the lid, thrown back
    arch = lambda r, h: [(-.37 + math.cos(t * math.pi / 8) * r, math.sin(t * math.pi / 8) * h) for t in range(9)]; L = lambda x0, x1, r, h, c: m.extrude([(x0, y, zz) for y, zz in arch(r, h)], (x1 - x0, 0, 0), c)
    m.at(0, .37, .73, rx=-1.12); L(-.62, .62, .35, .24, shade(WD, .8))
    for t in range(6): u = (t + .5) * math.pi / 6; m.at(0, .37, .73, rx=-1.12); m.box((0, -.37 + math.cos(u) * .345, math.sin(u) * .235), (1.27, .16 if 1 < t < 4 else .1, .06 if 1 < t < 4 else .13), shade(WD, (.88, 1.04, .94, 1.08, .9, 1.0)[t]), jit=.08)
    m.mat = METAL; [L(x - .06, x + .06, .405, .3, iron) for x in (-.44, .44)]; m.box((0, -.735, .03), (1.28, .04, .08), iron); m.mat = VCOL; m.box((0, -.37, -.008), (1.1, .6, .02), shade(WD, .6)); [m.box((x, -.37, -.022), (.07, .6, .02), shade(WD, .85)) for x in (-.4, 0, .4)]; m.at()
    # the clerk's end of it: a ledger on a barrel, a sack on the floor
    barrelp(m, .98, -.12, .2, .56, shade(WD, .95)); m.at(.98, -.14, .58, rz=.3); m.box((0, 0, .02), (.3, .22, .04), '#6a3a2a'); m.box((0, 0, .045), (.27, .19, .02), '#f0e4c4'); m.at(); m.limb([(1.06, -.1, .62), (1.12, -.06, .8)], [.006, .02], 4, '#f4f0e8'); m.blob((-.92, -.2, .16), (.2, .18, .17), *sack, sub=2, wob=.09); m.loft([(-.92, -.2, .3, .06, .06), (-.92, -.2, .4, .09, .08)], 7, sack[1], wob=.1)
    m.build(f'st_bank{z}', ao=.5)


def pethouse(z, p):
    """A small house in the local manner, with a paw on the sign, a bowl by the door and a cushion inside."""
    st = STYLES[z](z); m = Mesh(z); S, B, PT = p['stone'], p['beam'], PAINT[z]; w, d, h = 1.3, 1.05, .74; f = .1 - d / 2; st.along = 'y'
    m.box((0, .06, .05), (w + .34, d + .42, .14), S, .95, jit=.08); st.wall(m, 0, .1, .12, w, d, h); st.roof(m, 0, .1, .12 + h, w, d, .62); m.mat = VCOL
    arch = lambda r, y, hh: [(-r, y, .13), (r, y, .13)] + [(math.cos(i * math.pi / 8) * r, y, hh + math.sin(i * math.pi / 8) * r) for i in range(9)]
    m.extrude(arch(.38, f - .16, .46), (0, .14, 0), PT[1]); m.extrude(arch(.29, f - .175, .46), (0, .1, 0), '#150e0a'); m.blob((0, f - .2, .15), (.27, .1, .07), PT[2 % len(PT)], PT[2 % len(PT)], sub=2, wob=.05)
    paw = lambda x, y, zz, k, c: (m.blob((x, y, zz - .03 * k), (.1 * k, .025, .085 * k), c, c, sub=2, wob=0), [m.blob((x + dx * k, y, zz + dz * k), (.036 * k, .022, .048 * k), c, c, sub=1, wob=0) for dx, dz in ((-.115, .06), (-.042, .115), (.042, .115), (.115, .06))])
    x, y = -.93, -.42; m.tube((x, y, 0), (x, y, 1.42), .05, .045, 6, B); m.box((x, y - .04, 1.2), (.56, .06, .46), shade(p['wood'], .7)); m.box((x, y - .065, 1.2), (.48, .05, .38), '#f0e2c0'); paw(x, y - .1, 1.18, 1.15, '#4a3222')
    x, y = .84, -.55; m.loft([(x, y, 0, .2, .2), (x, y, .12, .16, .16), (x, y, .13, .12, .12), (x, y, .09, .1, .1)], 10, PT[1]); [m.blob((x + .055 * math.cos(i * 2.4), y + .055 * math.sin(i * 2.4), .12), .04, '#8a5230', '#c88a4a', sub=1) for i in range(5)]
    x, y = -.45, -.82; m.tube((x - .12, y, .05), (x + .12, y + .06, .05), .028, .028, 6, '#f4ecd8'); [m.blob((x + e * .13, y + .03 * e + .03 + g * .035, .05), .042, '#f4ecd8', '#fffaf0', sub=1, wob=0) for e in (-1, 1) for g in (-1, 1)]
    m.build(f'st_pets{z}', ao=.55)


def works(z):
    """The places you work at, dressed for each town."""
    p = PAL[z]; st = STYLES[z](z); S, B, A, G, WD = p['stone'], p['beam'], p['acc'], p['glow'], p['wood']; B2 = shade(B, 1.3) if z != 2 else '#c8a86a'
    PT = PAINT[z]; TOP = shade(S, 1.16); coals = lambda m, x, y, zz, rx, ry, n=9: (m.blob((x, y, zz), (rx, ry, .07), '#3a1610', '#8a2a14', sub=1), setattr(m, 'mat', LUME), [m.blob((x + math.cos(i * 2.4) * rx * .7 * ((i * .618) % 1) ** .5, y + math.sin(i * 2.4) * ry * .7 * ((i * .618) % 1) ** .5, zz + .05), .045, '#e8501a', ('#ffb040', '#ff7a24')[i % 2], sub=1, wob=.2) for i in range(n)], setattr(m, 'mat', VCOL))
    # the forge: a stone hearth with a hood, bellows, tongs, and an anvil with a bar still hot on it
    m = Mesh(z); masonry(m, 0, .1, 0, 1.1, .9, .6, S, .28, .2, .035); m.box((0, .1, .62), (1.2, 1.0, .07), TOP); coals(m, 0, -.02, .66, .34, .26)
    masonry(m, 0, .42, .65, .8, .26, .55, S, .26, .18, .03); [m.box((e * .42, .12, .92), (.12, .5, .5), shade(S, .9), jit=.1) for e in (-1, 1)]; m.box((0, .12, 1.2), (1.04, .8, .08), TOP); masonry(m, 0, .2, 1.24, .84, .6, .42, S, .26, .2, .03, taper=.62); masonry(m, 0, .24, 1.66, .42, .36, .5, S, .2, .16, .025, taper=.9); m.box((0, .24, 2.18), (.5, .44, .07), TOP); painted(m, 0, -.3, 1.2, .98, .15, PT[0], PT[1:], 5)
    m.mat = METAL; m.box((0, -.42, .67), (1.0, .05, .05), '#5a5e6a'); m.limb([(.44, -.44, .3), (.46, -.46, .62), (.42, -.5, .7)], .014, 4, '#5a5e6a'); m.limb([(.5, -.44, .3), (.5, -.46, .62), (.54, -.5, .7)], .014, 4, '#5a5e6a'); m.mat = VCOL
    m.at(.78, .1, .48, rz=.2); m.box((0, 0, .1), (.32, .56, .05), WD); m.box((0, 0, -.1), (.32, .56, .05), WD); m.loft([(0, 0, -.08, .13, .24), (0, 0, -.03, .16, .27), (0, 0, 0, .13, .24), (0, 0, .03, .16, .27), (0, 0, .08, .13, .24)], 8, '#6a3a2a'); m.at(); m.tube((.6, .1, .5), (.44, .08, .6), .05, .03, 6, '#5a5e6a')
    x, y = -.95, -.25; m.loft([(x, y, 0, .27, .25), (x, y, .3, .24, .22)], 8, '#8a5e3a', jit=.12); m.loft([(x, y, .3, .235, .215), (x, y, .31, .2, .18)], 8, '#b88a5a'); [m.loft([(x, y, h, .272 - h * .1, .252 - h * .1), (x, y, h + .035, .27 - h * .1, .25 - h * .1)], 8, c) for h, c in ((.03, PT[1]), (.225, PT[2]))]; painted(m, x, y - .252, .145, .2, .15, PT[0], PT[1:], 1)
    m.mat = METAL; m.loft([(x, y, .31, .19, .13), (x, y, .36, .13, .09), (x, y, .43, .11, .08), (x, y, .47, .2, .11)], 4, '#4a4e5a', phase=.5); m.box((x, y, .51), (.44, .2, .1), '#5c606e'); m.box((x, y, .562), (.42, .17, .012), '#a8b0c0', jit=.1); m.limb([(x - .2, y, .51), (x - .34, y, .525), (x - .46, y, .55)], [.075, .05, .008], 7, '#6e7280'); m.box((x + .26, y, .53), (.1, .16, .05), '#6e7280'); m.mat = LUME; m.at(x - .02, y, .585, rz=.5); m.box((0, 0, 0), (.3, .05, .03), '#ff8a2a'); m.box((-.1, 0, .003), (.1, .054, .032), '#ffd870'); m.at(); m.mat = VCOL; m.at(x + .16, y - .08, .6, rz=-.7); m.tube((0, 0, 0), (.3, 0, 0), .014, .014, 5, '#a87c4c'); m.mat = METAL; m.box((-.02, 0, 0), (.07, .13, .07), '#7a7e8c'); m.mat = VCOL; m.at(); m.build(f'st_forge{z}', ao=.6)
    # the kitchen range
    m = Mesh(z); masonry(m, 0, .15, 0, 1.3, .8, .56, S, .3, .19, .035, sides='blr'); [masonry(m, e * .48, -.18, 0, .34, .14, .56, S, .2, .19, .035) for e in (-1, 1)]; m.box((0, .1, .46), (.66, .72, .2), shade(S, .85)); m.box((0, -.1, .2), (.62, .1, .4), '#1c120e'); m.box((0, .15, .59), (1.4, .9, .07), TOP); coals(m, 0, -.2, .06, .26, .1, 7); painted(m, 0, -.31, .59, 1.36, .075, PT[0], PT[1:], 9)
    m.mat = METAL; m.loft([(-.3, .1, .64, .16, .16), (-.3, .1, .74, .27, .27), (-.3, .1, .88, .24, .24), (-.3, .1, .92, .27, .27)], 12, '#3a3e48'); m.limb([(-.56, .1, .9), (-.3, .1, 1.14), (-.04, .1, .9)], .013, 4, '#6a6e7a'); m.box((.36, .1, .645), (.42, .5, .04), '#3a3e48'); m.mat = VCOL; m.loft([(-.3, .1, .88, .23, .23), (-.3, .1, .905, .23, .23)], 12, '#d8843a'); [m.blob((-.3 + .12 * math.cos(i * 2), .1 + .12 * math.sin(i * 2), .915), .04, *c, sub=1) for i, c in enumerate((('#c85a2a', '#e88a4a'), ('#6a9a3a', '#a0c85a'), ('#e8d8a0', '#fff4cc')))]; m.blob((.36, .1, .7), (.16, .1, .06), '#a86a3a', '#e0a860', sub=1); m.limb([(-.18, .18, .92), (-.06, .3, 1.14)], .014, 5, WD)
    [m.tube((e * .6, .52, .6), (e * .6, .52, 1.55), .035, .035, 5, B2) for e in (-1, 1)]; m.tube((-.68, .52, 1.5), (.68, .52, 1.5), .03, .03, 5, B2); [m.limb([(x, .5, 1.5), (x, .48, 1.2)], [.012, .06], 5, c) for x, c in ((-.42, '#c85a3a'), (.3, '#6a9a4a'))]; [m.blob((-.1 + .05 * i, .5, 1.42 - .08 * i), .05, '#d8c8a0', '#fff4e0', sub=1) for i in range(4)]; m.mat = METAL; m.loft([(.5, .49, 1.24, .1, .03), (.5, .49, 1.36, .1, .03)], 9, '#b8743a'); m.mat = VCOL; m.build(f'st_range{z}', ao=.6)
    # the work bench: thick planks, a painted apron, a rack of tools
    m = Mesh(z); planks(m, (0, 0, .58), (1.44, .72, .09), shade(WD, 1.1), 5); [m.box((e * .6, f * .27, .27), (.12, .12, .54), B2, 1.1) for e in (-1, 1) for f in (-1, 1)]; m.box((0, .27, .2), (1.2, .07, .08), B2); painted(m, 0, -.335, .45, 1.1, .17, PT[0], PT[1:], 6); planks(m, (0, .34, .92), (1.44, .05, .6), shade(WD, .82), 7, 'y'); m.box((0, .34, 1.24), (1.54, .1, .06), B2); painted(m, 0, .285, 1.24, 1.5, .06, PT[0], PT[1:], 0 or 8)
    m.mat = METAL; m.extrude([(.12, .3, .82), (.52, .3, .87), (.52, .3, 1.02), (.12, .3, .94)], (0, .02, 0), '#b8bcc8'); m.box((-.12, .29, 1.02), (.09, .05, .06), '#7a7e8c'); [m.limb([(x, .3, 1.12), (x, .29, .9)], [.012, .004], 4, '#9a9eac') for x in (-.32, -.26)]; m.box((-.46, -.08, .66), (.08, .3, .05), '#8a8e9a'); m.mat = VCOL; m.box((-.12, .29, .9), (.03, .03, .22), '#a87c4c'); m.box((.04, .3, .92), (.05, .04, .16), '#6a3a1a'); [m.tube((x, .3, 1.12), (x, .3, 1.18), .02, .02, 5, '#6a3a1a') for x in (-.32, -.26)]
    m.at(-.05, 0, .635, rz=.15); m.box((0, 0, 0), (.36, .3, .02), '#c89a68'); m.box((.02, .02, .012), (.2, .16, .008), '#a87444'); m.at(); m.tube((.3, .1, .67), (.48, .1, .67), .045, .045, 8, A, cap='#d8b888'); m.tube((.33, -.12, .66), (.52, -.05, .66), .035, .035, 8, PT[1], cap='#d8b888'); [m.limb([(.1 + .08 * i, -.24 + .03 * i, .635), (.17 + .08 * i, -.22, .66), (.13 + .08 * i, -.18, .64)], .008, 3, '#e8c890') for i in range(3)]; m.build(f'st_bench{z}', ao=.5)
    # the rune altar: the pool and the runes over it are drawn by the game, turning
    R = mix(G, '#8a7af0', .45); m = Mesh(z); turret(m, [(0, .6, .6), (.14, .55, .55)], S, .28, .14, .03); m.loft([(0, 0, .14, .5, .5), (0, 0, .2, .46, .46)], 10, TOP); turret(m, [(.2, .28, .28), (.62, .23, .23)], S, .22, .16, .025, n=8); m.loft([(0, 0, .6, .3, .3), (0, 0, .68, .5, .5), (0, 0, .8, .54, .54), (0, 0, .81, .42, .42), (0, 0, .77, .4, .4)], 10, TOP, jit=.08); m.mat = LUME; m.tube((0, 0, .77), (0, 0, .79), .4, .4, 14, mix(R, '#1a1440', .55))
    for i in range(10): a = (i + .5) * .628; m.at(math.cos(a) * .53, math.sin(a) * .53, .74, rz=a); m.box((0, 0, 0), (.02, .03, .08), R); m.box((0, .03, .02 if i % 2 else -.02), (.02, .05, .02), R); m.at()
    m.mat = VCOL
    for i in (1, 3, 5, 7): x, y, _ = polar(i * .785, .62); m.box((x, y, .3), (.15, .15, .6), shade(S, 1.05), .75, jit=.12); m.box((x, y, .62), (.15, .15, .07), TOP); m.mat = GEM; m.crystal((x, y, .64), (0, 0, 1), .2, .045, R, mix(R, '#ffffff', .4), n=5); m.mat = VCOL
    m.build(f'st_altar{z}', ao=.5)
    # the still
    m = Mesh(z); planks(m, (0, 0, .42), (1.14, .64, .08), shade(WD, 1.05), 4); [m.box((e * .47, f * .23, .2), (.09, .09, .4), B2) for e in (-1, 1) for f in (-1, 1)]; painted(m, 0, -.3, .34, .88, .1, PT[0], PT[1:], 6); m.mat = METAL; [m.tube((-.25 + .15 * math.cos(a), .15 * math.sin(a), .46), (-.25 + .15 * math.cos(a), .15 * math.sin(a), .58), .014, .014, 4, '#4a4e58') for a in (.5, 2.6, 4.7)]; m.loft([(-.25, 0, .57, .15, .15), (-.25, 0, .7, .23, .23), (-.25, 0, .86, .12, .12), (-.25, 0, 1.0, .1, .1)], 12, '#c87c42', jit=.09); [m.loft([(-.25, 0, h, r, r), (-.25, 0, h + .025, r, r)], 12, '#eab070') for h, r in ((.69, .235), (.87, .125))]; m.limb([(-.25, 0, .98), (-.1, 0, 1.14), (.12, 0, 1.02), (.2, 0, .77)], [.06, .05, .035, .025], 7, '#d08a4a'); m.mat = GEM; m.blob((.24, 0, .58), (.13, .13, .13), '#3a9a4a', '#a8f06a', sub=2, wob=0); m.loft([(.24, 0, .68, .04, .04), (.24, 0, .77, .05, .05)], 8, '#c8f0c0'); m.loft([(.44, .1, .46, .06, .06), (.44, .1, .66, .05, .05)], 7, '#d85a8a'); m.loft([(.42, -.16, .46, .045, .045), (.42, -.16, .58, .04, .04)], 7, '#5a9ae0'); m.mat = VCOL; m.tube((.44, .1, .66), (.44, .1, .71), .03, .035, 6, '#c8a070'); [m.leaf((-.02, .18, .46), a, .18, .04, '#5a8f4a', .5, .5, 2) for a in (.3, 1.2, 2.2)]; m.build(f'st_still{z}', ao=.5)
    bank(z, p); pethouse(z, p)
    for lit in (0, 1):
        m = Mesh(z); m.loft([(0, 0, 0, 1.25, 1.25), (0, 0, .16, 1.2, 1.2), (0, 0, .17, 1.0, 1.0), (0, 0, .4, .92, .92), (0, 0, .42, .72, .72), (0, 0, .3, .62, .62)], 14, S, jit=.12); turret(m, [(.0, 1.27, 1.27), (.16, 1.2, 1.2)], S, .42, .16, .03, n=14); turret(m, [(.17, 1.0, 1.0), (.4, .93, .93)], S, .3, .12, .035, n=14); [m.box(polar(i * .628 + .314, .96, .42), (.24, .24, .2), shade(S, .85 + .1 * (i % 3)), .85) for i in range(10)]
        [m.limb([polar(a, .5, .32), polar(a + .3, .06, .75)], [.09, .07], 6, '#5a4030') for a in (0, 1.05, 2.1, 3.15, 4.2, 5.25)]
        for i in range(7): a = i * .898; m.mat = LUME if lit else VCOL; m.box((math.cos(a) * 1.21, math.sin(a) * 1.21, .1), (.1, .1, .12), G if lit else shade(S, .6)); m.mat = VCOL
        if lit: m.mat = LUME; m.limb([(0, 0, .35), (.05, 0, .8), (-.04, 0, 1.25), (.03, 0, 1.75)], [.42, .36, .2, .02], 8, ('#ff7a2a', '#ffe07a')); m.limb([(.2, .1, .4), (.3, .1, .8), (.22, .1, 1.2)], [.2, .14, .02], 6, ('#ff9a3a', '#ffd86a')); m.limb([(-.2, -.1, .4), (-.32, -.1, .75), (-.26, -.1, 1.05)], [.2, .13, .02], 6, ('#ff6a2a', '#ffc04a')); m.mat = VCOL
        else: m.blob((0, 0, .32), (.5, .5, .1), '#3a3634', '#6a6460', sub=1)
        m.build(f'st_hearth{z}{"o" if lit else ""}', ao=.6)
        # the portal: a ring in the local manner
        m = Mesh(z); m.loft([(0, 0, 0, .95, .6), (0, 0, .1, .9, .55), (0, 0, .11, .75, .42), (0, 0, .16, .7, .4)], 10, S, jit=.1); n = 14
        for i in range(n + 1):
            a = -.5 + i * (math.pi + 1.0) / n; m.at(math.cos(a) * .85, 0, 1.15 + math.sin(a) * 1.0, ry=-a); m.box((0, 0, 0), (.24, .3, .27), shade(S if z not in (2, 6) else ('#f0ece6' if z == 2 else WD), .85 + .12 * (i % 3)), .92); m.at()
        m.mat = METAL; m.limb([(math.cos(-.5 + i * (math.pi + 1.0) / n) * .98, 0, 1.15 + math.sin(-.5 + i * (math.pi + 1.0) / n) * 1.13) for i in range(n + 1)], .035, 4, A); m.mat = VCOL; m.orb((0, -.05, 2.32), .1, G if lit else shade(S, .7))
        for i in range(1, n, 2): # a rune cut in every other stone; they wake with the hearth (the light in the ring itself is drawn by the game)
            a = -.5 + i * (math.pi + 1.0) / n
            for f in (-1, 1): m.at(math.cos(a) * .85, f * .152, 1.15 + math.sin(a) * 1.0, ry=-a); m.mat = LUME if lit else VCOL; c = mix(G, '#8ab8ff', .55) if lit else shade(S, .55); m.box((0, 0, 0), (.03, .02, .16), c); m.box((.03, 0, .035 if i % 4 == 1 else -.035), (.075, .02, .028), c); m.at()
        m.mat = VCOL
        m.build(f'st_portal{z}{"o" if lit else ""}', ao=.5)


def props(z):
    p = PAL[z]; st = STYLES[z](z); S, B, A, G, WD = p['stone'], p['beam'], p['acc'], p['glow'], p['wood']; U = lambda i: Mesh(z * 10 + i)
    done = lambda m, i: m.build(f'u{z}_{i}', ao=.5)
    m = U(1); st.post(m, 0, 0, 1.75, .06); m.limb([(0, 0, 1.7), (0, -.2, 1.85), (0, -.42, 1.75)], .025, 4, B); st.lamp(m, 0, -.42, 1.5); done(m, 1)
    m = U(2)
    if z == 1: m.loft([(0, 0, 0, .6, .6), (0, 0, .5, .58, .58), (0, 0, .48, .42, .42), (0, 0, .2, .42, .42)], 10, S, jit=.15); [st.post(m, e * .55, 0, 1.5, .05) for e in (-1, 1)]; gable(m, 0, 0, 1.4, 1.2, .9, .45, *p['roof'], .15, 2, .1); m.tube((-.5, 0, 1.2), (.5, 0, 1.2), .05, .05, 6, WD); m.tube((.1, 0, .55), (.1, 0, 1.2), .01, .01, 3, '#d8c8a0'); m.tube((.1, 0, .5), (.1, 0, .7), .11, .13, 8, WD)
    if z == 2: m.limb([(0, 0, 0), (.05, 0, .6)], [.3, .2], 8, '#f4f0ea'); m.loft([(0, 0, .6, .25, .25), (0, 0, .75, .5, .5), (0, 0, .74, .42, .42)], 11, '#c8cbd8'); m.mat = LUME; m.tube((0, 0, .7), (0, 0, .73), .42, .42, 11, G); m.mat = VCOL; [m.leaf(polar(i * 1.26, .35, .05), i * 1.26, .4, .1, '#4a8a9a', .8, .8, 2) for i in range(5)]
    if z == 3: m.mat = METAL; m.loft([(0, 0, .25, .3, .3), (0, 0, .5, .52, .52), (0, 0, .85, .5, .5), (0, 0, .92, .56, .56)], 11, '#3a3e3a'); m.mat = VCOL; m.loft([(0, 0, .86, .48, .48), (0, 0, .9, .48, .48)], 11, '#8ab03a'); [m.orb((.2 * math.cos(i * 2), .2 * math.sin(i * 2), .93), .07, G) for i in range(4)]; [m.limb([polar(i * 1.05, .45, .05), polar(i * 1.05, .1, .2)], .07, 5, '#5a4030') for i in range(6)]; m.orb((0, 0, .15), .18, '#ff8a2a'); m.tube((.2, 0, .9), (.6, .1, 1.5), .03, .03, 5, WD)
    if z == 4: m.box((0, 0, .3), (.9, .6, .4), '#6a625c', 1.15); [m.tube((x, y, .14), (x, y + (.08 if y > 0 else -.08), .14), .15, .15, 9, '#4a4e58') for x in (-.3, .3) for y in (-.32, .32)]; [m.blob((.25 * math.cos(i * 2.4), .15 * math.sin(i * 2.4), .55), .17, '#5a626e', '#c8d0dc' if i % 2 else A, sub=1, wob=.3) for i in range(6)]; [m.box((0, y, .02), (1.8, .06, .05), '#6a6e78') for y in (-.28, .28)]
    if z == 5: m.loft([(0, 0, 0, .7, .7), (0, 0, .35, .7, .7), (0, 0, .34, .56, .56), (0, 0, .25, .56, .56)], 8, S); m.mat = LUME; m.tube((0, 0, .24), (0, 0, .28), .56, .56, 8, '#5ad8e0'); m.mat = VCOL; m.loft([(0, 0, .25, .12, .12), (0, 0, .7, .08, .08), (0, 0, .75, .26, .26), (0, 0, .82, .28, .28)], 9, A); m.orb((0, 0, .9), .09, '#a8f4f8')
    if z == 6: m.limb([(0, 0, 0), (0, 0, 2.2)], [.2, .16], 8, A); [m.box((0, -.17, .5 + i * .5), (.3, .1, .3), ['#e8c04a', '#3a6ab0', '#e8e0d0'][i]) for i in range(3)]; [m.orb((e * .07, -.23, .55 + i * .5), .03, '#fff4d0') for e in (-1, 1) for i in range(3)]; [m.extrude([(e * .1, 0, 1.75), (e * .8, 0, 2.1), (e * .7, 0, 1.75)], (0, .06, 0), '#e8c04a') for e in (-1, 1)]; m.limb([(0, 0, 2.2), (0, -.15, 2.45), (0, -.45, 2.4)], [.16, .13, .04], 7, A)
    if z == 7: [m.at(x, y, 0, rx=.12 * x, ry=-.14 * x) and (m.box((0, 0, .45), (.14, .14, .9), S, .8), m.box((0, 0, .62), (.5, .12, .14), S)) for x, y in ((-.4, 0), (.4, .15))]; m.at(); [(m.tube((x, -.35, 0), (x, -.35, h), .045, .04, 6, '#f4ead0'), m.orb((x, -.35, h + .06), .05, G)) for x, h in ((-.3, .14), (0, .22), (.25, .1))]
    done(m, 2)
    m = U(3); barrelp(m, 0, 0, .26, .58, WD); barrelp(m, .5, .12, .22, .5, shade(WD, .85)); crate(m, .1, -.5, 0, .46, shade(WD, 1.15), {1: '#d8443a', 2: '#8a7ae0', 3: '#a8b03a', 4: '#c8a88a', 5: '#c85a2a', 6: '#8ab8d8', 7: '#8a7a6a'}[z]); done(m, 3)
    m = U(4)
    if z in (1, 5): m.box((0, 0, .55), (.9, 1.3, .1), WD); [m.box((e * .45, 0, .7), (.06, 1.3, .26), WD) for e in (-1, 1)]; [(m.limb([(e * .52, .15 + math.cos(i * .628) * .36, .38 + math.sin(i * .628) * .36) for i in range(11)], .04, 5, B), [m.tube((e * .52, .15, .38), (e * .52, .15 + math.cos(a) * .36, .38 + math.sin(a) * .36), .02, .02, 4, B) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.2)]) for e in (-1, 1)]; [m.tube((e * .3, -.6, .55), (e * .25, -1.5, .3), .03, .03, 5, WD) for e in (-1, 1)]; [m.blob((.2 * math.cos(i * 2.4), .1 + .4 * math.sin(i * 1.7), .75), (.26, .26, .2), '#c89a3a' if z == 1 else '#b8623a', '#f0d070' if z == 1 else '#f0c890', sub=1, wob=.2) for i in range(6)]
    if z == 2: [m.limb([(e * .5, 0, 0), (e * .55, 0, .9), (e * .2, 0, 1.5), (0, 0, 1.6)], [.08, .06, .05, .04], 6, '#f4f0ea') for e in (-1, 1)]; [m.limb([(x, 0, 1.45), (x, 0, 1.45 - L)], .01, 3, '#c8a86a') for x, L in ((-.25, .5), (0, .3), (.25, .6))]; m.mat = METAL; [m.tube((x, 0, 1.45 - L), (x, 0, 1.2 - L), .03, .03, 6, '#d8e0f0') for x, L in ((-.25, .5), (0, .3), (.25, .6))]; m.mat = VCOL
    if z == 3: m.limb([(0, 0, 0), (.05, 0, 1.6)], .05, 5, B); m.blob((.05, -.05, 1.5), (.2, .2, .2), '#d8ceb0', '#fff8e4', sub=2, wob=.05); [m.blob((.05 + e * .08, -.22, 1.52), .05, '#1a1410', '#1a1410', sub=1, wob=0) for e in (-1, 1)]; [m.limb([(.05 + e * .15, 0, 1.62), (.05 + e * .4, 0, 1.7), (.05 + e * .42, 0, 1.95)], [.05, .04, .004], 5, '#e8d8b0') for e in (-1, 1)]; m.extrude([(-.25, .02, 1.2), (.35, .02, 1.2), (.2, .02, .6), (-.1, .02, .75)], (0, .03, 0), A)
    if z == 4: m.box((0, 0, .5), (.6, .5, 1.0), S, .9); m.loft([(0, 0, 1.0, .24, .2), (0, 0, 1.3, .27, .22), (0, 0, 1.45, .2, .18), (0, 0, 1.75, .19, .18), (0, 0, 1.85, .1, .1)], 8, '#c8beb0'); m.loft([(0, -.2, 1.15, .05, .04), (0, -.18, 1.5, .17, .1)], 6, '#e0d8cc'); m.mat = METAL; m.loft([(0, 0, 1.75, .22, .21), (0, 0, 1.92, .1, .1)], 8, A); m.mat = LUME; [m.box((x, -.26, .5), (.07, .03, .3), G) for x in (-.15, 0, .15)]; m.mat = VCOL
    if z == 6: [m.tube((x, 0, 0), (x * .8, 0, 1.6), .06, .05, 6, WD) for x in (-.8, .8)]; m.tube((-.85, 0, 1.5), (.85, 0, 1.5), .045, .045, 6, WD); [m.limb([(x, 0, 1.45), (x, -.03, 1.15), (x, 0, .8)], [.03, .1, .02], 6, ('#8ab0c8', '#d8e8f0')) for x in (-.5, -.2, .1, .4)]
    if z == 7: m.box((0, 0, .06), (1.3, .7, .1), '#8a4a44'); m.blob((-.45, 0, .16), (.18, .24, .1), '#d8c8a8', '#f0e4c8', sub=1, wob=.05); m.at(.2, .05, .14, rz=.1); m.box((0, 0, 0), (.8, .62, .08), '#7a7268'); m.at(); m.tube((.8, -.3, 0), (.8, -.3, .1), .1, .1, 7, S); m.orb((.8, -.3, .18), .06, G)
    done(m, 4)
    m = U(5)
    if z == 3: [m.limb([(x, .05 * (-1) ** i, 0), (x + .04, 0, .6 + .2 * (i % 2))], [.07, .02], 5, shade(WD, .8 + .1 * (i % 3))) for i, x in enumerate((-.6, -.35, -.1, .15, .4, .65))]; m.limb([(-.7, 0, .35), (.7, 0, .4)], .035, 4, B)
    elif z == 4 or z == 7: m.box((0, 0, .3), (1.5, .3, .6), S, .95, jit=.14); [m.box((x, 0, .66), (.3, .34, .16), shade(S, 1.1)) for x in (-.6, -.2, .2, .6)[:4 if z == 4 else 2]]
    elif z == 5: [m.loft([(x, y, 0, .14, .14), (x, y, .3, .26, .26), (x, y, .56, .1, .1), (x, y, .66, .16, .16)], 9, c) for x, y, c in ((0, 0, '#b8623a'), (.5, .12, A), (.2, -.42, '#d8a050'))]
    else: [m.box((x, 0, .35), (.09, .09, .7), B if z != 2 else '#f4f0ea') for x in (-.7, 0, .7)]; [m.box((0, 0, h), (1.5, .05, .08), WD) for h in (.28, .54)]; z == 6 and [m.blob((x, 0, .72), (.12, .1, .06), '#ffffff', '#ffffff', sub=1) for x in (-.7, 0, .7)]
    if z in (1, 2): [m.blob((-.5 + i * .33, -.15, .13), .16, '#3a7a3a' if z == 1 else '#3a6a8a', ['#f0c84a', '#e06a8a', '#ffffff', '#c88ae0'][i], sub=1, wob=.25) for i in range(4)]
    done(m, 5)
    m = U(6); [m.box((0, y, .34), (1.3, .3, .07), WD) for y in ((-.0,) if z != 1 else (-.55, .55))]; [m.box((e * .5, 0, .16), (.1, .28, .32), B if z != 2 else '#f4f0ea') for e in (-1, 1)]
    if z == 1: m.box((0, 0, .62), (1.4, .6, .08), shade(WD, 1.1)); [m.box((e * .5, 0, .3), (.1, .5, .6), B) for e in (-1, 1)]; m.tube((.2, 0, .66), (.2, 0, .82), .07, .07, 7, '#a8703a', cap='#fff4d8'); m.blob((-.25, 0, .72), (.16, .13, .08), '#c8843a', '#e8b060', sub=1)
    if z in (3, 6): m.tube((.3, 0, .38), (.3, 0, .56), .08, .08, 7, '#7a5434', cap='#fff4d8')
    if z in (2, 7): m.box((-.3, 0, .41), (.24, .2, .07), A); m.box((-.3, 0, .46), (.22, .18, .03), '#fff4dc')
    if z == 4: anvil(m, .1, -.45)
    if z == 5: m.blob((-.3, 0, .46), (.24, .18, .1), '#8a3a6a', '#e07aa8', sub=1, wob=.05); m.blob((.3, 0, .46), (.24, .18, .1), '#2a7a8a', '#6ad0d8', sub=1, wob=.05)
    done(m, 6)


def make(root):
    for z in range(1, 8):
        for k in ('hall', 'smithy', 'inn', 'lodge', 'tower', 'shop', 'homea', 'homeb'): building(z, k, STYLES[z](z))
        works(z); props(z)
    finish('towns', root, 7)
