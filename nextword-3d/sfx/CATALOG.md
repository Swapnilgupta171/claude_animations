# Next Word sound catalogue

One place to pick sounds for a horror Short without listening to everything. Machine-readable twin: `catalog.json` (fields: ref, abs_path, source, category, tags, duration_s, description, use, licence, guess, duplicate_paths).

## How to reference a sound
| Prefix | Root folder | Example |
|---|---|---|
| `L:` | `D:/ytvideos/assets/sound-library/` (music + sfx, path relative to it) | `L:sfx/13-running-footsteps.mp3` |
| `W:` | `D:/cluade-animations/studio/sfx/wyzowl/sounds/` (Wyzowl SFX Kit, `category/id`, `.wav`) | `W:booms-and-bass/boom-hit-soft` |
| `N:` | `D:/ytvideos/night-atlas/sounds/` (Night Atlas, file name) | `N:universfield-dark-music-box-tension-30s-476685.mp3` |
| `E:` | `D:/ytvideos/engine/engine/sfx/src/` (old engine recordings) | `E:dog-barking.wav` |

Copies of the files used so far sit under `D:/cluade-animations/nextword-3d/sfx/L` and `/W` (see SOURCES.txt); use the source roots above for anything else. Each L sfx file 01-22 exists twice (root `sfx/NN-name.mp3` and `sfx/NN-name/NN-name.mp3`, byte-identical); this catalogue uses the root form. Music 01-03 also has a root-level duplicate (listed in catalog.json `duplicate_paths`).

## Mixing rules of thumb
- Music at least 12 dB under the voice (a real track about -28 dB RMS; duck further while the voice speaks).
- Effects about 8 dB under the voice; ambience beds lower still.
- The jumpscare hit is the loudest moment of the whole Short: drop the music and leave 0.5-1 s of near silence before it, then stack hit + slam/glass + sub boom.
- Trim long files: city ambience is 29 min, crowd scream 2:16, the L boom-hit has a 16 s tail. Fade in/out about 0.2 s.
- Wyzowl files carry a sync point (`sync.at` in sounds.json) = the moment of impact; a riser's sync point is its end.

