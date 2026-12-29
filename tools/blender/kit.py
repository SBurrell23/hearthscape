"""Shared builders: people of every race, animals, and seven ways to build a house."""
from lowpoly import *
KW = dict(ao=.4, ground=False)
#         roof lo/hi, wall, beam, stone, accent, glow
PAL = {1: dict(odd=('#8a5a34', '#6f7a44', '#c88a5a'), roof=('#8a5230', '#c08850'), wall='#c8b898', beam='#6e4526', stone='#9a9488', acc='#c8443a', glow='#ffcf6a', wood='#9a6638'),
       2: dict(odd=('#6a8ad0', '#a8c8f0', '#7a70c0'), roof=('#33589a', '#8ab4e8'), wall='#d4d6e4', beam='#c8cbd8', stone='#8f9ab4', acc='#8a6ae0', glow='#a8e8ff', wood='#cfc8c0'),
       3: dict(odd=('#7a5a34', '#8a4a2a', '#6a7a3a'), roof=('#5a5a2a', '#a09a3e'), wall='#8a6a40', beam='#4a3a22', stone='#6a6a50', acc='#d8662a', glow='#d8ff5a', wood='#7a5a34'),
       4: dict(odd=('#7a4a48', '#8a5a3a', '#4a3438'), roof=('#5a3a3a', '#a85a3a'), wall='#a89c90', beam='#6a625c', stone='#8a8078', acc='#e0a03a', glow='#ff9a3a', wood='#8a5a38'),
       5: dict(odd=('#1f8088', '#5ac0c0', '#e0b04a'), roof=('#c8803a', '#f0b060'), wall='#eccb90', beam='#a86a3a', stone='#d4ac70', acc='#2a9a9a', glow='#ffe07a', wood='#a8703a'),
       6: dict(odd=(), roof=('#4a5468', '#f2f8ff'), wall='#8a6244', beam='#5a3e2c', stone='#8c98aa', acc='#c23a3a', glow='#ffb04a', wood='#a07a54'),
       7: dict(odd=('#6a4a4a', '#4a424a'), roof=('#2a2228', '#5a4a52'), wall='#5a5058', beam='#2e2428', stone='#6a606a', acc='#b02a3a', glow='#ffb84a', wood='#4a3a36')}


# -- people ----------------------------------------------------------------------------------------------------------
RACE = {'human': (1, 1, 1), 'halfling': (.7, 1.12, 1.22), 'elf': (1.08, .88, .96), 'goblin': (.72, .98, 1.4), 'dwarf': (.76, 1.38, 1.28), 'hob': (1.08, 1.2, 1.02), 'giant': (1.5, 1.22, .92), 'bones': (1, .86, 1.0), 'ghost': (1.02, .9, 1)}


