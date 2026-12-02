"""FS-001 The Pattern-Recognizing Empath: writes the 9 studio projects (3 angles x 3 hooks).

Each angle has one body (lines 1..n, shots 1..n) shared by its hooks. A hook variant changes only
line 0, its shot (scene + beats = the opening image), hook_card, cover and title.
Run:  python build.py            (writes/overwrites script.json + scenes.json, keeps data/ renders)
"""
import json, re, sys
from pathlib import Path

STUDIO = Path(r"D:\cluade-animations\studio")
DATE = "2026-11-20"

SRC_POLLAK = ("Pollak, S. D. & Sinha, P. (2002). Effects of early experience on children's recognition of facial displays "
              "of emotion. Developmental Psychology 38(5), 784-791 (physically abused children identified anger from less "
              "facial information). Summary: https://www.psypost.org/brains-of-childhood-abuse-survivors-show-automatic-spikes-in-attention-when-view/")
SRC_BECHARA = ("Bechara, A., Damasio, H., Tranel, D. & Damasio, A. R. (1997). Deciding advantageously before knowing the "
               "advantageous strategy. Science 275, 1293-1295 (Iowa Gambling Task: skin-conductance responses to the risky "
               "decks appeared before participants could explain them).")
SRC_AMBADY = ("Ambady, N. & Rosenthal, R. (1993). Half a minute: predicting teacher evaluations from thin slices of nonverbal "
              "behavior. JPSP 64(3), 431-441 (2-second silent clips predicted end-of-term ratings): "
              "https://www.math.stonybrook.edu/~bishop/classes/math598.F25/Half_a_Minute.pdf")
SRC_KLEIN = ("Intuition as pattern recognition: Kahneman & Klein (2009), Conditions for intuitive expertise: "
             "https://thereader.mitpress.mit.edu/?p=10956")
SRC_REDDIT = "Lived experience: r/CPTSD 'My hyper-vigilance is always right' https://www.reddit.com/r/CPTSD/comments/18myw9f/"


def caps(text, star):
    """Uppercase chunks of <=3 words, one *word (the first word matching `star`)."""
    words = text.upper().split()
    out, done = [], False
    for w in words:
        bare = re.sub(r"[^A-Z'-]", "", w)
        if not done and bare == star.upper():
            w, done = "*" + w, True
        out.append(w)
    if not done:
        sys.exit(f"star word '{star}' not in: {text}")
    chunks, cur = [], []
    for w in out:
        cur.append(w)
        if len(cur) == 3 or w.endswith((",", ".", "?", ":")):
            chunks.append(" ".join(cur)); cur = []
    if cur:
        chunks.append(" ".join(cur))
    return " | ".join(chunks)


def L(text, star, speed=0.95, gap=0.35, vol=1.0):
    return {"text": text, "caps": caps(text, star), "speed": speed, "gap": gap, "vol": vol}


