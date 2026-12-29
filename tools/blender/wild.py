"""Trees, plants and rocks that several lands build on, each time in their own colours."""
from kit import *


def sd(name): return sum(ord(c) * (i + 3) for i, c in enumerate(name)) % 997


def roots(m, r, n, col, L=.35):
    for i in range(n): a = i / n * math.tau + m.r.uniform(-.3, .3); m.limb([polar(a, r * .4, .28), polar(a, r + L * .4, .09), polar(a + .2, r + L, -.05)], [r * .5, r * .32, .03], 5, col)


def broadleaf(name, seed, h, crown, bark, leaf, blobs=6, trunk=.24, fruit=None, flat=.8, wob=.18, lean=0):
    m = Mesh(seed); m.limb([(0, 0, -.1), (lean * .3, .04, h * .35), (lean * .7, 0, h * .7), (lean, 0, h)], [trunk * 1.25, trunk * .85, trunk * .7, trunk * .45], 7, bark, jit=.1); roots(m, trunk, 5, bark[0] if isinstance(bark, tuple) else bark)
    for i in range(blobs):
        a = i * 2.4 + seed; k = 0 if i == 0 else crown * (.55 + .2 * m.r.random()); z = h + (crown * .5 if i == 0 else m.r.uniform(-.25, .35) * crown); x, y = lean + math.cos(a) * k, math.sin(a) * k; r = crown * (.72 if i == 0 else m.r.uniform(.42, .6))
        if i: m.limb([(lean * .7, 0, h * .72), (x * .6 + lean * .3, y * .6, (h * .72 + z) / 2), (x, y, z)], [trunk * .4, trunk * .3, trunk * .15], 5, bark[1] if isinstance(bark, tuple) else bark)
        m.blob((x, y, z), (r, r, r * flat), leaf[0], leaf[1], wob=wob, jit=.1)
        if fruit and i % 2 == 0: [m.blob((x + math.cos(q) * r * .93, y + math.sin(q) * r * .93, z - .1 + .15 * math.sin(q * 3)), .075, shade(fruit, .7), fruit, sub=1, wob=0) for q in (0.3, 2.1, 4.4)]
    m.build(name, ao=1.2)


def conifer(name, seed, h, r, bark, leaf, tiers=5, snow=None, wob=.07, droop=.14, trunk=.17):
    m = Mesh(seed); m.limb([(0, 0, -.1), (0, 0, h * .9)], [trunk * 1.2, trunk * .4], 6, bark, jit=.1); roots(m, trunk, 4, bark, .25)
    for i in range(tiers):
        t = i / tiers; z = h * (.2 + .72 * t); R = r * (1 - t * .8); H = h * .34 * (1 - t * .3); c = mix(leaf[0], leaf[1], t)
        m.loft([(0, 0, z - droop * R, R, R, shade(c, .7)), (0, 0, z, R * .93, R * .93, c), (0, 0, z + H * .5, R * .5, R * .5, shade(c, 1.12)), (0, 0, z + H, .03, .03)], 9, c, wob=wob, jit=.1)
        if snow: m.loft([(0, 0, z + H * .2, R * .77, R * .77), (0, 0, z + H * .55, R * .5, R * .5), (0, 0, z + H + .05, .04, .04)], 9, snow, wob=.13, jit=.04)
    m.build(name, ao=1.2)


def dead(name, seed, h, bark, n=6, trunk=.22, glow=None, hang=None, twist=.3):
    m = Mesh(seed); p = [(m.r.uniform(-twist, twist) * i * .5, m.r.uniform(-twist, twist) * i * .5, h * i / 4) for i in range(5)]; p[0] = (0, 0, -.1); m.limb(p, [trunk * 1.3, trunk, trunk * .75, trunk * .5, .03], 7, bark, jit=.12); roots(m, trunk, 6, bark, .5)
    for i in range(n):
        q = Vector(p[1 + i % 3]).lerp(Vector(p[2 + i % 3]), .4); a = i * 2.4 + seed; L = m.r.uniform(.6, 1.1) * h * .3; e = q + Vector((math.cos(a) * L, math.sin(a) * L, L * .7)); mid = q.lerp(e, .5) + Vector((0, 0, -L * .12)); m.limb([q, mid, e], [trunk * .4, trunk * .27, .015], 5, bark); f = mid + Vector((math.cos(a + .9) * L * .5, math.sin(a + .9) * L * .5, L * .3)); m.limb([mid, f], [trunk * .2, .01], 4, bark)
        if hang and i % 2: m.limb([e, e + Vector((0, 0, -.5))], [.012, .012], 3, '#8a8074'); hang(m, e + Vector((0, 0, -.6)))
        if glow and i % 2 == 0: m.orb(e, .06, glow)
    m.build(name, ao=1.0)


def palm(name, seed, h, lean, bark, leaf, n=9, L=1.5, fruit=None):
    m = Mesh(seed); pts = [(lean * (i / 5) ** 1.7, .05 * math.sin(i), h * i / 5) for i in range(6)]; m.limb(pts, [.24, .17, .15, .14, .13, .13], 7, bark, jit=.14)
    for i in range(7): t = (i + .6) / 7.6; x = lean * t ** 1.7; m.limb([(x, .04 * math.sin(t * 5), h * t), (x, .04 * math.sin(t * 5), h * t + .08)], [.19, .15], 7, shade(bark if isinstance(bark, str) else bark[0], .85))
    m.rosette((lean, 0, h), n, L, .2, leaf[0], .5, 1.1, 0, leaf[1], 5); m.rosette((lean, 0, h + .06), n - 3, L * .75, .18, mix(*leaf, .5), 1.0, 1.0, .4, leaf[1], 4)
    if fruit: [m.blob((lean + math.cos(i * 1.4) * .2, math.sin(i * 1.4) * .2, h - .18 - .08 * (i % 3)), .1, shade(fruit, .7), fruit, sub=1, wob=0) for i in range(9)]
    m.build(name, ao=1.1)


