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
REEL = [  # n, hook, angle, music, font, cover
 (1, 'H1', 'partner', 'sad-piano-rain', 'Fraunces', "I Became the *Monster"),
 (2, 'H2', 'parent', 'sad-piano-1', 'Fraunces', "The Daughter Who Went *Cold"),
 (3, 'H3', 'work', 'cello', 'Georgia', "I Can't Feel Sorry *Anymore"),
 (4, 'H4', 'partner', 'sad-piano-2', 'Georgia', "Your Tears Won't *Work"),
 (5, 'H1', 'parent', 'ambient-melancholic', 'Constantia', "The Empath Who Stopped *Crying"),
 (6, 'H2', 'work', 'sad-piano-story-past', 'Constantia', "Why She Turned *Cold"),
 (7, 'H3', 'partner', 'strings-violin', 'Bookman Old Style', "I Can't Feel Sorry *Anymore"),
 (8, 'H4', 'work', 'emotional-piano-1', 'Bookman Old Style', "Your Tears Won't *Work"),
]

def fill(s, a): return s.replace('{who}', a['who']).replace('{WHO}', a['who'].upper()).replace('{him}', a['him']).replace('{HIM}', a['him'].upper()).replace('{he}', a['he']).replace('{HE}', a['he'].upper())

def middle_shots(ang, a):
    me, ot = a['me'], a['other']
    if ang == 'partner':
        return [
         {"lines": [2, 3, 4, 5, 6], "role": "feel", "scene": "split", "cast": {"me": me, "other": {"preset": ot, "mood": "calm"}},
          "beats": [{"on": "hurt", "do": "sad", "who": "other"}, {"on": "tears", "do": "sob", "who": "other", "key": True}, {"on": "apologize", "do": "sob_off", "who": "other"}]},
         {"lines": [7, 8], "role": "cost", "scene": "room", "cast": {"me": {"preset": me, "mood": "tired"}},
          "beats": [{"on": "mistake", "do": "cloud_in"}, {"on": "again", "do": "clouds_stack", "key": True}]}]
    first = ({"lines": [2, 3, 4], "role": "feel", "scene": "details", "cast": {"other": {"preset": ot, "mood": "calm"}},
              "beats": [{"on": "eyes", "do": "tear", "who": "other"}, {"on": "mother", "do": "sob", "who": "other", "key": True}],
              "path": [{"at": "other", "size": "mid"}, {"on": "eyes", "at": "other", "size": "close", "dur": 3.0}]} if ang == 'parent' else
             {"lines": [2, 3, 4], "role": "feel", "scene": "stage", "options": {"crowd": 4, "crowd_side": "around"},
              "cast": {"me": me, "other": {"preset": ot, "start": {"sad": 1}}},
              "beats": [{"on": "crying", "do": "sob", "who": "other", "key": True}, {"on": "looking", "do": "look_down"}]})
    w = ("appears", "disappears", "swallow") if ang == 'parent' else ("feelings", "vanish", "difficult")
    return [first,
         {"lines": [5, 6, 7, 8], "role": "fact", "scene": "split", "cast": {"me": me, "other": {"preset": ot, "mood": "calm"}},
          "beats": [{"on": w[0], "do": "sob", "who": "other"}, {"on": w[1], "do": "sob_off", "who": "other", "key": True}, {"on": w[2], "do": "look_down"}]}]

for n, hk, ang, music, font, cover in REEL:
    H, a = HOOKS[hk], ANG[ang]
    name = f"GF{n:02d}_{hk.lower()}_{ang}"
    P = ROOT / name; P.mkdir(exist_ok=True)
    lines = [{"text": fill(t, a), "caps": fill(c, a), "speed": 1.1, "gap": g} for t, c, g in zip(H['l'], H['caps'], (0.3, 0.6))]
    lines += [{"text": t, "caps": c, "speed": 1.1, "gap": 0.35} for t, c in a['mid']]
    lines[-1]["gap"] = 0.7
    lines += [{"text": fill(t, a), "caps": fill(c, a), "speed": sp, "gap": g} for t, c, sp, g in END]
    script = {"title": f"The Guilt Flip, dark: {hk} {ang}", "voice": "af_nicole", "speed": 1.0, "lead": 0.15, "outro": 3.0, "gap": 0.4,
              "series": "boundaries", "music": f"file:pixabay/{music}.mp3", "music_norm": "rms", "music_db": -5, "music_duck": 0.3,
              "sfx_soft": True, "caption_font": font, "reveal": 10, "hook_card": H['card'], "hook_card_t": 1.3,
              "cover": cover, "cover_t": 2.0, "script_method": "classic", "sources": SOURCES, "finish": {"look": "pain"},
              "reel_lab": {"variant": f"GF_dark {hk} {ang}", "hook_type": H['type'], "pillar": "1 personality", "funnel": "describe me", "ending": "dark (one-off)"},
              "lines": lines,
              "post": {"caption": f"Nobody talks about what happens after the hundredth time. You don't get louder. You go quiet. 🖤\n\nHave you ever felt nothing when {a['he']} cried?",
                       "hashtags": ["empath", "emotionalmanipulation", "feltsense"]}}
    w0, w1, w2 = H['w']
    hook = {"lines": [0, 1], "role": "hook", "scene": "home",
            "options": {"mode": "call", "chat": {**a['chat'], "out": ["", ""], "typed": "ok."}},
            "cast": {"me": {"preset": a['me'], "mood": "tired"}},
            "beats": [{"on": w0, "do": "notify"}, {"on": w1, "do": "msgs"}, {"on": w2, "do": "sent", "key": True}],
            "path": [{"at": "me", "size": "mid"}, {"on": w1, "at": "phone", "size": "close", "dur": 2.4}]}
    kind = 'shadow' if n <= 4 else 'mask'
    mon = {"lines": [12, 13, 14], "role": "warm", "scene": "monster", "options": {"kind": kind}, "cast": {"me": {"preset": a['me'], "mood": "tired"}}}
    if kind == 'shadow':
        mon["beats"] = [{"on": "hurts", "do": "crack"}, {"on": "monster", "do": "shadow_grow", "key": True}]
        mon["path"] = [{"at": "her", "size": "mid"}, {"on": "monster", "at": "shadow", "size": "wide", "dur": 3.5}]
    else:
        mon["beats"] = [{"on": "hurts", "do": "mask_on"}, {"on": "monster", "do": "mask_crack", "key": True}]
        mon["path"] = [{"at": "body", "size": "mid"}, {"on": "monster", "at": "face", "size": "close", "dur": 3.5}]
    ending = [
     {"lines": [9, 10, 11], "role": "cost", "scene": "mirror", "cast": {"me": {"preset": a['me'], "start": {"light": 1}}},
      "beats": [{"on": "nothing", "do": "light_dim", "key": True}, {"on": "watch", "do": "fog"}]},
     mon]
    scenes = {"kit": 3, "direction": "world", "palette": "ink", "shots": [hook] + middle_shots(ang, a) + ending}
    (P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    (P / "scenes.json").write_text(json.dumps(scenes, indent=1, ensure_ascii=False), encoding="utf-8")
    print(name)
