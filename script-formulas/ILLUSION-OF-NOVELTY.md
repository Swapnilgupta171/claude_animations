# Illusion of Novelty: script formula for AI agents

Use this to turn a familiar or "boring" topic into a 30–60 s script. Give an agent this file plus the inputs in section 2.

- **Seen in:** [@cookin.code reel DhS3NX6CHEL](https://www.instagram.com/reel/DhS3NX6CHEL/) (watched 2026-12-26).
- **Original author:** Kane Kallaway, ["How to make boring topics go viral?"](https://www.content.game/p/illusion-of-novelty) (8 Sep 2026). The reel teaches his four steps without naming him.
- **Status:** new, untested on our channels. Channel script rules win wherever they disagree with this file (section 9).

Labels used below: **[K]** Kallaway, **[R]** the reel, **[+]** added here to make it safe and repeatable for agents. Word counts and score thresholds are all [+]: starting points, not measured results.

---

## 1. The formula

> **SCRIPT = (New Reveal + Outcome) → Contrast → Urgency → Bullseye Proof → Payoff**

| Beat | Job | The viewer thinks |
|---|---|---|
| 1. New Reveal [K] + Outcome [+] | One true thing about a familiar topic they haven't heard, tied to something they want | "Wait, what?" |
| 2. Contrast [K] | Put it directly against what they already believe | "I had that wrong." |
| 3. Urgency [K] | A true reason it matters now | "This affects me today." |
| 4. Bullseye Proof [K] | Evidence for the exact claim in beat 1 | "OK, it's real." |
| 5. Payoff [+] | The one thing to do or remember | "I can use that." |

The topic stays old. The **angle** is new. The illusion is in the framing; the facts must be real.

## 2. Inputs

```
topic:            the ordinary subject
viewer:           one specific person, and what they want
length_seconds:   30-60
channel:          for voice and rules
cta:              optional; default none
sources:          optional; otherwise research them (step B)
```

If `viewer` is missing, choose one and state it. Don't write for "everyone".

## 3. Process (do the steps in order, no prose before step D)

### A. Write the boring version
One sentence that everyone already knows: *"Remember to wear sunscreen."* This is the baseline. If a later line only repeats it, delete that line.

### B. Hunt for the reveal
Find **5 candidate facts**, each with a source you opened. Look in these places:

| Angle | Question |
|---|---|
| Hidden condition | What has to be true for the usual advice to work? |
| Wrong variable | Everyone watches X. Does Y matter more? |
| Origin | Where did the common rule come from? Was it ever well founded? |
| Reversal | Have the experts changed their advice? |
| Real-world gap | How does the lab or label differ from what people really do? |
| Side effect | What does the usual advice cause by accident? |

Score each candidate 0–2 on: **relevant** (they care), **novel** (they haven't heard it), **intriguing** (they want the why), **provable** (a primary source says exactly this). The first three are Kallaway's own test.

- Pick the highest total. Any zero rules a candidate out.
- If nothing reaches 6/8, stop and say the topic needs a better fact. **Never invent one.**

### C. Fill the slot sheet

```
BORING VERSION:  what everyone already says
OLD BELIEF:      what this viewer honestly thinks now
NEW TRUTH:       the fact that contradicts or completes it
OUTCOME:         what the viewer gains or stops losing
URGENCY TYPE:    change | window | cost | none
URGENCY FACT:    the true detail behind it
PROOF:           who found it + the number + how it was measured
LIMITS:          when the claim does not hold
PAYOFF:          one action or one line to remember
```

**Contrast test:** read "You think OLD BELIEF. But actually NEW TRUTH." Both halves must be about the same thing, and a real viewer must really hold the old belief. If not, go back to B.

### D. Write the beats

For about 45 s, 115–135 words. Scale the beats together for other lengths.

| Beat | Words | Sentence shapes (structure only; write fresh lines) |
|---|---|---|
| 1. Reveal + outcome | 12–25 | "The [familiar thing] you [use] was [surprising fact]." / "[Authority] just stopped [familiar rule]." |
| 2. Contrast | 18–30 | "You think [old]. But actually [new] matters more." |
| 3. Urgency | 15–30 | *change:* "As of [date]…" · *window:* "Until [date]…" · *cost:* "Every time you [habit], [measured loss]." |
| 4. Proof | 25–35 | "[Source] tested/found [number]." |
| 5. Payoff | 15–30 | "So [one concrete action]." or one quotable line |
| CTA | 0–12 | Only if asked. One ask. |

Line rules:
- Reveal and contrast both land in the **first 15 seconds**.
- One idea per sentence, 16 words at most, spoken language, "you".
- Join beats with *but*, *so* or *because*. If only "and then" fits, a beat is missing.
- Name things: numbers, objects, places. Turn units into something visible ("a shot glass", not "30 ml").
- Every beat adds a **new** fact. Don't say the reveal four ways.
- Don't deflate it: no "as you probably know", "this isn't new, but".
- Don't oversell it: no "this changes everything", "nobody is talking about this".

### E. Choose honest urgency

| Type | Use when | Example |
|---|---|---|
| change | Something really changed recently, and you can give the date | "Updated last month…" |
| window | A real deadline exists | "Before the 31st…" |
| cost | The loss is happening now | "An SPF 70 can drop to around 19." |
| none | Nothing above is true | Skip the beat; give its words to proof |

Kallaway means *recency or a closing window*. The reel stretches it to a *running cost*, which is what most evergreen topics need. Fear works better when people are also told what to do, so a "cost" beat always needs a payoff.

### F. Aim the proof

The proof must support **the exact claim in beat 1**, not just the topic. Prefer, in order: a primary study or official rule → our own measured result → a named expert → a real testimonial. Say what the source says and no more:
- "linked to" is not "causes"
- a study in mice is not a study in people
- "up to 40 %" is not "40 %"

### G. Gates

Fix any **fail** before returning the script.

| # | Check | Fail if |
|---|---|---|
| 1 | Hook alone | Someone hearing only beat 1 can't tell the topic, or already knew it |
| 2 | Real belief | The "old belief" is a straw man |
| 3 | Same variable | Old and new halves are about different things |
| 4 | True urgency | It is vague, invented or undated |
| 5 | Matched proof | The source doesn't state the claim made |
| 6 | Sources opened | Any number came from memory or a search snippet |
| 7 | Limits kept | A listener would act wrongly because a limit was left out |
| 8 | Payoff | The viewer finishes with nothing to do or repeat |
| 9 | Cut test | A sentence can go and nothing is lost |
| 10 | Not generic | Swap in another topic: if the line still works, it's filler |

Have a separate fresh read do the gates where possible. The critic lists problems; the writer fixes them.

## 4. Output format

```json
{
  "formula": "illusion_of_novelty",
  "topic": "", "viewer": "", "outcome": "",
  "slots": {
    "boring_version": "", "old_belief": "", "new_truth": "",
    "urgency_type": "change|window|cost|none", "urgency_fact": "",
    "proof": "", "limits": "", "payoff": ""
  },
  "hook_options": ["", "", ""],
  "lines": [
    {"beat": "reveal|contrast|urgency|proof|payoff|cta",
     "text": "", "on_screen": "max 5 words", "visual": "", "source": 0}
  ],
  "sources": [{"id": 1, "url": "", "supports": "exact claim", "opened": true}],
  "word_count": 0,
  "gates_failed": []
}
```

## 5. Copy-paste prompt

```
Read script-formulas/ILLUSION-OF-NOVELTY.md and the channel's own script rules.
Channel rules win if they conflict.

topic: ...
viewer: ...
length_seconds: 45
channel: ...

Follow steps A to G in order. Show me the 5 candidate facts with scores and
sources, then the slot sheet, then 3 hook options, then the script as JSON.
Open every source you cite. If no fact scores 6/8, stop and tell me.
```

## 6. The reel's example, broken down

| Beat | What it says, in short | Check |
|---|---|---|
| Boring version | Wear sunscreen | |
| Reveal | SPF is tested with far more sunscreen than you put on | Correct: tested at 2 mg/cm²; people use about 0.5–1 |
| Contrast | You trust the SPF number; the amount matters more | Fair as a hook, but both matter |
| Urgency (cost) | At a quarter of the amount, SPF 70 can drop to about 19; it wears off in about two hours | [19 is a measured result](https://pubmed.ncbi.nlm.nih.gov/22463921/), from an industry-funded study. Two hours is the *reapply* advice |
| Proof | American Academy of Dermatology: most people apply 25–50 % | [AAD says this](https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/common-sunscreen-mistakes); [another AAD page](https://www.aad.org/media/stats-sunscreen) says 20–50 % |
| Payoff | About a shot glass for the whole body | Matches AAD |

**Don't copy the reel's own evidence:**
- Its retention climb (9 → 34 → 52 → 68 → 86 %) appears on a mock-up of a sunscreen video. Nothing shows it was a real test.
- "10,000 followers in 20 days" is the creator's claim, unverified.
- The [*Neuron* study](https://research.uni-luebeck.de/en/publications/absolute-coding-of-stimulus-novelty-in-the-human-substantia-nigra/) is real (Bunzeck & Düzel, 2006). It showed people images in a scanner and found a dopamine-related midbrain area responds to novelty. It did not test videos, stories or retention.

## 7. Worked example (a different topic)

**Topic:** passwords. **Viewer:** someone who reuses one password with "1!" on the end. **Length:** about 45 s.

- **Boring version:** use a strong password.
- **Old belief:** strong means complicated.
- **New truth:** the US standard for government logins forbids forced symbols and scheduled changes, and calls length a primary factor in strength.
- **Urgency:** `cost`. **Limits:** the rule binds systems following the NIST standard, not every website; change a password if it has leaked.

| Beat | Line |
|---|---|
| Reveal | The US government's login rules now ban something you still get asked for. Forcing a symbol into your password. |
| Contrast | You were taught that strong means complicated. Swap an A for an @, add a number. But length does more than symbols. |
| Urgency (cost) | Because when a site demands a capital, a number and a symbol, "password" often becomes "Password1!". It looks stronger. It's still easy to guess. |
| Proof | It's in the standard from NIST, the agency behind those rules. No forced symbols. No scheduled changes, unless there's a sign it leaked. And if a password is your only lock, at least fifteen characters. |
| Payoff | So start with your email tonight. Pick several unrelated words, longer than fifteen characters. Use them nowhere else. |

Source: [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html), section 3.1.1 and Appendix A (opened 2026-12-26; the "Password1!" example is NIST's own).

## 8. Why it should work, and how sure we are

| Idea | Evidence | Strength |
|---|---|---|
| New things get attention | *Neuron* 2006, above | Good for images in a lab; a stretch for reels |
| A gap in what you know creates curiosity | [Information-gap research](https://pmc.ncbi.nlm.nih.gov/articles/PMC10243256): curiosity is highest when people know *something*, but not everything | Good. This is why starting from a familiar topic makes sense |
| Surprising, useful content is shared more | [Berger & Milkman 2012](https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf) | Good, for news articles |
| Urgency needs a solution | [Tannenbaum 2015](https://pubmed.ncbi.nlm.nih.gov/26501228/): fear messages have a modest effect, stronger when they say what to do | Good, for health messages |
| These four steps raise retention | Creators' own claims only | **Unproven. Test it** |

Novelty also helps false stories spread ([MIT on Twitter data](https://media.mit.edu/articles/how-lies-spread-online)). That is why steps B, F and gates 4–7 exist.

## 9. Fit with our channels (suggestions, not wired in)

| Channel | Fit | Adjust |
|---|---|---|
| Brand channel / Nudge Reports | Strong | Contrast matches the contradiction hook. Proof = the real quote or document |
| Next Word Shorts | Partial | Use step B to find the tech fact. Its rule format and shock score ≥ 70 still decide the structure |
| Felt Sense | Partial | Contrast is already the verdict flip. Open in the third person, **skip urgency**, never tell her she is wrong, end calm |

**To test it:** make 3–5 scripts on one channel, tag them `illusion_of_novelty`, and compare skip rate and average watch time with that channel's usual scripts.

## 10. Bonus: the reel's outer shape

The reel wraps the formula in a "teach a method" script. Use it for how-to content:

> Promise → name the method → credential → "I'm using it on you now" → study → one-line reframe → boring example → rebuild it step by step → final result → CTA

It runs 285 words in 90 s (about 3.1 words a second). That is faster than Felt Sense's 2.6. Only use the credential line if it is true.
