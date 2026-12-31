// SERIES (kit 3): the five series of the page as a visual grammar. Source of truth for the look: studio/BRAND.md §5.
// script.json names one with "series": "<key>". The director (direct.js) uses `moves` to bias the camera;
// lint.py checks palettes, the opening scene and that at least one motif scene or beat appears.
//   cool   palettes the reel may open in        warm   palettes the warm turn may go to
//   opens  scenes that suit this series' hook   motif  the signature picture: one of these scenes or beats must appear
//   moves  camera moves this series leans toward (its temperament)
export const SERIES = {
  why_you: {
    name: 'Why You…', tag: 'WHY YOU', doc: 'everyday empath experiences explained',
    cool: ['rose', 'dusk'], warm: ['amber', 'red'],
    opens: ['circle', 'cafe', 'lens', 'pinboard', 'bench', 'room'],
    motif: { scenes: ['circle', 'pinboard', 'lens', 'peel'], beats: ['thread_draw', 'thread_in', 'clouds_stack', 'transfer'] },
    moves: ['arrive', 'follow', 'lean']
  },
  boundaries: {
    name: 'Gentle Boundaries', tag: 'BOUNDARIES', doc: 'saying no, discernment, self-respect',
    cool: ['teal', 'ink'], warm: ['amber', 'rose'],
    opens: ['doorway', 'umbrella', 'scales', 'mirror', 'lineup', 'portrait'],
    motif: { scenes: ['doorway', 'scales', 'mirror', 'umbrella'], beats: ['halo', 'door_close', 'level', 'wall', 'phone_down'] },
    moves: ['punch', 'withdraw', 'tilt']
  },
  two_hearts: {
    name: 'Two Hearts', tag: 'TWO HEARTS', doc: 'comparisons: men and women, then and now, them and you',
    cool: ['plum'], warm: ['red'],
    opens: ['split', 'lineup', 'bench', 'cafe', 'memory'],
    motif: { scenes: ['split', 'lineup', 'inner_window'], beats: ['divider', 'equal', 'hearts', 'bubbles'] },
    moves: ['drift', 'follow', 'rest']
  },
  intuition: {
    name: 'You Just Know', tag: 'INTUITION', doc: 'moments of intuition, reading people',
    cool: ['dusk'], warm: ['red'],
    opens: ['cafe', 'details', 'bench', 'wide', 'portrait'],
    motif: { scenes: ['details', 'inner_window', 'lens'], beats: ['thread_in', 'light_on', 'light_bright', 'open'] },
    moves: ['reveal', 'follow', 'lean']
  },
  body_knows: {
    name: 'Body Knows', tag: 'BODY KNOWS', doc: 'the body side of feeling: blushing, chills, gut',
    cool: ['olive', 'amber'], warm: ['red'],
    opens: ['wide', 'portrait', 'room', 'mirror', 'road'],
    motif: { scenes: ['inner_window', 'wide', 'details'], beats: ['blush', 'hearts', 'wind', 'scar'] },
    moves: ['sink', 'lift', 'reveal']
  }
};