def person(name, race='human', skin='#d9a27c', hair='#5b3a22', top='#8a5a3a', trim='#d8c08a', legs='#4a3a30', hat=None, hatc='#c8a050', style='short', beard=None, robe=False, apron=None, extra=None, hold=None, seed=5, s=1, eye='#2a1c16', glow=None, more=None):
    """hat: hood cap tall helm horns crown turban kerchief wizard circlet fur bucket feather. style: short long bun bald braids wild. hold: a prop in the right hand."""
    S, W, H = RACE[race]
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, .86)); root.scale = (S * s,) * 3
    dark = shade(top, .6); m = Mesh(seed)
    if race == 'bones':
        m.loft([(0, 0, -.1, .13, .1), (0, 0, .03, .15, .1), (0, 0, .08, .05, .05)], 8, skin); m.tube((0, .02, .05), (0, .02, .5), .035, .035, 6, skin)
        for i in range(4): m.limb([(-.14 + .01 * i, .03, .2 + i * .075), (-.1, -.1, .19 + i * .075), (.1, -.1, .19 + i * .075), (.14 - .01 * i, .03, .2 + i * .075)], .018, 4, skin)
        m.box((0, .02, .47), (.36, .07, .05), skin)
    else:
        fat = 1.22 if extra == 'fat' else 1
        m.loft([(0, 0, -.1, .186 * W * fat, .135 * W * fat, legs), (0, 0, .05, .176 * W * fat, .126 * W * fat, '#3a2a20'), (0, 0, .11, .175 * W * fat, .124 * W * fat, top), (0, -.005, .27, .2 * W, .142 * W * fat, top), (0, 0, .38, .21 * W, .138 * W, top), (0, .003, .445, .178 * W, .124 * W, trim), (0, .003, .5, .115 * W, .1 * W, trim), (0, 0, .57, .08, .08)], 12, top)
    m.mat = METAL; m.box((0, -.128 * W, .08), (.08, .03, .06), trim); m.mat = VCOL
    if race == 'ghost': m.loft([(0, 0, -.78, .02, .02, top), (0, .08, -.6, .2, .16, top), (0, 0, -.1, .2, .15)], 10, top, wob=.08)
    if apron and not robe: m.box((0, -.15 * W, .02), (.24 * W, .03, .56), apron, .8)
    if apron: m.box((0, -.135 * W, .36), (.2 * W, .04, .16), apron)
    if extra == 'armour': m.mat = METAL; m.loft([(0, 0, .1, .19 * W, .14 * W), (0, -.01, .28, .222 * W, .165 * W), (0, 0, .42, .2 * W, .145 * W)], 10, trim); [m.blob((e * .235 * W, 0, .41), (.1, .11, .08), shade(trim, .7), trim, sub=1, wob=0) for e in (-1, 1)]; m.mat = VCOL
    if extra == 'fur': m.loft([(0, 0, .36, .25 * W, .18 * W), (0, 0, .45, .23 * W, .175 * W), (0, 0, .53, .13, .115)], 9, hatc, wob=.14)
    if extra == 'sash': m.limb([(-.19 * W, -.06, .42), (0, -.158 * W, .24), (.17 * W, -.08, .08)], .04, 5, hatc)
    if extra == 'pack': m.box((0, .21 * W, .25), (.3, .16, .36), '#8a6038', .9); m.tube((-.2, .22 * W, .47), (.2, .22 * W, .47), .07, .07, 7, hatc)
    if extra == 'beads': [m.orb((.11 * math.cos(a) * W, -.09 - .06 * abs(math.sin(a)), .47 - .07 * abs(math.sin(a))), .022, hatc) for a in (0.2, .8, 1.57, 2.3, 2.94)]
    if extra == 'quiver': m.tube((.1, .17, .1), (-.12, .2, .5), .06, .07, 7, '#6a4426'); [m.tube((-.1 + i * .03, .2, .45), (-.16 + i * .03, .2, .66), .008, .008, 3, hatc) for i in range(3)]
    if extra == 'cape': m.extrude([(-.2, .15, .46), (.2, .15, .46), (.3, .24, -.62), (-.3, .24, -.62)], (0, .025, 0), hatc)
    if more: more(m, 'torso')
    torso = m.build(name + '_torso', hips, **KW)
    if robe: # a skirt of its own, hung from the hips: the game shapes it round the legs as they swing
        m = Mesh(seed + 6); m.loft([(0, 0, -.74, .29 * W, .25 * W, trim), (0, 0, -.68, .28 * W, .24 * W, top), (0, 0, -.52, .26 * W, .218 * W, top), (0, 0, -.36, .238 * W, .194 * W, top), (0, 0, -.2, .215 * W, .17 * W, top), (0, 0, -.06, .2 * W, .152 * W, top), (0, 0, .1, .183 * W, .134 * W)], 14, top, wob=.02)
        if apron: [m.quad([(l * a * W, -.022 - r * W, z), (g * a * W, -.022 - r * W, z), (g * b * W, -.022 - q * W, y), (l * b * W, -.022 - q * W, y)], apron) for l, g in ((-1, -.33), (-.33, .33), (.33, 1)) for a, r, z, b, q, y in ((.15, .218, -.52, .14, .194, -.36), (.14, .194, -.36, .13, .17, -.2), (.13, .17, -.2, .12, .152, -.06), (.12, .152, -.06, .1, .134, .1))]
        m.build(name + '_skirt', hips, **KW)
    # the head
    m = Mesh(seed + 1); m.at(s=H)
    if race == 'bones':
        m.loft([(0, -.03, .02, .07, .08), (0, -.03, .08, .09, .1), (0, -.01, .15, .14, .15), (0, 0, .25, .145, .155), (0, .01, .32, .07, .08)], 9, skin)
        for e in (-1, 1): m.blob((e * .06, -.14, .17), (.042, .03, .045), '#1a1014', '#1a1014', sub=1, wob=0); m.orb((e * .06, -.16, .17), .014, '#ffb84a')
        m.box((0, -.13, .06), (.1, .02, .03), '#2a2024')
    else:
        jaw = .15 if race in ('hob', 'dwarf') else .1 if race == 'elf' else .125
        m.loft([(0, -.02, 0, .085, .09), (0, -.025, .05, jaw, jaw + .005), (0, -.01, .15, .15, .155), (0, 0, .25, .145, .15), (0, .01, .32, .07, .08)], 10, skin)
        for e in (-1, 1): m.box((e * .055, -.158, .155), (.034, .02, .045), eye); m.box((e * .055, -.158, .2), (.055, .025, .014), shade(hair, .8))
        if race == 'goblin': m.limb([(0, -.14, .13), (0, -.27, .1), (0, -.3, .06)], [.04, .035, .01], 6, shade(skin, 1.08)); [m.extrude([(e * .13, 0, .1), (e * .36, .06, .24), (e * .13, .02, .21)], (0, .03, 0), skin) for e in (-1, 1)]; m.box((0, -.147, .05), (.11, .02, .018), '#3a2a14'); m.box((.03, -.157, .06), (.018, .012, .03), '#fff8e0')
        else: m.box((0, -.172, .115), (.034 if race != 'dwarf' else .06, .05, .055), shade(skin, .94), .6); m.box((0, -.146, .055), (.06, .02, .012), shade(skin, .62))
        if race == 'elf': [m.extrude([(e * .14, -.02, .12), (e * .27, .07, .25), (e * .14, .03, .18)], (0, .02, 0), skin) for e in (-1, 1)]
        elif race == 'hob': [m.extrude([(e * .14, -.02, .12), (e * .24, .05, .2), (e * .14, .03, .19)], (0, .02, 0), skin) for e in (-1, 1)]; [m.limb([(e * .05, -.15, .05), (e * .055, -.18, .1)], [.014, .003], 4, '#fff8e0') for e in (-1, 1)]
        elif race != 'goblin': [m.box((e * .15, 0, .14), (.03, .05, .07), shade(skin, .95)) for e in (-1, 1)]
        if style != 'bald': m.loft([(0, .035, .13, .158, .148), (0, .03, .2, .172, .165), (0, .012, .29, .15, .158), (0, .015, .365, .07, .08)], 9, hair, wob=.04 if style != 'wild' else .16, jit=.1); m.at(.02 * H, -.105 * H, .262 * H, rx=.35, rz=.15, s=H); m.box((0, 0, 0), (.2, .055, .055), hair); m.at(s=H)
        if style == 'long': m.loft([(0, .09, -.16, .1, .05), (0, .1, .02, .16, .08), (0, .07, .2, .165, .12)], 8, hair, wob=.05)
        if style == 'bun': m.blob((0, .17, .3), .085, shade(hair, .8), hair, sub=1, wob=.1)
        if style == 'braids': [m.limb([(e * .13, .02, .12), (e * .17, -.05, -.05), (e * .15, -.1, -.24)], [.04, .038, .02], 5, hair) for e in (-1, 1)]; [m.orb((e * .15, -.1, -.24), .022, trim) for e in (-1, 1)]
        if style == 'wild': [m.leaf((0, .03, .26), a, .26, .06, hair, .9, .5, 2) for a in (0, .8, 1.6, 2.4, 3.1)]
    if beard:
        n = {'short': .07, 'full': .2, 'long': .38}[beard]; m.loft([(0, -.13, .06 - n, .03, .03), (0, -.125, .06 - n * .5, .09, .06), (0, -.095, .07, .13, .085), (0, -.07, .13, .15, .1)], 7, hair, wob=.05, jit=.1); m.limb([(-.08, -.165, .06), (0, -.18, .09), (.08, -.165, .06)], .02, 4, shade(hair, 1.12))
    c, d = hatc, shade(hatc, .68)
    if hat == 'hood': m.loft([(0, .03, -.03, .19, .17, d), (0, .04, .08, .2, .18), (0, .04, .22, .19, .185), (0, .05, .34, .13, .14), (0, .12, .41, .04, .05)], 9, c)
    if hat == 'cap': m.loft([(0, 0, .22, .178, .18), (0, 0, .32, .165, .17), (0, .02, .38, .08, .09)], 9, c); m.extrude([(-.12, -.14, .23), (.12, -.14, .23), (.08, -.27, .22), (-.08, -.27, .22)], (0, 0, .025), d)
    if hat == 'tall': m.loft([(0, 0, .24, .27, .27, d), (0, 0, .265, .27, .27), (0, 0, .28, .15, .15), (0, 0, .52, .16, .16)], 10, c); m.loft([(0, 0, .28, .158, .158), (0, 0, .33, .158, .158)], 10, trim)
    if hat in ('helm', 'horns'):
        m.mat = METAL; m.loft([(0, 0, .16, .185, .19, d), (0, 0, .21, .185, .19), (0, 0, .3, .165, .17), (0, 0, .39, .06, .06)], 10, c); m.box((0, -.185, .14), (.035, .03, .14), d); m.mat = VCOL
        if hat == 'horns': [m.limb([(e * .16, 0, .26), (e * .3, 0, .3), (e * .34, -.02, .48)], [.045, .035, .004], 6, '#f0e4c8') for e in (-1, 1)]
    if hat in ('crown', 'circlet'): m.mat = METAL; m.loft([(0, 0, .25, .176, .18), (0, 0, .31 if hat == 'crown' else .28, .18, .184)], 10, c); hat == 'crown' and [m.limb([polar(i * 1.047, .178, .3), polar(i * 1.047, .2, .42)], [.03, .004], 4, c) for i in range(6)]; m.mat = VCOL; m.orb((0, -.185, .285), .028, trim)
    if hat == 'turban': m.loft([(0, 0, .2, .18, .18), (0, 0, .27, .225, .22), (0, 0, .36, .19, .19), (0, 0, .43, .07, .07)], 10, c, wob=.05); m.limb([(-.16, -.13, .24), (0, -.21, .33), (.17, -.1, .36)], .035, 5, trim); m.orb((0, -.225, .32), .03, trim)
    if hat == 'kerchief': m.loft([(0, .02, .17, .182, .18), (0, .02, .28, .165, .17), (0, .03, .37, .07, .08)], 9, c); m.extrude([(-.12, .16, .2), (.12, .16, .2), (0, .24, -.02)], (0, .02, 0), d)
    if hat == 'wizard': m.loft([(0, 0, .23, .36, .36, d), (0, 0, .26, .35, .35), (0, 0, .28, .175, .175), (0, .02, .48, .11, .11), (.03, .08, .68, .05, .05), (.08, .14, .76, .01, .01)], 10, c); m.orb((0, -.18, .32), .03, trim)
    if hat == 'fur': m.loft([(0, 0, .19, .2, .2, trim), (0, 0, .27, .205, .205, trim), (0, 0, .29, .175, .175), (0, 0, .4, .12, .12)], 10, c, wob=.06)
    if hat == 'bucket': m.mat = METAL; m.loft([(0, 0, .17, .2, .2), (0, 0, .42, .15, .15)], 10, c); m.mat = VCOL; m.limb([(-.19, 0, .2), (0, -.12, .02), (.19, 0, .2)], .012, 4, d)
    if hat == 'feather': m.loft([(0, 0, .22, .2, .22, d), (0, 0, .27, .19, .21), (0, .02, .36, .09, .15)], 9, c); m.extrude([(0, -.27, .23), (.13, -.1, .25), (-.13, -.1, .25)], (0, 0, .02), c); m.leaf((.15, .02, .28), 1.9, .4, .05, trim, .9, .5, 3)
    if glow: [m.orb((e * .058, -.165, .16), .03, glow) for e in (-1, 1)]
    if more: more(m, 'head')
    m.at(); m.build(name + '_head', torso, (0, 0, .56), **KW)
    for side, e in (('L', 1), ('R', -1)):
        k = .5 if race == 'bones' else 1.12 if W > 1.15 else 1
        m = Mesh(seed + 2); m.loft([(0, 0, -.295, .046 * k, .05 * k), (0, 0, -.15, .063 * k, .068 * k), (e * .002, 0, -.05, .074 * k, .082 * k), (-e * .004, 0, .02, .07 * k, .08 * k), (-e * .022, 0, .062, .046, .058), (-e * .035, 0, .08, .016, .02)], 10, skin if race == 'bones' else top); arm = m.build(f'{name}_arm{side}', torso, (e * (.222 * (W * .5 + .5) + (W - 1) * .1), 0, .385), **KW)
        sl = skin if race in ('bones', 'goblin', 'hob') else top
        m = Mesh(seed + 3); m.loft([(0, -.004, -.25, .036 * k, .04 * k, skin), (0, -.002, -.17, .046 * k, .05 * k, trim if sl == top else skin), (0, 0, -.13, .05 * k, .054 * k, sl), (0, 0, .01, .05 * k, .054 * k, sl), (0, 0, .045, .026, .028)], 10, sl); m.blob((0, -.008, -.285), (.043 * k, .054 * k, .062), skin, shade(skin, 1.08), sub=1, wob=.05)
        if hold and e < 0: prop(m, hold, trim)
        m.build(f'{name}_fore{side}', arm, (0, 0, -.27), **KW)
        if race == 'ghost': continue
        u = .5 if robe else 1 # nobody sees the legs in a long skirt, so they are kept slim enough never to poke out
        m = Mesh(seed + 4); m.loft([(0, 0, -.42, .072 * k * u, .078 * k * u), (0, 0, -.2, .09 * k * u, .096 * k * u), (0, 0, -.06, .095 * k * u, .1 * k * u), (0, 0, .03, .078 * k * u, .085 * k * u)], 8, skin if race == 'bones' else legs); leg = m.build(f'{name}_leg{side}', hips, (e * .105 * (W * .6 + .4), 0, -.02), **KW)
        boot = skin if race in ('halfling', 'bones', 'goblin') else '#3a2a22'; f = 1.35 if race in ('halfling', 'goblin') else 1
        bare = race in ('halfling', 'bones', 'goblin')
        m = Mesh(seed + 5); m.loft([(0, 0, -.375, .066 * k, .072 * k, boot), (0, 0, -.33, .07 * k * (u + 1) / 2, .078 * k * (u + 1) / 2, boot), (0, 0, -.14, .076 * k * u, .082 * k * u, legs if bare else boot), (0, 0, .03, .072 * k * u, .076 * k * u)], 8, legs if race != 'bones' else skin); shin = m.build(f'{name}_shin{side}', leg, (0, 0, -.4), **KW)
        m = Mesh(seed + 7); m.loft([(0, -.035 * f, -.085, .078 * f, .134 * f, shade(boot, .8)), (0, -.035 * f, -.05, .075 * f, .128 * f, boot), (0, -.014, -.012, .069 * k, .092 * k, boot), (0, 0, .03, .06 * k, .066 * k, boot)], 8, boot); m.build(f'{name}_foot{side}', shin, (0, 0, -.36), **KW)
    return root