def willow(name, seed, h, bark, leaf, n=14, r=1.2):
    m = Mesh(seed); m.limb([(0, 0, -.1), (.12, .05, h * .4), (-.08, 0, h * .75), (0, 0, h)], [.36, .25, .22, .14], 8, bark, jit=.1); roots(m, .3, 6, bark, .55); m.blob((0, 0, h + .1), (r * .75, r * .75, r * .45), leaf[0], leaf[1], wob=.15, jit=.1)
    for i in range(n): a = i / n * math.tau; k = r * (.8 + .25 * (i % 2)); L = h * (.55 + .2 * ((i * .618) % 1)); m.limb([(math.cos(a) * r * .5, math.sin(a) * r * .5, h + .15), (math.cos(a) * k, math.sin(a) * k, h - .1), (math.cos(a) * k * 1.08, math.sin(a) * k * 1.08, h - L * .55), (math.cos(a) * k * 1.0, math.sin(a) * k, h - L)], [.12, .16, .13, .02], 5, (leaf[1], leaf[0]))
    m.build(name, ao=1.1)


def grass(name, col, tip, n=8, h=(.25, .42), w=.03):
    m = Mesh(sd(name))
    for i in range(n): m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(*h), w, col, 1.5, .8, 2, tip=tip)
    m.build(name, ao=.1)


def flowers(name, stem, petals, heart='#ffe07a', n=4, h=.4, r=.1, seed=21):
    m = Mesh(seed)
    for i in range(n):
        a = i * 2.4; k = .08 + .17 * (i > 0); z = h * (.7 + .3 * ((i * .618) % 1)); x, y = math.cos(a) * k, math.sin(a) * k; c = petals[i % len(petals)]; m.limb([(x * .4, y * .4, 0), (x, y, z)], .012, 3, stem); m.loft([(x, y, z, r * .4, r * .4, shade(c, .8)), (x, y, z + r * .35, r, r)], 6, c); m.blob((x, y, z + r * .42), (r * .38, r * .38, r * .25), heart, heart, sub=1, wob=0)
    m.rosette((0, 0, .01), 5, .2, .04, stem, .7, .8, tip=mix(stem, '#ffffff', .25), segs=2); m.build(name, ao=.15)


def bush(name, lo, hi, dots=None, n=4, r=.3):
    m = Mesh(sd(name)); q = sd(name) % 7; [m.blob((.28 * math.cos(i * 2.1 + q) * (i > 0), .28 * math.sin(i * 2.1 + q) * (i > 0), r * .7), (r, r * .95, r * (.75 + .07 * q)), lo, hi, sub=1, wob=.25) for i in range(n)]
    if dots: [m.blob(polar(i * 2.4, .36, .26 + .07 * (i % 3)), .045, shade(dots, .75), dots, sub=1, wob=0) for i in range(9)]
    m.build(name, ao=.5)


def fern(name, col, tip, n=9, L=.6, w=.09, seed=20): m = Mesh(seed); m.rosette((0, 0, .04), n, L, w, col, 1.1, 1.0, tip=tip); m.build(name, ao=.4)


def pads(name, cols, dot): m = Mesh(sd(name)); [m.quad([(x, y, .01), (x + .12, y - .1, .03), (x + .24, y, .01), (x + .12, y + .12, .03)], c) for x, y, c in ((0, 0, cols[0]), (-.25, .1, cols[1]), (-.05, -.28, cols[0]), (.2, .2, cols[1]))]; dot and m.blob((.02, .02, .05), .05, shade(dot, .8), dot, sub=1, wob=0); m.build(name, ao=.1)


def shrooms(name, stem, cap, under, spots=None, n=4, s=1, glow=False):
    m = Mesh(sd(name))
    for i in range(n): a = i * 2.2; k = .2 * (i > 0) * s; h = (.32 - .05 * i) * s; x, y = math.cos(a) * k, math.sin(a) * k; m.limb([(x, y, 0), (x, y, h)], [.05 * s, .035 * s], 6, stem); m.cap((x, y, h), (.17 - .02 * i) * s, .13 * s, cap, under, 9, spots, glow, 5)
    m.build(name, ao=.25)


def rocks(z, lo, hi, top=None):
    for i, r in enumerate(((.5, .42, .36), (.38, .45, .55), (1.1, .9, .9), (.8, .85, 1.5))):
        m = Mesh(30 + i + z * 7); m.blob((0, 0, r[2] * .4), r, lo, hi, sub=1 if i < 2 else 2, wob=.3, jit=.1); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], shade(lo, .9), shade(hi, .92), sub=1, wob=.3)
        if top: m.blob((0, 0, r[2] * 1.08), (r[0] * .72, r[1] * .72, r[2] * .24), shade(top, .85), top, sub=1, wob=.2)
        m.build(f'r{z}_{i + 1}', ao=.6)


def stone(m, x, y, h, w, lo, hi, lean=0, runes=None, rz=0):
    m.at(x, y, 0, ry=lean, rz=rz); m.loft([(0, 0, -.1, w, w * .6, lo), (0, 0, h * .3, w * .96, w * .56), (0, 0, h * .8, w * .8, w * .5), (0, 0, h, w * .4, w * .3)], 6, hi, wob=.09, jit=.12)
    if runes: m.mat = LUME; [m.box((dx * w, -w * .56, h * k), (w * .13, .05, h * .11), runes) for dx, k in ((-.25, .7), (.2, .6), (-.05, .48), (.22, .35), (-.2, .3))]; m.mat = VCOL
    m.at()
