# Step 2 intro v2: turns timeline_v3.json into the three cue lists the finishing tools read.
#   cues_v3.json   picture moves for editkit/motion.py (punch-ins, shakes, whips, zoom-blur, flashes, glitches)
#   music_v3.json  the music bed plan for editkit/musicbed.py
#   mix_v3.json    SFX placements and levels for editkit/mix.py
# Every time comes from a cut point or a spoken word, so a re-timed voice moves everything with it.
import json, os, re
B = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(os.path.join(B, 'timeline_v3.json')))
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
# v3 opening: the TODAY statement plays clean (no music), a riser lands on the first headline, then the score hits hard
FFC = (960, 512); HL_T = [0, 1.15, 2.3, 3.45]; HL_WALL = 4.55
tw = CW('K08a', 'wrong'); fx(type='punch', t=tw, amt=.07, until=cut('hl') - .02, cx=FFC[0], cy=FFC[1], **{'in': .35})
c = cut('hl'); sfx.append({'id': 'riser-2s-strong', 't': round(c, 3), 'db': -11, 'why': 'riser under "…wrong reasons" into the first headline'})
fx(type='flash', t=c, dur=.12, a=.9); sound('cinematic-drum-massive', c, -2, 'score + first headline hit together')
for i, h in enumerate(HL_T):
    th = c + h; fx(type='shake', t=th + .02, amp=18 - i * 2, rot=.6)
    if i: sound('whoosh-fast-hard', th - .02, -9, f'headline {i + 1} flies in'); sound('cinematic-drum-big', th, -5, f'headline {i + 1} drum')
    sound('impact-heavy-hard', th, -7, f'headline {i + 1} lands'); sound('foley-paper-touch', th + .03, -10, 'paper')
    sound('writing-marker-draw', th + .3, -16, f'headline {i + 1} key words underlined')
tW = c + HL_WALL; sound('whoosh-medium-hard', tW - .05, -8, 'headlines line up'); sound('boom-drop-medium', tW + .4, -5, 'four outlets, one story')
fx(type='punch', t=tW + .4, amt=.05, until=cut('v1') - .05, **{'in': .5})
c = cut('v1');  fx(type='zoomblur', t=c, amt=.2);                  sound('reverse-whoosh-short-strong', c, -4, 'headlines -> calendar: zoom-blur cut')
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
for k, (wd, sid, db) in enumerate([('scam', 'sting-bold-short', -8), ('like', 'impact-heavy-hard', -8), ('loudly', 'impact-heavy-hard', -7)]):
    th = W('v2', wd); fx(type='shake', t=th + .05, amp=16 - k * 2, rot=.5); sound(sid, th + .05, db, f'headline {k + 1} slams'); sound('foley-paper-touch', th + .04, -8, 'paper')
tR = line('v2', 3)['start']
sound('whoosh-medium-soft', tR + .6, -10, 'date line draws'); sound('data-number-land', tR + 1.6, -6, '"8 November" lands')
sound('money-register', W('v2', 'money', default=line('v2', 3)['end'] - .5), -4, 'cash register on the refund')
tc = CW('K16', 'caved'); fx(type='punch', t=tc, amt=.14, until=CW('K16', 'after') - .1, cx=HFC[0], cy=HFC[1]); fx(type='shake', t=tc, amp=14)
t60 = CW('K16', '60'); fx(type='punch', t=t60, amt=.1, until=S['K16']['start'] + S['K16']['dur'], cx=HFC[0] + 300, cy=HFC[1] + 200); fx(type='shake', t=t60, amp=10)
sound('impact-deep-hard', t60, -5, '"60 million" lands'); sound('data-number-land', t60 + .85, -8, 'counter stops at 60,000,000')
sound('impact-heavy-hard', tc, -4, '"caved" punch-in')
th = CW('K06', 'haters'); fx(type='punch', t=th, amt=.12, until=S['K06']['parts'][1]['at'], cx=PHC[0], cy=PHC[1]); sound('impact-medium-hard', th, -6, '"haters" punch-in')
tn = CW('K06', 'worry'); fx(type='punch', t=tn, amt=.06, until=S['K06']['start'] + S['K06']['dur'], cx=PHC[0], cy=PHC[1], **{'in': .25})

# ---------- 0:49 onward: calm, premium; energy back on the punchlines ----------
for k, tr in enumerate([line('v4', 1)['start'], line('v4', 2)['start'], line('v4', 2)['start'] + 1.8, line('v4', 3)['start']]): sound('pop-small-in', tr + .05, -12, f'easy-take row {k + 1}')
# owner's note 1:00.8: cartoon tag. The hair tie drops and bounces, the tag swings in, the price is stamped on "charged"
tT = line('v4', 2)['start'] - .2; sound('pop-large-bubble', tT + .35, -9, 'hair tie bounces'); sound('whoosh-medium-soft', tT + .1, -13, 'tag swings in')
tSt = W('v4', 'charged', default=line('v4', 2)['start'] + 1.8); sound('click-rocker-firm', tSt, -6, 'price gun stamps $148'); sound('impact-medium-hard', tSt, -11, 'stamp weight')
tFl = W('v4', 'flop', default=line('v4', 3)['end'] - .3); sound('whoosh-medium-soft', line('v4', 3)['start'], -13, 'chart draws'); sound('swish-hard', tFl - .05, -9, 'line crashes'); sound('impact-medium-soft', tFl + .45, -9, '"Flop" lands')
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

