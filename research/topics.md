# Niche research: intuitive / empath personalities (light and dark side)

Researched 2026-11-11 (and since) with web search plus Agent-Reach (public Reddit search, no logins) for real audience language.

**Framing rule for the channel:** talk about lived experience and "psychologists think…", never proven supernatural fact. Every video ends with the viewer seen and validated.

**Dark side is in scope (owner's rule, 2026-11-15):** warm is the tone, not a limit on the topic. Reels can show the empath's shadow: losing control, going cold, the door slam, seeing straight through people's acts, empathy used as a weapon. Don't filter a topic out for being dark. Say the dark part plainly, don't shame the viewer, and end on a line that sees her. See `studio/BRAND.md` §4.

**Best-performing formula: "The ___ Empath"** (from `The Self-Sabotaging Empath`, 11.1K views / 290 saves): a label the viewer can claim → a specific she'd only admit privately → the gift causes the problem → her inner voice word for word → praise before the warning → "they" turns into "you" → a reframe that takes the blame off her → permission → "welcome, you found your people". The `empath types` table below lists more labels.

## How to use this file (any model)

The page has **5 series** (see `studio/BRAND.md` §5). Every reel is **one subtopic** from the tables below.

1. Pick a series that the last reel did not use.
2. In that series, pick a row marked **not made**.
3. Take its facts (numbers point to "Key facts") and its **core picture**. The core picture is the one scene that carries the reel, shown cold → warm. It is step A of the picture plan in `MAKE-A-VIDEO.md`.
4. Search real experiences for the hook. For example: `.venv\Scripts\agent-reach.exe reddit search "<the feeling in plain words>" --backend public-web`. Paraphrase what people said; never quote usernames.
5. When the reel is published, change its row to **made: `<project-name>`**.

The script's `"series"` key is the one in each heading: `why_you`, `boundaries`, `two_hearts`, `intuition`, `body_knows`.

## Tools in this folder

- `.venv/` has Python 3.12 with two tools:
  - **Scrapling** (`scrapling[all]`)
  - **Agent-Reach 1.6.1**, installed editable from the GitHub clone, not from PyPI, as its docs require
- `.claude/skills/scrapling/` and `.claude/skills/agent-reach/` hold the two skills. They load when Claude Code is opened in `D:\cluade-animations\research`.
- Agent-Reach was **not** set up with logins. Its `setup`/`login` commands would copy your Chrome sessions for sites like Twitter, Xiaohongshu and Instagram. Public routes work without that:
  - `.venv\Scripts\agent-reach.exe reddit search "male empath" --backend public-web`
  - `.venv\Scripts\agent-reach.exe read <url>`
- Scrapling's stealth browsers need a one-time `.venv\Scripts\scrapling.exe install` (it downloads browsers). Its plain HTTP fetch works now:
  - `.venv\Scripts\scrapling.exe extract get <url> out.md --ai-targeted`

## Audience language (public Reddit: r/Empaths, r/Psychic, r/malementalhealth, r/hsp, r/introvert)

- "Hidden in plain sight": men who mask the depth of their empathy because they're expected to "be strong".
- "Society labels the sensitive man as weak and emotional." "It takes courage to be yourself when you are a sensitive man."
- A family told a child: "Boys bleed but they do not cry."
- "As empaths we rarely just listen; we take on that emotion." "Saying no when needed, and listening from a detached stance."
- "A message for drained empaths". Being drained is the most repeated pain point.
- Social hangover (2026-11-13):
  - "I really do love my friends but… I need a full day to feel like myself again."
  - "Turned off my phone… sometimes I feel guilty."
  - "Woke up as if I ran a marathon", after a calm dinner.
  - "I just assumed I was a lazy loser."
  - "Plan the day after as a good day, rather than a forced social hangover."
- After parties: "headache after a party" (without drinking); "like my soul just got vacuumed"; "being the 'mom' of my group".

## Key facts (with sources)

1. **High sensitivity is common and equal across sexes.** About 15–20% of people have it (Elaine Aron; some estimates say 20–30%), "in equal numbers in men and women". Women score higher on the self-test even though it is gender-neutral. [Psychology Today: HSP](https://www.psychologytoday.com/us/basics/highly-sensitive-person) · [Psychology Today: Sense and sensitivity](https://www.psychologytoday.com/ca/articles/201107/sense-and-sensitivity) · [Aeon, Aron](https://aeon.co/essays/what-does-it-mean-to-be-a-highly-sensitive-person)
2. **It's harder for men.** Aron: "much harder for men to be sensitive… because it's assumed that women are going to be more sensitive". [Sounds True interview](https://www.resources.soundstrue.com/?p=7903)
3. **The empathy gap is mostly in self-report.**
   - Eisenberg & Lennon (1983) meta-analysis: a large female advantage on self-report scales, but no sex difference on physiological or unobtrusive measures.
   - Michalska et al. found the same split.
   - Contested: Christov-Moore et al. (2014) argue for some biological roots.

   Sources: [Springer 2020](https://link.springer.com/article/10.1007/s12144-020-01260-8) · [ASU, Sex differences in empathy](https://asu.elsevierpure.com/en/publications/sex-differences-in-empathy-and-related-capacities/) · [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987715)
4. **Boys are taught restrictive emotionality.** The APA Guidelines for Boys and Men (2018) name discomfort expressing vulnerable emotions as a traditional norm. Boys taught to bury feelings are less willing to seek help. [Undark](https://undark.org/2019/02/13/apa-guidelines-masculinity-psychology/) · [SPRC](https://sprc.org/?p=9774)
5. **Girls are taught to be emotional caretakers.** Western culture socializes women and girls into caretaking roles while narrowing men's emotional range. This is commentary-level evidence. [St. Kate's](https://www.stkate.edu/academics/women-in-leadership-degrees/empowering-women/emotional-labor-in-the-workplace)
6. **Emotional contagion.** People automatically mimic and "catch" others' emotions from tiny facial and body cues. [Hatfield et al. review](https://interpersona.psychopen.eu/article/view/162/pdf)
7. **Feeling with vs feeling for.** Empathic distress is self-focused and leads to withdrawal; compassion is other-focused and supports helping. [Klimecki & Singer](https://www.unige.ch/fapse/e3lab/files/6415/4072/9805/Klimecki_2015_BC.pdf)
8. **Overstimulation and recovery.** Aron's DOES model has four parts: depth of processing, overstimulation, emotional responsiveness/empathy, and sensing subtleties. Quiet time lets the overstimulation wind down. [Simply Psychology](https://www.simplypsychology.org/highly-sensitive-persons-traits.html) · [PT: the highly sensitive man](https://www.psychologytoday.com/intl/blog/the-highly-sensitive-man/201912/is-what-it-means-be-highly-sensitive-person)
9. **"Happy now, tired later".** In an experience-sampling study, extraverted behaviour lifted mood straight away but predicted more fatigue about 3 hours later, through how many people the person met. The sample was small (48); a replication with 74 people found the same. [PsyPost](https://www.psypost.org/study-sociable-makes-tired-even-youre-extraverted/) · [Leikas 2020, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7260435)
10. **Cognitive vs affective empathy.** Cognitive empathy is understanding what someone feels and why (perspective-taking). Affective empathy is sharing the feeling. [Psychology Today](https://psychologytoday.com/sg/blog/empathic-intervision/202209/the-big-idea-no-more-cognitive-and-affective-empathy) · [JoVE overview](https://www.jove.com/science-education/11074/empathy)

## Topic bank by series

How to read the columns:
- **Subtopic / hook:** the first line of the reel.
- **Angle:** pain → warm.
- **Core picture:** scene · cold beats → warm beats.

### `why_you` · Why You… (everyday empath experiences explained) · rose or dusk → amber/red

**Topic: you absorb other people.**

| Subtopic / hook | Angle | Facts | Core picture | State |
|---|---|---|---|---|
| Why does everyone tell YOU their problems? | You're the safe listener; you soak it up; boundaries keep you kind | 6, 8, 7 | circle · `thread_draw`, `clouds_stack` → `ease_all`, `halo` | made: `why-everyone-tells-you` |
| Why you can't hate people who hurt you | You see the wound behind the behaviour; you can still walk away | 10, 7 | lens · `lens_in` (the child inside) → road `walk`, `sunrise` | made: `cant-unsee-their-pain` |
| "Is this feeling even mine?" | Catching moods from the room; how to hand them back | 6 | circle · `transfer`, `cloud_in` → `clouds_away`, `thread_calm` | not made |
| Why you can't watch the news anymore | Other people's pain lands in your body; feeling *for* lets you stay, feeling *with* drowns you | 6, 7 | room · `clouds_stack`, `slump` → `clouds_away`, `straighten` | not made |
| Why you replay every conversation at night | Deep processing keeps working after the talk ends; it's care, not a flaw | 8 | room · `eyes_open`, `cloud_in` → `eyes_close`, `cloud_ease` | not made |
| Why you hate small talk | Depth of processing wants real conversations | 8 | cafe · `thread_tangle` (shallow) → `thread_calm`, `lean_in` (one deep thread) | not made |

### `boundaries` · Gentle Boundaries (saying no, discernment, self-respect) · teal or ink → amber/rose

**Topic: love that loses itself.**

| Subtopic / hook | Angle | Facts | Core picture | State |
|---|---|---|---|---|
| Why empath boundaries aren't walls | Boundaries keep the kind ones kind | 6, 7, 8 | portrait · `wall`, `halo` | made: `empath-boundaries` |
| Empathy without boundaries isn't love | Sort what's yours to hold from what's theirs to heal | 7, 10 | mirror · `fog` → `unfog`, `reflect_glow`; scales `level` | made: `empathy-needs-discernment` |
| The self-sabotaging empath | Defending their behaviour faster than your own feelings | 7, 10 | doorway · `door_try` → `door_close`, `halo` | made: `self-sabotaging-empath` |
| Saying no without a speech | Why it's hard for empaths, and why it's kind | 7 | doorway · `door_try`, `lean_away` → `door_close`, `straighten` | not made |
| Why takers find givers | Kind people attract people who need fixing; boundaries change that | 7 | umbrella · `shelter_other` → `shelter_both`; circle `thread_calm` | not made |
| Leaving early is allowed | You can love the party and still go home at ten; the tiredness comes later | 8, 9 | cafe · `clouds_stack` → `exit_left` (she leaves), road `sunrise` | not made |
| Help them without drowning | Feeling *for* someone lets you stay; feeling *with* them pulls you under | 7 | umbrella · `shelter_other`, rain on me → `shelter_both`, `ease_all` | not made |

### `two_hearts` · Two Hearts (comparisons: men/women, then/now, them/you) · plum → red

**Topic: the same gift, raised differently.**

| Subtopic / hook | Angle | Facts | Core picture | State |
|---|---|---|---|---|
| Male and female empaths: same gift, different rules | Girls learn "be nice" and hold everyone; boys learn "don't cry" and go quiet | 1, 2, 3, 4, 5 | split · `divider`, `cover` → inner_window `equal` | made: `same-gift-different-rules` |
| Sensitive men are hidden in plain sight | The quiet man who notices everything | 1, 2, 4 | lineup · one man's `glow` only she sees → bench `turn_back`, `smile` | not made |
| Your sensitive child self vs you now | "Too sensitive" was never a flaw; the child grew up | 1, 8 | memory · `cover` on the child → portrait `uncover`, `light_bright` | not made |
| Feeling your partner's mood before they say it | Love plus contagion; checking in instead of absorbing | 6 | bench · `transfer` of their cloud → `thread_calm`, `lean_in` | not made |
| The boy told not to cry, grown up | He still feels everything; it just learned to hide | 2, 4 | split · `cover` on him → `uncover`, `turn_back` | not made |

### `intuition` · You Just Know (moments of intuition, reading people) · dusk → red

**Topic: reading the tiny signals.**

| Subtopic / hook | Angle | Facts | Core picture | State |
|---|---|---|---|---|
| You just know why she's crying | Noticing the signals everyone walks past; caring without carrying | 1, 6, 7 | cafe · `tear`, `thread_draw` → `ease_all` | made: `you-just-know` |
| Your gut knew first | Intuition as fast pattern-reading of tiny cues | 6, 8 | details · `open`, `open2` (the clues) → portrait `light_bright` | made: `pattern-empath` |
| You read the room before you walk in | Sensing subtleties: the mood reaches you at the door | 6, 8 | doorway · `enter_left`, `cloud_in` on them → `halo`, `light_on` | not made |
| The pause before "I'm fine" | You hear what the words leave out | 6 | portrait · `forced_smile` on them → cafe `thread_calm`, `smile` | made: `pause-before-fine` |
| Why you can't shake a first impression | Fast reading of tiny cues, and when to give people a second look | 6, 8 | pinboard · `pin`, `connect` → `thread_calm` | not made |
| The empath who sees through you (dark side) | You see through people close to you fast, say nothing, and watch how far they take the act, because you don't want to lose them. Your silence isn't blindness; you can stop playing along | 6, 10 | peel · `peel` (the act comes off) → doorway `door_close`; stage tags | made: `sees-through-you` |

## Empath types ("The ___ Empath" formula, light and dark side)

Each one is a label the viewer can claim, where her gift turns against her (or against others). Pick the series by what the reel is mostly about.

| Type | Real concept behind it | Hook idea | Series | State |
|---|---|---|---|---|
| The Empath Who Sees Through You | cognitive empathy, emotional contagion (facts 6, 10) | "There's a kind of empath who sees through you, and stays quiet anyway." | `intuition` | made: `sees-through-you` |
| The Pattern-Recognizing Empath | cognitive empathy, rapid pattern recognition (facts 6, 8, 10) | "There's a rare kind of person: the pattern-recognizing empath." | `intuition` | made: `pattern-empath` |
| The Cold Empath | protective emotional detachment after repeated hurt | "There's a kind of empath people call heartless. They aren't numb. They're defended." | `boundaries` | made: `cold-empath` |
| The Fawning Empath | the "fawn" stress response (Pete Walker, *Complex PTSD*, 2013) | "There's a kind of empath who agrees with you before they've even decided how they feel." | `boundaries` | not made (saved for later) |
| The Empath Who Snapped | the "empath door slam" (online term, lived experience) | "Years of absorbing it, then one day they're gone, and they never look back." | `boundaries` | not made |
| The Dark Empath | research term: high empathy with dark-triad traits (Heym et al., 2021) | "They feel exactly what you feel. That's how they know where it hurts." | `intuition` | not made |
| Weaponized Empathy | the shadow side of reading people | "When an empath gets angry, they don't yell. They say the one sentence you'll never forget." | `why_you` | not made |
| The Hyper-Independent Empath | "compulsive self-reliance" (Bowlby, attachment theory) | "They'll carry everyone's problems, but won't let you carry one bag of theirs." | `boundaries` | not made |
| The Over-Functioning Empath | over/under-functioning (Bowen family systems; Harriet Lerner) | "They do everyone's part, then wonder why they're exhausted and alone." | `boundaries` | not made |
| The Wounded Healer Empath | Jung's wounded healer archetype | "They heal everyone with the same wound they've never treated in themselves." | `why_you` | not made |
| The Parentified Empath | parentification (Boszormenyi-Nagy; Jurkovic, 1997) | "They learned to read the room at seven, because they had to." | `two_hearts` | not made |

### `body_knows` · Body Knows (the body side of feeling: blushing, chills, gut) · olive/amber → red

**Topic: feelings you feel in your body.**

| Subtopic / hook | Angle | Facts | Core picture | State |
|---|---|---|---|---|
| Why your cheeks turn red in the cold | (its own sources: see the video's script.json) | – | wide · `blush`, `wind` | made: `cheeks-in-the-cold` |
| Why you need days alone after a fun night | It isn't antisocial, it's recovery | 8, 9 | room · `clouds_stack`, `phone_down` → `clouds_away`, `smile` | made: `social-hangover` |
| Why you cry at movies and ads | Emotional responsiveness is part of the trait | 8 | room · `tear` → `smile`, `light_on` | not made |
| Why crowds give you a headache | Overstimulation: too much input, not too much drama | 8, 6 | circle · `clouds_stack`, `slump` → wide `wind`, `straighten` | not made |
| Why loud sounds hit you harder | Sensing subtleties works on sound too; quiet is how you reset | 8 | room · `look_down`, `slump` → `eyes_close`, `smile` | not made |
| The heavy chest after someone's bad news | You caught their feeling in your body; it's allowed to pass through | 6, 7 | bench · `transfer`, `scar` → `scar_heal`, `clouds_away` | not made |