## Quick pick
| Need | Best files |
|---|---|
| Hook hit (first 1 s) | `W:booms-and-bass/boom-hit-strong`<br>`W:cinematic-hits/cinematic-metal-big`<br>`L:sfx/20-cinematic-boom-hit.mp3`<br>`N:dragon-studio-heavy-boulder-thud-515257.mp3` |
| Footsteps / running | `L:sfx/13-running-footsteps.mp3`<br>`L:sfx/26-footsteps-wood-stairs.mp3`<br>`N:freesound_community-footsteps-in-wet-coarse-sand-63970.mp3` |
| Vehicle / engine / road | `L:sfx/07-car-drive-by.mp3`<br>`L:sfx/03-sports-car-rev-accelerate.mp3`<br>`L:sfx/08-car-brake-stop.mp3`<br>`L:sfx/04-tire-screech.mp3` |
| Door / handle / knock | `L:sfx/18-door-knock.mp3`<br>`L:sfx/32-door-handle-rattle/freesound-door-handle-rattle-406229.mp3`<br>`N:soundsforyou-door-creaking-121673.mp3`<br>`W:mechanical/mechanical-lock-heavy` |
| Breathing / heartbeat | `L:sfx/19-heartbeat.mp3`<br>`L:sfx/31-breathing-close/mixkit-strong-breathing-2232.mp3`<br>`L:sfx/31-breathing-close/mixkit-sleep-breathing-1914.mp3` |
| Whispers / voices (no true whisper file exists) | `L:sfx/34-humming-female/freesound-woman-humming-softly-646179.mp3`<br>`L:sfx/17-evil-laugh-male.mp3`<br>`L:sfx/33-girls-laugh/mixkit-female-cheerful-laughter-416.mp3`<br>`N:freesound_community-fox-scream-in-the-forest-26634.mp3` |
| Wind / forest ambience | `L:sfx/27-wind-gust.mp3`<br>`N:dragon-studio-creek-trickling-over-stones-472382.mp3`<br>`N:lazychillzone-owl-hooting-223549.mp3` |
| Night ambience / insects | `N:freesound_community-night-cricket-ambience-22484.mp3`<br>`L:sfx/25-house-night-ambience/25-house-night-ambience.mp3`<br>`L:sfx/02-city-ambience-night.mp3` |
| Risers / tension | `W:risers-and-fallers/riser-4s-strong`<br>`W:risers-and-fallers/riser-4s-soft`<br>`N:dragon-studio-deep-haunting-drone-482880.mp3`<br>`W:booms-and-bass/bass-rumble-long` |
| Silence-then-jumpscare stack (sub drop, 0.5-1 s silence, then slam + glass + boom) | `W:booms-and-bass/bass-sub-drop-short`<br>`W:cinematic-hits/cinematic-slam-big`<br>`L:sfx/06-glass-shatter.mp3`<br>`W:booms-and-bass/boom-hit-strong` |
| Impacts / booms | `W:booms-and-bass/boom-hit-medium`<br>`W:impacts/impact-deep-hard`<br>`W:cinematic-hits/cinematic-thunder-big`<br>`N:dragon-studio-heavy-boulder-thud-515257.mp3` |
| Glitch / digital / UI beeps | `L:sfx/21-digital-glitch.mp3`<br>`W:digital/digital-glitch-clear`<br>`W:digital/digital-corrupt`<br>`W:digital/digital-signal-drop` |
| Static / radio / walkie | `N:dragon-studio-radio-static-323621.mp3`<br>`N:freesound_community-radio-static-6382.mp3`<br>`W:digital/digital-static`<br>`W:digital/digital-radio` |
| Tape rewind (no real one; closest) | `W:reverse-whooshes/reverse-whoosh-long-strong`<br>`W:digital/digital-radio` |
| Music: eerie | `L:music/03-eerie-ending/atlasaudio-horror-ambience-512255.mp3`<br>`N:universfield-dark-music-box-tension-30s-476685.mp3`<br>`L:music/04-creepy-music-box.mp3` |
| Music: sad / calm | `L:music/05-the-song/mixkit-sleepy-cat-135.mp3`<br>`L:music/05-the-song/mixkit-sweet-september-282.mp3` |
| Music: tense | `L:music/02-tension-beat/alex-morgan-trap-591318.mp3`<br>`N:universfield-music-box-for-suspenseful-stories-15s-158419.mp3` |
| End stinger | `W:logo-stings/sting-minimal-long`<br>`W:logo-stings/sting-bold-short`<br>`W:booms-and-bass/boom-drop-soft`<br>`W:risers-and-fallers/faller-4s-soft` |
| Phone / notification | `W:phone/phone-vibrate-table`<br>`L:sfx/scottishperson-sound-effect-old-phone-191761.mp3`<br>`W:phone/phone-ring-classic` |
| Clock / time | `L:sfx/30-clock-ticking.mp3`<br>`W:time/time-clock`<br>`W:time/time-countdown` |
| Monster / creature / dog | `L:sfx/dragon-studio-epic-dragon-roar-364481.mp3`<br>`E:dog-barking.wav`<br>`N:freesound_community-fox-scream-in-the-forest-26634.mp3` |

Gaps: no real whisper, no tape-rewind, no wind loop beyond L wind gust, and no ready jumpscare-scream file in any library; build whispers and rewind from voice effects or W digital/reverse sounds.


## L: sound-library (47 unique files)
Descriptions come from SOUND-LIST.md, CREDITS.txt and file names; the audio itself was not auditioned. Licences from CREDITS.txt. Files with a guess flag have no list entry, so their description rests on the file name alone.

