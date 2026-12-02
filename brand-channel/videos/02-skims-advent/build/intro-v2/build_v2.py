# Step 2 intro v2: turns timeline_v2.json into the three cue lists the finishing tools read.
#   cues_v2.json   picture moves for editkit/motion.py (punch-ins, shakes, whips, zoom-blur, flashes, glitches)
#   music_v2.json  the music bed plan for editkit/musicbed.py
#   mix_v2.json    SFX placements and levels for editkit/mix.py
# Every time comes from a cut point or a spoken word, so a re-timed voice moves everything with it.
import json, os, re
B = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(os.path.join(B, 'timeline_v2.json')))
KIT = 'D:/cluade-animations/studio/sfx/wyzowl'
norm = lambda w: re.sub(r"[^a-z0-9$']", '', w.lower().replace('\u2019', "'"))
S = {g['id']: g for g in T['segs']}
def cut(i): return S[i]['start']
def W(vo, word, nth=0, default=None):
    k = 0
    for w in T['words'].get(vo, []):
        if norm(w['w']) == norm(word):
            if k == nth: return w['s']
            k += 1
    if default is None: raise KeyError(f'{word} not found in {vo}')
    return default
def CW(cid, word, nth=0):
    k = 0
    for w in S[cid]['words']:
        if norm(w['w']).startswith(norm(word)):
            if k == nth: return w['s']
            k += 1
    raise KeyError(f'{word} not found in clip {cid}')
def line(vo, i): return [l for l in T['lines'] if l['vo'] == vo][i]
HFC = (960, 475); PHC = (660, 540)          # centre of the clip frame / of the phone
cues, sfx = [], []
def fx(**c): cues.append(c)
def sound(id, t, db=0, why=''): sfx.append({'id': id, 't': round(t, 3), 'db': db, 'why': why})

# ---------- cold open: hard cuts, each transition styled ----------
c = cut('v1');  fx(type='zoomblur', t=c, amt=.2);                  sound('reverse-whoosh-short-strong', c, -4, 'TODAY -> calendar: zoom-blur cut')
c = cut('K03'); fx(type='whip', t=c, dir='left');                  sound('whoosh-fast-hard', c, -3, 'whip into Haylo Hayley')
c = cut('K13'); fx(type='whip', t=c, dir='right');                 sound('whoosh-fast-hard', c, -3, 'whip into the TikTok')
sound('notification-message-in-clear', c + .08, -6, 'TikTok notification pop')
c = cut('K02'); fx(type='flash', t=c, dur=.1, a=.85);              sound('swish-hard', c, -4, 'flash into Kiki Chanel'); sound('impact-medium-hard', c, -8, 'flash hit')
c = cut('v2');  fx(type='zoomblur', t=c, amt=.22);                 sound('whoosh-medium-hard', c, -5, 'into the headlines')
c = cut('K16'); fx(type='whip', t=c, dir='left');                  sound('whoosh-fast-hard', c, -3, 'whip into anna oop')
c = cut('v3');  fx(type='glitch', t=c, dur=.3, amp=20); fx(type='flash', t=c, dur=.06, a=.5); sound('digital-glitch-clear', c, -4, 'TMZ card glitch-in')
c = cut('K06'); fx(type='glitch', t=c, dur=.22, amp=14);           sound('digital-glitch-subtle', c, -5, 'glitch into the TMZ clip')
p2 = S['K06']['parts'][1]['at']; fx(type='glitch', t=p2, dur=.12, amp=10); sound('digital-glitch-subtle', p2, -9, 'question -> answer')
c = cut('v4');  sound('whoosh-medium-soft', c, -9, 'into the calmer half: clean cut')

# ---------- cold open: words that hit ----------
t148 = W('v1', '$148', default=W('v1', 'hundred', default=line('v1', 1)['start'] + .1)); fx(type='punch', t=t148, amt=.12, until=line('v1', 2)['start'] - .1, cx=420, cy=470); fx(type='shake', t=t148 + .03, amp=12)
sound('impact-deep-hard', t148, -2, '"$148" hit')
sound('pop-medium-in', line('v1', 2)['start'], -10, '"Twelve days of surprises" lands')
sound('props-box-open', line('v1', 3)['start'] + .15, -8, 'doors open')
ts = CW('K02', 'stupid'); fx(type='punch', t=ts, amt=.13, until=S['K02']['start'] + S['K02']['dur'], cx=HFC[0], cy=HFC[1]); fx(type='shake', t=ts, amp=10)
sound('impact-medium-hard', ts, -6, '"stupid" punch-in')
# headlines slam on "scam", "like", "loudly"
for k, (wd, sid, db) in enumerate([('scam', 'sting-bold-short', -5), ('like', 'impact-heavy-hard', -5), ('loudly', 'impact-heavy-hard', -4)]):
    th = W('v2', wd); fx(type='shake', t=th + .05, amp=16 - k * 2, rot=.5); sound(sid, th + .05, db, f'headline {k + 1} slams'); sound('foley-paper-touch', th + .04, -8, 'paper')