# ------------------------------------------------------------------ angle A: learned in the house that scared you
A = {
    "series": "why_you", "palette": "rose", "warm": {"from_line": 9, "to": "amber", "over_lines": 2},
    "sources": [SRC_POLLAK, SRC_REDDIT, SRC_KLEIN],
    "caption": "You didn't learn to read people for fun. You learned it to stay safe, and you can let that alarm rest now.",
    "question": "What was the first thing you learned to read in a room?",
    "hashtags": ["empath", "highlysensitiveperson", "childhoodtrauma", "intuition"],
    "body": [
        L("A door closed a little too hard.", "hard", 0.95, 0.25),
        L("A voice went quiet at dinner.", "quiet", 0.95, 0.25),
        L("And you already knew how the night would go.", "knew", 0.92, 0.5),
        L("People call it overthinking. It isn't.", "isn't", 0.97, 0.5),
        L("Kids raised around anger learn to spot it in a face faster.", "faster", 0.95, 0.35),
        L("Your mind learned the patterns to stay safe.", "safe", 0.93, 0.3),
        L("So it still scans every room, even the safe ones.", "scans", 0.93, 0.75),
        L("But here's what nobody tells you.", "nobody", 0.95, 0.75),
        L("That alarm was never broken. It was protecting a child.", "protecting", 0.88, 0.7),
        L("You can thank it now, and let it rest.", "rest", 0.86, 0.5),
        L("Send this to the one who reads every room.", "room", 0.92, 0.3),
    ],
    "shots": [
        {"lines": [1], "role": "feel", "scene": "doorway",
         "cast": {"me": {"preset": "child", "mood": "sad"}, "other": {"preset": "man", "mood": "sad"}},
         "beats": [{"on": "closed", "do": "door_close", "key": True}, {"on": "hard", "do": "look_down", "who": "me"}]},
        {"lines": [2, 3], "role": "feel", "scene": "details",
         "cast": {"other": {"preset": "man", "mood": "sad"}}, "options": {"items": ["mug", "clock"]},
         "beats": [{"on": "dinner", "do": "open"}, {"on": "night", "do": "open2", "key": True}]},
        {"lines": [4], "role": "cost", "scene": "stage", "cast": {"me": "girl"}, "chapter": "what it really is",
         "beats": [{"on": "isn't", "do": "look_up", "key": True}],
         "symbols": [{"show": "tag", "on": "overthinking", "label": "overthinking", "at": "top"},
                     {"show": "tag", "on": "isn't", "label": "overthinking", "at": "top", "cross": True}]},
        {"lines": [5], "role": "fact", "scene": "memory", "chapter": "what it really is",
         "cast": {"me": "child", "other": {"preset": "bearded", "mood": "sad"}},
         "beats": [{"on": "anger", "do": "cloud_in", "who": "other"}, {"on": "faster", "do": "light_on", "who": "me", "key": True}]},
        {"lines": [6], "role": "fact", "scene": "pinboard", "cast": {"me": "girl"},
         "options": {"cards": ["face", "cloud", "clock", "house"]},
         "beats": [{"on": "mind", "do": "pin"}, {"on": "patterns", "do": "pin2"}, {"on": "safe", "do": "connect", "key": True}]},
        {"lines": [7], "role": "cost", "scene": "circle",
         "cast": {"me": "girl", "f1": {"preset": "woman", "mood": "happy"}, "f2": {"preset": "man", "mood": "happy"}, "f3": {"preset": "bob", "mood": "happy"}},
         "beats": [{"on": "scans", "do": "thread_draw", "key": True}],
         "symbols": [{"show": "battery", "on": "room", "to": 0.25}]},
        {"lines": [8], "role": "help", "scene": "portrait", "cast": {"me": "girl"}, "chapter": "what nobody tells you",
         "beats": [{"on": "tells", "do": "look_up", "key": True}]},
        {"lines": [9], "role": "help", "scene": "umbrella", "chapter": "what nobody tells you",
         "cast": {"me": "girl", "other": {"preset": "child", "mood": "sad"}},
         "beats": [{"on": "protecting", "do": "shelter_other", "key": True}, {"on": "child", "do": "calm", "who": "other"}]},
        {"lines": [10, 11], "role": "warm", "scene": "room", "cast": {"me": "girl"},
         "beats": [{"on": "thank", "do": "smile"}, {"on": "rest", "do": "eyes_close", "key": True}],
         "symbols": [{"show": "battery", "on": "rest", "to": 1}]},
    ],
    "hooks": {
        "1": {"type": "label", "title": "The Pattern-Recognizing Empath",
              "line": L("The pattern-recognizing empath learned to read people before she could read.", "people", 1.02, 0.35),
              "card": "READ PEOPLE | BEFORE *WORDS", "cover": "The Pattern-Recognizing *Empath",
              "shot": {"scene": "portrait", "cast": {"me": "girl"},
                       "beats": [{"on": "people", "do": "light_on", "key": True}, {"on": "before", "do": "look_down"}]}},
        "2": {"type": "sting", "title": "Because Once, You Had To",
              "line": L("You notice every mood shift, because once, you had to.", "had", 1.02, 0.35),
              "card": "BECAUSE ONCE | YOU *HAD TO", "cover": "Because Once, You *Had To",
              "shot": {"scene": "lens", "cast": {"me": "girl", "other": {"preset": "man", "mood": "sad"}},
                       "options": {"inside": "cloud"},
                       "beats": [{"on": "shift", "do": "lens_in", "key": True}, {"on": "had", "do": "sad", "who": "me"}]}},
        "3": {"type": "contra", "title": "Built in the House That Scared You",
              "line": L("Your sharpest gift was built in the house that scared you.", "scared", 1.02, 0.35),
              "card": "THE HOUSE THAT | *SCARED YOU", "cover": "Built in the House That *Scared You",
              "shot": {"scene": "wide", "cast": {"me": "girl"}, "options": {"frost": True},
                       "beats": [{"on": "gift", "do": "light_on", "key": True}, {"on": "scared", "do": "wind"}]}},
    },
}