### L / music
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:music/01-main-crime-beat/studiokolomna-west-coast-632665.mp3` | 131 | West-coast hip-hop instrumental, no vocals, 85-100 BPM style crime-city beat. | Not horror. Only for crime/city/gaming-story Shorts; keep low under voice. | Pixabay Content License (free, commercial, no credit needed) |
| `L:music/02-tension-beat/alex-morgan-trap-591318.mp3` | 84.0 | Dark trap/suspense beat, no vocals. | Tense chase / incident bed for crime-flavoured stories. | Pixabay Content License (free, commercial, no credit needed) |
| `L:music/03-eerie-ending/atlasaudio-horror-ambience-512255.mp3` | 92.0 | Dark ambient horror drone / eerie synth pad. | Eerie bed under the whole Short or the twist and ending; the safe default horror bed. | Pixabay Content License (free, commercial, no credit needed) |
| `L:music/04-creepy-music-box.mp3` | 110 | Creepy music box / eerie lullaby (about 1:50). | Quiet, unsettling bed for child/bedroom/'Welcome.' reveals. | No credit line in CREDITS.txt (SOUND-LIST says optional download); verify source |
| `L:music/05-the-song/mixkit-sleepy-cat-135.mp3` | 119 | Soft lo-fi, about 67.5 BPM, sleepy. | Calm/sleepover opening before things go wrong. Not scary on its own. | Mixkit License (free, commercial, no credit needed) |
| `L:music/05-the-song/mixkit-sweet-september-282.mp3` | 98.7 | Soft bedroom-pop/lo-fi, steady 76 BPM, no vocals. | 'The song' in story 003: muffle/slow/detune it for a creepy in-world song; knocks on the beat. | Mixkit License (free, commercial, no credit needed) |
| `L:sfx/kaazoom-embers-on-the-flagstone-stinger-medieval-tavern-rpg-game-music-616104.mp3` | 15.0 | 15 s medieval tavern RPG music stinger. (name-based guess) | Fantasy/medieval Shorts only; not a horror fit. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

### L / ambience
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/01-city-ambience-day.mp3` | 1726 | Daytime city street and traffic ambience (very long, 29 min). | Under any daytime street scene; cut a slice. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/02-city-ambience-night.mp3` | 85.9 | Night city / night street ambience (86 s). | Late-evening street scenes; pair with a drone for dread. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/25-house-night-ambience/25-house-night-ambience.mp3` | 120 | Quiet house at night, room tone / crickets at the window (2 min). | Low bed under every indoor night shot; the default 'it is quiet and wrong' layer. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/27-wind-gust.mp3` | 27.1 | Wind gust / howling wind (27 s). | Front door opening, outdoor dread, ghostly breath. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |
| `L:sfx/freesound_community-fluoresent_light_hum_and_refrigerator-48831.mp3` | 156 | Fluorescent light hum with a refrigerator (2:36). Used as the 'hum' cue in mix.py. (name-based guess) | Kitchen/office at night, sterile dread bed. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing (freesound_community prefix = Pixabay re-host) |

### L / vehicle
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/03-sports-car-rev-accelerate.mp3` | 3.1 | Sports car revving and accelerating. | Car launching away, engine as threat, vehicle chase start. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/04-tire-screech.mp3` | 9.9 | Tyre screech / car skid (about 10 s, can be trimmed). | Sudden stop, near-miss, swerve; sharp hook hit. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/07-car-drive-by.mp3` | 3.4 | Car passing by. | A car arriving or driving away on a road; something following. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/08-car-brake-stop.mp3` | 2.2 | Car braking to a stop. | Car stopping beside you, climactic stop. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/09-car-door.mp3` | 1.1 | Car door opening/closing/slam. | Getting in/out, abduction beat, 'the back door opened'. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/14-police-siren.mp3` | 18.5 | American police siren wail, about 18 s. | Police arriving, emergency scenes. | Pixabay Content License (free, commercial, no credit needed) |

### L / impact
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/05-car-crash-metal.mp3` | 2.1 | Car crash impact, metal. | Crash moment; loud, use as a payoff. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/06-glass-shatter.mp3` | 3.1 | Glass shattering. | Window/bus-stop glass breaking, scare sting. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/10-punch.mp3` | 1.5 | Punch impact. | Fight hit. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/11-body-fall.mp3` | 2.4 | Body falling / hitting the ground. | Someone collapsing. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/15-gunshots-pistol.mp3` | 1.1 | Pistol gunshots. | Shots, a hard hook or stinger. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/16-bullet-hits-glass.mp3` | 3.1 | Bullet impacts through glass. | Window shot at. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/20-cinematic-boom-hit.mp3` | 15.9 | Cinematic boom / horror impact with a long tail (16 s). | Title slam, hook hit, jumpscare hit; trim the tail. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/dragon-studio-epic-dragon-roar-364481.mp3` | 3.5 | Epic dragon roar (3.4 s). Used as the 'roar' cue in mix.py. (name-based guess) | Monster roar sting; deep and big. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing (file-name pattern suggests Pixabay) |

### L / voices
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/12-crowd-panic-scream.mp3` | 136 | Crowd panic and screaming (long, 2:16). | Mass panic; 'everyone screams the same scream'. Very loud, trim. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/17-evil-laugh-male.mp3` | 2.3 | Deep male evil laugh. | Villain reveal / 'the player laughs'. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/33-girls-laugh/mixkit-female-cheerful-laughter-416.mp3` | 5.5 | Cheerful female laughter (5.5 s). | Innocent laugh turned sinister when slowed/pitched down. | Mixkit License (free, commercial, no credit needed) |
| `L:sfx/33-girls-laugh/mixkit-females-laugh-425.mp3` | 1.0 | Short female laugh (1 s). | Single laugh stab. | Mixkit License (free, commercial, no credit needed) |
| `L:sfx/34-humming-female/freesound-woman-humming-712112.mp3` | 25.9 | Woman humming a melody (26 s). | Eerie humming from another room; pitch it down. | Freesound: per-file licence NOT recorded in CREDITS; check the page (CC-BY would need credit) |
| `L:sfx/34-humming-female/freesound-woman-humming-softly-646179.mp3` | 38.4 | Woman humming softly (38 s). | Lullaby-like humming under a creepy reveal. | Freesound: per-file licence NOT recorded in CREDITS; check the page (CC-BY would need credit) |