tR = line('v2', 3)['start']
sound('whoosh-medium-soft', tR + .6, -10, 'date line draws'); sound('data-number-land', tR + 1.6, -6, '"8 November" lands')
sound('money-register', W('v2', 'money', default=line('v2', 3)['end'] - .5), -4, 'cash register on the refund')
tc = CW('K16', 'caved'); fx(type='punch', t=tc, amt=.14, until=S['K16']['start'] + S['K16']['dur'], cx=HFC[0], cy=HFC[1]); fx(type='shake', t=tc, amp=14)
sound('impact-heavy-hard', tc, -4, '"caved" punch-in')
th = CW('K06', 'haters'); fx(type='punch', t=th, amt=.12, until=S['K06']['parts'][1]['at'], cx=PHC[0], cy=PHC[1]); sound('impact-medium-hard', th, -6, '"haters" punch-in')
tn = CW('K06', 'worry'); fx(type='punch', t=tn, amt=.06, until=S['K06']['start'] + S['K06']['dur'], cx=PHC[0], cy=PHC[1], **{'in': .25})

# ---------- 0:49 onward: calm, premium; energy back on the punchlines ----------
for k, tr in enumerate([line('v4', 1)['start'], line('v4', 2)['start'], line('v4', 2)['start'] + 1.8, line('v4', 3)['start']]): sound('pop-small-in', tr + .05, -12, f'easy-take row {k + 1}')
sound('impact-medium-soft', line('v4', 4)['start'], -8, '"Case closed."')
tE = line('v5', 0)['start']
sfx.append({'id': 'riser-2s-strong', 't': round(tE - .12, 3), 'db': -6, 'until': round(tE - .14, 3), 'why': 'riser into "Except…", cut dead to silence'})
sound('writing-marker-draw', tE + .1, -14, 'the easy take is crossed out')
for k, i in enumerate([2, 6, 9]): sound('impact-medium-soft', line('v5', i)['start'] + .1, -9, ['brick', 'cloth', 'bag'][k] + ' on its plinth')
for i in (4, 7): sound('data-number-land', line('v5', i)['start'] + .05, -9, 'price lands')
sound('whoosh-medium-soft', line('v5', 9)['start'] + 5.2, -11, 'the actual trash bag slides in')
tN = line('v5', 10)['start']; sound('boom-hit-soft', tN, -6, '"Nobody got a refund."'); fx(type='punch', t=tN, amt=.05, until=line('v5', 11)['end'] + .2, **{'in': .3})
sound('impact-medium-firm', line('v5', 11)['start'], -8, '"Nobody."')
sound('impact-medium-soft', line('v6', 2)['start'], -8, '"≠ the problem"')
for i in range(3): sound('writing-pen-tick', line('v6', 3)['start'] + .4 + i * .3 + .25, -9, 'winner ticked')
sound('boom-hit-soft', line('v6', 4)['start'], -9, 'Skims alone in the light')
for i in range(4): sound(f'tone-step-{i + 1}', line('v7', i + 1)['start'], -12, f'plan step {i + 1}')

json.dump({'fps': 30, 'cues': sorted(cues, key=lambda c: c['t'])}, open(os.path.join(B, 'cues_v2.json'), 'w'), indent=1)
music = {'duration': T['duration'], 'bpm': 96, 'sections': [
    {'style': 'tense', 'start': 0, 'end': round(tE - .14, 3), 'fade_in': .05},
    {'style': 'soft', 'start': round(line('v5', 2)['start'] - .4, 3), 'end': T['duration'], 'fade_in': 2.5, 'fade_out': 2.0, 'gain': .55}]}
json.dump(music, open(os.path.join(B, 'music_v2.json'), 'w'), indent=1)
mix = {'dialogue': 'stems/dialogue.wav', 'music': 'stems/music.wav', 'out': 'stems/mix.wav', 'duration': T['duration'], 'lufs': -15, 'tp': -1.5,
       'music_db': -10, 'duck_db': 5, 'kit': KIT, 'sfx': sorted(sfx, key=lambda s: s['t'])}
json.dump(mix, open(os.path.join(B, 'mix_v2.json'), 'w'), indent=1)
print(len(cues), 'picture cues,', len(sfx), 'sounds; "Except…" at', round(tE, 2))