def prop(m, k, c):
    """A thing in the right hand; the hand is at z -.29 and forward is -Y."""
    z, y = -.3, -.03
    if k == 'hammer': m.tube((0, .12, z), (0, -.34, z), .022, .022, 6, '#8a6040'); m.mat = METAL; m.box((0, -.34, z), (.1, .1, .22), '#8a8e9a'); m.mat = VCOL
    if k == 'staff': m.limb([(0, y, z - .52), (0, y, z), (0, y, z + .9)], [.02, .025, .03], 6, '#8a6040'); m.orb((0, y, z + .98), .075, c)
    if k == 'mug': m.tube((0, -.08, z - .07), (0, -.08, z + .09), .06, .065, 8, '#a8703a', cap='#fff4d8'); m.mat = METAL; m.tube((0, -.08, z), (0, -.08, z + .025), .068, .068, 8, '#c8a04a'); m.mat = VCOL
    if k == 'spoon': m.tube((0, .1, z), (0, -.3, z + .05), .014, .014, 5, '#b8854a'); m.blob((0, -.34, z + .055), (.045, .06, .02), '#b8854a', '#d8a868', sub=1, wob=0)
    if k == 'basket': m.loft([(0, -.03, z - .32, .11, .13), (0, -.03, z - .16, .16, .18)], 9, '#c89a5a', jit=.14); m.limb([(0, .14, z - .16), (0, -.03, z), (0, -.2, z - .16)], .015, 4, '#a87840'); [m.blob((.06 * e, -.03 + .06 * f, z - .13), .06, shade(c, .8), c, sub=1, wob=0) for e in (-1, 1) for f in (-1, 1)]
    if k == 'book': m.box((0, -.08, z), (.05, .2, .26), c); m.box((.012, -.085, z), (.035, .185, .235), '#fff4dc')
    if k == 'bow': m.limb([(0, -.02, z - .5), (0, -.16, z - .28), (0, -.08, z), (0, -.16, z + .28), (0, -.02, z + .5)], [.01, .02, .024, .02, .01], 5, '#a8703a'); m.tube((0, -.02, z - .5), (0, -.02, z + .5), .005, .005, 3, '#ffffff')
    if k == 'spear': m.tube((0, y, z - .5), (0, y, z + 1.0), .02, .02, 6, '#7a5434'); m.mat = METAL; m.loft([(0, y, z + 1.0, .03, .02), (0, y, z + 1.08, .06, .025), (0, y, z + 1.3, .004, .004)], 6, '#c8ccd8'); m.mat = VCOL; m.extrude([(.02, y, z + .92), (.3, y, z + .85), (.02, y, z + .66)], (0, .02, 0), c)
    if k == 'sword': m.mat = METAL; m.extrude([(0, -.1, z - .035), (0, -.1, z + .035), (0, -.76, z + .03), (0, -.9, z), (0, -.76, z - .03)], (.018, 0, 0), '#d0d6e2'); m.box((0, -.09, z), (.05, .035, .22), c); m.mat = VCOL; m.tube((0, .1, z), (0, -.09, z), .02, .02, 5, '#4a3024')
    if k == 'club': m.limb([(0, .06, z), (0, -.15, z + .05), (0, -.5, z + .12)], [.025, .035, .08], 7, '#7a5434'); m.mat = METAL; [m.limb([(0, -.45, z + .11), (.13 * math.cos(a), -.47, z + .11 + .13 * math.sin(a))], [.025, .003], 4, '#c0c4d0') for a in (0, 1.57, 3.14, 4.71)]; m.mat = VCOL
    if k == 'axe': m.tube((0, y, z - .3), (0, y, z + .6), .022, .022, 6, '#7a5434'); m.mat = METAL; [m.extrude([(0, y - .02, z + .36), (e * .24, y - .02, z + .26), (e * .28, y - .02, z + .46), (e * .22, y - .02, z + .62), (0, y - .02, z + .52)], (0, .035, 0), '#c0c8d8') for e in (-1, 1)]; m.mat = VCOL
    if k == 'candle': m.tube((0, -.07, z - .02), (0, -.07, z + .14), .025, .025, 7, '#fff4d8'); m.orb((0, -.07, z + .19), .035, '#ffb84a')
    if k == 'scroll': m.tube((-.02, -.14, z + .02), (-.02, .06, z + .02), .035, .035, 7, '#f4e4b8', cap='#c8a868')
    if k == 'fishy': m.limb([(0, -.02, z + .04), (0, -.05, z - .12), (0, -.03, z - .32)], [.03, .075, .02], 7, ('#6a9ab8', '#c8e0ec'))