# ------------------------------------------------------------------ angle B: you see it first, then talk yourself out of it
B = {
    "series": "boundaries", "palette": "teal", "warm": {"from_line": 8, "to": "amber", "over_lines": 3},
    "sources": [SRC_BECHARA, SRC_REDDIT, SRC_KLEIN],
    "caption": "Your body does the math before your mind can explain it. You don't need proof to protect yourself.",
    "question": "What's the red flag you saw first and talked yourself out of?",
    "hashtags": ["empath", "intuition", "trustyourgut", "boundaries"],
    "body": [
        L("Their story changed by one small detail.", "detail", 0.95, 0.3),
        L("Your stomach dropped before your mind could explain.", "dropped", 0.93, 0.35),
        L("But you had no proof, so you stayed quiet.", "proof", 0.93, 0.35),
        L("They called it paranoia. You called yourself too much.", "paranoia", 0.95, 0.5),
        L("In one study, people's bodies flinched at a rigged deck of cards,", "flinched", 0.95, 0.2),
        L("long before they could say why.", "why", 0.92, 0.45),
        L("Your body does the math first. Proof comes later.", "first", 0.93, 0.75),
        L("But here's what nobody tells you.", "nobody", 0.95, 0.75),
        L("You don't need proof to protect yourself.", "protect", 0.88, 0.5),
        L("A feeling is enough reason to close the door.", "enough", 0.86, 0.5),
        L("Send this to the empath who keeps doubting herself.", "doubting", 0.92, 0.3),
    ],
    "shots": [
        {"lines": [1], "role": "feel", "scene": "details",
         "cast": {"other": {"preset": "man", "mood": "calm"}}, "options": {"items": ["phone_up", "clock"]},
         "beats": [{"on": "story", "do": "open"}, {"on": "detail", "do": "open2", "key": True}]},
        {"lines": [2], "role": "feel", "scene": "portrait", "cast": {"me": "girl"},
         "beats": [{"on": "dropped", "do": "slump", "key": True}, {"on": "explain", "do": "light_on"}]},
        {"lines": [3, 4], "role": "cost", "scene": "doorway",
         "cast": {"me": "girl", "other": {"preset": "man", "mood": "calm"}},
         "beats": [{"on": "quiet", "do": "door_try", "key": True}],
         "symbols": [{"show": "tag", "on": "paranoia", "label": "paranoid"},
                     {"show": "tag", "on": "much", "label": "too much"}]},
        {"lines": [5, 6], "role": "fact", "scene": "inner_window", "chapter": "what your body knows",
         "cast": {"me": "girl", "other": "woman"},
         "beats": [{"on": "study", "do": "open"}, {"on": "flinched", "do": "thread_tangle", "key": True}]},
        {"lines": [7], "role": "fact", "scene": "umbrella", "chapter": "what your body knows",
         "cast": {"me": "girl", "other": {"preset": "woman", "mood": "calm"}},
         "beats": [{"on": "first", "do": "shelter_me", "key": True}],
         "symbols": [{"show": "dots", "on": "math"}]},
        {"lines": [8], "role": "help", "scene": "stage", "cast": {"me": "girl"}, "chapter": "what nobody tells you",
         "beats": [{"on": "tells", "do": "look_up", "key": True}],
         "symbols": [{"show": "spotlight", "on": "nobody"}]},
        {"lines": [9], "role": "help", "scene": "scales", "cast": {"me": "girl"}, "options": {"left": "heart", "right": "stone"},
         "beats": [{"on": "protect", "do": "weigh_mine", "key": True}]},
        {"lines": [10, 11], "role": "warm", "scene": "doorway",
         "cast": {"me": "girl", "other": {"preset": "man", "mood": "calm"}},
         "beats": [{"on": "close", "do": "door_close", "key": True}, {"on": "door", "do": "halo"}, {"on": "send", "do": "smile"}]},
    ],
    "hooks": {
        "1": {"type": "label", "title": "You See It Coming, Then Doubt It",
              "line": L("Some empaths see it coming, then talk themselves out of it.", "talk", 1.02, 0.35),
              "card": "SEE IT COMING. | THEN *DOUBT IT", "cover": "You See It Coming, Then *Doubt It",
              "shot": {"scene": "mirror", "cast": {"me": "girl"},
                       "beats": [{"on": "coming", "do": "light_on"}, {"on": "talk", "do": "fog", "key": True}]}},
        "2": {"type": "sting", "title": "You Saw the Red Flag First",
              "line": L("You saw the red flag first. Then you apologized for seeing it.", "apologized", 1.02, 0.35),
              "card": "YOU SAW THE | RED *FLAG FIRST", "cover": "You Saw the Red *Flag First",
              "shot": {"scene": "stage", "cast": {"me": "girl"},
                       "beats": [{"on": "apologized", "do": "look_down", "key": True}],
                       "symbols": [{"show": "tag", "on": "flag", "label": "red flag", "at": "top"},
                                   {"show": "bubble", "on": "apologized", "label": "sorry"}]}},
        "3": {"type": "contra", "title": "First to See, Last to Believe",
              "line": L("The empaths who see it first are the last to believe it.", "believe", 1.02, 0.35),
              "card": "FIRST TO SEE. | LAST TO *BELIEVE", "cover": "First to See, Last to *Believe",
              "shot": {"scene": "lineup", "cast": {"me": "girl"}, "options": {"set": "library"},
                       "beats": [{"on": "first", "do": "glow", "key": True}]}},
    },
}

