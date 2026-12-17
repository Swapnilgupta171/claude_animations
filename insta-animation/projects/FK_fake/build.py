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
# Every reel is unique from the first frame (2026-12-13: Instagram refused a trial "already shared" when versions only
# differed in the first lines): its own opening scene, palette, voice, music, font, finish and "see-through" picture.
REEL = [  # n, hook, angle, music, font, cover, voice, palette, warm, finish, scenes [hook, mid1, see-through, end1, end2]
 (1, 'H1', 'friend', 'emotional-piano-1', 'Fraunces', "Fake People Can't Fool *You", 'af_bella', 'teal', 'amber', 'aspiration', ['cafe', 'details', 'mask', 'split', 'portrait']),
 (2, 'H2', 'work', 'strings-quartet', 'Georgia', "Why They Get *Uneasy", 'af_heart', 'dusk', 'amber', 'validation', ['office', 'stage', 'peel', 'doorway', 'mirror']),
 (3, 'H3', 'friend', 'emotional-piano-2', 'Constantia', "You See *Through Them", 'af_nicole', 'plum', 'rose', 'aspiration', ['lens', 'cafe', 'mask', 'bench', 'wide']),
 (4, 'H4', 'work', 'hopeful-warm', 'Bookman Old Style', "The One Thing They *Hate", 'bf_emma', 'olive', 'amber', 'validation', ['peel', 'office', 'lens', 'split', 'portrait']),
 (5, 'H1', 'work', 'cello', 'Candara', "They Know You *Know", 'af_kore', 'ink', 'amber', 'aspiration', ['mirror', 'stage', 'mask', 'doorway', 'portrait']),
 (6, 'H2', 'friend', 'strings-violin', 'Segoe Print', "The Quiet One Sees *Everything", 'bf_isabella', 'rose', 'amber', 'validation', ['bench', 'details', 'peel', 'cafe', 'mirror']),
 (7, 'H3', 'work', 'ambient-melancholic', 'Palatino Linotype', "Her Silence Scares *Them", 'af_heart', 'red', 'amber', 'aspiration', ['split', 'office', 'lens', 'bench', 'wide']),
 (8, 'H4', 'friend', 'sad-piano-story-past', 'Cambria', "You Noticed The *Pause", 'af_bella', 'amber', 'rose', 'validation', ['doorway', 'cafe', 'mask', 'split', 'mirror']),
]
def fill(s, a): return s.replace('{HEc}', a['he'].upper()).replace('{HE}', a['HE']).replace('{he}', a['he'])

TAGS = {'friend': "SO HAPPY FOR YOU", 'work': "NICEST GUY"}

def shot(scene, lines, role, k1, k2, a, me, ot, part):
    """One slow shot. k1 = the first word that moves, k2 = the key word."""
    two = {"me": {"preset": me, "start": {"light": 0.4}}, "other": {"preset": ot, "mood": "happy" if part != 'end1' else "calm"}}
    if part == 'end2':   # the warm, quiet power ending: me alone
        if scene == 'mirror':
            return {"lines": lines, "role": role, "scene": "mirror", "cast": {"me": {"preset": me, "start": {"light": 0.6}}},
                    "beats": [{"on": k1, "do": "smile"}, {"on": k2, "do": "reflect_glow", "key": True}, {"on": k2, "do": "halo"}]}
        if scene == 'wide':
            return {"lines": lines, "role": role, "scene": "wide", "cast": {"me": {"preset": me, "start": {"light": 0.6}}},
                    "beats": [{"on": k1, "do": "look_up"}, {"on": k2, "do": "light_bright", "key": True}, {"on": k2, "do": "halo"}]}
        return {"lines": lines, "role": role, "scene": "portrait", "cast": {"me": {"preset": me, "start": {"light": 0.6}}},
                "beats": [{"on": k1, "do": "smile"}, {"on": k2, "do": "light_bright", "key": True}, {"on": k2, "do": "halo"}]}
    if scene == 'mask':
        return {"lines": lines, "role": role, "scene": "monster", "options": {"kind": "mask", "face": "smile"}, "start": {"mask": 1},
                "cast": {"me": {"preset": ot, "mood": "calm"}},
                "beats": [{"on": k1, "do": "mask_crack", "key": True}, {"on": k2, "do": "mask_off"}],
                "path": [{"at": "body", "size": "mid"}, {"on": k1, "at": "face", "size": "close", "dur": 3.0}]}
    if scene == 'lens':
        return {"lines": lines, "role": role, "scene": "lens", "options": {"inside": "crack"}, "cast": two,
                "beats": [{"on": k1, "do": "forced_smile", "who": "other"}, {"on": k2, "do": "lens_in", "key": True}]}
    if scene == 'peel':
        return {"lines": lines, "role": role, "scene": "peel", "options": {"inside": ["stone"]}, "cast": {"other": {"preset": ot, "mood": "happy"}},
                "beats": [{"on": k1, "do": "forced_smile", "who": "other"}, {"on": k2, "do": "peel", "key": True}]}
    if scene == 'details':
        return {"lines": lines, "role": role, "scene": "details", "options": {"items": ["cloud"]}, "cast": {"other": {"preset": ot, "mood": "happy"}},
                "beats": [{"on": k1, "do": "forced_smile", "who": "other"}, {"on": k2, "do": "open", "key": True}],
                "path": [{"at": "other", "size": "mid"}, {"on": k2, "at": "other", "size": "close", "dur": 3.0}]}
    if scene == 'stage':
        return {"lines": lines, "role": role, "scene": "stage", "options": {"crowd": 4, "crowd_side": "around"}, "cast": two,
                "beats": [{"on": k1, "do": "forced_smile", "who": "other", "key": True}],
                "symbols": [{"show": "tag", "at": "other", "on": k2, "label": TAGS[a['key']]}]}
    if scene == 'office':
        return {"lines": lines, "role": role, "scene": "office", "cast": two,
                "beats": [{"on": k1, "do": "forced_smile", "who": "other", "key": True}],
                "path": [{"at": "desk", "size": "mid"}, {"on": k2, "at": "door", "size": "mid", "dur": 3.0}]}
    if scene == 'mirror':   # hook only: she meets her own eyes
        return {"lines": lines, "role": role, "scene": "mirror", "cast": {"me": {"preset": me, "start": {"light": 0.4}}},
                "beats": [{"on": k1, "do": "look_up"}, {"on": k2, "do": "reflect_glow", "key": True}]}
    if scene == 'doorway':
        b = [{"on": k1, "do": "forced_smile" if part != 'end1' else "turn_away", "who": "other"}, {"on": k2, "do": "door_close" if part == 'end1' else "light_on", "key": True}]
        return {"lines": lines, "role": role, "scene": "doorway", "cast": two, "beats": b}
    # cafe, split, bench: two faces; the fake one smiles (or looks away at the end), my light comes on
    return {"lines": lines, "role": role, "scene": scene, "cast": two,
            "beats": [{"on": k1, "do": "forced_smile" if part != 'end1' else "turn_away", "who": "other"}, {"on": k2, "do": "light_on", "key": True}]}

