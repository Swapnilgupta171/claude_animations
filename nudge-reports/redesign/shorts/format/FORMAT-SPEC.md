# Shorts format spec, v0 (look approval stage, 2026-12-22)

See `look/contact-sheet.png`. The kit is not built. It waits for the owner's OK.

**The idea:** a flat cartoon printed like a comic. Thick ink lines, flat palette colours, halftone dots for shading. Each spoken line gets its own drawn place, not a card on paper. The ghost watches from the bottom.

## Frame (1080x1920, 30 fps)
| Zone | Where | Rule |
|---|---|---|
| Top | y 0-170 | Background only |
| Source label | from x 56, centre y 226 | Always this spot |
| Main picture | y 270-1060, x 60-930 | The one thing the line is about |
| Caption | centre y 1150, up to 790 px wide | Always here. Exception: big mascot moment, y 1590 |
| Mascot / foreground | y 1210-1700 | Small ghost at left, or scene foreground when he is absent |
| Bottom | y 1700-1920 | Floor and texture only; the Shorts title and channel name cover it |
| Right edge | x > 930, y 850-1600 | Nothing you must read; the Shorts buttons cover it |

The interface zones are working estimates. Check them on a phone with a private upload before the first post.

## Mascot
| Use | Size | When |
|---|---|---|
| Absent | - | Hook, and any scene with its own strong character. About half the shots |
| Small presenter | rig scale 0.42 (about 480 px, 25% of frame height), tail at (236, 1690) | Reactions and asides. Eyes point at the picture |
| Small with a hat | scale 0.36, tail at (220, 1700) | The hat needs the room under the caption |
| In the scene | scale 0.42, with props drawn over him | Playing with the scene, once per Short |
| Big | scale 1.0 (about 60% of frame height without the hat) | Once per Short: the "so why?" turn |

Fedora, beard and magnifier = investigating. Top hat = the trick reveal, with the orange look from the 20 s preview (not redrawn here). Plain = everything else.

## Captions and type
- One to three words, Archivo at its heaviest weight, 104 px. Cream with an ink outline.
- One key word per caption: yellow, in capitals, on a tilted ink slab. It pops in over about 5 frames.
- Signs use Archivo. Source labels and small print use Inter ExtraBold, 32 px minimum.

## Colour
Red, yellow, cream, ink and sky blue, plus darker shades of the same hues, and brown for wood. Neighbouring scenes must not share a main colour. Orange only for the trick.

## Scene families
| Family | Look frame | Use for |
|---|---|---|
| Person in a place | 01, 03, 06 | Hook and story beats |
| Object comes alive | 02 | "It is in your feed" ideas |
| Machine | 04 | The mechanism: one thing becomes many |
| Big question | 05 | The turn |
| Sketch on a board | 07 | Allegations only |
| People as the number | 08 | Statistics. Count real figures instead of drawing a chart |

## Motion
- New picture every 2-4 s, never past 5 s. Something moves in every shot (blink, sway, belt, cursor).
- The default transition is a hard cut on the first word. One whip or object wipe per Short at most.
- Things pop in with a small overshoot. No fades. One big camera push, on the big mascot moment.

## Sound
Wyzowl kit. One cue per cut at most, on the thing that moves (scissors, belt, pop). Music drops out for about half a second before the turn. Mix to -15 LUFS.

## Sources and allegations
- **Source label:** a paper slip marked SRC with the outlet or study plus the date. It stays up while the fact is on screen, at least 2 s.
- **Alleged:** solid colour means reported fact. Anything only claimed in a lawsuit is a dashed pencil drawing with no scene colour, under yellow ALLEGED tape, with "Claims in a lawsuit. Not proven in court." The voice must also say "alleges". Quotes are the filing's exact words.
- People are generic. No likenesses, logos or real product shapes. The streamer is our own character: yellow spikes, red headphones.