# -- animals ----------------------------------------------------------------------------------------------------------
def quad(name, hz, body, head, legs, tail=None, headat=(0, -.5, .1), s=1.0, legx=.17, legy=.36):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz))
    m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for nm, x, y in (('legL', legx, -legy), ('legR', -legx, -legy), ('armL', legx, legy), ('armR', -legx, legy)): m = Mesh(6); legs(m, hz - .08, 1 if x > 0 else -1); m.build(f'{name}_{nm}', hips, (x, y, -.08), **KW)
    if tail: m = Mesh(5); at = tail(m); m.build(name + '_tail', hips, at, **KW)
    root.scale = (s, s, s)


def hexa(name, hz, body, head, legcol, reach=.5, headat=(0, -.4, .05), s=1.0, claws=None, r=.05, tail=None):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz))
    m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for nm, y, a in (('leg', -.22, -.5), ('mid', .02, 0), ('arm', .26, .5)):
        for side, sx in (('L', 1), ('R', -1)): m = Mesh(6); m.limb([(0, 0, 0), (sx * reach * .5, a * reach * .5, .16), (sx * reach * .85, a * reach * .9, -hz * .3), (sx * reach, a * reach, -hz)], [r, r * .85, r * .7, .012], 5, legcol); m.build(f'{name}_{nm}{side}', hips, (sx * .2, y, 0), **KW)
    if claws:
        for side, sx in (('L', 1), ('R', -1)): m = Mesh(7); m.limb([(0, 0, 0), (sx * .22, -.12, .08), (sx * .2, -.34, .05)], [.07, .07, .06], 6, claws[0]); m.blob((sx * .16, -.5, .06), (.15, .22, .12), claws[0], claws[1], sub=1, wob=.1); [m.limb([(sx * .16 + d, -.62, .06), (sx * .16 + d * .6, -.86, .06)], [.055, .006], 4, claws[1]) for d in (-.08, .08)]; m.build(f'{name}_claw{side}', hips, (sx * .25, -.3, .02), **KW)
    if tail: m = Mesh(5); at = tail(m); m.build(name + '_tail', hips, at, **KW)
    root.scale = (s, s, s)


def biped(name, hz, body, head, arm, leg, headat, armat, legx, s=1.0):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz)); m = Mesh(3); body(m); torso = m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', torso, headat, **KW)
    for side, sx in (('L', 1), ('R', -1)): m = Mesh(5); arm(m, sx); m.build(f'{name}_arm{side}', torso, (sx * armat[0], armat[1], armat[2]), **KW); m = Mesh(6); leg(m, sx); m.build(f'{name}_leg{side}', hips, (sx * legx, 0, 0), **KW)
    root.scale = (s, s, s)


def flyer(name, z, body, head, wing, headat, wingat, s=1.0):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, z)); m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW); m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for side, sx in (('L', 1), ('R', -1)): m = Mesh(5); wing(m, sx); m.build(f'{name}_wing{side}', hips, (sx * wingat[0], wingat[1], wingat[2]), **KW)
    root.scale = (s, s, s)


def barrel(m, rings, n=9, col='#888888', jit=.08):
    m.at(rx=math.pi / 2); m.loft([(0, r[1], r[0], r[2], r[3], *(r[4:])) for r in rings], n, col, jit=jit); m.at()


def eyes(m, x, y, z, r, col, lume=False):
    for s in (-1, 1): m.orb((s * x, y, z), r, col) if lume else (m.blob((s * x, y, z), r, '#17131f', '#17131f', sub=1, wob=0), m.orb((s * x * .95, y - r * .8, z + r * .35), r * .3, '#ffffff'))