### L / footsteps
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/13-running-footsteps.mp3` | 60.0 | Running footsteps on concrete, 1 minute. | Chases, running away, something following. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/26-footsteps-wood-stairs.mp3` | 13.7 | Slow footsteps on wooden stairs/floor (searched as 'slippers footsteps'). | Sleepwalker, someone coming down the stairs at night. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

### L / door
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/18-door-knock.mp3` | 2.2 | Knocking on a wooden door. | A knock that should not be there; mother/stranger at the door. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/28-door-unlock-click.mp3` | 2.1 | Door lock / deadbolt click. | Unlocking beat, smart-lock, 'someone is inside'. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |
| `L:sfx/29-doorbell-chime.mp3` | 3.0 | Doorbell chime. | Doorbell alert, 'familiar face detected'. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |
| `L:sfx/32-door-handle-rattle/freesound-door-handle-rattle-406229.mp3` | 14.9 | Door handle rattling (15 s). | Something trying to get in; locked door. | Freesound: per-file licence NOT recorded in CREDITS; check the page (CC-BY would need credit) |
| `L:sfx/32-door-handle-rattle/freesound-door-wood-handle-turn-407306.mp3` | 41.8 | Wooden door handle turning (42 s; long file, cut the turn you need). | The handle slowly turns on the beat; creeping entry. | Freesound: per-file licence NOT recorded in CREDITS; check the page (CC-BY would need credit) |

### L / tension
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/19-heartbeat.mp3` | 21.4 | Slow heartbeat (21 s). | Fear rising, hiding, the moment before the jumpscare; loop and fade up. | Pixabay Content License (free, commercial, no credit needed) |
| `L:sfx/30-clock-ticking.mp3` | 9.4 | Wall clock ticking (9 s, loop it). | Countdown to 3:12, time pressure under a rule list. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

### L / digital
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/21-digital-glitch.mp3` | 3.1 | Digital glitch (3 s). | Reality breaking, people despawning, 'switched off'. | Pixabay Content License (free, commercial, no credit needed) |

### L / whoosh
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/22-whoosh.mp3` | 0.6 | Short whoosh (0.6 s). | Camera move / transition. | Pixabay Content License (free, commercial, no credit needed) |

### L / breathing
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/31-breathing-close/mixkit-sleep-breathing-1914.mp3` | 17.9 | Slow sleeping breath, close mic (18 s). | Someone asleep in the room; the listening-log beat. | Mixkit License (free, commercial, no credit needed) |
| `L:sfx/31-breathing-close/mixkit-strong-breathing-2232.mp3` | 5.1 | Strong heavy breathing (5 s). | Panic, hiding, being chased; loop it. | Mixkit License (free, commercial, no credit needed) |

### L / phone
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/scottishperson-sound-effect-old-phone-191761.mp3` | 20.2 | Old telephone ringing (20 s). Used as the 'ring' cue in mix.py. (name-based guess) | Unanswered landline at night, 'the call is coming from inside'. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

### L / ui
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `L:sfx/yodguard-coin-collect-3-540190.mp3` | 1.5 | Game coin collect blip (1.5 s). (name-based guess) | Gaming-flavoured stories only. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

## N: Night Atlas sounds (17 files)
No readme or credits file in this folder. 16 are credited in L's CREDITS.txt (`na/` lines, links derived from file names, unconfirmed). `tossing-pen-down` has no credit line.

### N / ambience
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-creek-trickling-over-stones-472382.mp3` | 28.0 | Creek trickling over stones (28 s). | Forest/riverbank calm before something happens. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:freesound_community-night-cricket-ambience-22484.mp3` | 82.1 | Night cricket ambience (82 s). | Outdoor night bed, calm-before-fear. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / tension
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-deep-haunting-drone-482880.mp3` | 6.8 | Deep haunting drone (6.8 s). Cue 'drone_deep'. | Short dread swell under a reveal; loop/crossfade for longer. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / creature
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-dragon-wings-flapping-478385.mp3` | 9.5 | Large wings flapping (9.5 s). (name-based guess) | Huge creature overhead. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:freesound_community-bird-flapping-wings-6046.mp3` | 72.2 | Bird flapping wings (72 s, long). | Flock of birds taking off, crow startle. Cut a slice. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:freesound_community-fox-scream-in-the-forest-26634.mp3` | 18.8 | Fox scream in the forest (19 s), a human-like shriek. | Forest jump-scare / 'what was that scream?'. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:lazychillzone-owl-hooting-223549.mp3` | 3.6 | Owl hooting (3.6 s). | Night forest establisher. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / impact
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-heavy-boulder-thud-515257.mp3` | 2.1 | Heavy boulder thud (2.1 s). | Deep thud/body drop/door slam under a beat. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / door
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-knocking-door-1-397992.mp3` | 2.9 | Knocking on a door (2.8 s). Cue 'knock_door2'. | Knock at the door, second knock variant. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:freesound_community-metal-knock-2-103060.mp3` | 7.8 | Metal knock (7.8 s). | Knocking on a metal door/hatch/pipe. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:soundsforyou-door-creaking-121673.mp3` | 9.9 | Door creaking (9.9 s). Cue 'creak2'. | Slow creepy door opening. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / radio
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:dragon-studio-radio-static-323621.mp3` | 8.1 | Radio static (8 s). | Walkie/radio channel, signal lost; cue 'radio_static'. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:freesound_community-radio-static-6382.mp3` | 6.2 | Radio static (6 s). | Radio/walkie static; second variant. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / footsteps
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:freesound_community-footsteps-in-wet-coarse-sand-63970.mp3` | 52.6 | Footsteps in wet coarse sand (53 s). | Beach/shore walking, steady slow steps. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

### N / ui
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:freesound_community-tossing-pen-down-78369.mp3` | 26.3 | Pen tossed down on a desk (26 s). (name-based guess) | Detective/desk/office detail. Low value for horror. | NO credit line in any CREDITS file; source/licence unknown, verify before publishing |

