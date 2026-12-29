"""Everyone with a name, everyone without one, and everything the hero can wear."""
from kit import *
H1, H2, H3 = '#d9a27c', '#b87a52', '#7a4a30'; E1, E2 = '#ecd8cc', '#c8b0c8'; G1, G2, G3 = '#8ab04a', '#6a9a3a', '#a8b85a'; O1, O2, O3 = '#c8744a', '#a85a3a', '#d8904a'; D1, D2 = '#d8a080', '#c08868'; N1, N2 = '#e8c4b0', '#c8d0e0'
CR, CG = '#5a2a6a', '#f0c84a'  # the crown's colours


def helm(name, col, trim, kind):
    m = Mesh(6); m.mat = METAL; m.loft([(0, 0, .12, .2, .21, shade(col, .7)), (0, 0, .18, .205, .215), (0, 0, .28, .19, .2), (0, 0, .37, .13, .135), (0, 0, .43, .03, .03)], 11, col, jit=.04); m.loft([(0, 0, .16, .212, .222), (0, 0, .2, .21, .22)], 11, trim)
    if kind in (1, 3, 5, 7): m.box((0, -.21, .11), (.04, .035, .2), trim)
    if kind in (2, 4, 6, 7): [m.extrude([(e * .19, -.1, .2), (e * .19, .06, .2), (e * .16, .04, -.0), (e * .15, -.12, .02)], (e * .02, 0, 0), col) for e in (-1, 1)]
    m.mat = VCOL
    if kind == 2: [m.leaf((e * .19, .02, .28), 1.57 - e * .25, .34, .07, '#d8dce8', 1.0, .3, 3, tip='#ffffff') for e in (-1, 1)]
    if kind == 3: [m.limb([(e * .12, -.05, .38), (e * .2, -.02, .5), (e * .3, -.1, .6)], [.04, .03, .004], 5, '#e8dcb8') for e in (-1, 1)]
    if kind == 4: [m.box((0, -.16 + i * .1, .42 - abs(i - 1.5) * .035), (.05, .09, .12), trim) for i in range(4)]
    if kind == 5: m.mat = METAL; m.limb([(0, 0, .42), (0, 0, .56)], [.05, .005], 6, trim); m.loft([(0, .06, -.06, .22, .19), (0, .06, .16, .215, .2)], 9, '#fff0d0'); m.mat = VCOL
    if kind == 6: [m.limb([(e * .18, 0, .3), (e * .34, .02, .34), (e * .42, -.04, .55)], [.055, .045, .004], 6, '#f4ecd8') for e in (-1, 1)]; m.loft([(0, .01, .08, .225, .235), (0, .01, .16, .23, .24)], 9, '#ffffff', wob=.12)
    if kind == 7: m.limb([(0, -.1, .42), (0, .05, .56), (0, .22, .46), (0, .3, .2)], [.03, .055, .05, .01], 5, ('#ff5a2a', '#ffc04a')); m.mat = LUME; m.box((0, -.215, .17), (.2, .02, .025), '#ff8a3a'); m.mat = VCOL
    if kind == 1: m.limb([(0, .05, .42), (0, .15, .52), (0, .28, .4)], [.02, .04, .01], 5, '#c8443a')
    m.build(name, ao=.3, ground=False)


def cloak(name, col, tip, clasp, kind):
    """Hangs from the shoulders; origin at the waist joint."""
    m = Mesh(kind); m.loft([(0, .03, .4, .235, .165), (0, .02, .5, .15, .13)], 9, shade(col, .8)); rows = 6
    for r in range(rows):
        z = .42 - r * .17; w = .24 + r * .035; n = 4 + (r % 2)
        for i in range(n): x = (i - (n - 1) / 2) * w * 2 / n; y = .165 + r * .016 + .02 * (i % 2); c = mix(col, tip, r / (rows - 1)); m.extrude([(x - w / n * 1.15, y, z), (x + w / n * 1.15, y, z), (x + w / n * .8, y + .035, z - .2), (x, y + .045, z - .27), (x - w / n * .8, y + .035, z - .2)], (0, .015, 0), c, jit=.09)
    m.orb((0, -.15, .455), .03, clasp); m.build(name, ao=.3, ground=False)


