"""GF_dark (2026-12-12, owner-approved one-off): The Guilt Flip with a DARK ending. 4 hooks x 3 angles -> 8 reels.
Middles are the December RM_december middles unchanged; the ending is the same everywhere (she has gone cold, the monster).
Run: python build.py   (writes ../GFnn_*/script.json + scenes.json; never touches renders)"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

HOOKS = {
 'H1': dict(l=["The empath who stopped crying.", "This is what years of their guilt do to you."],
            caps=["THE EMPATH WHO | STOPPED *CRYING.", "THIS IS WHAT | YEARS OF THEIR GUILT | DO TO *YOU."],
            card="WHAT HAPPENED | TO *HER?", w=("empath", "years", "guilt"), type="identity label"),
 'H2': dict(l=["Why the softest {who} turns cold.", "It starts with one sentence."],
            caps=["WHY THE *SOFTEST | {WHO} | TURNS COLD.", "IT STARTS WITH | ONE *SENTENCE."],
            card="WHY SHE | TURNED *COLD", w=("softest", "cold", "sentence"), type="why + identity"),
 'H3': dict(l=["You want to feel sorry for {him}.", "The problem is, you can't anymore."],
            caps=["YOU WANT TO | FEEL *SORRY FOR {HIM}.", "THE PROBLEM IS, | YOU CAN'T *ANYMORE."],
            card="WHY YOU | CAN'T *CARE", w=("want", "problem", "anymore"), type="I want X / problem is Y"),
 'H4': dict(l=["Never cry in front of an empath you've broken.", "It won't work anymore."],
            caps=["NEVER *CRY IN FRONT | OF AN EMPATH | YOU'VE BROKEN.", "IT WON'T | *WORK ANYMORE."],
            card="IT WON'T | *WORK", w=("cry", "broken", "work"), type="verdict"),
}
ANG = {
 'partner': dict(me='woman', other='man', he='he', him='him', who='girl',
   chat=dict(time="11:52", **{"from": "PM · Him"}, **{"in": ["you're always blaming me", "after everything i do??"]}),
   mid=[("You finally say it: You hurt me.", 'YOU FINALLY SAY IT: | "YOU *HURT ME."'),
        ("And suddenly he's the one in tears.", "AND SUDDENLY | HE'S THE ONE | IN *TEARS."),
        ("After everything I do for you?", '"AFTER *EVERYTHING | I DO FOR YOU?"'),
        ("His hurt only shows up when he's caught,", "HIS HURT ONLY | SHOWS UP WHEN | HE'S *CAUGHT,"),
        ("and it's gone the second you apologize.", "AND IT'S GONE | THE SECOND | YOU *APOLOGIZE."),
        ("Somehow, his mistake became your guilt.", "SOMEHOW, HIS MISTAKE | BECAME YOUR *GUILT."),
        ("And what he did? No one mentions it again.", "AND WHAT HE DID? | NO ONE MENTIONS | IT *AGAIN.")]),
 'parent': dict(me='girl', other='woman', he='she', him='her', who='daughter',
   chat=dict(time="11:52", **{"from": "PM · Mom"}, **{"in": ["so i was a bad mother?", "after everything we did"]}),
   mid=[("You bring up something from your childhood.", "YOU BRING UP | SOMETHING FROM | YOUR *CHILDHOOD."),
        ("Her eyes fill before you finish.", "HER EYES FILL | BEFORE YOU *FINISH."),
        ("So I was a bad mother?", '"SO I WAS A | BAD *MOTHER?"'),
        ("Now you're comforting her, for what she did to you.", "NOW YOU'RE *COMFORTING HER, | FOR WHAT | SHE DID TO YOU."),
        ("Her pain only appears when you're the one hurting,", "HER PAIN ONLY APPEARS | WHEN YOU'RE | THE ONE *HURTING,"),
        ("and it disappears the moment you say, That's not what I meant.", 'AND IT DISAPPEARS | THE MOMENT YOU SAY, | "THAT\'S NOT | WHAT I *MEANT."'),
        ("So you swallow it. Again.", "SO YOU SWALLOW IT. | *AGAIN.")]),
 'work': dict(me='woman', other='bob', he='she', him='her', who='girl at work',
   chat=dict(time="11:52", **{"from": "PM · Priya · Work"}, **{"in": ["wow. didn't expect that from you", "everyone thinks you were harsh"]}),
   mid=[("You tell a coworker she took credit for your work.", "YOU TELL A COWORKER | SHE TOOK *CREDIT | FOR YOUR WORK."),
        ("By lunch, she's crying in the restroom,", "BY LUNCH, | SHE'S *CRYING | IN THE RESTROOM,"),
        ("and everyone's looking at you.", "AND EVERYONE'S | LOOKING AT *YOU."),
        ("I didn't think you'd be so harsh.", '"I DIDN\'T THINK | YOU\'D BE SO *HARSH."'),
        ("Her feelings only show up when she's at fault,", "HER FEELINGS ONLY | SHOW UP WHEN | SHE'S AT *FAULT,"),
        ("and they vanish the moment you apologize.", "AND THEY VANISH | THE MOMENT | YOU *APOLOGIZE."),
        ("Now you're the difficult one.", "NOW YOU'RE THE | *DIFFICULT ONE.")]),
}
END = [("So what happens after the hundredth time?", "SO WHAT HAPPENS | AFTER THE | *HUNDREDTH TIME?", 1.0, 0.6),
       ("One day, {he} cries, and you feel nothing.", "ONE DAY, {HE} CRIES, | AND YOU FEEL | *NOTHING.", 1.0, 0.6),
       ("You used to feel everything. Now you just watch.", "YOU USED TO FEEL | EVERYTHING. | NOW YOU JUST *WATCH.", 1.0, 0.9),
       ("Yes, it hurts me.", '"YES, IT *HURTS ME."', 0.92, 0.7),
       ("I've become the cold one. The monster they always said I was.", '"I\'VE BECOME | THE COLD ONE. | THE *MONSTER | THEY ALWAYS | SAID I WAS."', 0.92, 0.8),
       ("And nothing can undo it.", '"AND NOTHING | CAN *UNDO IT."', 0.9, 0.0)]
SOURCES = json.loads((ROOT / 'RM01_manip_pain_partner_A' / 'script.json').read_text(encoding='utf-8')).get('sources', [])
# v2 (2026-12-13): every reel unique from the first frame (Instagram refused a trial as "already shared" when versions
# only differed in the first lines): own voice, palette, opening scene, middle scenes and turn scene. Monster endings kept.
REEL = [  # n, hook, angle, music, font, cover, voice, line-speed factor, palette
 (1, 'H1', 'partner', 'sad-piano-rain', 'Fraunces', "I Became the *Monster", 'af_nicole', 1.0, 'ink'),
 (2, 'H2', 'parent', 'sad-piano-1', 'Georgia', "The Daughter Who Went *Cold", 'af_heart', 0.95, 'plum'),
 (3, 'H3', 'work', 'cello', 'Constantia', "I Can't Feel Sorry *Anymore", 'bf_emma', 0.97, 'dusk'),
 (4, 'H4', 'partner', 'sad-piano-2', 'Bookman Old Style', "Your Tears Won't *Work", 'af_kore', 0.97, 'teal'),
 (5, 'H1', 'parent', 'ambient-melancholic', 'Candara', "The Empath Who Stopped *Crying", 'bf_isabella', 0.97, 'olive'),
 (6, 'H2', 'work', 'sad-piano-story-past', 'Segoe Print', "Why She Turned *Cold", 'af_bella', 0.95, 'red'),
 (7, 'H3', 'partner', 'strings-violin', 'Palatino Linotype', "I Can't Feel Sorry *Anymore", 'af_nicole', 1.12, 'rose'),
 (8, 'H4', 'work', 'emotional-piano-1', 'Cambria', "Your Tears Won't *Work", 'af_heart', 1.06, 'amber'),
]

def fill(s, a): return s.replace('{who}', a['who']).replace('{WHO}', a['who'].upper()).replace('{him}', a['him']).replace('{HIM}', a['him'].upper()).replace('{he}', a['he']).replace('{HE}', a['he'].upper())
def B(on, do, who=None, key=False):
    b = {"on": on, "do": do}
    if who: b["who"] = who
    if key: b["key"] = True
    return b
def SH(scene, lines, role, cast, beats, **x): return {"lines": lines, "role": role, "scene": scene, "cast": cast, "beats": beats, **x}

for n, hk, ang, music, font, cover, voice, f, pal in REEL:
    H, a = HOOKS[hk], ANG[ang]
    name = f"GF{n:02d}_{hk.lower()}_{ang}"
    P = ROOT / name; P.mkdir(exist_ok=True)
    lines = [{"text": fill(t, a), "caps": fill(c, a), "speed": 1.1, "gap": g} for t, c, g in zip(H['l'], H['caps'], (0.3, 0.6))]
    lines += [{"text": t, "caps": c, "speed": 1.1, "gap": 0.35} for t, c in a['mid']]
    lines[-1]["gap"] = 0.7
    lines += [{"text": fill(t, a), "caps": fill(c, a), "speed": sp, "gap": g} for t, c, sp, g in END]
    if voice != 'af_nicole': f *= 0.92   # af_nicole is slow; the others speak faster
    for L in lines: L["speed"] = round(L["speed"] * f, 3)
    script = {"title": f"The Guilt Flip, dark: {hk} {ang}", "voice": voice, "speed": 1.0, "lead": 0.15, "outro": 3.0, "gap": 0.4,
              "series": "boundaries", "music": f"file:pixabay/{music}.mp3", "music_norm": "rms", "music_db": -5, "music_duck": 0.3,
              "sfx_soft": True, "caption_font": font, "reveal": 10, "hook_card": H['card'], "hook_card_t": 1.3,
              "cover": cover, "cover_t": 2.0, "script_method": "classic", "sources": SOURCES, "finish": {"look": "pain"},
              "reel_lab": {"variant": f"GF_dark {hk} {ang}", "hook_type": H['type'], "pillar": "1 personality", "funnel": "describe me", "ending": "dark (one-off)"},
              "lines": lines,
              "post": {"caption": f"Nobody talks about what happens after the hundredth time. You don't get louder. You go quiet. 🖤\n\nHave you ever felt nothing when {a['he']} cried?",
                       "hashtags": ["empath", "emotionalmanipulation", "feltsense"]}}
    me, ot = a['me'], a['other']
    w0, w1, w2 = H['w']
    tired = {"me": {"preset": me, "mood": "tired"}}
    pair = {"me": {"preset": me, "mood": "tired"}, "other": {"preset": ot, "mood": "calm"}}
    crying = {"me": {"preset": me, "start": {"light": 1}}, "other": {"preset": ot, "start": {"sad": 1}}}
    H01, H23, END1 = [0, 1], None, [9, 10, 11]
    # ── the opening, different in every reel ──
    hooks = {
     1: SH("home", H01, "hook", tired, [B(w0, "notify"), B(w1, "msgs"), B(w2, "sent", key=True)],
           options={"mode": "call", "chat": {**a['chat'], "out": ["", ""], "typed": "ok."}}, path=[{"at": "me", "size": "mid"}, {"on": w1, "at": "phone", "size": "close", "dur": 2.4}]),
     2: SH("room", H01, "hook", tired, [B(w1, "cloud_in"), B(w2, "look_down", key=True)]),
     3: SH("portrait", H01, "hook", {"me": {"preset": me, "start": {"light": 1}}}, [B(w1, "look_down"), B(w2, "wall", key=True)]),
     4: SH("doorway", H01, "hook", pair, [B(w0, "sob", "other"), B(w2, "door_close", key=True)]),
     5: SH("wide", H01, "hook", tired, [B(w1, "look_down"), B(w2, "light_dim", key=True)], options={"frost": True}),
     6: SH("umbrella", H01, "hook", crying, [B(w0, "sob", "other"), B(w2, "look_down", key=True)]),
     7: SH("scales", H01, "hook", crying, [B(w0, "tears_land"), B(w2, "weigh_mine", key=True)], options={"left": "crack", "right": "tear"}),
     8: SH("home", H01, "hook", tired, [B(w0, "notify"), B(w1, "msgs"), B(w2, "sent", key=True)],
           options={"mode": "call", "chat": {**a['chat'], "out": ["", ""], "typed": "ok."}}, path=[{"at": "phone", "size": "close"}, {"on": w2, "at": "me", "size": "mid", "dur": 2.4}]),
    }
    # ── the middle (the December story), different pictures for each reel of the same angle ──
    if ang == 'partner':
        m = {1: [SH("split", [2, 3, 4, 5, 6], "feel", pair, [B("hurt", "sad", "other"), B("tears", "sob", "other", True), B("apologize", "sob_off", "other")]),
                 SH("room", [7, 8], "cost", tired, [B("mistake", "cloud_in"), B("again", "clouds_stack", key=True)])],
             4: [SH("bench", [2, 3, 4, 5, 6], "feel", pair, [B("hurt", "sad", "other"), B("tears", "sob", "other", True), B("apologize", "sob_off", "other")]),
                 SH("portrait", [7, 8], "cost", tired, [B("mistake", "cloud_in"), B("again", "clouds_stack", key=True)])],
             7: [SH("cafe", [2, 3, 4, 5, 6], "feel", pair, [B("hurt", "sad", "other"), B("tears", "sob", "other", True), B("apologize", "sob_off", "other")]),
                 SH("stage", [7, 8], "cost", tired, [B("guilt", "look_down", key=True)], symbols=[{"show": "tag", "on": "guilt", "label": "YOUR FAULT"}])]}[n]
    elif ang == 'parent':
        m = {2: [SH("details", [2, 3, 4], "feel", {"other": {"preset": ot, "mood": "calm"}}, [B("eyes", "tear", "other"), B("mother", "sob", "other", True)],
                    path=[{"at": "other", "size": "mid"}, {"on": "eyes", "at": "other", "size": "close", "dur": 3.0}]),
                 SH("split", [5, 6, 7, 8], "fact", pair, [B("appears", "sob", "other"), B("disappears", "sob_off", "other", True), B("swallow", "look_down")])],
             5: [SH("cafe", [2, 3, 4], "feel", pair, [B("eyes", "tear", "other"), B("mother", "sob", "other", True)]),
                 SH("umbrella", [5, 6, 7, 8], "fact", crying, [B("comforting", "shelter_other", key=True), B("disappears", "sob_off", "other"), B("swallow", "look_down")])]}[n]
    else:
        m = {3: [SH("stage", [2, 3, 4], "feel", {"me": me, "other": {"preset": ot, "start": {"sad": 1}}}, [B("crying", "sob", "other", True), B("looking", "look_down")], options={"crowd": 4, "crowd_side": "around"}),
                 SH("split", [5, 6, 7, 8], "fact", pair, [B("harsh", "look_down"), B("feelings", "sob", "other"), B("vanish", "sob_off", "other", True)])],
             6: [SH("details", [2, 3, 4], "feel", {"other": {"preset": ot, "mood": "calm"}}, [B("crying", "sob", "other", True)],
                    path=[{"at": "other", "size": "mid"}, {"on": "crying", "at": "other", "size": "close", "dur": 3.0}]),
                 SH("bench", [5, 6, 7, 8], "fact", pair, [B("harsh", "look_down"), B("feelings", "sob", "other"), B("vanish", "sob_off", "other", True)])],
             8: [SH("office", [2, 3, 4], "feel", pair, [B("crying", "look_down", key=True)], path=[{"at": "desk", "size": "mid"}, {"on": "crying", "at": "door", "size": "mid", "dur": 3.0}]),
                 SH("doorway", [5, 6, 7, 8], "fact", pair, [B("feelings", "sob", "other"), B("vanish", "sob_off", "other", True), B("difficult", "look_down")])]}[n]
    # ── the turn: "one day {he} cries, and you feel nothing" ──
    lit = {"me": {"preset": me, "start": {"light": 1}}}
    turn = {1: SH("mirror", END1, "cost", lit, [B("nothing", "light_dim", key=True), B("watch", "fog")]),
            2: SH("portrait", END1, "cost", lit, [B("nothing", "light_dim", key=True), B("watch", "wall")]),
            3: SH("bench", END1, "cost", crying, [B("cries", "sob", "other"), B("nothing", "light_dim", key=True)]),
            4: SH("room", END1, "cost", lit, [B("nothing", "light_dim", key=True), B("watch", "cloud_in")]),
            5: SH("doorway", END1, "cost", crying, [B("cries", "sob", "other"), B("nothing", "light_dim", key=True)]),
            6: SH("cafe", END1, "cost", crying, [B("cries", "sob", "other"), B("nothing", "light_dim", key=True)]),
            7: SH("wide", END1, "cost", lit, [B("nothing", "light_dim", key=True)], options={"frost": True}),
            8: SH("mirror", END1, "cost", lit, [B("nothing", "light_dim", key=True), B("watch", "fog")])}[n]
    kind = 'shadow' if n <= 4 else 'mask'
    mon = {"lines": [12, 13, 14], "role": "warm", "scene": "monster", "options": {"kind": kind}, "cast": {"me": {"preset": a['me'], "mood": "tired"}}}
    if kind == 'shadow':
        mon["beats"] = [{"on": "hurts", "do": "crack"}, {"on": "monster", "do": "shadow_grow", "key": True}]
        mon["path"] = [{"at": "her", "size": "mid"}, {"on": "monster", "at": "shadow", "size": "wide", "dur": 3.5}]
    else:
        mon["beats"] = [{"on": "hurts", "do": "mask_on"}, {"on": "monster", "do": "mask_crack", "key": True}]
        mon["path"] = [{"at": "body", "size": "mid"}, {"on": "monster", "at": "face", "size": "close", "dur": 3.5}]
    scenes = {"kit": 3, "direction": "world", "palette": pal, "shots": [hooks[n]] + m + [turn, mon]}
    (P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    (P / "scenes.json").write_text(json.dumps(scenes, indent=1, ensure_ascii=False), encoding="utf-8")
    print(name, voice, pal, "/".join(x["scene"] for x in scenes["shots"]))