### N / music
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `N:universfield-dark-music-box-tension-30s-476685.mp3` | 30.1 | Dark music box with tension (30 s). Cue 'musicbox_dark'. | Tense bed or loop for reveal/mystery; very effective for horror. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |
| `N:universfield-music-box-for-suspenseful-stories-15s-158419.mp3` | 14.9 | Suspenseful music box (15 s). Cue 'musicbox'. | Short suspense sting/loop. | Pixabay Content License (no credit needed); link derived from file name, not confirmed |

## E: old engine recordings (6 files, 3 sounds as wav + mp3)
No licence file. The engine README says the creak and dog were supplied by the user; `laugh` is not mentioned for source.

### E / door
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `E:creaking-door.wav` | 1.5 | Real recording of a door creak, 1.5 s (WAV). | Door creak; mix.py can slow it for a heavier door. | Supplied by the user per engine README; licence/source not recorded, verify |
| `E:creaking-door.mp3` | 1.5 | Same recording as creaking-door.wav (MP3). | Same. | Supplied by the user per engine README; licence/source not recorded, verify |

### E / creature
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `E:dog-barking.wav` | 12.6 | Real recording of dog barks, 12.6 s (WAV). | Dog barking outside / at the door. | Supplied by the user per engine README; licence/source not recorded, verify |
| `E:dog-barking.mp3` | 12.6 | Same as dog-barking.wav (MP3). | Same. | Supplied by the user per engine README; licence/source not recorded, verify |

### E / voices
| ref | dur (s) | what it sounds like | best use | licence |
|---|---|---|---|---|
| `E:laugh.wav` | 2.8 | Laugh sample, 2.8 s; used slowed with echo in episode 002 (WAV). (name-based guess) | Distorted laugh when slowed. | Supplied by the user per engine README; licence/source not recorded, verify |
| `E:laugh.mp3` | 2.8 | Same as laugh.wav (MP3). (name-based guess) | Same. | Supplied by the user per engine README; licence/source not recorded, verify |

## W: Wyzowl SFX Kit (320 files, CC0)
Full per-file list: `D:/cluade-animations/studio/sfx/wyzowl/catalogue.md`; usage guide GUIDE.md; data sounds.json and analysis.json in the same folder. Licence for all: CC0, credit not required. Ref form `W:<category>/<id>`. Below, per folder, the best picks for horror (all are in catalog.json).


