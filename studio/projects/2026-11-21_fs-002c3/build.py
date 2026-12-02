import json, re, sys
from pathlib import Path
P = Path(r"D:\cluade-animations\studio\projects\2026-11-21_fs-002c3")

def caps(text, star):
    words = text.upper().split(); out, done = [], False
    for w in words:
        bare = re.sub(r"[^A-Z'-]", "", w)
        if not done and bare == star.upper():
            w, done = "*" + w, True
        out.append(w)
    if not done: sys.exit(f"star {star} not in {text}")
    chunks, cur = [], []
    for w in out:
        cur.append(w)
        if len(cur) == 3 or w.rstrip('"').endswith((",", ".", "?", ":")):
            chunks.append(" ".join(cur)); cur = []
    if cur: chunks.append(" ".join(cur))
    return " | ".join(chunks)

def L(t, s, sp=0.95, g=0.35, v=1.0):
    return {"text": t, "caps": caps(t, s), "speed": sp, "gap": g, "vol": v}

lines = [
 dict(L("After so many years, the problem was never your words.", "words", 1.02, 0.35), caps="AFTER SO | MANY YEARS, | THE PROBLEM WAS | NEVER YOUR *WORDS."),
 L("You planned every birthday. You remembered every doctor visit.", "birthday", 0.97, 0.3),
 dict(L('You said, "it\'s fine, I\'ll do it." So many times.', "fine", 0.95, 0.45), text="You said, it's fine, I'll do it. So many times."),
 L("And you explained your feelings calmly, again and again.", "again", 0.93, 0.6),
 L("Here's why he never had to learn you.", "learn", 0.95, 0.35),
 L("You understood enough for both of you.", "both", 0.9, 0.5),
 L("Researchers call it the demand-withdraw pattern.", "demand-withdraw", 0.95, 0.25),
 L("The more one asks, the more the other pulls back.", "back", 0.95, 0.7),
 L("So stop explaining. Say one sentence, and let it stand.", "stand", 0.88, 0.6),
 L("It's not too late. Choosing yourself isn't leaving anyone.", "late", 0.86, 0.5),
 L("Send this to someone who still explains herself.", "explains", 0.92, 0.3),
]
if "--drop10" in sys.argv: lines = lines[:10]
script = {
 "title": "Never Your Words", "series": "boundaries", "voice": "af_heart", "speed": 0.95,
 "lead": 0.15, "outro": 2.0, "gap": 0.35, "music": "felt",
 "hook_card": "THE PROBLEM WAS NEVER | YOUR *WORDS", "hook_card_t": 2.2,
 "cover": "Never Your *Words", "cover_t": 2.0,
 "lines": lines,
 "sources": [
  "Christensen, A. & Heavey, C. L. (1990). Gender and social structure in the demand/withdraw pattern of marital conflict. JPSP 59(1), 73-81 (one partner pressing and the other withdrawing tends to feed itself).",
  "Schrodt, P., Witt, P. L. & Shimkowski, J. R. (2014). A meta-analytical review of the demand/withdraw pattern of interaction (74 studies; linked to lower relationship satisfaction). Communication Monographs 81(1), 28-58.",
  "Lived experience: Felt Sense follower comment 'even after so many years' and audience moments (reel-lab/pages/felt-sense/persona.md section 3B)"
 ],
 "post": {"caption": "You were never too much, and your words were never the problem. It is not too late to ask for what you need.\n\nType \U0001F90D if you've explained yourself for years.",
          "hashtags": ["feltsense", "empath", "lonelymarriage", "emotionalneglect", "selfrespect"]},
 "reel_lab": {"variant": "FS-002C3", "hook_type": "contra"},
}
man = {"preset": "man", "mood": "calm"}
shots = [
 {"lines": [0], "role": "hook", "scene": "doorway", "cast": {"me": {"preset": "girl", "mood": "tired"}, "other": man},
  "beats": [{"on": "years", "do": "lean_in"}, {"on": "never", "do": "door_close", "key": True}],
  "symbols": [{"show": "clock", "on": "years"}, {"show": "card", "on": "problem", "label": "let me explain"}, {"show": "card", "on": "words", "label": "let me explain", "cross": True}]},
 {"lines": [1], "role": "feel", "scene": "stage", "cast": {"me": "girl"},
  "beats": [{"on": "visit", "do": "slump", "key": True}],
  "symbols": [{"show": "card", "on": "birthday", "label": "every birthday"}, {"show": "card", "on": "doctor", "label": "doctor visit"}]},
 {"lines": [2], "role": "feel", "scene": "umbrella", "cast": {"me": "girl", "other": man},
  "beats": [{"on": "fine", "do": "forced_smile"}, {"on": "do", "do": "shelter_other", "key": True}],
  "symbols": [{"show": "bubble", "on": "fine", "label": "it's fine"}]},
 {"lines": [3], "role": "cost", "scene": "doorway", "cast": {"me": "girl", "other": man},
  "beats": [{"on": "explained", "do": "lean_in"}, {"on": "again", "nth": 2, "do": "turn_away", "who": "other", "key": True}]},
 {"lines": [4], "role": "cost", "scene": "room", "cast": {"me": {"preset": "girl", "mood": "tired"}}, "chapter": "why he never learned",
  "beats": [{"on": "learn", "do": "look_up", "key": True}],
  "symbols": [{"show": "clock", "on": "never"}]},
 {"lines": [5], "role": "cost", "scene": "scales", "cast": {"me": "girl", "other": man}, "chapter": "why he never learned",
  "options": {"left": "heart", "right": "heart"},
  "beats": [{"on": "both", "do": "weigh_theirs", "key": True}]},
 {"lines": [6], "role": "fact", "scene": "inner_window", "cast": {"me": "girl", "other": "man"}, "chapter": "what's really happening",
  "beats": [{"on": "researchers", "do": "open"}, {"on": "pattern", "do": "thread_tangle", "key": True}]},
 {"lines": [7], "role": "fact", "scene": "bench", "cast": {"me": "girl", "other": man}, "chapter": "what's really happening",
  "beats": [{"on": "asks", "do": "lean_in"}, {"on": "back", "do": "lean_away", "who": "other", "key": True}]},
 {"lines": [8], "role": "help", "scene": "doorway", "cast": {"me": "girl", "other": man}, "chapter": "what helps",
  "beats": [{"on": "stop", "do": "straighten"}, {"on": "stand", "do": "halo", "key": True}],
  "symbols": [{"show": "bubble", "on": "sentence", "label": "i need this"}]},
 {"lines": [9, 10] if "--drop10" not in sys.argv else [9], "role": "warm", "scene": "road", "cast": {"me": "girl"},
  "beats": [{"on": "late", "do": "sunrise", "key": True}, {"on": "choosing", "do": "clear"}],
  "symbols": [{"show": "clock", "on": "not"}, {"show": "clock", "on": "late", "to": 0}]},
]
scenes = {"kit": 3, "palette": "teal", "warm_turn": {"from_line": 8, "to": "rose", "over_lines": 3}, "shots": shots}
(P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
if "--script-only" not in sys.argv:
    (P / "scenes.json").write_text(json.dumps(scenes, indent=2, ensure_ascii=False), encoding="utf-8")
print(sum(len(l["text"].split()) for l in lines), "words")