json.dump({'fps': 30, 'cues': sorted(cues, key=lambda c: c['t'])}, open(os.path.join(B, 'cues_v3.json'), 'w'), indent=1)
music = {'duration': T['duration'], 'bpm': 96, 'sections': [
    {'style': 'tense', 'start': cut('hl'), 'end': round(tE - .14, 3), 'fade_in': .02},   # v3: silent under the statement, hard in on the headlines
    # owner's note 1:21: playful pizzicato under the plinths, cut dead before "Nobody got a refund.", then the soft pad
    {'style': 'pluck', 'start': round(line('v5', 2)['start'] - .4, 3), 'end': round(line('v5', 10)['start'] - .12, 3), 'fade_in': .3, 'gain': .5},
    {'style': 'soft', 'start': round(line('v5', 10)['start'] + .6, 3), 'end': T['duration'], 'fade_in': 2.5, 'fade_out': 2.0, 'gain': .55}]}
json.dump(music, open(os.path.join(B, 'music_v3.json'), 'w'), indent=1)
mix = {'dialogue': 'stems/dialogue.wav', 'music': 'stems/music.wav', 'out': 'stems/mix.wav', 'duration': T['duration'], 'lufs': -15, 'tp': -1.5,
       'music_db': -10, 'duck_db': 5, 'kit': KIT, 'music_gain': [[cut('hl'), cut('v1') + .3, 6]],   # v3: the score carries the montage (no voice there)
       'sfx': sorted(sfx, key=lambda s: s['t'])}
json.dump(mix, open(os.path.join(B, 'mix_v3.json'), 'w'), indent=1)
print(len(cues), 'picture cues,', len(sfx), 'sounds; "Except…" at', round(tE, 2))

# ---------- element list for the preview player's review panel (every element with its time range) ----------
def blk(vo): return S[vo]['start'], S[vo]['start'] + S[vo]['dur']
def L0(vo, i): return line(vo, i)['start']
def L1(vo, i): return line(vo, i)['end']
els = []
def el(id, t0, t1, kind, section, label, detail=''): els.append({'id': id, 't0': round(t0, 3), 't1': round(max(t1, t0 + .2), 3), 'kind': kind, 'section': section, 'label': label, 'detail': detail})
SECT = [('Statement (TODAY)', 0, cut('hl')), ('Headline montage', cut('hl'), cut('v1')), ('Cold open', cut('v1'), S['v4']['start']), ('The easy take', *blk('v4')), ('Except… the plinths', *blk('v5')), ('Hear me out', *blk('v6')), ('The plan', *blk('v7'))]
def sec_of(t): return next((n for n, a, b in SECT if a <= t < b), SECT[-1][0])
for n, a, b in SECT: el('sec-' + n.split()[0].lower(), a, b, 'section', n, n)
for g in T['segs']:
    s0, s1 = g['start'], g['start'] + g['dur']; sec = sec_of(s0)
    if g['kind'] == 'clip':
        el('clip-' + g['id'], s0, s1, 'clip', sec, g['credit'].split(' on ')[0] + ' clip', ' + '.join(f"{p['file']} {p['in']:.2f}-{p['out']:.2f}" for p in g['parts']) + f" · {g.get('grade', 'base')} grade")
        for k, q in enumerate(g.get('qwords', [])):
            if q: el(f"cap-{g['id']}-{k}", s0 + q[0]['t'], s1, 'caption', sec, '“' + ' '.join(w['w'] for w in q) + '”', 'pops word by word; orange: ' + ', '.join(w['w'] for w in q if w['hi']))
    elif g['kind'] == 'montage':
        el('montage-' + g['id'], s0, s1, 'clip', sec, 'Headline montage (real headlines, TODAY broadcast)', '4 cards slam in, then line up')
        for i, (h, lab) in enumerate(zip(HL_T, ['TODAY: “Skims Offers Refunds After Facing Backlash for $148…”', 'Page Six: “…fury over ‘scam’ $148 advent calendar…”',
                                                'The New York Times: “For $150, an Advent Calendar Full of Hair Ties, Pins and ‘Junk’”', 'Bloomberg: “Skims Pulls $148 Advent Calendar Over Customer Complaints”'])):
            el(f'hl-{i + 1}', s0 + h, s1, 'text', sec, f'Headline {i + 1}: ' + lab, 'orange underline on the key words')
        el('hl-wall', s0 + HL_WALL, s1, 'text', sec, 'All four headlines line up', 'source tag: Headlines as shown on TODAY, November 2026')
    else:
        el('vo-' + g['id'], s0, s1, 'vo', sec, f"Narration {g['id']}", f"{len([l for l in T['lines'] if l['vo'] == g['id']])} lines")