### booms-and-bass (15 files)
Hook hits, jumpscare under-hit, sub drops into silence, rumbles for dread.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:booms-and-bass/boom-hit-strong` | 1.7 | A big, deep boom that fills the room. |
| `W:booms-and-bass/boom-hit-medium` | 1.3 | A deep, rounded boom with a warm hall. |
| `W:booms-and-bass/boom-drop-soft` | 2.9 | A soft boom that sinks away. |
| `W:booms-and-bass/boom-drop-strong` | 4.3 | A huge, sinking drop with a rolling rumble: the biggest moment. |
| `W:booms-and-bass/bass-sub-drop-short` | 1.2 | A short sub drop: a deep tone dropping away, about a second. |
| `W:booms-and-bass/bass-sub-drop-medium` | 2.2 | A sub drop of about two seconds: deep and falling, felt more than heard. |
| `W:booms-and-bass/bass-rumble-long` | 4.7 | A long, deep rumble: a quake building and settling. |
| `W:booms-and-bass/bass-808-long` | 2.6 | A long 808-style bass that slides down to F at the end. |

### cinematic-hits (8 files)
Door slam, metal clang, thunder; big jumpscare/title hits.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:cinematic-hits/cinematic-slam-big` | 2.2 | A big slam: a heavy wooden door crashing shut in a hall. |
| `W:cinematic-hits/cinematic-slam-massive` | 3.1 | A massive slam: a huge door crashing shut, its frame rattling, the hall booming. |
| `W:cinematic-hits/cinematic-metal-big` | 2.1 | A big metal hit: a deep clang of steel ringing on. |
| `W:cinematic-hits/cinematic-thunder-big` | 3.8 | A thunderclap: a sharp crack and a rolling rumble. |
| `W:cinematic-hits/cinematic-thunder-massive` | 4.9 | A massive thunderclap overhead: a crack tearing into a long, deep roll. |
| `W:cinematic-hits/cinematic-drum-massive` | 3.3 | A colossal drum hit: a crack, then a huge boom sinking into a vast hall. |

### impacts (12 files)
Thuds, body/object drops, small taps; deep ones for scare accents.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:impacts/impact-deep-hard` | 1.2 | A deep, hard hit: a crisp crack over a heavy, rumbling low end. |
| `W:impacts/impact-deep-soft` | 1.3 | A deep, bass-heavy thud: something big landing on something soft. |
| `W:impacts/impact-heavy-firm` | 0.3 | A deep, weighty knock: a heavy object landing on a wooden floor. |
| `W:impacts/impact-medium-hard` | 0.2 | A crisp, solid hit with a short, bright edge. |
| `W:impacts/impact-light-firm` | 0.1 | A light wooden tap: a small object set down on a table. |

### risers-and-fallers (12 files)
Tension builds into a hit (riser) or release after it (faller). A riser's sync point is its end.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:risers-and-fallers/riser-4s-soft` | 4.2 | A 4-second soft, airy rise that builds to its peak at the end. |
| `W:risers-and-fallers/riser-4s-strong` | 4.2 | A 4-second strong, bright rise that builds to its peak at the end. |
| `W:risers-and-fallers/riser-2s-strong` | 2.2 | A 2-second strong, bright rise that builds to its peak at the end. |
| `W:risers-and-fallers/faller-4s-soft` | 3.9 | A 4-second soft, airy fall from its peak, descending and settling. |
| `W:risers-and-fallers/faller-2s-strong` | 1.9 | A 2-second strong, bright fall from its peak, descending and settling. |

### reverse-whooshes (6 files)
Suck-in before a hit; pulls attention into a jump cut; closest thing to a tape rewind.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:reverse-whooshes/reverse-whoosh-long-strong` | 1.4 | A long strong, bright reverse whoosh: air drawn in, building to a sudden stop. |
| `W:reverse-whooshes/reverse-whoosh-medium-strong` | 0.8 | A strong, bright reverse whoosh: air drawn in, building to a sudden stop. |
| `W:reverse-whooshes/reverse-whoosh-short-soft` | 0.5 | A short soft reverse whoosh: air drawn in, building to a sudden stop. |

### whooshes (9 files)
Camera moves/transitions; slow soft ones for creeping drifts.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:whooshes/whoosh-fast-hard` | 0.3 | A fast, crisp whip of air with a bright edge and a little push behind it. |
| `W:whooshes/whoosh-medium-medium` | 0.5 | A balanced swish of air: a clear rise, a defined peak and a smooth fade. |
| `W:whooshes/whoosh-slow-soft` | 1.0 | A long, soft breath of air drifting past. |

### swishes-and-zips (9 files)
Quick flicks for text pops/cuts; low horror value.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:swishes-and-zips/swish-hard` | 0.2 | A fast, sharp swish: a thin rod cutting the air. |
| `W:swishes-and-zips/zip-in-hard` | 0.3 | A fast, bright zip that lands with a snap. |
| `W:swishes-and-zips/zip-out-medium` | 0.3 | A quick zip out: off it goes, falling away. |

### digital (20 files)
Glitch, static, radio tuning, signal loss, power failure, error beeps: tech-horror staple.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:digital/digital-static` | 0.6 | A burst of TV static: bright snow with a faint buzz in it. |
| `W:digital/digital-interference` | 0.9 | Electrical interference: a buzz stuttering on and off with crackle. |
| `W:digital/digital-glitch-clear` | 0.2 | A crisp little glitch, stepping in pitch. |
| `W:digital/digital-corrupt` | 0.6 | Data corrupting: a slice of data stuttering, crushed and smeared. |
| `W:digital/digital-signal-drop` | 0.8 | A signal failing: a tone stuttering, sagging and cutting out. |
| `W:digital/digital-radio` | 1.6 | A radio being tuned: static, whistles sweeping past, snatches of stations. |
| `W:digital/digital-power-down` | 0.9 | A device powering down: a click, then its hum sinking away. |
| `W:digital/digital-breach` | 0.9 | A security breach: an urgent two-tone alarm, three times. |
| `W:digital/digital-denied` | 0.3 | Access denied: two short, low buzzes. |

