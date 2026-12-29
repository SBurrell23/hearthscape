// The soundtrack, written as text. One step is an eighth note. Melody: "note:steps", "-" rests. Chords are strings of notes, one per bar.
// parts: [instrument, volume, pan, notes] or a pattern over the chords: arp, bass, pad, stab, or a drone (the same notes held under every bar).
// drums: k drum, s snare, h hat, t tom, w wood, c shaker, a anvil, '.' rest.
const bars = (s) => s.trim().split(/\s*\|\s*/).join(' ')
export const SONGS = {
  title: {
    name: 'Seven Cold Hearths', bpm: 84, meter: 6, chords: ['D3 A3 D4 F4', 'C3 G3 C4 E4', 'A#2 F3 A#3 D4', 'A2 E3 A3 C#4', 'D3 A3 D4 F4', 'F3 A3 C4 F4', 'G2 D3 G3 A#3', 'A2 E3 A3 C#4', 'A#2 F3 A#3 D4', 'F2 C3 A3 C4', 'C3 G3 C4 E4', 'D3 A3 D4 F4', 'A#2 F3 A#3 D4', 'C3 G3 C4 E4', 'A2 E3 A3 C#4', 'D3 A3 D4 F#4'],
    parts: [['lute', 0.4, -0.35, { arp: '0 1 2 3 2 1' }], ['drone', 0.13, 0, { drone: 'D3 A3' }], ['choir', 0.22, 0, { pad: 1 }], ['bass', 0.32, 0, { bass: '0:6' }],
      ['recorder', 0.42, 0.2, bars('A4:3 D5:2 E5:1 | F5:2 E5:1 D5:1 C5:2 | D5:3 A#4:2 D5:1 | C#5:4 A4:2 | A4:3 D5:2 E5:1 | F5:2 G5:1 A5:3 | A#5:2 A5:1 G5:1 F5:2 | E5:5 -:1 | D5:2 F5:1 A#5:3 | A5:2 G5:1 F5:3 | E5:2 F5:1 G5:2 E5:1 | F5:3 D5:3 | D5:2 E5:1 F5:2 D5:1 | E5:2 D5:1 C5:3 | C#5:2 E5:1 A4:2 C#5:1 | D5:5 -:1')], ['bell', 0.13, 0.5, bars('D6:6 | -:18 | A5:6 | -:18')]],
  },
  z1: {
    name: 'The Thistlewick Jig', bpm: 172, meter: 6, chords: ['G2 D3 G3 B3', 'G2 D3 G3 B3', 'C3 G3 C4 E4', 'D3 A3 D4 F#4', 'G2 D3 G3 B3', 'E3 B3 E4 G4', 'A2 E3 C4 E4', 'D3 A3 D4 F#4', 'C3 G3 C4 E4', 'G2 D3 G3 B3', 'A2 E3 C4 E4', 'D3 A3 D4 F#4', 'C3 G3 C4 E4', 'B2 F#3 B3 D4', 'D3 A3 C4 F#4', 'G2 D3 G3 B3'],
    parts: [['lute', 0.36, -0.35, { arp: '0 2 3 1 3 2' }], ['bass', 0.36, 0, { bass: '0:3 1:3' }], ['pad', 0.12, 0, { pad: 1 }],
      ['recorder', 0.38, 0.2, bars('D5:2 B4:1 G4:2 B4:1 | D5:2 E5:1 D5:3 | E5:2 G5:1 E5:2 C5:1 | D5:3 A4:3 | B4:2 D5:1 G5:2 F#5:1 | G5:2 E5:1 B4:3 | C5:2 E5:1 A5:2 G5:1 | F#5:3 D5:3 | G5:2 E5:1 C5:2 E5:1 | D5:2 B4:1 G4:3 | A4:2 C5:1 E5:2 C5:1 | D5:2 F#5:1 A5:3 | G5:1 F#5:1 E5:1 G5:2 E5:1 | D5:2 F#5:1 B4:3 | C5:2 A4:1 F#4:2 A4:1 | G4:5 -:1')],
      ['harp', 0.16, 0.45, bars('-:3 G5:1 B5:1 D6:1 | -:6 | -:3 C6:1 G5:1 E5:1 | -:6')]], drums: ['k.ct.c', 0.42],
  },
  z2: {
    name: 'Lanterns in the Gloam', bpm: 96, meter: 6, chords: ['F2 C3 A3 E4', 'G2 D3 B3 E4', 'E3 B3 E4 G4', 'A2 E3 C4 G4', 'F2 C3 A3 E4', 'D3 A3 C4 F4', 'E3 B3 D4 G4', 'E3 B3 E4 G#4', 'A2 E3 A3 C4', 'F2 C3 A3 C4', 'C3 G3 C4 E4', 'G2 D3 G3 B3', 'F2 C3 A3 E4', 'E3 B3 D4 G4', 'D3 A3 C4 F4', 'A2 E3 A3 C4'],
    parts: [['harp', 0.4, -0.4, { arp: '0 1 2 3 2 1' }], ['choir', 0.2, 0, { pad: 1 }], ['bass', 0.24, 0, { bass: '0:6' }],
      ['flute', 0.36, 0.2, bars('E5:4 C5:2 | B4:3 D5:1 G5:2 | F#5:4 E5:2 | E5:5 -:1 | A5:4 G5:1 E5:1 | F5:3 E5:1 D5:2 | B4:2 D5:2 G5:2 | G#5:5 -:1 | A5:2 B5:1 C6:3 | A5:3 G5:1 F5:2 | E5:2 G5:1 C6:3 | B5:4 D5:2 | C5:2 E5:1 A5:3 | G5:3 E5:1 D5:2 | F5:2 E5:1 D5:2 C5:1 | A4:5 -:1')], ['celesta', 0.15, 0.5, bars('-:3 B5:1 E6:1 G6:1 | -:12 | -:3 A5:1 C6:1 E6:1 | -:24')]], drums: ['...c..', 0.2],
  },
  z3: {
    name: 'Mudwallow Market Day', bpm: 108, meter: 8, chords: ['A2 E3 A3 C4', 'A2 E3 A3 C4', 'E2 B2 E3 G#3', 'A2 E3 A3 C4', 'D2 A2 D3 F3', 'A2 E3 A3 C4', 'B2 F3 G#3 D4', 'E2 B2 E3 G#3'],
    parts: [['bass', 0.5, 0, { bass: '0:1 -:1 1:1 -:1 0:1 -:1 1:1 0:1' }], ['stab', 0.16, -0.35, { stab: '..x...x.' }],
      ['krumhorn', 0.32, 0.2, bars('A4:1 C5:1 E5:2 D#5:1 E5:1 C5:2 | A4:1 B4:1 C5:1 A4:1 E4:4 | G#4:1 B4:1 D5:2 C5:1 B4:1 G#4:2 | A4:6 -:2 | F5:2 D5:1 A4:1 D5:2 F5:2 | E5:1 D#5:1 E5:1 C5:1 A4:4 | B4:1 D5:1 F5:2 D5:1 B4:1 G#4:2 | B4:2 G#4:2 E4:4 | E5:1 E5:1 -:1 E5:1 D#5:1 E5:1 A5:2 | E5:2 C5:2 A4:4 | B4:1 B4:1 -:1 B4:1 D5:1 C5:1 B4:2 | C5:2 A4:2 E4:4 | F5:1 E5:1 D5:1 C5:1 D5:4 | E5:1 D5:1 C5:1 B4:1 A4:4 | G#4:1 A4:1 B4:1 D5:1 F5:2 E5:1 D5:1 | A4:6 -:2')], ['marimba', 0.2, -0.45, { arp: '- 3 - 2 - 3 2 -' }]], drums: ['k.w.tcw.', 0.5],
  },
  z4: {
    name: 'Hammers Under the Mountain', bpm: 104, meter: 8, chords: ['E2 B2 E3 G3', 'E2 B2 E3 G3', 'C2 G2 C3 E3', 'D2 A2 D3 F#3', 'E2 B2 E3 G3', 'G2 D3 G3 B3', 'A2 E3 A3 C4', 'B2 F#3 B3 D#4'],
    parts: [['bass', 0.5, 0, { bass: '0:3 0:1 0:2 1:2' }], ['choir', 0.34, 0, { pad: 1 }], ['drone', 0.1, 0, { drone: 'E3 B3' }],
      ['horn', 0.32, 0.15, bars('E4:3 F#4:1 G4:2 B4:2 | A4:2 G4:1 F#4:1 E4:4 | G4:3 A4:1 B4:2 C5:2 | A4:2 F#4:2 D4:4 | E4:3 F#4:1 G4:2 B4:2 | D5:3 B4:1 G4:4 | C5:2 B4:1 A4:1 G4:2 A4:2 | B4:6 -:2 | E5:3 D5:1 B4:2 G4:2 | B4:2 A4:1 G4:1 E4:4 | E5:2 D5:1 C5:1 G4:4 | A4:2 D5:2 F#5:4 | G5:3 F#5:1 E5:2 B4:2 | D5:2 B4:2 G4:4 | A4:2 C5:1 B4:1 A4:2 F#4:2 | E4:6 -:2')], ['lute', 0.2, -0.4, { arp: '3 - 2 3 - 1 2 -' }]], drums: ['k.a.k.aa', 0.55],
  },
  z5: {
    name: 'Coins in the Bazaar', bpm: 150, meter: 7, chords: ['D3 A3 D4 F#4', 'D3 A3 D4 F#4', 'D#3 A#3 D#4 G4', 'D3 A3 D4 F#4', 'G2 D3 G3 A#3', 'D3 A3 D4 F#4', 'C3 G3 C4 D#4', 'D3 A3 D4 F#4'],
    parts: [['bass', 0.4, 0, { bass: '0:3 1:2 0:2' }], ['drone', 0.12, 0, { drone: 'D3 A3' }], ['stab', 0.1, -0.4, { stab: 'x..x.x.' }],
      ['oud', 0.46, 0.15, bars('D5:2 D#5:1 F#5:2 G5:2 | A5:3 G5:1 F#5:1 D#5:2 | G5:2 F#5:1 D#5:2 D#5:2 | D5:5 -:2 | A#5:2 A5:1 G5:2 A#5:2 | A5:3 F#5:2 D5:2 | D#5:2 F#5:1 G5:1 F#5:1 D#5:2 | D5:5 -:2 | A5:1 A#5:1 A5:1 G5:2 A5:2 | D6:3 C6:2 A5:2 | A#5:1 A5:1 G5:1 F#5:2 G5:2 | A5:5 -:2 | G5:1 A#5:1 D6:1 C6:2 A#5:2 | A5:1 G5:1 F#5:1 A5:2 D5:2 | G5:1 F#5:1 D#5:1 C5:2 D#5:2 | D5:5 -:2')], ['reed', 0.13, 0.45, bars('-:56 | A4:7 | D5:7 | A#4:7 | A4:7 | D5:7 | A4:7 | G4:7 | A4:7')]], drums: ['k.ct.tc', 0.55],
  },
  z6: {
    name: 'Snow on Hjolmgard', bpm: 70, meter: 8, chords: ['B2 F#3 B3 D4', 'G2 D3 G3 B3', 'D3 A3 D4 F#4', 'A2 E3 A3 C#4', 'B2 F#3 B3 D4', 'E3 B3 E4 G4', 'G2 D3 G3 B3', 'F#2 C#3 F#3 A3'],
    parts: [['pad', 0.3, 0, { pad: 1 }], ['harp', 0.28, -0.4, { arp: '0 - 2 - 3 - 1 -' }], ['drone', 0.1, 0, { drone: 'B2 F#3' }],
      ['fiddle', 0.27, 0.15, bars('F#5:3 E5:1 D5:4 | B4:3 D5:1 G5:4 | F#5:2 A5:3 F#5:1 D5:2 | E5:6 -:2 | F#5:3 G5:1 F#5:2 D5:2 | E5:3 D5:1 B4:4 | D5:2 B4:2 G4:4 | A4:2 C#5:2 F#4:4 | B5:4 A5:2 F#5:2 | G5:3 F#5:1 D5:4 | A5:3 F#5:1 D5:2 F#5:2 | E5:6 -:2 | D5:2 F#5:2 B5:4 | G5:2 E5:2 B4:4 | D5:3 B4:1 A4:2 G4:2 | F#4:6 -:2')], ['glass', 0.17, 0.5, bars('-:4 F#6:4 | -:8 | -:2 D6:2 A6:4 | -:8')]],
  },
  z7: {
    name: 'The Road to Kingsreach', bpm: 96, meter: 8, chords: ['D2 A2 D3 F3', 'A#2 F3 A#3 D4', 'C3 G3 C4 E4', 'D2 A2 D3 F3', 'G2 D3 G3 A#3', 'D2 A2 D3 F3', 'A#2 F3 A#3 D4', 'A2 E3 A3 C#4', 'F2 C3 F3 A3', 'C3 G3 C4 E4', 'G2 D3 G3 A#3', 'D3 A3 D4 F4', 'A#2 F3 A#3 D4', 'C3 G3 C4 E4', 'A2 E3 A3 C#4', 'D3 A3 D4 F4'],
    parts: [['bass', 0.44, 0, { bass: '0:3 0:1 0:3 1:1' }], ['choir', 0.28, 0, { pad: 1 }], ['harp', 0.2, -0.4, { arp: '0 2 1 2 3 2 1 2' }],
      ['fiddle', 0.27, 0.15, bars('D5:3 E5:1 F5:2 A5:2 | A#5:3 A5:1 F5:4 | G5:2 F5:1 E5:1 C5:2 E5:2 | D5:6 -:2 | A#4:2 D5:2 G5:3 F5:1 | A5:3 F5:1 D5:4 | F5:2 D5:2 A#4:2 D5:2 | C#5:6 -:2 | A5:3 G5:1 F5:2 C5:2 | E5:2 G5:2 C6:4 | A#5:2 A5:1 G5:1 D5:4 | F5:2 A5:2 D6:4 | D6:3 C6:1 A#5:2 F5:2 | G5:2 E5:2 C5:4 | C#5:2 E5:1 G5:1 E5:2 C#5:2 | D5:6 -:2')], ['horn', 0.17, 0.4, bars('-:64 | F4:8 | G4:8 | A#4:4 G4:4 | A4:8 | A#4:8 | G4:8 | A4:8 | D4:8')]], drums: ['k..sk.ss', 0.36],
  },
  boss: {
    name: 'Mind the Red', bpm: 152, meter: 8, chords: ['D2 A2 D3 F3', 'D2 A2 D3 F3', 'D#2 A#2 D#3 G3', 'C2 G2 C3 D#3', 'D2 A2 D3 F3', 'F2 C3 F3 G#3', 'G2 D3 G3 A#3', 'A2 E3 A3 C#4'],
    parts: [['bass', 0.55, 0, { bass: '0:1 0:1 0:1 1:1 0:1 0:1 2:1 1:1' }], ['stab', 0.27, -0.25, { stab: 'x..x..x.' }], ['choir', 0.2, 0, { pad: 1 }], ['horn', 0.31, 0.2, bars('D4:2 F4:1 A4:1 G#4:2 A4:2 | D5:3 C5:1 A4:4 | G4:2 A#4:1 D#5:1 D5:2 A#4:2 | C5:2 G4:2 D#4:4 | F4:1 G4:1 A4:2 D5:2 F5:2 | G#5:3 F5:1 C5:4 | A#4:2 D5:1 G5:1 F5:2 D5:2 | E5:4 C#5:4')], ['fiddle', 0.12, 0.45, { arp: '3 2 3 1 3 2 3 2' }]], drums: ['k.skktsk', 0.72],
  },
  end: {
    name: 'The Fire Goes Home', bpm: 88, meter: 6, chords: ['D3 A3 D4 F#4', 'G2 D3 G3 B3', 'A2 E3 A3 C#4', 'D3 A3 D4 F#4', 'B2 F#3 B3 D4', 'G2 D3 G3 B3', 'E3 B3 E4 G4', 'A2 E3 A3 C#4', 'G2 D3 G3 B3', 'D3 A3 D4 F#4', 'E3 B3 E4 G4', 'B2 F#3 B3 D4', 'G2 D3 G3 B3', 'A2 E3 A3 C#4', 'A2 E3 G3 C#4', 'D3 A3 D4 F#4'],
    parts: [['harp', 0.4, -0.3, { arp: '0 1 2 3 2 1' }], ['choir', 0.28, 0, { pad: 1 }], ['bass', 0.34, 0, { bass: '0:6' }], ['recorder', 0.42, 0.2, bars('A4:3 D5:2 E5:1 | F#5:2 G5:1 B5:3 | A5:2 F#5:1 E5:2 C#5:1 | D5:5 -:1 | D5:2 F#5:1 B5:3 | B5:2 A5:1 G5:2 F#5:1 | G5:2 F#5:1 E5:2 D5:1 | E5:5 -:1 | B5:3 D6:2 B5:1 | A5:2 F#5:1 D5:3 | G5:2 A5:1 B5:2 G5:1 | F#5:3 D5:3 | B4:2 D5:1 G5:3 | E5:2 F#5:1 A5:3 | G5:2 E5:1 C#5:2 E5:1 | D5:5 -:1')], ['bell', 0.14, 0.5, bars('A5:6 | -:18 | D6:6 | -:18')]],
  },
}
