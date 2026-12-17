"""FK_fake (2026-12-12, owner request while away): "Why fake people get uneasy around you".
Superior angle: the viewer is the quiet empath who sees through fake people. 4 hooks x 2 angles (fake friend, fake coworker) = 8.
Slow: 5 shots, long holds. The fake one wears a painted smiling paper mask that cracks and falls away (monster scene, kind mask, face smile).
Run: python build.py   (writes ../FKnn_*/script.json + scenes.json; never touches renders)"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SOURCES = json.loads((ROOT / 'RM01_manip_pain_partner_A' / 'script.json').read_text(encoding='utf-8')).get('sources', [])

HOOKS = {
 'H1': dict(l=["The quiet empath fake people avoid.", "This is what they see when they look at you."],
            caps=["THE QUIET *EMPATH | FAKE PEOPLE AVOID.", "THIS IS WHAT | THEY *SEE | WHEN THEY LOOK | AT YOU."],
            card="WHAT THEY | *SEE", w=("fake", "see"), type="identity label"),
 'H2': dict(l=["Why fake people get uneasy around an empath.", "It's not what you say. It's what you notice."],
            caps=["WHY *FAKE PEOPLE | GET UNEASY | AROUND AN EMPATH.", "IT'S NOT | WHAT YOU SAY. | IT'S WHAT | YOU *NOTICE."],
            card="WHY THEY GET | *UNEASY", w=("fake", "notice"), type="why + identity"),
 'H3': dict(l=["They want you to believe them.", "The problem is, you see right through them."],
            caps=["THEY WANT YOU | TO *BELIEVE THEM.", "THE PROBLEM IS, | YOU SEE RIGHT | *THROUGH THEM."],
            card="YOU SEE | *THROUGH THEM", w=("believe", "through"), type="I want X / problem is Y"),
 'H4': dict(l=["Fake people hate one thing about you.", "You notice everything they try to hide."],
            caps=["FAKE PEOPLE *HATE | ONE THING | ABOUT YOU.", "YOU NOTICE | EVERYTHING | THEY TRY TO *HIDE."],
            card="THE ONE THING | THEY *HATE", w=("hate", "hide"), type="one secret thing"),
}
ANG = {
 'friend': dict(me='girl', other='bob', he='she', HE='She', items=["cloud"],
   mid=[("She says she's so happy for you.", "SHE SAYS SHE'S | SO *HAPPY | FOR YOU."),
        ("But her smile never reaches her eyes.", "BUT HER SMILE | NEVER REACHES | HER *EYES."),
        ("Everyone else believes her.", "EVERYONE ELSE | *BELIEVES HER."),
        ("You noticed the pause before she said it.", "YOU NOTICED | THE *PAUSE | BEFORE SHE SAID IT."),
        ("And how quiet she gets when things go well for you.", "AND HOW | *QUIET SHE GETS | WHEN THINGS GO WELL | FOR YOU.")]),
 'work': dict(me='woman', other='man', he='he', HE='He',
   mid=[("He's sweet to the boss, and cold to the intern.", "HE'S *SWEET | TO THE BOSS, | AND COLD | TO THE INTERN."),
        ("Everyone calls him the nicest guy in the office.", "EVERYONE CALLS HIM | THE *NICEST GUY | IN THE OFFICE."),
        ("But you saw his face drop when someone else got the credit.", "BUT YOU SAW | HIS FACE *DROP | WHEN SOMEONE ELSE | GOT THE CREDIT."),
        ("You heard the joke that wasn't really a joke.", "YOU HEARD THE *JOKE | THAT WASN'T | REALLY A JOKE."),
        ("And he knows you saw it.", "AND HE *KNOWS | YOU SAW IT.")]),
}
END = [("So now {he}'s careful around you.", "SO NOW {HEc}'S | *CAREFUL | AROUND YOU.", 1.0, 0.35),
       ("Less eye contact. A little too nice.", "LESS *EYE CONTACT. | A LITTLE | TOO NICE.", 1.0, 0.6),
       ("Because fake people aren't afraid of loud people.", "BECAUSE FAKE PEOPLE | AREN'T AFRAID | OF *LOUD PEOPLE.", 0.97, 0.4),
       ("They're afraid of the quiet one who sees everything.", "THEY'RE AFRAID | OF THE QUIET ONE | WHO SEES *EVERYTHING.", 0.95, 0.8),
       ("You don't have to say a word.", "YOU DON'T HAVE | TO SAY A *WORD.", 0.95, 0.5),
       ("{HE} already knows you know.", "{HEc} ALREADY KNOWS | YOU *KNOW.", 0.93, 0.6),
       ("And that's a kind of power {he}'ll never have.", "AND THAT'S | A KIND OF *POWER | {HEc}'LL NEVER HAVE.", 0.92, 0.0)]
REEL = [  # n, hook, angle, music, font, cover
 (1, 'H1', 'friend', 'emotional-piano-1', 'Fraunces', "Fake People Can't Fool *You"),
 (2, 'H2', 'work', 'strings-quartet', 'Fraunces', "Why They Get *Uneasy"),
 (3, 'H3', 'friend', 'emotional-piano-2', 'Georgia', "You See *Through Them"),
 (4, 'H4', 'work', 'hopeful-warm', 'Georgia', "The One Thing They *Hate"),
 (5, 'H1', 'work', 'cello', 'Constantia', "Fake People Can't Fool *You"),
 (6, 'H2', 'friend', 'strings-violin', 'Constantia', "Why They Get *Uneasy"),
 (7, 'H3', 'work', 'emotional-piano-1', 'Bookman Old Style', "You See *Through Them"),
 (8, 'H4', 'friend', 'strings-quartet', 'Bookman Old Style', "The One Thing They *Hate"),
]
def fill(s, a): return s.replace('{HEc}', a['he'].upper()).replace('{HE}', a['HE']).replace('{he}', a['he'])

for n, hk, ang, music, font, cover in REEL:
    H, a = HOOKS[hk], ANG[ang]
    name = f"FK{n:02d}_{hk.lower()}_{ang}"
    P = ROOT / name; P.mkdir(exist_ok=True)
    lines = [{"text": t, "caps": c, "speed": 1.0, "gap": g} for t, c, g in zip(H['l'], H['caps'], (0.3, 0.6))]
    lines += [{"text": t, "caps": c, "speed": 1.0, "gap": 0.4} for t, c in a['mid']]
    lines[-1]["gap"] = 0.7
    lines += [{"text": fill(t, a), "caps": fill(c, a), "speed": sp, "gap": g} for t, c, sp, g in END]
    script = {"title": f"Fake people get uneasy around you: {hk} {ang}", "voice": "af_bella", "speed": 1.0, "lead": 0.15, "outro": 3.0, "gap": 0.4,
              "series": "boundaries", "music": f"file:pixabay/{music}.mp3", "music_norm": "rms", "music_db": -5, "music_duck": 0.3,
              "sfx_soft": True, "caption_font": font, "reveal": 10, "hook_card": H['card'], "hook_card_t": 1.3,
              "cover": cover, "cover_t": 2.0, "script_method": "classic", "sources": SOURCES, "finish": {"look": "aspiration", "calm_from": 11},
              "reel_lab": {"variant": f"FK_fake {hk} {ang}", "hook_type": H['type'], "pillar": "1 personality", "funnel": "describe me", "angle": "superior"},
              "lines": lines,
              "post": {"caption": "Fake people can fool a whole room. They can't fool the quiet one who notices everything. 🤍\n\nWhat's the moment you saw right through someone?",
                       "hashtags": ["empath", "fakepeople", "feltsense"]}}
    me, ot = a['me'], a['other']
    w0, w1 = H['w']
    hook = {"lines": [0, 1], "role": "hook", "scene": "split", "cast": {"me": {"preset": me, "start": {"light": 0.4}}, "other": {"preset": ot, "mood": "happy"}},
            "beats": [{"on": w0, "do": "forced_smile", "who": "other"}, {"on": w1, "do": "light_on", "key": True}]}
    if ang == 'friend':
        s2 = {"lines": [2, 3, 4], "role": "feel", "scene": "details", "options": {"items": a['items']}, "cast": {"other": {"preset": ot, "mood": "happy"}},
              "beats": [{"on": "happy", "do": "forced_smile", "who": "other"}, {"on": "eyes", "do": "open", "key": True}],
              "path": [{"at": "other", "size": "mid"}, {"on": "eyes", "at": "other", "size": "close", "dur": 3.0}]}
        s3l, crack, off = [5, 6], "pause", "quiet"
    else:
        s2 = {"lines": [2, 3], "role": "feel", "scene": "stage", "options": {"crowd": 4, "crowd_side": "around"},
              "cast": {"me": me, "other": {"preset": ot, "mood": "happy"}},
              "beats": [{"on": "sweet", "do": "forced_smile", "who": "other", "key": True}],
              "symbols": [{"show": "tag", "at": "other", "on": "nicest", "label": "NICEST GUY"}]}
        s3l, crack, off = [4, 5, 6], "drop", "knows"
    s3 = {"lines": s3l, "role": "fact", "scene": "monster", "options": {"kind": "mask", "face": "smile"}, "start": {"mask": 1},
          "cast": {"me": {"preset": ot, "mood": "calm"}},
          "beats": [{"on": crack, "do": "mask_crack", "key": True}, {"on": off, "do": "mask_off"}],
          "path": [{"at": "body", "size": "mid"}, {"on": crack, "at": "face", "size": "close", "dur": 3.0}]}
    s4 = {"lines": [7, 8, 9, 10], "role": "cost", "scene": "split", "cast": {"me": {"preset": me, "start": {"light": 0.4}}, "other": {"preset": ot, "mood": "calm"}},
          "beats": [{"on": "eye", "do": "turn_away", "who": "other"}, {"on": "everything", "do": "light_on", "key": True}]}
    s5 = {"lines": [11, 12, 13], "role": "warm", "scene": "portrait", "cast": {"me": {"preset": me, "start": {"light": 0.8}}},
          "beats": [{"on": "knows", "do": "smile"}, {"on": "power", "do": "light_bright", "key": True}, {"on": "power", "do": "halo"}]}
    scenes = {"kit": 3, "palette": "teal", "warm_turn": {"from_line": 11, "to": "amber", "over_lines": 2}, "shots": [hook, s2, s3, s4, s5]}
    (P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    (P / "scenes.json").write_text(json.dumps(scenes, indent=1, ensure_ascii=False), encoding="utf-8")
    print(name)