def leg4(col, dark, r=.07, foot=.075):
    def f(m, L, s): m.loft([(0, -.04, -L, foot, foot * 1.4, dark), (0, 0, -L + .08, r * .7, r * .75, col), (0, 0, -L * .5, r * .85, r * .9, col), (0, 0, .06, r * 1.5, r * 1.8)], 7, col)
    return f


# -- stone, shingle and paint -----------------------------------------------------------------------------------------
def brick(m, q, n, out, bev, col, jit=.07):
    """One dressed stone standing `out` from a wall. q: its corners on the wall, from bottom left, anticlockwise."""
    q = [Vector(p) for p in q]; c = sum(q, Vector()) / 4; f = [p + (c - p).normalized() * bev + n * out for p in q]
    m.add(q + f, [(4, 5, 6, 7), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], col, [c - n] * 4, jit)


def tile(m, q, n, thick, col, jit=.08):
    """One shingle: thick at the lower edge, thin where the next row covers it."""
    q = [Vector(p) for p in q]; f = [q[0] + n * thick, q[1] + n * thick, q[2] + n * thick * .3, q[3] + n * thick * .3]; c = sum(q, Vector()) / 4
    m.add(q + f, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], col, [c - n] * 4, jit)


def clad(m, P, rows, cols, col, kind='brick', out=.035, gap=.022, wrap=False, rag=.12, skip=None, odd=()):
    """Covers a surface P(s, t), s along and t up, both 0 to 1, in staggered courses. cols: a number, or one for each height. odd: stray colours."""
    r = m.r
    for j in range(rows):
        t0, t1 = j / rows, (j + 1) / rows; n = max(1, round(cols(t0) if callable(cols) else cols)); off = .5 * (j % 2) if n > 1 else 0
        cut = [(i + off + (r.uniform(-rag, rag) if n > 1 else 0)) / n for i in range(n + (0 if wrap or not off else 1))]
        cut = cut + [cut[0] + 1] if wrap else [0] + [k for k in cut if .3 / n < k < 1 - .3 / n] + [1]
        for a, b in zip(cut, cut[1:]):
            if skip and skip((a + b) / 2, (t0 + t1) / 2): continue
            c = col((a + b) / 2, (t0 + t1) / 2) if callable(col) else col
            c = r.choice(odd) if odd and r.random() < .1 else shade(c, r.choice((.86, .94, 1, 1, 1.07, 1.14)))
            top = min(1, t1 + (.35 / rows if kind == 'tile' else 0)); q = [Vector(P(a, t0)), Vector(P(b, t0)), Vector(P(b, top)), Vector(P(a, top))]
            w = max(.05, (q[1] - q[0]).length); u = (q[1] - q[0]).normalized() if w > .051 else Vector((1, 0, 0)); v = ((q[3] + q[2]) - (q[0] + q[1])).normalized(); nn = u.cross(v)
            if nn.length < .01: continue
            nn.normalize(); g = min(gap, w * .2)
            if kind == 'tile': dip = v * -r.uniform(0, .22) * ((q[3] - q[0]).length) * .5; tile(m, [q[0] + u * g * .5 + dip, q[1] - u * g * .5 + dip, q[2] - u * g * .5, q[3] + u * g * .5], nn, out * r.uniform(.8, 1.25), c)
            else: k = v * g * .5; brick(m, [q[0] + u * g * .5 + k, q[1] - u * g * .5 + k, q[2] - u * g * .5 - k, q[3] + u * g * .5 - k], nn, out * r.uniform(.7, 1.3), min(.02, w * .15), c)


def masonry(m, x, y, z, w, d, h, col, bw=.42, bh=.26, out=.035, odd=(), taper=1, sides='fblr'):
    """Four stone walls round a w by d block, over mortar."""
    m.box((x, y, z + h / 2), (w, d, h), shade(col, .62), taper, jit=.03); rows = max(2, round(h / bh))
    for k, (ax, ay, bx, by, L) in dict(f=(-1, -1, 1, -1, w), r=(1, -1, 1, 1, d), b=(1, 1, -1, 1, w), l=(-1, 1, -1, -1, d)).items():
        if k not in sides: continue
        def P(s, t): f = (1 + (taper - 1) * t) / 2; return (x + (ax + (bx - ax) * s) * w * f, y + (ay + (by - ay) * s) * d * f, z + h * t)
        clad(m, P, rows, L / bw, col, 'brick', out, odd=odd)


def turret(m, rings, col, bw=.42, bh=.27, out=.035, odd=(), kind='brick', n=14, core=.62, cols=None, x=0, y=0, squash=0, skip=None):
    """Stones or shingles round anything turned on a wheel. rings: (z, rx, ry), bottom to top."""
    m.loft([(x, y, z, a, b) for z, a, b in rings], n, shade(col if not callable(col) else col(0, .5), core), jit=.03); zs = [((rings[i + 1][0] - rings[i][0]) ** 2 + (rings[i + 1][1] - rings[i][1]) ** 2) ** .5 for i in range(len(rings) - 1)]; T = sum(zs)
    def at(t):
        t *= T
        for i, L in enumerate(zs):
            if t <= L or i == len(zs) - 1: k = min(1, t / L); return tuple(rings[i][q] + (rings[i + 1][q] - rings[i][q]) * k for q in range(3))
            t -= L
    def P(s, t): z, a, b = at(t); s = s * math.tau; return (x + math.cos(s) * a, y + math.sin(s) * b, z)
    clad(m, P, max(2, round(T / bh)), cols or (lambda t: max(5, math.pi * (at(t)[1] + at(t)[2]) / bw)), col, kind, out, wrap=True, odd=odd, skip=skip)


def shingled(m, x, y, z, w, d, h, lo, hi, over=.3, along='x', size=.3, thick=.055, odd=(), skip=None, ridge=None, col=None):
    """A ridged roof in staggered shingles, over boards."""
    W, D = (w, d) if along == 'x' else (d, w); L = W / 2 + over * .7; run = D / 2 + over; dip = over * h / (D / 2); G = lambda u, v, zz: (x + u, y + v, zz) if along == 'x' else (x + v, y + u, zz); top = z + h + .1
    for e in (-1, 1):
        f = e if along == 'x' else -e
        P = lambda s, t: G((-L + 2 * L * s) * -f, e * run * (1 - t), z - dip + (top - z + dip) * t)
        m.quad([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], shade(lo, .55), jit=.02); clad(m, P, max(4, round(math.hypot(run, h + dip) / (size * .8))), 2 * L / size, col or (lambda s, t: mix(lo, hi, t)), 'tile', thick, .02, odd=odd, skip=skip)
        for k in (-1, 1): m.limb([G(k * L, e * run, z - dip - .03), G(k * L, 0, top - .02)], .05, 4, ridge or shade(lo, .7)) # barge boards
    n = round(2 * L / .34)
    for i in range(n): u = -L + (i + .5) * 2 * L / n; m.add([G(u - L / n * 1.08, -.13, top - .05), G(u + L / n * 1.08, -.13, top - .05), G(u + L / n * 1.08, .13, top - .05), G(u - L / n * 1.08, .13, top - .05), G(u - L / n * 1.08, 0, top + .08), G(u + L / n * 1.08, 0, top + .1)], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 3, 4), (1, 2, 5)], shade(ridge or hi, .9), jit=.1)
    return z + h