# ------------------------------------------------------------------ angle C: reads everyone, nobody reads her back
C = {
    "series": "two_hearts", "palette": "plum", "warm": {"from_line": 9, "to": "red", "over_lines": 2},
    "sources": [SRC_AMBADY, SRC_KLEIN],
    "caption": "You catch everyone's quiet. You deserve people who learn to catch yours.",
    "question": "Who's the one person who can tell when you're not okay?",
    "hashtags": ["empath", "highlysensitiveperson", "friendship", "intuition"],
    "body": [
        L("You catch the tiny pause before I'm fine.", "pause", 0.95, 0.25),
        L("The laugh that came a second too late.", "late", 0.95, 0.25),
        L("The text that's shorter than yesterday.", "shorter", 0.95, 0.35),
        L("And you check on every one of them.", "check", 0.93, 0.5),
        L("But when your voice goes flat, the room keeps talking.", "flat", 0.92, 0.5),
        L("Research shows a two-second silent clip is enough to read someone.", "two-second", 0.97, 0.3),
        L("You do that all day. Most people never learned to.", "never", 0.93, 0.75),
        L("But here's what nobody tells you.", "nobody", 0.95, 0.75),
        L("You're allowed to say it first. I'm not fine today.", "first", 0.88, 0.6),
        L("The right people will learn your patterns too.", "learn", 0.86, 0.5),
        L("Send this to the one who always notices.", "notices", 0.92, 0.3),
    ],
    "shots": [
        {"lines": [1, 2], "role": "feel", "scene": "cafe",
         "cast": {"me": "girl", "other": {"preset": "woman", "mood": "calm"}},
         "beats": [{"on": "fine", "do": "forced_smile", "who": "other", "key": True}, {"on": "late", "do": "thread_draw"}]},
        {"lines": [3, 4], "role": "feel", "scene": "circle",
         "cast": {"me": "girl", "f1": {"preset": "woman", "mood": "sad"}, "f2": {"preset": "man", "mood": "tired"}, "f3": "bob"},
         "beats": [{"on": "check", "do": "thread_draw", "key": True}, {"on": "them", "do": "clouds_stack", "who": "me"}]},
        {"lines": [5], "role": "cost", "scene": "stage", "cast": {"me": "girl"}, "options": {"crowd": 4, "crowd_side": "around"},
         "beats": [{"on": "flat", "do": "slump", "key": True}],
         "symbols": [{"show": "bubble", "on": "voice", "label": "i'm fine"}]},
        {"lines": [6], "role": "fact", "scene": "inner_window", "chapter": "why they miss it",
         "cast": {"me": "girl", "other": "man"},
         "beats": [{"on": "research", "do": "open"}, {"on": "read", "do": "bubbles", "key": True}]},
        {"lines": [7], "role": "fact", "scene": "split", "chapter": "why they miss it",
         "cast": {"me": "girl", "other": {"preset": "man", "mood": "calm"}},
         "beats": [{"on": "day", "do": "light_bright", "who": "me"}, {"on": "most", "do": "divider", "key": True}]},
        {"lines": [8], "role": "help", "scene": "portrait", "cast": {"me": {"preset": "girl", "mood": "sad"}}, "chapter": "what nobody tells you",
         "beats": [{"on": "tells", "do": "look_up", "key": True}]},
        {"lines": [9], "role": "help", "scene": "bench",
         "cast": {"me": "girl", "other": {"preset": "woman", "mood": "calm"}},
         "beats": [{"on": "say", "do": "thread_draw", "key": True}, {"on": "today", "do": "tear", "who": "me"}],
         "symbols": [{"show": "bubble", "on": "fine", "label": "not fine today"}]},
        {"lines": [10, 11], "role": "warm", "scene": "cafe",
         "cast": {"me": "girl", "other": {"preset": "woman", "mood": "happy"}},
         "beats": [{"on": "learn", "do": "lean_in", "who": "other", "key": True}, {"on": "patterns", "do": "ease_all"}, {"on": "notices", "do": "smile"}]},
    ],
    "hooks": {
        "1": {"type": "label", "title": "Nobody Reads Her Back",
              "line": L("The pattern-recognizing empath reads everyone. Nobody reads her back.", "back", 1.02, 0.35),
              "card": "NOBODY READS | HER *BACK", "cover": "Nobody Reads Her *Back",
              "shot": {"scene": "split", "cast": {"me": "girl", "other": {"preset": "woman", "mood": "calm"}},
                       "beats": [{"on": "everyone", "do": "light_on", "who": "me"}, {"on": "nobody", "do": "divider", "key": True}]}},
        "2": {"type": "sting", "title": "Who Notices When You Go Quiet?",
              "line": L("You notice when anyone goes quiet. Who notices when you do?", "you", 1.02, 0.35),
              "card": "WHO NOTICES | WHEN *YOU DO?", "cover": "Who Notices When *You Go Quiet?",
              "shot": {"scene": "room", "cast": {"me": "girl"},
                       "beats": [{"on": "quiet", "do": "phone_down"}, {"on": "do", "do": "look_down", "key": True}]}},
        "3": {"type": "contra", "title": "The Easiest One to Miss",
              "line": L("The person who notices everything is the easiest one to miss.", "miss", 1.02, 0.35),
              "card": "THE EASIEST | ONE TO *MISS", "cover": "The Easiest One to *Miss",
              "shot": {"scene": "lineup", "cast": {"me": "girl"}, "options": {"set": "library"},
                       "beats": [{"on": "everything", "do": "glow", "key": True}]}},
    },
}