### phone (5 files)
Phone buzz/ring beats in found-footage and tech-horror stories.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:phone/phone-vibrate-table` | 1.1 | A phone vibrating on a table, twice: a buzzing rattle. |
| `W:phone/phone-ring-classic` | 2.9 | A classic telephone ring: bells rattling, twice. |
| `W:phone/phone-ring-modern` | 2.1 | A modern ringtone: a short kalimba figure, played twice. |
| `W:phone/phone-vibrate-hand` | 0.3 | A phone buzzing once in the hand. |
| `W:phone/phone-keypad` | 1.1 | Six keys dialled, each with its keypad tone. |

### notifications (28 files)
Message arrives / something is wrong UI pings; low failure notes are ominous.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:notifications/notification-failure-low` | 0.7 | A single low, soft note: a quiet no. |
| `W:notifications/notification-failure-thud` | 1.0 | A dull, low bonk: that didn't work. |
| `W:notifications/notification-attention-soft` | 0.3 | A knock-knock on wood. |
| `W:notifications/notification-message-in-soft` | 0.4 | A little bubble and a warm note: a new message. |
| `W:notifications/notification-error-soft` | 0.6 | A soft, falling two-note marimba: something's not right, gently. |

### mechanical (12 files)
Deadbolt, latch, light switch, drawer, camera shutter.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:mechanical/mechanical-lock-heavy` | 0.5 | A deadbolt locking: pins turning, then a heavy clunk. |
| `W:mechanical/mechanical-latch-heavy` | 0.2 | A door latch catching: a slide and a solid click home. |
| `W:mechanical/mechanical-switch-heavy` | 0.1 | A heavy switch thrown: a deep, solid clack. |
| `W:mechanical/mechanical-slider-heavy` | 0.7 | A wooden drawer sliding shut. |
| `W:mechanical/mechanical-shutter-heavy` | 0.2 | A camera's mirror and shutter: a fuller, slower ka-chunk. |

### foley (12 files)
Small close-up noises: a knock on wood, cloth rustle, paper.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:foley/foley-wood-touch` | 0.1 | A knuckle knock on wood. |
| `W:foley/foley-wood-slide` | 0.6 | Wood sliding on wood: a grainy rub. |
| `W:foley/foley-fabric-slide` | 0.4 | A cloth swish, soft and airy. |
| `W:foley/foley-paper-slide` | 0.5 | Paper sliding across a desk: a soft, dry hiss. |
| `W:foley/foley-glass-touch` | 0.5 | A glass clink that rings out. |

### everyday-props (10 files)
Drip in a dark room, doorbell, page turn, splash.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:everyday-props/props-drip` | 1.4 | Water dripping into a basin: plink, plink. |
| `W:everyday-props/props-doorbell` | 1.7 | A doorbell: two chime bars, ding and dong. |
| `W:everyday-props/props-page-turn` | 0.5 | A page turning: lifted at the corner, swung over and falling flat. |
| `W:everyday-props/props-book-close` | 0.2 | A book closing: a puff of air and a thud of its cover. |
| `W:everyday-props/props-splash` | 0.7 | Something dropping into water: a plop, a splash and drops falling back. |

### time (6 files)
Ticking, countdowns, alarm: time-pressure beats.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:time/time-clock` | 3.0 | A clock ticking: tick, tock, once a second. |
| `W:time/time-clock-fast` | 2.5 | Fast, urgent ticking: twice a second. |
| `W:time/time-countdown` | 3.6 | A countdown: three beeps a second apart, then a higher beep on go. |
| `W:time/time-alarm` | 2.3 | An alarm clock ringing: a hammer rattling between two bells. |
| `W:time/time-timer` | 1.1 | A timer finishing: a click and a bright ting-ting. |

### keyboard (15 files)
Typing for on-screen text, chat or terminal reveals.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:keyboard/keyboard-typing-steady-medium` | 1.5 | Steady typing, about a short phrase. |
| `W:keyboard/keyboard-typing-quick-long` | 3.2 | Quick typing for a full line of text. |
| `W:keyboard/keyboard-return-firm` | 0.1 | A firm, decisive Return: send, submit, done. |

### interface (36 files)
Clicks for UI/screen-recording scenes.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:interface/click-toggle-off-firm` | 0.1 | A firm switch off: a crisp tick and a low, solid snap. |
| `W:interface/click-latch-firm` | 0.0 | A firm latch: a sharp, definite click with a metal tick. |
| `W:interface/click-button-firm` | 0.0 | A firm, bright button click with a little snap. |
| `W:interface/click-mouse-medium` | 0.1 | A natural mouse click: the press and its release. |