def slab(m, w, d, lo, hi, size=.3, odd=()):
    """A lean-to roof, flat in its own space: shingles over boards."""
    m.box((0, 0, -.02), (w, d, .05), shade(lo, .6)); clad(m, lambda s, t: (-w / 2 + w * s, -d / 2 + d * t, .01), round(d / size), w / size, lambda s, t: mix(lo, hi, t), 'tile', .05, .02, odd=odd)


def boards(m, x, y, z, w, d, h, col, along='x'):
    """Upright planks filling the triangle under a roof."""
    W = d if along == 'x' else w; n = max(5, round(W / .24))
    for e in (-1, 1):
        for i in range(n):
            a, b = -W / 2 + i * W / n + .008, -W / 2 + (i + 1) * W / n - .008; ha, hb = (h * (1 - abs(v) / (W / 2)) for v in (a, b)); o = e * ((w if along == 'x' else d) / 2 + .02); G = lambda u, zz: (x + o, y + u, zz) if along == 'x' else (x + u, y + o, zz)
            m.extrude([G(a, z), G(b, z), G(b, z + max(.01, hb)), G(a, z + max(.01, ha))], (-e * .1, 0, 0) if along == 'x' else (0, -e * .1, 0), shade(col, m.r.choice((.82, .92, 1, 1.08))))


def planks(m, c, size, col, n=None, axis='x', jit=.08):
    """A board top made of separate planks."""
    x, y, z = c; w, d, h = size; n = n or max(2, round((d if axis == 'x' else w) / .16))
    for i in range(n): k = -.5 + (i + .5) / n; m.box((x, y + d * k, z + m.r.uniform(-.006, .006)) if axis == 'x' else (x + w * k, y, z), (w, d / n - .012, h) if axis == 'x' else (w / n - .012, d, h), shade(col, m.r.choice((.86, .95, 1.04, 1.12))), jit=jit)


def flower(m, x, y, z, r, c, mid='#ffe08a', leaf='#5f8f4a'):
    """A folk-painted flower on a face that looks along -Y."""
    d = lambda a, k: (x + math.cos(a) * k * r, y, z + math.sin(a) * k * r)
    for s in (-1, 1): m.quad([(x, y + .001, z - r * .9), (x + s * r * 1.5, y + .001, z - r * 1.15), (x + s * r * 1.9, y + .001, z - r * .55), (x + s * r * .9, y + .001, z - r * .45)], leaf)
    for i in range(6): a = i * math.pi / 3 + .52; m.quad([d(a, .2), d(a - .42, .8), d(a, 1.12), d(a + .42, .8)], c if i % 2 else mix(c, '#ffffff', .22), jit=.05)
    m.quad([(x + math.cos(i * math.pi / 3) * r * .34, y - .003, z + math.sin(i * math.pi / 3) * r * .34) for i in range(6)], mid, jit=.03)


def painted(m, x, y, z, w, h, ground, cs, n=None):
    """A hand-painted panel facing -Y: a coloured ground, a border of diamonds, and a row of flowers."""
    m.box((x, y + .01, z), (w, .02, h), ground, jit=.05); y -= .004; b = h * .13; line = mix(cs[1], '#ffffff', .35)
    for e in (-1, 1):
        zz = z + e * (h / 2 - b * .75); k = max(4, round(w / (b * 2.1)))
        for i in range(k): X = x - w / 2 + (i + .5) * w / k; m.quad([(X - b * .5, y, zz), (X, y, zz - b * .5), (X + b * .5, y, zz), (X, y, zz + b * .5)], cs[i % 2], jit=.06)
        m.quad([(x - w / 2, y, z + e * (h / 2 - b * 1.5) - .006), (x + w / 2, y, z + e * (h / 2 - b * 1.5) - .006), (x + w / 2, y, z + e * (h / 2 - b * 1.5) + .006), (x - w / 2, y, z + e * (h / 2 - b * 1.5) + .006)], line)
    n = n or max(1, round(w / (h * .75)))
    for i in range(n): flower(m, x - w / 2 + (i + .5) * w / n, y, z + h * .04, h * .17, cs[i % len(cs)], cs[(i + 1) % len(cs)] if len(cs) > 2 else '#ffe08a')


# ground colour and three brushes for what each people paint on their work
PAINT = {1: ('#2f5f6a', '#e8a03a', '#d8503a', '#f0e2bf'), 2: ('#4a4a9a', '#c8a8f0', '#8ad8f0', '#f0ecff'), 3: ('#6a3a22', '#c8d04a', '#e8803a', '#e8d8a0'), 4: ('#3a4a5a', '#e0a03a', '#c86a3a', '#d8d0c0'), 5: ('#1f7a80', '#f0b03a', '#e0603a', '#fff0d0'), 6: ('#8a2f34', '#f0d060', '#5a90c8', '#f4f0e8'), 7: ('#33303c', '#b03a44', '#d89a4a', '#a89aa8')}


# -- buildings ---------------------------------------------------------------------------------------------------------
def gable(m, x, y, z, w, d, h, lo, hi, over=.3, rows=4, thick=.12, wob=.0, along='x'):
    """A ridged roof over a w by d block, in overlapping courses. along: the direction of the ridge."""
    for e in (-1, 1):
        for i in range(rows):
            a, b = i / rows, (i + 1) / rows + .04
            def P(t, u, k): q = (d / 2 + over) * (1 - t) if along == 'x' else (w / 2 + over) * (1 - t); r = ((w if along == 'x' else d) / 2 + over * .7) * u; zz = z - over * h / ((d if along == 'x' else w) / 2) * (1 - t) * 1 + (h + over * .3) * t + k; return (x + r, y + e * q, zz) if along == 'x' else (x + e * q, y + r, zz)
            c = mix(lo, hi, (i + .5) / rows)
            v = [P(a, -1, 0), P(a, 1, 0), P(b, 1, 0), P(b, -1, 0), P(a, -1, thick), P(a, 1, thick), P(b, 1, thick * .7), P(b, -1, thick * .7)]
            m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, jit=.09)
    return z + h


def endwall(m, x, y, z, w, d, h, col, along='x'):
    for e in (-1, 1):
        if along == 'x': m.extrude([(x + e * w / 2, y - d / 2, z), (x + e * w / 2, y + d / 2, z), (x + e * w / 2, y, z + h)], (-e * .1, 0, 0), col)
        else: m.extrude([(x - w / 2, y + e * d / 2, z), (x + w / 2, y + e * d / 2, z), (x, y + e * d / 2, z + h)], (0, -e * .1, 0), col)