ANGLES = {"a": A, "b": B, "c": C}


def build(angle_key, hook_key):
    ang, hk = ANGLES[angle_key], ANGLES[angle_key]["hooks"][hook_key]
    vid = f"fs-001{angle_key}{hook_key}"
    P = STUDIO / "projects" / f"{DATE}_{vid}"
    (P / "data").mkdir(parents=True, exist_ok=True)
    lines = [hk["line"]] + ang["body"]
    script = {
        "title": hk["title"], "series": ang["series"], "voice": "af_heart", "speed": 0.95, "lead": 0.15,
        "outro": 2.0, "gap": 0.35, "music": "felt",
        "hook_card": hk["card"], "hook_card_t": 2.2, "cover": hk["cover"], "cover_t": 2.0,
        "lines": lines, "sources": ang["sources"],
        "post": {"caption": f"{ang['caption']}\n\n{ang['question']}", "hashtags": ang["hashtags"]},
        "reel_lab": {"variant": vid.upper().replace("FS-001", "FS-001"), "hook_type": hk["type"]},
    }
    shot0 = dict(hk["shot"], lines=[0], role="hook")
    scenes = {"kit": 3, "palette": ang["palette"], "warm_turn": ang["warm"], "shots": [shot0] + ang["shots"]}
    (P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    (P / "scenes.json").write_text(json.dumps(scenes, indent=2, ensure_ascii=False), encoding="utf-8")
    if not (P / "WISHLIST.md").exists():
        (P / "WISHLIST.md").write_text("# Wishlist\n\n- none\n", encoding="utf-8")
    words = sum(len(l["text"].split()) for l in lines)
    print(f"{P.name}: {len(lines)} lines, {words} words, {len(scenes['shots'])} shots")
    return P


if __name__ == "__main__":
    only = sys.argv[1:]  # e.g. a1 b2
    for a in "abc":
        for h in "123":
            if not only or f"{a}{h}" in only:
                build(a, h)