for i, l in enumerate(T['lines']): el(f"line-{l['vo']}-{i}", l['start'], l['end'], 'vo', sec_of(l['start']), l['text'])
TX = [  # on-screen text in the animation (from _scenes.js), timed from narration lines
 ('v1', L0('v1', 0) + .3, L0('v1', 3), 'Skims accessories advent calendar, 2026'), ('v1', t148, L0('v1', 3), '$148 (slams in)'),
 ('v1', L0('v1', 2), L0('v1', 3), 'Twelve days of “surprises.”'), ('v1', L0('v1', 3), blk('v1')[1], 'Then people opened it.'),
 ('v2', W('v2', 'scam'), tR, 'Headline: Page Six “Scam”'), ('v2', W('v2', 'like'), tR, 'Headline: Daily Beast “Humiliating backlash”'), ('v2', W('v2', 'loudly'), tR, 'Headline: Cheat Sheet “Skams”'),
 ('v2', tR, blk('v2')[1], 'Date line 29 Oct → 8 Nov, “about ten days”'), ('v2', tR + 2.8, blk('v2')[1], 'Full refund or store credit, offered to every buyer.'),
 ('v3', *blk('v3'), 'TMZ card: Emma Grede, Skims co-founder'),
 ('v3', t60, S['K16']['start'] + S['K16']['dur'], 'Counter: 60,000,000 views of pure roasting. (same line as the caption, right side)'),
 ('v4', L0('v4', 0), blk('v4')[1], 'The easy take (list)'), ('v4', L0('v4', 4), blk('v4')[1], 'Case closed.'),
 ('v5', L0('v5', 0), L0('v5', 2), 'Except… / be so for real.'), ('v5', L0('v5', 2), L0('v5', 6), 'Plinth 1: Supreme brick $30, Sold out'),
 ('v5', L0('v5', 6), L0('v5', 9), 'Plinth 2: Apple cloth $19, Sold out'), ('v5', L0('v5', 9), L0('v5', 10), 'Plinth 3: Balenciaga $1,790 + actual trash bag'),
 ('v5', L0('v5', 10), blk('v5')[1], 'Nobody got a refund. / Nobody.'),
 ('v6', L0('v6', 0), blk('v6')[1], 'Hear me out. Big name + High price + Simple product ≠ the problem'), ('v6', L0('v6', 4), blk('v6')[1], 'Skims alone in the light: Something else went wrong.'),
 ('v7', L0('v7', 0), blk('v7')[1], 'Here’s the plan (4 steps)')]
for k, (vo, a, b, lab) in enumerate(TX): el(f'text-{k}', a, b, 'text', sec_of(a), lab)
for k, s in enumerate(sorted(sfx, key=lambda s: s['t'])): el(f'sfx-{k}', s['t'], s['t'] + .5, 'sfx', sec_of(s['t']), s['id'], f"{s['why']} · {s['db']:+} dB")
for k, c in enumerate(sorted(cues, key=lambda c: c['t'])):
    d = c.get('until', c['t'] + c.get('dur', .3)) - (c.get('dur', .12) if c['type'] in ('whip', 'zoomblur') else 0)
    el(f'fx-{k}', c['t'] - (c.get('dur', .12) if c['type'] in ('whip', 'zoomblur') else 0), max(d, c['t'] + .25), 'fx', sec_of(c['t']), c['type'] + (f" {int(c['amt'] * 100)}%" if 'amt' in c and c['type'] == 'punch' else ''), json.dumps({k2: v for k2, v in c.items() if k2 not in ('type', 't')}))
for k, m in enumerate(music['sections']): el(f'music-{k}', m['start'], m['end'], 'music', sec_of(m['start']), f"Music: {m['style']} bed (original, synthesised)", f"fade in {m.get('fade_in', 0)} s" + (f", fade out {m['fade_out']} s" if m.get('fade_out') else ', hard stop'))
for g in T['segs']:
    if g['kind'] == 'clip': el('grade-' + g['id'], g['start'], g['start'] + g['dur'], 'grade', sec_of(g['start']), f"{g.get('grade', 'base')} grade + grain", g['credit'])
els.sort(key=lambda e: (e['t0'], e['kind'] != 'section'))
json.dump({'version': 'v3', 'duration': T['duration'], 'elements': els}, open(os.path.join(B, 'elements_v3.json'), 'w'), indent=1)
print(len(els), 'elements')
