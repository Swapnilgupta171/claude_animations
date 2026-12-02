# Concept stage: batch of 4 (2026-11-28)

Owner's brief: three reels on the competition and superiority of the **empath**, the **overthinker** and the **intuitive person**,
plus one on **"the empath's strongest weapon hurts them more than their enemies."**
New rule from the owner: *scenes show the objective meaning, not the word meaning.*

**What "objective meaning" changed in the method.** Step 2 (Strip) now asks *"what would a camera see if this line were
true?"* instead of only *"what is the relation?"* Then step 4 searches for **situations first** (a moment that would really happen)
and metaphors second. Word props (tags, cards) are used only where a situation can't carry the line.
Ban list for the batch: chess, puppet strings, masks, crystal ball, radar, magnifying glass, angel/devil, plus a tag on every shot.

| Reel | One sentence the viewer should sense | Objective spine (the situation) | Where it turns |
|---|---|---|---|
| **J** You Can't Fake It Around an Empath (why_you, rose→amber) | "I feel the truth of a room that nobody says out loud." | **One table of friends.** Clouds appear only over the people really hurting. The loudest laugher gets the heaviest cloud. The "i'm fine" friend's window opens on her white-knuckled grip on the cup. The charmer smiles and her inner light dims. | Line 8: she sits beside the quiet one, and the cloud lifts when she asks "are you okay?" |
| **K** Never Lie to an Overthinker (intuition, dusk→red) | "I remember what you hoped I'd forget, and it costs me sleep." | **His text at 11:52 PM: "i was home all night".** She **scrolls back** to the message from 3 weeks ago, "sam's party sat. you coming?" (the new `scroll_back` beat). His bubble's story changes 3 times while she sits still. At 12:40 AM: "ok fine, i stopped by sam's". She isn't surprised, just slumps. | Line 9: the right person, at a café; she puts her phone down |
| **L** An Intuitive Person Knows First (body_knows, olive→red) | "My body knew before anyone had proof." | **One office, one take.** A wall of praise pins up for the new guy. He smiles behind the glass, and her light goes quiet and she blushes (the gut signal). She turns back to her desk. Weeks later his "my idea!" bubble is crossed out, and coworkers ask "how did you know?" | Line 9: the road at dawn; the mist burns off on "never lied" |
| **M** Your Strongest Weapon Hurts You Most (two_hearts, plum→red) | "The feeling that reads everyone turns on me at 2 AM." | **After the fight, a split frame:** he falls asleep in seconds; she's awake. **Home at 2 AM:** clouds stack, and she types "i'm sorry if i upset you, i just…" then deletes it. On the scale, his side sinks. **He laughs with friends**; he never wondered. Her mirror fogs, then a tear. | Line 8: phone face down, lamp on, blanket, eyes closed. "Feel your own side." |

**Engine added for the batch** (backups in `engine-lab/engine.backup-2026-11-28`):
- `laugh`: an actor beat; the loudest laugh at the table.
- `scroll_back`: a home phone beat with `options.chat.old {when, text}`; an old message slides into view, highlighted.
- `chat.out` entries may now be empty, so the home chat shows only incoming messages.
- Already added for reel I: `sob` / `sob_off` and `tears_land`.

**Blind check:** see each project's `review/all.jpg`. Results are logged at the bottom of this file after QA.

## Blind check results (contact sheets, read without captions)
- **J:** reads. The laughing friend (mouth open) is next to the white-knuckle cup window, and the charmer + her close-up and the bench cloud lifting both land.
  The weak spots: the clouds over "who's hurting" are too small in the wide; the liar's `turn_away` showed as a thin paper sliver (removed, so he just walks out).
- **K:** strongest of the batch. The 11:52 text, then the old message scrolling back highlighted, then 12:40 "i stopped by sam's" tells the story
  with no narration. Fixes: the "pause" window opened on an empty shelf (now one clock window only); story bubbles moved off his face; the 9 s opening split in two.
- **L:** reads. Praise pins up for him, he smiles behind the glass, she goes quiet; then "my idea!" is crossed out, coworkers ask, and the road clears.
  Fix: bubbles moved off faces.
- **M:** reads. He's asleep while she's awake; his side of the scale sinks; he laughs with friends; her mirror fogs.
  Fixes: the hook heart was drawn on HIS head (moved to her side); a friend at his table looked like her (recast).
- **Lesson:** face/bubble collisions and "who does this symbol belong to" are the most common misreads. Check the owner of every symbol on the stills.