class Style:
    """How one people builds. wall/roof/door/win are replaced per land."""
    def __init__(self, z): self.z = z; self.p = PAL[z]; self.along = 'x'
    def base(self, m, w, d): m.box((0, 0, .08), (w + .3, d + .3, .3), self.p['stone'], .97)
    def wall(self, m, x, y, z, w, d, h): m.box((x, y, z + h / 2), (w, d, h), self.p['wall'])
    def roof(self, m, x, y, z, w, d, h=1.2): endwall(m, x, y, z, w, d, h, self.p['wall'], self.along); return gable(m, x, y, z, w, d, h, *self.p['roof'], along=self.along)
    def door(self, m, x, y, z=.2, w=.7, h=1.15): m.box((x, y - .02, z + h / 2), (w + .16, .1, h + .12), self.p['beam']); m.box((x, y - .06, z + h / 2), (w, .08, h), self.p['wood']); [m.box((x - w / 2 + (i + .5) * w / 4, y - .105, z + h / 2), (.015, .01, h), shade(self.p['wood'], .6)) for i in range(1, 4)]; m.mat = METAL; m.blob((x + w * .32, y - .12, z + h * .48), .045, '#c8a04a', '#e8c86a', sub=1, wob=0); m.mat = VCOL
    def win(self, m, x, y, z, w=.46, h=.5): m.box((x, y - .01, z), (w + .14, .08, h + .14), self.p['beam']); old, m.mat = m.mat, LUME; m.box((x, y - .035, z), (w, .06, h), self.p['glow'], jit=.03); m.mat = old; m.box((x, y - .07, z), (.03, .02, h), self.p['beam']); m.box((x, y - .07, z), (w, .02, .03), self.p['beam'])
    def chimney(self, m, x, y, z, h=1.2, w=.5): masonry(m, x, y, z, w, w, h, self.p['stone'], .28, .19, .03, taper=.85); m.box((x, y, z + h + .04), (w, w, .1), shade(self.p['stone'], .75)); m.orb((x, y, z + h + .06), w * .22, '#ff8a3a')
    def lamp(self, m, x, y, z): m.box((x, y, z + .14), (.14, .14, .03), self.p['beam']); m.orb((x, y, z), .085, self.p['glow']); m.box((x, y, z - .11), (.12, .12, .03), self.p['beam'])
    def post(self, m, x, y, h, r=.07): m.tube((x, y, 0), (x, y, h), r, r * .85, 6, self.p['beam'])
    def touch(self, m, kind, w, d, h): pass


def sign(m, x, y, z, st, what):
    p = st.p; m.box((x, y - .3, z + .3), (.05, .7, .05), p['beam']); m.box((x, y - .4, z), (.06, .5, .46), p['wood']); m.box((x, y - .4, z), (.075, .42, .38), shade(p['wood'], 1.25))
    for e in (-1, 1):
        X = x + e * .05
        if what == 'mug': m.box((X, y - .38, z - .02), (.03, .18, .22), '#f0c040'); m.box((X, y - .38, z + .11), (.035, .2, .07), '#fff8e8')
        if what == 'anvil': m.box((X, y - .4, z + .06), (.03, .3, .09), '#3a3e48'); m.box((X, y - .4, z - .06), (.03, .12, .14), '#3a3e48')
        if what == 'bow': m.limb([(X, y - .3, z - .16), (X, y - .48, z), (X, y - .3, z + .16)], .015, 4, '#6a3a1a'); m.tube((X, y - .24, z), (X, y - .56, z), .01, .01, 3, '#3a3e48')


def banner(m, x, y, z, h, w, c, d, mark=None): m.extrude([(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z - h), (x, y, z - h * .8), (x - w / 2, y, z - h)], (0, .03, 0), c); m.box((x, y - .01, z), (w + .12, .06, .05), d); mark and m.orb((x, y - .02, z - h * .4), w * .2, mark)


def barrelp(m, x, y, r=.2, h=.46, c='#a8703a'): m.loft([(x, y, 0, r * .85, r * .85), (x, y, h * .5, r, r), (x, y, h, r * .85, r * .85)], 9, c, jit=.1); m.mat = METAL; [m.loft([(x, y, h * k, r * .98, r * .98), (x, y, h * k + .04, r * .98, r * .98)], 9, '#6a6e78') for k in (.22, .7)]; m.mat = VCOL


def crate(m, x, y, z, s, c, goods=None, n=5):
    m.box((x, y, z + s * .3), (s, s, s * .6), c, 1.05); m.box((x, y, z + s * .58), (s * .86, s * .86, .02), shade(c, .5))
    if goods: [m.blob((x + s * .27 * math.cos(i * 2.4) * (i > 0), y + s * .27 * math.sin(i * 2.4) * (i > 0), z + s * .66), s * .17, shade(goods, .75), goods, sub=1, wob=.08) for i in range(n)]


def anvil(m, x, y): m.tube((x, y, 0), (x, y, .3), .2, .17, 8, '#7a5434'); m.mat = METAL; m.box((x, y, .37), (.2, .18, .16), '#4a4e5a', 1.2); m.box((x, y, .48), (.5, .22, .1), '#6a6e7c'); m.limb([(x + .24, y, .48), (x + .46, y, .5)], [.09, .01], 6, '#6a6e7c'); m.mat = VCOL