### logo-stings (14 files)
End/intro stings; bold and minimal fit a dark channel tag.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:logo-stings/sting-bold-short` | 1.7 | A bold sting: a quick pull of air into a deep drum, a knock and a struck chord. |
| `W:logo-stings/sting-airy-long` | 4.6 | An airy sting: air swelling slowly into a soft bell and glass tones that hang in a big room. |
| `W:logo-stings/sting-minimal-long` | 2.2 | A minimal sting: a breath of air into a single bell over a soft low note. |
| `W:logo-stings/sting-tech-short` | 3.1 | A tech sting: a few data pips and a flick of glitch into a clean digital chord. |

### writing-and-drawing (16 files)
Writing on screen/notes: pencil scribble, chalk.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:writing-and-drawing/writing-pen-write` | 1.3 | A pen on paper, writing a word or two. |
| `W:writing-and-drawing/writing-pencil-write` | 1.2 | A pencil on paper, writing a word or two. |
| `W:writing-and-drawing/writing-scribble` | 1.0 | A quick, busy pencil scribble. |
| `W:writing-and-drawing/writing-chalk-write` | 1.4 | Chalk on a blackboard, writing a word or two. |

### shimmers (9 files)
Soft magical tail; rarely horror, can mark a reveal.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:shimmers/shimmer-medium-soft` | 1.1 | A shimmer: a few soft, glassy glints that ring out gently. |
| `W:shimmers/shimmer-long-soft` | 1.9 | A long shimmer: a few soft, glassy glints that ring out gently. |

### tones (8 files)
Single pings; a low ding works as an eerie tolling note.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:tones/tone-ding-low` | 1.1 | A small bell's clear ding (G, low). |
| `W:tones/tone-ding-mid` | 1.1 | A small bell's clear ding (C, middle). |
| `W:tones/tone-step-1` | 0.5 | Step 1 of 5: a soft marimba note (C), each one higher. |

### pops (9 files)
UI pops for text; low horror value.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:pops/pop-small-in` | 0.0 | A tiny, bright pop that lifts as it appears. |
| `W:pops/pop-medium-out` | 0.1 | A soft pop that falls away as something disappears. |

### appear-and-vanish (6 files)
Things appearing/vanishing: ghost appears, object disappears.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:appear-and-vanish/appear-poof` | 0.6 | A poof: something vanishing in a puff of smoke, a few glints as it clears. |
| `W:appear-and-vanish/appear-dissolve` | 1.1 | Something dissolving into fine particles that drift away. |
| `W:appear-and-vanish/appear-materialise` | 1.2 | Something materialising: particles gathering in and settling. |

### shape-changes (8 files)
Morphing/growing; rarely horror.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:shape-changes/transform-morph` | 0.8 | A soft, liquid morph: a shape reshaping itself. |
| `W:shape-changes/transform-shrink` | 0.6 | Something shrinking: air falling away, tucking in at the end. |

### bounce-spin-zoom (5 files)
Zoom camera moves.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:bounce-spin-zoom/move-zoom-in` | 0.6 | Zooming in: air rushing nearer and rising to the moment it arrives. |
| `W:bounce-spin-zoom/move-zoom-out` | 0.5 | Zooming out: air falling away as it recedes. |

### swipes (6 files)
Phone-screen swipes.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:swipes/swipe-fast-firm` | 0.2 | A quick, definite swipe: a fingertip pressed and flicked across glass. |
| `W:swipes/swipe-medium-soft` | 0.3 | A soft fingertip swipe across a screen. |

### data (12 files)
Numbers counting up/landing; stats on screen.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:data/data-tick` | 0.0 | A single soft, woody tick: one step of a number changing. |
| `W:data/data-countup-medium` | 1.2 | A count-up of about 1.2 seconds: ticks that speed up and settle. |
| `W:data/data-number-land` | 0.2 | A woody knock with a small, bright ping: a number landing. |

### money (7 files)
Money: not a horror fit.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:money/money-register` | 0.9 | A cash register: a key, the bell's ching and the drawer sliding open. |
| `W:money/money-coin-drop` | 0.7 | A coin dropped on a table: it rings, bounces and rattles flat. |

### celebration (5 files)
Cheer/applause; only for ironic contrast.

| ref | dur (s) | sounds like |
|---|---|---|
| `W:celebration/celebration-applause-small` | 2.9 | A few people applauding warmly. |