def make(root):
    P = person
    P('s0', skin=H1, hair='#6a4426', top='#a86a3a', trim='#f0e0b8', legs='#5a5a4a', extra='sash')
    def s1(m, w): w == 'torso' and [m.limb([(e * .2, 0, .44), (e * .33, -.05, .5), (e * .33, -.12, .6)], [.045, .03, .004], 5, '#fff4d8') for e in (-1, 1)]
    def s3(m, w): w == 'torso' and [m.box((-.12 + .08 * i, -.15 - .005 * (j % 2), .16 + .07 * j), (.07, .03, .06), ['#6a8a3a', '#8aa84a'][(i + j) % 2]) for i in range(4) for j in range(4)]
    def s4(m, w): w == 'torso' and [m.blob((e * .24, 0, .42), (.13, .14, .1), '#6a645c', '#a8a094', sub=1, wob=.2) for e in (-1, 1)]
    def s5(m, w):
        if w == 'torso': [m.loft([(0, 0, .1 + i * .11, .2 + .008 * i, .152), (0, 0, .19 + i * .11, .188 + .008 * i, .14)], 9, ['#c8743a', '#e8a04a'][i % 2]) for i in range(3)]; [m.limb([(e * .2, .02, .44), (e * .34, .02, .46), (e * .36, -.1, .4)], [.06, .05, .004], 6, '#e8a04a') for e in (-1, 1)]
    def s7(m, w):
        if w == 'torso': m.orb((0, -.16, .32), .045, '#ff5a3a'); [m.limb([(e * .1, .14, .42), (e * .35, .28, .72), (e * .3, .25, .42)], [.04, .035, .004], 5, '#6a5e6e') for e in (-1, 1)]
    K = dict(skin=H1, hair='#6a4426'); P('s1', top='#7a4a30', trim='#d8a868', legs='#4a3426', more=s1, **K); P('s2', top='#5a6480', trim='#c8d0e0', legs='#3a4258', extra='fur', hatc='#9aa4bc', **K); P('s3', top='#4a6a30', trim='#d8c85a', legs='#3a3a24', more=s3, **K); P('s4', top='#8a7a64', trim='#e0a03a', legs='#4a4038', more=s4, **K)
    P('s5', top='#a8582a', trim='#ffe07a', legs='#5a3426', more=s5, **K); P('s6', top='#7a9ac0', trim='#f4f8ff', legs='#3a4a6a', extra='fur', hatc='#ffffff', **K); P('s7', top='#4a424e', trim='#d8a84a', legs='#2a242c', extra='armour', more=s7, **K)
    for i, (c, t) in enumerate((('#d08a4a', '#8a4a2a'), ('#a8aebc', '#6a7288'), ('#4a4e58', '#a89a5a'), ('#8a94a8', '#e0a03a'), ('#f0b84a', '#b8642a'), ('#b8d8f0', '#6a8ab8'), ('#6a3038', '#ff8a3a'))): helm(f'h{i + 1}', c, t, i + 1)
    for i, a in enumerate((('#a8582a', '#f0c070', '#c8443a'), ('#5a4a7a', '#d8d0f0', '#a8e8ff'), ('#5a7a8a', '#e8f0f0', '#d8c85a'), ('#4a3a30', '#f4ecd8', '#e0a03a'), ('#d8702a', '#ffe08a', '#2a9a9a'), ('#a8c0d8', '#ffffff', '#6ae0ff'), ('#1c1824', '#5a4a7a', '#ff5a3a'))): cloak(f'k{i + 1}', *a, i + 1)
    # -- Thistlewick
    P('n1', 'halfling', H1, '#c8c0b0', '#7a3a4a', '#f0c84a', '#4a3a30', hat='straw', style='bun', robe=True, extra='beads', hold='book')
    P('s1x' if 0 else 'smith1', 'human', H2, '#3a2a1e', '#6a4a34', '#c8a05a', apron='#4a3426', beard='full', style='bald', hold='hammer', seed=8); P('g1', 'human', H1, '#c8642a', '#3a7a5a', '#f8e8c0', style='braids', apron='#f4ead0', hold='basket', robe=True); P('a1', 'halfling', H3, '#2a1c16', '#5a7a3a', '#f0d070', hat='wizard', hatc='#4a6a34', robe=True, hold='staff', style='long')
    P('r1', 'human', H1, '#8a6a3a', '#4a6a34', '#d8b86a', hat='feather', hatc='#6a8a3a', extra='quiver', hold='bow', beard='short'); P('i1', 'human', '#e8b090', '#a8502a', '#a83a34', '#f4ead0', apron='#f4ead0', extra='fat', beard='full', style='bald', hold='mug'); P('q1', 'halfling', H1, '#d8a04a', '#4a7ab0', '#f0e0b0', '#6a5a3a', style='wild', s=.86, hold='fishy')
    # -- Silverbough
    P('n2', 'elf', E1, '#e8ecf8', '#c8d4f0', '#8a6ae0', robe=True, style='long', hat='circlet', hatc='#e8d890', extra='cape'); P('smith2', 'elf', E2, '#3a3a6a', '#4a5a8a', '#c8e0ff', style='long', apron='#2a3050', hold='hammer'); P('g2', 'elf', E1, '#a86a8a', '#5a8a8a', '#f0e0ff', hat='hood', hatc='#3a6a7a', robe=True, hold='basket'); P('a2', 'elf', '#b8c0e0', '#f4f4ff', '#3a2a6a', '#a8e8ff', robe=True, hat='wizard', hatc='#4a3a8a', beard='long', hold='staff')
    P('r2', 'elf', E1, '#4a8a7a', '#2a4a5a', '#8ae0d0', '#24344a', style='braids', extra='quiver', hold='bow', hatc='#d8f0ff'); P('i2', 'elf', E2, '#d8b86a', '#6a4a8a', '#f0d8a0', apron='#e8e0f0', style='bun', hold='candle'); P('q2', 'elf', E1, '#5a3a5a', '#8a5a7a', '#f0c8d8', style='wild', extra='sash', hatc='#e8c86a', hold='scroll')
    # -- Mudwallow
    P('n3', 'goblin', G1, '#2a2a1a', '#8a3a2a', '#f0c84a', hat='bucket', hatc='#c8a04a', extra='cape', hold='club', s=1.15); P('smith3', 'goblin', G2, '#5a2a1a', '#6a5a3a', '#d8662a', apron='#4a3a24', hat='helm', hatc='#8a7a5a', hold='hammer'); P('g3', 'goblin', G3, '#3a2a1a', '#4a6a7a', '#f0d85a', hat='tall', hatc='#3a3a4a', extra='pack', hold='basket'); P('a3', 'goblin', '#7a9a6a', '#d8d8c8', '#4a2a4a', '#c8ff5a', hat='wizard', hatc='#3a2a3a', robe=True, style='long', hold='staff')
    P('r3', 'goblin', G1, '#1a1a1a', '#5a4a2a', '#c8a85a', hat='hood', hatc='#5a6a2a', extra='quiver', hold='bow'); P('i3', 'goblin', G2, '#8a4a2a', '#a8603a', '#f0e0a0', extra='fat', apron='#d8cc9a', hold='mug', hat='kerchief', hatc='#c83a2a'); P('q3', 'goblin', '#a8c86a', '#4a3a1a', '#c8a03a', '#6a4a2a', style='wild', s=.78, hold='spoon')
    # -- Kharn Dural
    P('n4', 'dwarf', D1, '#c8542a', '#4a5a7a', '#f0b84a', style='braids', hat='crown', hatc='#f0b84a', extra='armour', hold='axe', s=1.1); P('smith4', 'dwarf', D2, '#2a2024', '#5a3a30', '#e0a03a', beard='long', apron='#3a2a24', hold='hammer', style='bald'); P('g4', 'dwarf', D1, '#a87a3a', '#8a4a5a', '#f0d8a0', style='bun', apron='#c8b89a', hold='basket'); P('a4', 'dwarf', D2, '#f0ece4', '#3a4a6a', '#ff9a3a', beard='long', hat='wizard', hatc='#5a3a4a', robe=True, hold='staff')
    P('r4', 'dwarf', D1, '#6a3a1a', '#5a5a3a', '#e0a03a', beard='full', hat='cap', hatc='#7a4a2a', extra='quiver', hold='bow'); P('i4', 'dwarf', '#e0b090', '#e0a03a', '#7a3a2a', '#f4e4c0', style='braids', apron='#f0e4cc', extra='fat', hold='mug'); P('q4', 'dwarf', D2, '#ffffff', '#6a645c', '#a89a8a', beard='long', style='bald', hold='candle', s=.92)
    # -- Qasira
    P('n5', 'hob', O1, '#2a1a1a', '#2a8a8a', '#ffd84a', robe=True, hat='turban', hatc='#f4ecd8', extra='beads', hold='staff'); P('smith5', 'hob', O2, '#1a1414', '#8a4a2a', '#f0b84a', '#5a3a2a', apron='#4a2a1a', style='bald', hold='hammer', beard='short'); P('g5', 'hob', O3, '#3a2a1a', '#c84a6a', '#ffe08a', hat='turban', hatc='#e8a03a', extra='pack', hold='basket'); P('a5', 'human', H3, '#1a1420', '#6a4aa8', '#8af0e0', robe=True, hat='kerchief', hatc='#8a5ac8', style='long', hold='staff')
    P('r5', 'hob', O1, '#3a2020', '#d8a85a', '#8a3a2a', '#6a4a30', hat='hood', hatc='#f0d8a0', extra='quiver', hold='bow'); P('i5', 'hob', O2, '#4a2a2a', '#e8a03a', '#2a8a8a', extra='fat', apron='#fff0d0', style='bun', hold='spoon'); P('q5', 'human', '#e0b090', '#b8b0a8', '#b8a07a', '#6a4a2a', hat='straw', hatc='#e8d8a8', beard='short', hold='book', extra='pack')
    # -- Hjolmgard
    P('n6', 'giant', N1, '#f0e0a8', '#3a5a8a', '#f0f8ff', style='braids', hat='circlet', hatc='#d8e8ff', extra='fur', hold='axe'); P('smith6', 'giant', N1, '#8a4a2a', '#5a4a4a', '#c8d0e0', beard='long', apron='#4a3a34', hold='hammer'); P('g6', 'giant', N2, '#e8c87a', '#a83a3a', '#fff4e0', hat='fur', hatc='#8a5a3a', apron='#f0e8dc', hold='fishy', style='braids'); P('a6', 'giant', N2, '#ffffff', '#4a4a7a', '#8ae8ff', robe=True, hat='hood', hatc='#6a6aa8', style='long', hold='staff')
    P('r6', 'giant', N1, '#c8783a', '#4a6a5a', '#e8e0c8', hat='horns', hatc='#8a94a8', beard='full', extra='quiver', hold='bow'); P('i6', 'giant', N1, '#d8a05a', '#8a5a3a', '#f4ead8', style='bun', apron='#f4ead8', extra='fur', hold='mug'); P('q6', 'giant', '#f0d0c0', '#f0d88a', '#5a8ab8', '#ffffff', hat='fur', hatc='#c83a3a', s=.74, hold='fishy')
    # -- Lastlight
    P('n7', 'human', H2, '#8a2a24', '#4a4a5a', '#ffb84a', '#2e2a30', style='braids', extra='armour', hold='sword', more=lambda m, w: w == 'torso' and m.extrude([(-.2, .15, .46), (.2, .15, .46), (.28, .26, -.6), (-.28, .26, -.6)], (0, .025, 0), '#b02a3a')); P('smith7', 'dwarf', D2, '#8a8a90', '#3a3034', '#c8a04a', style='bun', apron='#2a2024', hold='hammer'); P('g7', 'goblin', G2, '#3a2a2a', '#6a5a5a', '#e8a03a', hat='cap', hatc='#8a3a3a', extra='pack', hold='basket'); P('a7', 'elf', '#a89ab8', '#2a1a3a', '#2a2234', '#c87aff', robe=True, hat='hood', hatc='#3a2a4a', hold='staff')
    P('r7', 'bones', '#e8dcc4', top='#6a5a3a', trim='#c8a04a', hat='helm', hatc='#8a8a94', extra='quiver', hatc_=0) if 0 else P('r7', 'bones', '#e8dcc4', '#c8a04a', '#6a5a3a', '#c8a04a', hat='helm', hatc='#9a9aa8', hold='bow'); P('i7', 'hob', O2, '#2a2a2a', '#5a4a3a', '#d8c8a8', apron='#b8a888', extra='fat', hold='spoon', hat='kerchief', hatc='#8a2a2a'); P('q7', 'ghost', '#d8e8f0', '#ffffff', '#b8d0e8', '#ffffff', style='long', robe=False, glow='#a8e8ff', hold='candle')
    # -- people going about their day
    V = [('v1_a', 'human', H1, '#7a5030', '#5a7a9a', '#f0e0b8', dict(hat='straw')), ('v1_b', 'halfling', H2, '#4a2a1a', '#a84a3a', '#f4e4c0', dict(style='braids', robe=True, hold='basket')), ('v1_c', 'human', H3, '#1a1414', '#8a7a3a', '#e8d090', dict(robe=True, style='bun', apron='#f4ead0')), ('v1_d', 'halfling', H1, '#e0b060', '#4a7a4a', '#d8c08a', dict(beard='short', hold='mug', hat='cap', hatc='#6a4a2a')),
         ('v2_a', 'elf', E1, '#c8d0e8', '#4a6a9a', '#d8e8ff', dict(style='long', robe=True)), ('v2_b', 'elf', E2, '#6a4a8a', '#8a7ab8', '#f0e8ff', dict(hat='circlet', hatc='#d8d8f0', robe=True, hold='book')), ('v2_c', 'elf', E1, '#8a6a3a', '#3a7a6a', '#c8f0e0', dict(style='braids', hold='spear')), ('v2_d', 'elf', E2, '#f0e0b0', '#a87a9a', '#ffe8f4', dict(style='bun', robe=True, hold='candle')),
         ('v3_a', 'goblin', G1, '#2a2a1a', '#a87a3a', '#5a3a1a', dict(hold='club')), ('v3_b', 'goblin', G2, '#6a3a1a', '#6a4a6a', '#e8c85a', dict(robe=True, hat='kerchief', hatc='#c8a03a', hold='basket')), ('v3_c', 'goblin', G3, '#1a1a1a', '#4a7a6a', '#d8a04a', dict(hat='straw', hatc='#a89a4a', hold='fishy')), ('v3_d', 'goblin', '#6a8a4a', '#8a2a1a', '#c8562a', '#3a3a2a', dict(style='wild', hat='bucket', hatc='#8a8a8a')),
         ('v4_a', 'dwarf', D1, '#a8542a', '#6a7a8a', '#e0a03a', dict(beard='full', hat='helm', hatc='#9a8a5a', hold='axe')), ('v4_b', 'dwarf', D2, '#5a3a2a', '#9a5a3a', '#f0d090', dict(style='braids', robe=True)), ('v4_c', 'dwarf', D1, '#d8b06a', '#4a6a4a', '#c8c0a0', dict(beard='long', hold='mug')), ('v4_d', 'dwarf', D2, '#3a3a3a', '#7a4a6a', '#e8c8a0', dict(style='bun', apron='#d8ccb8', hold='basket')),
         ('v5_a', 'hob', O1, '#2a1a1a', '#e8d8b0', '#c84a3a', dict(robe=True, hat='turban', hatc='#2a8a9a')), ('v5_b', 'hob', O3, '#3a2a2a', '#8a4a9a', '#ffe08a', dict(style='braids', robe=True, hold='basket')), ('v5_c', 'human', H3, '#1a1010', '#3a9a8a', '#f4e0a0', dict(hat='hood', hatc='#e8c890')), ('v5_d', 'hob', O2, '#1a1a1a', '#d87a3a', '#4a2a1a', dict(hold='spear', hat='cap', hatc='#c8a05a', beard='short')),
         ('v6_a', 'giant', N1, '#e8d08a', '#6a4a3a', '#e8e0d8', dict(beard='full', hat='fur', hatc='#7a5a4a')), ('v6_b', 'giant', N2, '#c88a4a', '#4a7a9a', '#ffffff', dict(style='braids', robe=True, extra='fur', hatc='#e8e8f0')), ('v6_c', 'giant', N1, '#a84a2a', '#8a3a3a', '#d8d0c0', dict(hat='horns', hatc='#a8a8b4', beard='long', hold='mug')), ('v6_d', 'giant', N2, '#f4f0e0', '#5a6a5a', '#f0e8d0', dict(style='bun', apron='#e8e0d0', hold='fishy')),
         ('v7_a', 'human', H1, '#5a3a2a', '#5a4a4a', '#a89a8a', dict(hat='hood', hatc='#4a3a3a', hold='candle')), ('v7_b', 'elf', E1, '#8a8a9a', '#3a4a5a', '#b8a8a0', dict(extra='quiver', hold='bow')), ('v7_c', 'dwarf', D1, '#4a2a1a', '#6a3a34', '#c8a04a', dict(beard='full', extra='armour', hold='axe')), ('v7_d', 'hob', O2, '#2a2020', '#4a5a4a', '#d8b87a', dict(hat='kerchief', hatc='#a83a3a', hold='spear'))]
    for i, (n, r, sk, ha, t, tr, k) in enumerate(V): P(n, r, sk, ha, t, tr, seed=11 + i, **k)
    # -- the King's own, with full purses
    P('folk1', 'human', H1, '#5a4a3a', CR, CG, hat='tall', hatc='#3a2a4a', hold='book'); P('folk2', 'elf', E1, '#4a3a2a', CR, CG, robe=True, hat='feather', hatc='#7a3a8a', hold='scroll'); P('folk3', 'goblin', G2, '#1a1a1a', '#3a2a4a', CG, hat='hood', hatc=CR, extra='pack'); P('folk4', 'dwarf', D1, '#3a2a1a', CR, CG, beard='short', hat='cap', hatc='#4a2a5a', hold='scroll')
    P('folk5', 'hob', O3, '#2a1a1a', CR, CG, robe=True, hat='turban', hatc=CG, extra='fat'); P('folk6', 'human', H1, '#a86a3a', CR, '#f4f0f8', hat='fur', hatc='#4a2a5a', extra='fur', hold='book'); P('folk7', 'human', '#f0d8cc', '#f4f0f0', '#8a2a5a', CG, robe=True, style='long', hat='circlet', hatc=CG, extra='cape', hold='mug')
    # -- the King's own, with full scabbards
    P('m1c', 'human', H1, '#7a4a2a', CR, '#a8a8b4', hat='bucket', hatc='#9a9aa8', hold='club'); P('m2c', 'human', H2, '#3a2a1a', '#4a3a5a', CG, hat='hood', hatc=CR, extra='quiver', hold='bow'); P('m3c', 'hob', '#8a9a5a', '#2a2a1a', CR, '#c8a04a', hat='kerchief', hatc='#8a2a2a', beard='short', hold='axe'); P('m4c', 'dwarf', D2, '#2a2020', CR, CG, hat='helm', hatc='#6a6a78', beard='full', extra='pack', hold='hammer')
    P('m5c', 'hob', O1, '#2a1a1a', CR, CG, hat='helm', hatc='#d8b04a', extra='armour', hold='spear'); P('m6c', 'giant', N1, '#c8642a', CR, '#d8d0c8', hat='horns', hatc='#7a7a8a', beard='full', extra='fur', hold='axe', s=.84, style='wild'); P('m7c', 'human', '#c8b0a8', '#1a1a20', '#2a1a34', CG, '#1c1824', hat='helm', hatc='#4a3a5a', extra='armour', hold='sword', glow='#c87aff', s=1.12)
    # the rest of those who walk on two legs but should not
    def wraps(m, w):
        if w == 'torso': [m.limb([(-.21, -.02, .1 + i * .08), (0, -.165, .13 + i * .08), (.21, -.02, .09 + i * .08)], .022, 4, '#f4e8c4') for i in range(5)]; m.leaf((.1, -.1, .05), -1.2, .5, .04, '#e8d8a8', .1, 1.6, 4)
        else: [m.loft([(0, 0, .05 + i * .08, .158, .165), (0, 0, .1 + i * .08, .16, .168)], 10, ['#e8d8a8', '#d8c48a'][i % 2], wob=.02) for i in (0, 2, 3)]
    P('m5b', 'human', '#d8c48a', '#d8c48a', '#e0d0a0', '#c8b070', '#d0bc84', style='bald', glow='#5ae8c8', more=wraps); P('m6a', 'ghost', '#c8e8ff', '#ffffff', '#8ac8f0', '#ffffff', style='wild', glow='#ffffff', hat='circlet', hatc='#e8f8ff'); P('m7a', 'bones', '#e8dcc4', '#e8dcc4', '#5a2a3a', '#a89a8a', hat='helm', hatc='#6a5a5a', hold='sword')
    def grudge(m, w):
        if w == 'torso': m.mat = METAL; m.limb([(-.24, -.05, .44), (-.1, -.2, .28), (0, -.23, .22), (.1, -.2, .28), (.24, -.05, .44)], .028, 5, CG); m.tube((0, -.22, .2), (0, -.26, .2), .07, .07, 9, CG); m.mat = VCOL; m.box((.25, -.06, .02), (.12, .14, .16), '#8a5a3a')
    P('b1', 'hob', '#a8a86a', '#2a2a1a', CR, CG, '#3a2a34', hat='tall', hatc='#4a2a5a', extra='fat', hold='club', s=1.85, more=grudge)
    def sekhar(m, w):
        if w == 'torso': m.mat = METAL; m.loft([(0, 0, .36, .26, .2, '#2a9a9a'), (0, 0, .42, .24, .18, '#ffd040'), (0, 0, .5, .14, .12)], 11, '#2a9a9a'); m.mat = VCOL; m.extrude([(-.1, -.16, .0), (.1, -.16, .0), (.07, -.24, -.6), (-.07, -.24, -.6)], (0, .02, 0), '#2a9a9a')
        else: m.loft([(0, .06, -.12, .2, .1, '#2a9a9a'), (0, .05, .08, .21, .15, '#ffd040'), (0, .03, .26, .2, .19, '#2a9a9a'), (0, .02, .38, .1, .1)], 9, '#ffd040'); m.limb([(0, -.18, .3), (0, -.26, .38), (0, -.22, .46)], [.03, .025, .01], 5, '#ffd040')
    P('b5', 'bones', '#e8d8b0', '#e8d8b0', '#f0e0b0', '#ffd040', robe=True, hold='staff', glow='#5ae8c8', s=1.75, more=sekhar)
    def malvane(m, w):
        if w == 'torso': m.extrude([(-.24, .15, .48), (.24, .15, .48), (.42, .36, -.78), (0, .4, -.86), (-.42, .36, -.78)], (0, .03, 0), '#3a1a4a'); m.loft([(0, .02, .38, .27, .2), (0, .02, .5, .22, .19), (0, .04, .56, .16, .14)], 9, '#e8e0e8', wob=.14); m.orb((0, -.18, .28), .06, '#ff5a2a'); [m.limb([(e * .2, 0, .45), (e * .36, .02, .6), (e * .33, .05, .74)], [.06, .04, .004], 5, '#4a3a54') for e in (-1, 1)]
        else: m.loft([(0, -.1, .02, .11, .08), (0, -.12, .16, .12, .06), (0, -.1, .26, .1, .06)], 8, '#0c0810'); [m.orb((e * .055, -.19, .16), .034, '#ff7a2a') for e in (-1, 1)]; m.mat = METAL; [m.limb([polar(i * .785, .19, .28), polar(i * .785, .22, .44 + .1 * (i % 2 == 0)), polar(i * .785, .2, .5 + .14 * (i % 2 == 0))], [.035, .022, .003], 5, '#2a2430') for i in range(8)]; m.mat = VCOL
    P('b7', 'human', '#3a3440', '#b8b0b8', '#241c2c', '#c8a04a', '#1a141e', style='long', extra='armour', hold='sword', robe=True, s=1.8, more=malvane)
    # Wick, a spark with opinions
    root_ = empty('wick'); hips = empty('wick_hips', root_, (0, 0, .95)); m = Mesh(3); m.mat = LUME; m.loft([(0, 0, -.2, .05, .05, '#ff5a1a'), (0, 0, -.1, .16, .15, '#ff8a2a'), (0, 0, .06, .17, .16, '#ffb03a'), (.01, 0, .2, .11, .1, '#ffd05a'), (.03, 0, .32, .05, .05, '#ffe88a'), (.0, 0, .44, .005, .005)], 9, '#ffd05a', wob=.05); m.mat = VCOL; [m.blob((e * .06, -.15, .06), (.028, .02, .042), '#3a1408', '#3a1408', sub=1, wob=0) for e in (-1, 1)]; m.limb([(-.04, -.16, -.02), (0, -.165, -.04), (.04, -.16, -.02)], .009, 4, '#3a1408'); m.build('wick_torso', hips, **KW)
    m = Mesh(4); m.orb((.05, 0, .02), .03, '#ffe88a'); m.build('wick_head', hips, (0, 0, .42), **KW)
    for sd_, e in (('L', 1), ('R', -1)): m = Mesh(5); m.mat = LUME; m.limb([(0, 0, 0), (e * .1, -.02, .04), (e * .16, -.02, .14)], [.04, .035, .004], 5, '#ffa83a'); m.mat = VCOL; m.build('wick_wing' + sd_, hips, (e * .14, 0, 0), **KW)
    for i in range(1, 8): o = bpy.data.objects[f'smith{i}']; rename(o, f'smith{i}', f'np_s{i}')
    for r in 'ngariq':
        for i in range(1, 8): rename(bpy.data.objects[f'{r}{i}'], f'{r}{i}', f'np_{r}{i}')
    finish('folk', root, 3)


def rename(o, a, b):
    for x in [o, *o.children_recursive]: x.name = x.name.replace(a, b, 1)