def building(z, kind, st):
    """The same eight kinds of house, each in its people's own way."""
    m = Mesh(z * 20 + len(kind)); p = st.p; name = kind + str(z) if not kind.startswith('home') else f'home{z}{kind[-1]}'
    if kind == 'hall':
        w, d, h = 4.2, 2.9, 1.7; st.base(m, w, d); st.wall(m, 0, 0, .2, w, d, h); t = st.roof(m, 0, 0, .2 + h, w, d, 1.35); y = -d / 2
        st.door(m, 0, y, .2, .95, 1.3); [st.win(m, e * 1.45, y, 1.15) for e in (-1, 1)]; [m.box((0, y - .22 - i * .2, .14 - i * .05), (1.5 + i * .2, .24, .14), shade(p['stone'], 1.08)) for i in range(2)]; [banner(m, e * .82, y - .12, 1.85, 1.0, .36, p['acc'], p['beam'], p['glow']) for e in (-1, 1)]
    if kind == 'smithy':
        w, d, h = 2.5, 2.3, 1.45; st.wall(m, .7, .5, 0, w, d, h); st.roof(m, .7, .5, h, w, d, 1.0); y = .5 - d / 2; st.door(m, 1.2, y, 0, .65, 1.1)
        st.chimney(m, -.3, .9, 0, 3.0, .75); [st.post(m, x, -1.5, 1.35) for x in (-1.9, -.4)]; m.at(-1.15, -.55, 1.42, rx=.16); slab(m, 1.9, 2.2, *(p['roof'] if z != 6 else ('#4c4654', '#e8f0f8')), odd=p['odd']); m.at(); masonry(m, -1.2, .6, 0, 1.1, .8, .7, p['stone'], .3, .2, .03, taper=.92); m.orb((-1.2, .3, .72), .22, '#ff8a2a'); m.blob((-1.2, .5, .72), (.42, .3, .12), '#5a1a10', '#ff9a3a', sub=1); anvil(m, -1.2, -.7); sign(m, 2.05, y, 1.5, st, 'anvil')
    if kind == 'inn':
        w, d, h = 3.9, 2.8, 1.35; st.base(m, w, d); st.wall(m, 0, .1, .2, w, d, h); st.wall(m, 0, .1, .2 + h, w + .24, d + .24, 1.15); st.roof(m, 0, .1, 1.35 + h, w + .24, d + .24, 1.25); y = .1 - d / 2
        st.door(m, -.5, y, .2, .8, 1.15); st.win(m, .7, y, 1.0, .6); st.win(m, 1.5, y, 1.0); [st.win(m, x, y - .12, 2.15) for x in (-1.3, -.3, .7, 1.5)]; sign(m, -1.55, y - .12, 1.45, st, 'mug'); st.chimney(m, 1.3, .6, 2.6, 1.5, .5); barrelp(m, 1.95, y - .3); barrelp(m, 1.55, y - .42, .17, .4); st.lamp(m, .1, y - .2, 1.35)
    if kind == 'lodge':
        w, d, h = 3.4, 2.5, 1.45; st.wall(m, 0, .2, .0, w, d, h); st.roof(m, 0, .2, h, w, d, 1.45); y = .2 - d / 2; st.door(m, .75, y, 0, .7, 1.1); st.win(m, -.35, y, .95); sign(m, 1.7, y, 1.35, st, 'bow')
        m.at(-1.6, y - .35, .75, rx=-.25); m.tube((0, .06, 0), (0, 0, 0), .42, .42, 12, '#e8d8a8'); [m.tube((0, -.01 * i, 0), (0, -.01 * i - .02, 0), r, r, 12, c) for i, (r, c) in enumerate(((.3, '#c8443a'), (.2, '#f4ead0'), (.1, '#c8443a')))]; [m.tube((dx, -.03, dz), (dx * 2, -.5, dz + .1), .01, .01, 3, '#6a4426') for dx, dz in ((.05, .06), (-.12, -.05))]; m.at(); [m.tube((-1.6 + e * .2, y - .2, 0), (-1.6, y - .3, .9), .03, .03, 5, p['beam']) for e in (-1, 1)]
    if kind == 'tower':
        st.base(m, 2.2, 2.2); st.tower(m); st.door(m, 0, -1.02, .2, .7, 1.15)
    if kind == 'shop':
        w = 3.4; [st.post(m, x, y, 1.75 if y < 0 else 2.15) for x in (-w / 2, w / 2) for y in (-.75, .75)]; planks(m, (0, -.55, .42), (w - .1, .55, .84), p['wood'], 14, 'y'); planks(m, (0, -.58, .88), (w + .1, .72, .08), shade(p['wood'], 1.25), 4); PT = PAINT[z]; [painted(m, (i - 1) * 1.08, -.85, .43, 1.0, .62, PT[0], PT[1:]) for i in range(3)]; [m.box((-1.62 + i * 1.08, -.85, .42), (.09, .07, .84), p['beam']) for i in range(4)]; st.wall(m, 0, .85, 0, w, .16, 1.9); m.at(0, 1.02, 0, rz=math.pi); m.box((0, .03, 1.2), (3.2, .06, .84), p['beam']); [painted(m, (i - 1) * 1.04, -.02, 1.2, .98, .7, PT[0], PT[1:]) for i in range(3)]; m.at()  # the back is painted too: in some towns it is the side you see
        n = 8
        for i in range(n): x = -w / 2 - .15 + (i + .5) * (w + .3) / n; H = (w + .3) / n / 2; F = lambda t: (-1.25 + 2.25 * t, 1.62 + .68 * t - .11 * math.sin(t * math.pi) * (.6 + .4 * ((i * .618) % 1))); [m.extrude([(x - H, F(t)[0], F(t)[1]), (x + H, F(t)[0], F(t)[1]), (x + H, F(t + .2)[0], F(t + .2)[1]), (x - H, F(t + .2)[0], F(t + .2)[1])], (0, 0, .05), shade(p['acc'] if i % 2 else '#eadfc4', (.9, .98, 1.04, 1.0, .92)[round(t * 5)]), jit=.05) for t in (0, .2, .4, .6, .8)]; m.extrude([(x - (w + .3) / n / 2, -1.25, 1.66), (x + (w + .3) / n / 2, -1.25, 1.66), (x, -1.27, 1.4)], (0, .03, 0), p['acc'] if i % 2 else '#f6ecd4')
        for i, c in enumerate(('#d8443a', '#e8b83a', '#7ab84a', '#b86ad0')): crate(m, -1.2 + i * .8, -.6, .9, .5, shade(p['wood'], .9), c)
        [m.box((-.9 + i * .9, .72, 1.35), (.6, .2, .04), p['wood']) for i in range(3)]; [m.tube((-1.1 + i * .3, .7, 1.37), (-1.1 + i * .3, .7, 1.6), .07, .05, 6, c) for i, c in enumerate(('#5ab0d8', '#d86a8a', '#8ad06a', '#e8b83a', '#a87ae0', '#f0ead8', '#d8703a', '#5ad0b0'))]; crate(m, 2.0, -.5, 0, .55, p['wood'], '#e0903a'); st.lamp(m, -w / 2, -1.0, 1.35)
    if kind == 'homea':
        w, d, h = 2.8, 2.4, 1.35; st.wall(m, 0, 0, 0, w, d, h); st.roof(m, 0, 0, h, w, d, 1.25); y = -d / 2; st.door(m, .55, y, 0, .65, 1.05); st.win(m, -.6, y, .85); st.chimney(m, -.9, .5, 1.2, 1.35, .4); [m.blob((-1.2 + i * .3, y - .25, .12), .16, '#3a7a3a', ['#f0c84a', '#e06a8a', '#f4f0e8'][i % 3], sub=1, wob=.2) for i in range(4)]
    if kind == 'homeb':
        old, st.along = st.along, 'y' if st.along == 'x' else 'x'; w, d, h = 2.3, 2.8, 1.55; st.wall(m, .35, 0, 0, w, d, h); st.roof(m, .35, 0, h, w, d, 1.3); st.along = old; st.wall(m, -1.25, .5, 0, 1.1, 1.6, 1.0); m.at(-1.3, .45, 1.12, ry=-.22); slab(m, 1.45, 1.9, *(p['roof'] if z != 6 else ('#4c4654', '#e8f0f8')), odd=p['odd']); m.at(); y = -d / 2; st.door(m, .35, y, 0, .65, 1.1); st.win(m, .35, y, 1.75, .4, .4); [m.tube((-1.3, -.55 + k * .001, .1 + i * .16), (-1.3, -.95, .1 + i * .16), .08, .08, 6, p['wood'], cap=shade(p['wood'], 1.4)) for i in range(3) for k in (0,)]
    st.touch(m, kind); m.build(name, ao=1.0)