for n, hk, ang, music, font, cover, voice, pal, warm, look, SC in REEL:
    H, a = HOOKS[hk], {**ANG[ang], 'key': ang}
    name = f"FK{n:02d}_{hk.lower()}_{ang}"
    P = ROOT / name; P.mkdir(exist_ok=True)
    lines = [{"text": t, "caps": c, "speed": 1.0, "gap": g} for t, c, g in zip(H['l'], H['caps'], (0.3, 0.6))]
    lines += [{"text": t, "caps": c, "speed": 1.0, "gap": 0.45} for t, c in a['mid']]
    lines[-1]["gap"] = 0.8
    lines += [{"text": fill(t, a), "caps": fill(c, a), "speed": sp, "gap": g + 0.1} for t, c, sp, g in END]
    f = {7: 1.07, 8: 0.93}.get(n, 1.0)   # the same voice as another reel: a different pace so the audio differs
    for L in lines: L["speed"] = round(L["speed"] * f, 3)
    script = {"title": f"Fake people get uneasy around you: {hk} {ang}", "voice": voice, "speed": {7: 1.07, 8: 0.93}.get(n, 1.0), "lead": 0.15, "outro": 3.0, "gap": 0.45,
              "series": "boundaries", "music": f"file:pixabay/{music}.mp3", "music_norm": "rms", "music_db": -5, "music_duck": 0.3,
              "sfx_soft": True, "caption_font": font, "reveal": 10, "hook_card": H['card'], "hook_card_t": 1.3,
              "cover": cover, "cover_t": 2.0, "script_method": "classic", "sources": SOURCES, "finish": {"look": look, "calm_from": 11},
              "reel_lab": {"variant": f"FK_fake {hk} {ang}", "hook_type": H['type'], "pillar": "1 personality", "funnel": "describe me", "angle": "superior", "design": "/".join(SC)},
              "lines": lines,
              "post": {"caption": "Fake people can fool a whole room. They can't fool the quiet one who notices everything. 🤍\n\nWhat's the moment you saw right through someone?",
                       "hashtags": ["empath", "fakepeople", "feltsense"]}}
    me, ot = a['me'], a['other']
    w0, w1 = H['w']
    if ang == 'friend': g = [[0, 1], [2, 3, 4], [5, 6]]; m1 = ("happy", "eyes"); m2 = ("pause", "quiet")
    else: g = [[0, 1], [2, 3], [4, 5, 6]]; m1 = ("sweet", "nicest"); m2 = ("drop", "knows")
    shots = [shot(SC[0], g[0], "hook", w0, w1, a, me, ot, 'hook'),
             shot(SC[1], g[1], "feel", m1[0], m1[1], a, me, ot, 'mid1'),
             shot(SC[2], g[2], "fact", m2[0], m2[1], a, me, ot, 'mid2'),
             shot(SC[3], [7, 8, 9, 10], "cost", "eye", "everything", a, me, ot, 'end1'),
             shot(SC[4], [11, 12, 13], "warm", "knows", "power", a, me, ot, 'end2')]
    scenes = {"kit": 3, "direction": "world", "palette": pal, "warm_turn": {"from_line": 11, "to": warm, "over_lines": 2}, "shots": shots}
    (P / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    (P / "scenes.json").write_text(json.dumps(scenes, indent=1, ensure_ascii=False), encoding="utf-8")
    print(name, voice, pal, "/".join(SC))
