"""Write MW01-MW20 (mirror reels, 2026-12-22 and 2026-12-24) from TOP20_remakes/research/topics30.json. Words are the approved ones, untouched.
  python build.py                 write the reels that have no folder yet
  python build.py MW01 MW05 ...   (re)write these ones"""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
_t = json.loads((ROOT / 'TOP20_remakes/research/topics30.json').read_text(encoding='utf8'))
TOPICS = {t['id']: t for t in (_t if isinstance(_t, list) else _t['topics'])}

def caps_of(text):
    chunks, cur = [], []
    for w in text.split():
        cur.append(('*' if '*' in w[:2] else '') + w.replace('*', '').upper())
        if len(cur) == 4 or (w[-1] in '.,?!' and len(cur) >= 2):
            chunks.append(' '.join(cur)); cur = []
    if cur:
        if chunks and len(cur) == 1 and len(chunks[-1].split()) < 4: chunks[-1] += ' ' + cur[0]
        else: chunks.append(' '.join(cur))
    return ' | '.join(chunks)

def line(i, n, rev, text):
    vol = None
    if i == 0: sp, gap = 1.0, .4
    elif i >= n - 2: sp, gap, vol = .86, .6, .9
    elif i == rev: sp, gap = .9, .45
    elif i == rev - 1: sp, gap = .95, .75
    elif i < rev - 1: sp, gap = 1.03, .3
    else: sp, gap = .97, .35
    d = {'text': text.replace('*', ''), 'caps': caps_of(text), 'speed': round(sp * .95, 3), 'gap': gap}
    if vol: d['vol'] = vol
    return d

def b(on, do, who=None, **k):
    d = {'on': on, 'do': do}
    if who: d['who'] = who
    return {**d, **k}
K = {'key': True}
wide = {'at': 'scene', 'size': 'wide'}
def push(on, at='scene', size='mid', **k): return [wide, {'on': on, 'at': at, 'size': size, 'dur': 3.2, **k}]
FRIENDS = {'f1': {'preset': 'man', 'mood': 'happy'}, 'f2': {'preset': 'woman', 'mood': 'happy'}, 'f3': {'preset': 'bearded', 'mood': 'happy'}}
BOB = {'preset': 'bob', 'scarfColor': 'scarf', 'scarfDark': 'scarfDark'}   # M03's heroine wears the brand-red scarf
GIRLCHILD = {'preset': 'child', 'hair': 'long', 'beanie': False, 'scarfColor': 'scarf', 'scarfDark': 'scarfDark'}

REELS = {
 'M03': dict(slug='never_mind_person', palette='sage', to='peach', look='validation', card='NEVER *MIND', cover='The Never *Mind Person', shots=[
  dict(lines=[0], role='hook', scene='supper', cast={'me': {**BOB, 'mood': 'happy'}, **FRIENDS}, start={'story': 0.12},
       beats=[b('story', 'story_open'), b('never', 'story_fold', **K)], path=push('says')),
  dict(lines=[1, 2], role='feel', scene='supper', cast={'me': BOB, **FRIENDS}, start={'story': 1},
       beats=[b('phone', 'phones', **K), b('second', 'look_down', 'me'), b('listening', 'story_dim')], path=push('phone')),
  dict(lines=[3, 4], role='cost', scene='keep', cast={'me': BOB}, start={'story': 1, 'sdim': 0.6},
       beats=[b('shrink', 'story_fold'), b('Anyway', 'tuck_story'), b('smiling', 'forced_smile', **K)], path=push('everyone')),
  dict(lines=[5, 6], role='feel', scene='ride', options={'kind': 'bus'}, cast={'me': {**BOB, 'mood': 'tired'}}, start={'story': 0.2},
       beats=[b('important', 'story_open', **K), b('carried', 'day_passes'), b('waiting', 'look_down')], path=push('carried')),
  dict(lines=[7], role='fact', scene='talkover', cast={'sp': {'preset': 'child', 'beanie': False, 'scarfColor': 'scarf', 'scarfDark': 'scarfDark'}, 'l': 'man', 'r': 'woman'}, start={'speak': 0},
       beats=[b('born', 'speak'), b('interrupted', 'talk_over', **K), b('normal', 'sad', 'sp')], path=push('interrupted')),
  dict(lines=[8, 9], role='help', scene='keep', options={'crowd': 4}, cast={'me': BOB}, start={'story': 0.6, 'sdim': 0.4},
       beats=[b('sentences', 'story_fold'), b('boring', 'story_open', **K), b('wrong', 'look_up')], path=push('boring')),
  dict(lines=[10, 11], role='warm', scene='supper', transition='sheet', transition_from='bottom', cast={'me': BOB, **FRIENDS}, start={'story': 0.12, 'phones': 1},
       beats=[b('down', 'phones_away'), b('tell', 'story_open', **K), b('welcome', 'smile', 'me'), b('found', 'pop_in', 'f2'), b('people', 'pop_in', 'f3')], path=push('tell'))],
  design='''# MW03 The Never Mind Person
- **Setting:** one long supper table at night (window, hanging lamp). It opens the reel, loses the room, and comes back at the end.
- **Character:** the bob-haired one in the red scarf. Friends: man, bun, beard. Younger version: same coat, no hat.
- **Key prop:** her story, a small glowing pop-up card with a moon, a hill and a boat. It opens on "story", folds on "never mind", goes dim when the phones light, is tucked inside her coat, rides the bus in her lap all day, and opens fully again for the right person.
- **Shots (7):** supper · supper with phones · close, folding it away · bus window, the day passing · small her between two adults whose bubbles cover hers (reveal) · the crowd turned away, the story still opens · supper again, phone down, her people come in.
- **Palette:** sage, with the red scarf as accent. **Warm turn:** to peach from line 9 ("You were never boring"), complete by the last shot, which rises in like a sheet of paper.
'''),
 'M04': dict(slug='brave_for_everyone_else', palette='ink', to='rose', look='pain', card='BRAVE FOR | EVERYONE *ELSE', cover='Only Brave for *Others', shots=[
  dict(lines=[0], role='hook', scene='shield', cast={'me': 'girl', 'other': {'preset': 'bob', 'mood': 'sad'}},
       beats=[b('brave', 'shield_up', **K), b('other', 'darts_stick')], path=push('brave')),
  dict(lines=[1, 2], role='feel', scene='supper', options={'set': 'restaurant'}, cast={'me': 'girl', 'f1': 'bob', 'w': 'man'},
       beats=[b('wrong', 'wrong_theirs'), b('calling', 'wave', **K), b('waiter', 'pop_in', 'w'), b('wrong', 'wrong_mine', nth=2), b('own', 'exit_right', 'w')], path=push('own')),
  dict(lines=[3, 4], role='feel', scene='talkover', options={'hand': 'l'}, cast={'sp': 'bob', 'l': 'girl', 'r': 'man'}, start={'over': 1},
       beats=[b('let', 'hush', **K), b('finish', 'smile', 'sp')], path=push('stop')),
  dict(lines=[5], role='cost', scene='talkover', cast={'sp': 'girl', 'l': 'man', 'r': 'woman'},
       beats=[b('talk', 'talk_over', **K), b('laughs', 'forced_smile', 'sp')], path=push('talk')),
  dict(lines=[6], role='fact', scene='kidhome', cast={'me': GIRLCHILD, 'other': {'preset': 'woman', 'mood': 'tired'}},
       beats=[b('hurt', 'look_down', 'me'), b('trouble', 'door_shut', **K)], palette='ink', capY=1560, path=[wide]),
  dict(lines=[7, 8], role='cost', scene='shield', cast={'me': 'girl', 'other': 'bob', 'f2': 'man'}, start={'sup': 1},
       beats=[b('call', 'darts_stick'), b('deal', 'scar', 'me', **K)], path=push('call')),
  dict(lines=[9, 10], role='help', scene='portrait', options={'night': True}, cast={'me': {'preset': 'girl', 'start': {'light': 0.25}}},
       beats=[b('courage', 'light_bright', 'me', **K), b('giving', 'thread_out')], path=push('courage')),
  dict(lines=[11, 12], role='warm', scene='shield', transition='sheet', transition_from='bottom', cast={'me': 'girl', 'other': 'bob', 'f2': 'man', 'f3': 'woman'}, start={'sup': 1, 'stick': 3},
       beats=[b('still', 'shield_both', **K), b('welcome', 'smile', 'me'), b('found', 'pop_in', 'f2'), b('people', 'pop_in', 'f3')], path=[wide, {'on': 'still', 'at': 'scene', 'size': 'mid', 'dur': 3.2}, {'on': 'found', 'at': 'scene', 'size': 'wide', 'dur': 3}])],
  design='''# MW04 The Empath Who's Only Brave for Others
- **Setting:** a plain dark wall with small paper darts falling, then a restaurant table, a talking circle, a childhood doorway.
- **Character:** the long-haired heroine in the red scarf (as in The Self-Sabotaging Empath). Friend: bob. Child version: same long hair.
- **Key prop:** a round red felt shield with a cream heart. It goes up over her friend on "brave" while the darts stick, unnoticed, in her own coat.
- **Shots (8):** shield over the friend · restaurant: friend's burnt plate, arm up, waiter; then her own, eaten quietly · she clears the loud bubbles for a friend · the same bubbles cover hers and she smiles · small her at a kitchen door that closes (reveal) · shield again, darts and a scar on her · portrait, her light comes up · the shield widens over both, darts stop, two more people step in.
- **Palette:** ink, with shield and scarf red as the only accent. **Warm turn:** to rose from line 9 ("Your courage was never missing"), complete by the last shot.
''')}

SC = {'scarfColor': 'scarf', 'scarfDark': 'scarfDark'}
CHILD = {'preset': 'child', 'beanie': False, 'hair': 'bun', **SC}      # the eldest daughter, small
ELDEST = {'preset': 'woman', 'collar': False, 'scarf': True, **SC}     # the same bun and scarf, grown
GLASSES = {'preset': 'girl', 'glasses': True}
PIC = {'f1': {'preset': 'man', 'mood': 'happy'}, 'f2': {'preset': 'woman', 'mood': 'happy'}, 'f3': {'preset': 'bearded', 'mood': 'happy'}}
FACES = ['man', 'woman', 'bearded']
QUIET = {'preset': 'man', 'scarf': True, **SC}
LOUD = {'preset': 'girl', 'scarfColor': 'leaf3', 'scarfDark': 'leaf2'}
SHEET = dict(transition='sheet', transition_from='bottom')
def S(lines, role, scene, cast, beats, path=None, **k):
    return dict(lines=lines, role=role, scene=scene, cast=cast, beats=beats, path=path or [wide], **k)

REELS.update({
 'M01': dict(slug='text_me_when_home', palette='midnight', to='amber', look='validation', turn=8, card="TEXT ME WHEN | YOU'RE *HOME", cover="Text Me When You're *Home", shots=[
  S([0], 'hook', 'doorway', {'me': 'girl', 'other': 'bob'}, [b('text', 'smile', 'me'), b('home', 'exit_right', 'other', **K)], push('text')),
  S([1, 2], 'feel', 'facade', {'me': 'girl'}, [b('waits', 'others_dark', **K), b('worry', 'look_down', 'me'), b('big', 'light_bright', 'me')], push('waits')),
  S([3], 'feel', 'supper', {'me': 'girl', 'f1': 'bob', 'f2': 'man', 'f3': 'woman'}, [b('Did', 'serve', **K), b('saved', 'smile', 'me')], push('Did'), start={'serve': 0}),
  S([4], 'cost', 'bed', {'me': 'girl'}, [b('name', 'phone_glow', **K), b('up', 'smile', 'me')], push('awake'), options={'phone': True}),
  S([5], 'fact', 'kidkitchen', {'me': GIRLCHILD, 'p': 'woman'}, [b('Love', 'look_down', 'me'), b('learned', 'fruit', **K), b('show', 'smile', 'me')], push('learned')),
  S([6, 7], 'cost', 'doorway', {'me': 'girl', 'other': 'man'}, [b('safe', 'exit_right', 'other', **K), b('wonder', 'look_down', 'me')], push('maybe')),
  S([8, 9], 'help', 'frontdoor', {'other': 'bob'}, [b('unlock', 'unlock', **K), b('love', 'text_sent'), b('awake', 'smile', 'other')], push('unlock')),
  S([10], 'warm', 'facade', {'me': 'girl'}, [b('welcome', 'windows_lit', **K), b('found', 'phone_glow'), b('people', 'smile', 'me')], [wide, {'on': 'found', 'at': 'scene', 'size': 'mid', 'dur': 3.2}], start={'dark': 1}, **SHEET)],
  design="""# MW01 The One Who Says Text Me When You're Home
- **Setting:** night. Her one lit window in a dark apartment house, seen from outside, then her bed, then other people's front doors.
- **Character:** the long-haired heroine in the red scarf; the friend with the bob. Small her has the same hair.
- **Key props:** the lit window, the phone, and a plate of cut fruit that a silent grown-up slides across the counter (love shown, not said).
- **Shots (8):** friend leaves · every window goes dark but hers · supper, food for everyone · in bed, the phone lights · the cut fruit (reveal) · another friend leaves, she wonders · the friend's door opens on warm light · every window lights with someone waiting up too.
- **Palette:** midnight. **Warm turn:** amber, from "every time they unlock the door" (line 8); the last page rises in like a sheet of paper.
"""),
 'M02': dict(slug='same_house_sibling', palette='teal', to='amber', look='pain', turn=9, card='THE SAME | *HOUSE', cover='The Only One Who Knows That *House', shots=[
  S([0], 'hook', 'stairs', {'me': GIRLCHILD, 'other': 'boy'}, [b('sounded', 'noise', **K), b('sibling', 'look_down', 'me')], push('sounded'), start={'noise': 0.25}),
  S([1, 2], 'feel', 'tworooms', {'me': 'boy', 'other': GIRLCHILD}, [b('footsteps', 'footsteps'), b('TV', 'tv_up', **K), b('listened', 'listen')], push('One')),
  S([3, 4], 'feel', 'split', {'me': 'man', 'other': 'girl'}, [b('funny', 'laugh', 'me', **K), b('careful', 'look_down', 'other'), b('look', 'look_up', 'other')]),
  S([5, 6], 'fact', 'supper', {'me': 'girl', 'f1': 'man'}, [b('argue', 'lean_in', 'f1'), b('never', 'look_down', 'me'), b('aloud', 'reveal_centre', **K)], push('never'), options={'centre': 'house'}),
  S([7, 8], 'cost', 'stairs', {'me': GIRLCHILD, 'other': 'boy'}, [b('small', 'pop_in', 'other', **K), b('too', 'thread_draw')], push('small'), start={'noise': 0.5}),
  S([9, 10], 'help', 'shadow', {'other': 'man', 'me': 'girl'}, [b('there', 'shadow_child'), b('witness', 'shadow_hold', **K)]),
  S([11], 'warm', 'stairs', {'me': 'girl', 'other': 'man'}, [b('welcome', 'house_warm', **K), b('found', 'thread_draw'), b('people', 'smile', 'me')], push('found'), options={'quiet': True}, **SHEET)],
  design="""# MW02 The Only One Who Knows That House
- **Setting:** one house. Its staircase opens the reel, returns in the middle, and closes it.
- **Characters:** a sister (long hair, red scarf) and a brother, as children and grown. Same hair at both ages, so the viewer knows them.
- **Key props:** the lit door at the foot of the stairs with two arguing shadows; a dollhouse cut open (TV up on one side, an ear to the door on the other); a dark little paper house under a cloth in the middle of the grown-up supper table: the thing nobody mentions.
- **Shots (7):** stairs · two rooms · grown: the funny one and the careful one · supper, the cloth lifts off the house (reveal) · stairs, he was there too, a thread joins them · his shadow is a small boy and hers bends to it · stairs, grown, quiet, warm door.
- **Palette:** teal. **Warm turn:** amber from "They were there" (line 9). No parent is shown as a villain, only shadows.
"""),
 'M05': dict(slug='eldest_daughter', palette='olive', to='amber', look='pain', turn=9, card='THE ELDEST | *DAUGHTER', cover='The Eldest *Daughter', shots=[
  S([0], 'hook', 'grownshadow', {'me': CHILD}, [b('adult', 'shadow_up', **K), b('daughter', 'look_down', 'me')], push('adult')),
  S([1, 2], 'feel', 'memory', {'me': CHILD, 'other': 'elder'}, [b('somebody', 'sad', 'me')], symbols=[{'show': 'tag', 'on': 'mature', 'label': 'SO MATURE', 'at': 'top'}, {'show': 'tag', 'on': 'never', 'cross': True, 'at': 'top'}], palette='olive', capY=1560),
  S([3], 'feel', 'kidkitchen', {'me': CHILD, 'f1': 'boy', 'f2': 'child'}, [b('lunches', 'lunches', **K), b('shoes', 'shoes'), b('quiet', 'look_down', 'me')], capY=1570),
  S([4], 'cost', 'kidkitchen', {'me': CHILD}, [b('mood', 'look_up', 'me'), b('reach', 'reach', **K)], push('before'), start={'lunch': 1, 'shoes': 1}),
  S([5, 6], 'feel', 'supper', {'me': ELDEST, 'f1': 'man', 'f2': 'bob', 'f3': 'bearded'}, [b('counts', 'count', **K), b('rests', 'look_down', 'me')], push('counts'), options={'set': 'party', 'centre': 'cake'}),
  S([7, 8], 'fact', 'shift', {'me': ELDEST}, [b('over', 'light_dim', 'me', **K), b('fine', 'forced_smile', 'me')], push('nobody')),
  S([9, 10], 'help', 'grownshadow', {'me': ELDEST, 'kid': CHILD}, [b('also', 'shadow_up', **K), b('child', 'shadow_light')], push('also'), options={'mode': 'child'}),
  S([11, 12], 'warm', 'shift', {'me': ELDEST, 'kid': CHILD}, [b('put', 'list_down', **K), b('welcome', 'clock_stop'), b('found', 'pop_in', 'kid'), b('people', 'smile', 'me')], push('put'), **SHEET)],
  design="""# MW05 The Eldest Daughter
- **Setting:** a kitchen seen from a child's height, a birthday table, and an armchair under a clock that never stops.
- **Character:** the bun and the red scarf, at two ages. The child already wears the grown-up's hair.
- **Key props:** her shadow (a small girl throws a grown woman's shadow; at the turn the grown woman throws a child's), three lunchboxes, three pairs of shoes, the shelf she can't reach, and one long to-do list.
- **Shots (8):** child with an adult's shadow · "SO MATURE" tag, crossed out · lunches and shoes · the top shelf · birthday, a light over every head as she counts · armchair, list, running clock (reveal) · her shadow becomes the child · the list goes down, the clock stops, the child stands beside her.
- **Palette:** olive. **Warm turn:** amber from "You were a wonderful second mother" (line 9).
"""),
 'M06': dict(slug='are_you_mad_at_me', palette='slate', to='peach', look='fear', turn=9, card='ARE YOU MAD | AT *ME?', cover='Are You Mad at *Me?', shots=[
  S([0], 'hook', 'ride', {'me': 'girl', 'other': 'man'}, [b('mad', 'look_up', 'me', **K), b('rarely', 'look_down', 'me')], push('mad'), options={'kind': 'car'}),
  S([1, 2], 'feel', 'mobile', {'me': 'girl'}, [b('short', 'sign1'), b('quiet', 'sign2'), b('door', 'sign3'), b('replaying', 'replay', **K)], push('already')),
  S([3, 4], 'cost', 'forecast', {'me': GIRLCHILD, 'other': 'man'}, [b('listening', 'look_up', 'me'), b('change', 'storm_in', **K)], push('Once')),
  S([5], 'feel', 'weatherfaces', {'me': 'girl', 'f1': 'woman', 'f2': 'man', 'f3': 'bearded'}, [b('check', 'weather1'), b('weather', 'weather2'), b('face', 'weather3', **K)]),
  S([6], 'fact', 'weatherfaces', {'me': 'girl', 'f1': 'woman', 'f2': 'man', 'f3': 'bearded'}, [b('safe', 'umbrella_down', **K), b('relax', 'eyes_close', 'me')], [{'at': 'scene', 'size': 'mid'}], start={'wx1': 1, 'wx2': 1, 'wx3': 1}),
  S([7, 8], 'cost', 'portrait', {'me': {'preset': 'girl', 'start': {'light': 0.4}}}, [b('swallowed', 'look_down', 'me'), b('embarrassed', 'blush', 'me', **K)], push('embarrassed'), options={'night': True}),
  S([9], 'help', 'umbrella', {'me': 'girl'}, [b('early', 'shelter_me', **K), b('storm', 'ease_all')]),
  S([10, 11], 'warm', 'ride', {'me': 'girl', 'other': 'man'}, [b('right', 'rain_stops'), b('answer', 'turn_away', 'other', **K), b('welcome', 'smile', 'other'), b('found', 'smile', 'me')], push('answer'), options={'kind': 'car'}, **SHEET)],
  design="""# MW06 The One Who Asks, Are You Mad at Me?
- **Setting:** a small paper car in the rain. Weather is the language of the whole reel.
- **Character:** the long-haired heroine in the red scarf, and a driver who only seems angry.
- **Key props:** three paper signs hanging like a baby's mobile (a two-letter reply, a car, a shut door); a round window showing a grown-up's sky; a tiny weather over each face; the umbrella she carries indoors.
- **Shots (8):** quiet car ride · the three signs, her words looping overhead · child with a weather vane, sun to storm · checking three faces · the umbrella comes down on "safe" (reveal) · close, embarrassed · alone under her umbrella, early · the rain stops and the driver turns round to answer.
- **Palette:** slate. **Warm turn:** peach from "You were never needy" (line 9).
"""),
 'M07': dict(slug='last_chance_empath', palette='dusk', to='rose', look='pain', turn=9, card='ONE MORE | LAST *CHANCE', cover='The Last-Chance *Empath', shots=[
  S([0], 'hook', 'hourglass', {'me': 'girl', 'other': 'man'}, [b('last', 'turn_glass', **K)], push('last')),
  S([1, 2], 'feel', 'doorway', {'me': 'girl', 'other': 'man'}, [b('last', 'door_close', **K), b('sorry', 'door_open'), b('voice', 'look_up', 'me')]),
  S([3, 4], 'feel', 'bouquets', {'me': 'girl', 'other': {'preset': 'man', 'mood': 'sad'}}, [b('hopeful', 'smile', 'me'), b('cried', 'bloom1'), b('never', 'bloom2'), b('trying', 'bloom3', **K)], push('cried')),
  S([5, 6], 'fact', 'hourglass', {'me': 'girl'}, [b('hard', 'look_down', 'me'), b('fresh', 'turn_glass'), b('hurt', 'hurt_up', **K)], push('apology'), options={'waiting': True}),
  S([7, 8], 'cost', 'supper', {'me': 'girl', 'f1': 'bob'}, [b('restarting', 'turn_glass', **K), b('stop', 'forced_smile', 'me')], push('keep'), options={'set': 'restaurant', 'centre': 'hourglass'}),
  S([9, 10], 'help', 'mirror', {'me': 'girl'}, [b('hope', 'reflect_glow', **K), b('person', 'light_bright', 'me')]),
  S([11, 12], 'warm', 'hourglass', {'me': 'girl', 'f2': 'bob', 'f3': 'woman'}, [b('wait', 'lay_glass', **K), b('welcome', 'smile', 'me'), b('found', 'pop_in', 'f2'), b('people', 'pop_in', 'f3')], push('still'), **SHEET)],
  design="""# MW07 The Last-Chance Empath
- **Setting:** a dark blue room with one big wooden hourglass standing between two people.
- **Characters:** the long-haired heroine in the red scarf. He is sincere, never a villain; the script says some of it is true.
- **Key props:** the hourglass (turned over for every apology); fresh paper flowers in the vase while the old bunches dry on the shelf above; a small cracked heart waiting on a stool for its turn.
- **Shots (7):** she turns the glass · door shut, door open · three new flowers · the glass turns, the hurt keeps waiting (reveal) · supper with a friend, the glass sits on the table, she smiles and says nothing · mirror, the hope shines back at her · she lays the glass on its side and friends stand where the waiting was.
- **Palette:** dusk blue. **Warm turn:** rose from "Your hope was never the problem" (line 9).
"""),
 'M08': dict(slug='friend_behind_the_camera', palette='lavender', to='peach', look='validation', turn=9, card='NEVER IN | THE *PHOTOS', cover="The Friend Who's Never in the *Photos", shots=[
  S([0], 'hook', 'groupshot', {'me': BOB, **PIC}, [b('taking', 'shutter', **K), b('photos', 'smile', 'f2')], push('photos')),
  S([1, 2], 'feel', 'groupshot', {'me': BOB, **PIC}, [b('closer', 'closer'), b('more', 'shutter', **K), b('nobody', 'look_down', 'me')], [{'at': 'scene', 'size': 'mid'}, {'on': 'nobody', 'at': 'scene', 'size': 'wide', 'dur': 3}]),
  S([3, 4], 'feel', 'photos', {'me': BOB}, [b('checks', 'eyes_check'), b('sends', 'send_all', **K)], push('checks'), options={'people': FACES}),
  S([5, 6], 'fact', 'bed', {'me': {'preset': 'bob'}}, [b('best', 'look_up', 'me'), b('proof', 'gap_show', **K)], push('proof'), options={'above': 'photos', 'people': FACES}),
  S([7, 8], 'cost', 'portrait', {'me': {**BOB, 'start': {'light': 0.3}}}, [b('small', 'look_down', 'me', **K), b('always', 'look_up', 'me')], push('small'), options={'night': True}),
  S([9, 10], 'help', 'photos', {'me': BOB}, [b('missing', 'look_down', 'me'), b('why', 'gap_fill', **K), b('smiling', 'smile', 'me')], push('never'), start={'gap': 1}, options={'people': FACES}),
  S([11], 'warm', 'groupshot', {'me': BOB, **PIC}, [b('welcome', 'shutter', **K), b('found', 'smile', 'me'), b('people', 'light_bright', 'me')], push('found'), options={'turned': True}, **SHEET)],
  design="""# MW08 The Friend Who's Never in the Photos
- **Setting:** a night out under string lights, seen from beside the person holding the phone.
- **Character:** the bob and the red scarf (the only red in the group). Friends: man, bun, beard.
- **Key props:** the viewfinder corners around everybody but her; the polaroids; an empty shape cut in each picture where she should be.
- **Shots (7):** she takes the picture · closer, one more · she checks every face, then sends them all · in bed, the photos float over her with an empty shape in each (reveal) · close, "it sounds so small" · the empty shapes fill with her · someone else holds the phone and she stands in the middle.
- **Palette:** lavender. **Warm turn:** peach from "You kept everyone's memories" (line 9).
"""),
 'M09': dict(slug='quiet_in_a_fight', palette='plum', to='rose', look='fear', turn=9, card='QUIET IN | A *FIGHT', cover='The One Who Goes *Quiet', shots=[
  S([0], 'hook', 'quarrel', {'me': QUIET, 'other': LOUD}, [b('argument', 'loud', **K), b('care', 'look_down', 'me')], push('argument')),
  S([1, 2], 'feel', 'quarrel', {'me': QUIET, 'other': LOUD}, [b('voice', 'voice_drop', **K), b('eyes', 'look_down', 'me'), b('Say', 'lean_in', 'other')], push('voice'), start={'loud': 0.8}),
  S([3, 4], 'cost', 'flood', {'me': QUIET}, [b('words', 'layer1'), b('tone', 'layer2'), b('hurt', 'layer3', **K)], push('hear')),
  S([5], 'feel', 'bed', {'me': 'man'}, [b('ten', 'answers'), b('midnight', 'best_answer', **K)], push('right'), options={'above': 'answers'}),
  S([6], 'fact', 'loudwalls', {'me': {'preset': 'boy', 'scarf': True, **SC}}, [b('raised', 'shadows_rise', **K), b('bad', 'look_down', 'me')], push('raised')),
  S([7, 8], 'cost', 'frostglass', {'me': QUIET}, [b('still', 'freeze', **K), b('silence', 'thaw')], push('sorry')),
  S([9, 10], 'help', 'quarrel', {'me': QUIET, 'other': LOUD}, [b('One', 'hush'), b('here', 'soft_line', **K), b('minute', 'smile', 'other'), b('break', 'ease_all')], push('here'), start={'drop': 1, 'loud': 0.4}),
  S([11], 'warm', 'gather', {'me': QUIET}, [b('welcome', 'people_in', **K), b('found', 'glow'), b('people', 'smile', 'me')], push('found'), options={'set': 'fire', 'people': ['girl', 'bob', 'woman', 'elder', 'boy', 'bearded']}, **SHEET)],
  design="""# MW09 The One Who Goes Quiet in a Fight
- **Setting:** a living room mid-argument, then a campfire where nobody has to talk.
- **Characters:** the quiet one is a man in the red scarf (this set needed one). The loud one is a woman who is hurt, not cruel, and she softens.
- **Key props:** red paper shouts in the air; his own words as pale scraps that drop to the floor; a pane of glass that frosts over from outside while the lamp still burns inside.
- **Shots (8):** the shouts · his words fall · words, tone and hurt press in from all sides · in bed, ten answers and the right one lights after midnight · small boy under two huge arguing shadows (reveal) · frost on the glass, then a warm patch · one small warm bubble crosses the gap · campfire, his people come in.
- **Palette:** plum. **Warm turn:** rose from "One small line helps" (line 9).
"""),
 'M10': dict(slug='self_aware_empath', palette='linen', to='rose', look='validation', turn=9, card='SELF *AWARE', cover='The Self-Aware *Empath', shots=[
  S([0], 'hook', 'mirror', {'me': GLASSES}, [b('self', 'unfog', **K), b('empath', 'look_down', 'me')], start={'fog': 1}),
  S([1], 'feel', 'maze', {'me': GLASSES}, [b('explain', 'route'), b('then', 'walk_in', **K)], push('then')),
  S([2, 3], 'feel', 'cafe', {'me': GLASSES, 'other': {**GLASSES, 'mood': 'calm'}}, [b('overthinking', 'cloud_in', 'me'), b('better', 'thread_draw', **K), b('friends', 'look_down', 'me')]),
  S([4], 'cost', 'stagewatch', {'me': GLASSES, 'mini': GLASSES}, [b('watching', 'curtain', **K), b('detail', 'detail')], push('watching')),
  S([5, 6], 'fact', 'bench', {'me': GLASSES}, [b('lonely', 'look_down', 'me'), b('held', 'sad', 'me', **K)], push('held'), options={'leaves': 3}),
  S([7, 8], 'cost', 'selves', {'me': GLASSES, 'p': {**GLASSES, 'coat': 'leaf1', 'coatLight': 'leaf2'}, 'j': GLASSES}, [b('patient', 'pop_in', 'p'), b('judge', 'pop_in', 'j', **K), b('explain', 'gavel'), b('comfort', 'look_down', 'p')], push('own')),
  S([9, 10], 'help', 'portrait', {'me': {**GLASSES, 'start': {'scar': 1, 'light': 0.3}}}, [b('mind', 'light_on', 'me'), b('gentle', 'scar_heal', 'me', **K), b('with', 'eyes_close', 'me')], push('understood')),
  S([11], 'warm', 'bench', {'me': GLASSES, 'other': 'bob'}, [b('this', 'enter_right', 'other', **K), b('found', 'thread_draw'), b('people', 'smile', 'other')], push('found'), **SHEET)],
  design="""# MW10 The Self-Aware Empath
- **Setting:** the only light page of the set: warm oatmeal paper with thin, tidy shapes, like the inside of an organised mind.
- **Character:** the long-haired heroine in the red scarf, with round glasses.
- **Key props:** a paper maze she solves perfectly and then walks into again; a tiny theatre where she watches herself; one room where she is therapist, patient and judge; a bench with an empty seat.
- **Shots (8):** the mirror clears · the maze · she gives herself advice across two cafe tables · front row at her own show · the bench, alone (reveal) · therapist, patient, judge · the scar turns gold · the bench, and someone sits down.
- **Palette:** linen (new). **Warm turn:** rose from "Your mind was never the problem" (line 9).
"""),
})
# ───────── wave 2 (2026-12-24): MW11-MW20 ─────────
MAN_RED = {'preset': 'man', 'scarf': True, **SC}
BOY_RED = {'preset': 'boy', 'scarf': True, **SC}
HER = {'preset': 'girl'}
FRIEND = {'preset': 'girl', 'scarfColor': 'leaf0', 'scarfDark': 'leafFront'}   # the best friend: long hair, dark scarf
FBOB = {'preset': 'bob', 'scarfColor': 'leaf3', 'scarfDark': 'leaf2'}
FAM = {'f1': 'woman', 'f2': 'man', 'f3': 'bearded'}
REELS.update({
 'M11': dict(slug='reassures_before_you_ask', palette='heather', to='peach', look='validation', turn=9, card='BEFORE SHE | HAS TO *ASK', cover='The One Who Reassures You *First', shots=[
  S([0], 'hook', 'yarn', {'me': HER, 'other': 'man'}, [b('reassures', 'wind_some', **K), b('ask', 'look_up', 'me')], push('reassures')),
  S([1, 2], 'feel', 'couch', {'me': HER, 'other': 'man'}, [b('quiet', 'look_down', 'me'), b("we're", 'blanket', **K), b('tired', 'smile', 'other')], push('okay'), options={'item': 'mugs'}),
  S([3, 4], 'cost', 'endpage', {'me': HER}, [b('reply', 'write_ending', **K), b('ending', 'sad', 'me')], push('short')),
  S([5, 6], 'help', 'jigsaw', {'me': HER, 'other': 'man'}, [b('laugh', 'look_down', 'me'), b('hand', 'piece_in', **K), b('nothing', 'smile', 'me')], push('hand')),
  S([7], 'fact', 'yarn', {'me': HER, 'other': 'man'}, [b('slowly', 'wind_wool', **K), b('stops', 'eyes_close', 'me')], push('something'), start={'wound': 0.45}),
  S([8, 9], 'help', 'portrait', {'me': {**HER, 'start': {'light': 0.35}}}, [b('rare', 'smile', 'me'), b('waiting', 'light_bright', 'me', **K)], push('much')),
  S([10, 11], 'warm', 'yarn', {'me': HER, 'other': 'man'}, [b('softer', 'nest_glow', **K), b('welcome', 'smile', 'me'), b('found', 'smile', 'other')], push('softer'), options={'nest': True}, **SHEET)],
  design="""# MW11 The One Who Reassures You First
- **Main image:** the tangle of red wool above her head. Somebody quietly winds it into a ball, and at the end the same wool is a nest they both sit in ("a softer place to live").
- **Characters:** the long-haired heroine in the red scarf; a calm man who never pulls at the wool.
- **Other props:** one blanket over two laps; a one-word reply that writes its own THE END; a puzzle with the middle piece missing.
- **Shots (7):** tangle and winder · sofa, blanket · THE END · the missing piece · the ball is wound (reveal) · close, her light comes up · the nest.
- **Palette:** heather (new, dusty mauve). **Warm turn:** peach from "You weren't too much" (line 9).
"""),
 'M12': dict(slug='best_friend_has_evidence', palette='fog', to='rose', look='aspiration', turn=8, card='SHE HAS | *EVIDENCE', cover="Everyone Thinks She's the *Quiet One", shots=[
  S([0], 'hook', 'evidence', {'me': FRIEND, 'her': BOB}, [b('thinks', 'exhibit1'), b('best', 'exhibit2'), b('evidence', 'exhibit3', **K)], push('friend')),
  S([1, 2], 'feel', 'burst', {'me': BOB, 'other': FRIEND, 'f1': 'man', 'f2': 'woman'}, [b('worries', 'smile', 'me'), b('walks', 'enter_right', 'other'), b('public', 'laugh', 'me'), b('becomes', 'burst_out', **K)], push('walks')),
  S([3, 4], 'feel', 'evidence', {'me': FRIEND, 'her': BOB}, [b('careful', 'look_up', 'her'), b('must', 'lock_note', **K), b('found', 'laugh', 'me')], push('voice'), start={'exh': 3}),
  S([5], 'feel', 'burst', {'me': BOB, 'other': FRIEND, 'f1': 'man', 'f2': 'woman'}, [b('word', 'word_pop', **K), b('ruins', 'laugh', 'me'), b('both', 'laugh', 'other')], push('word'), options={'word': 'SPOON'}),
  S([6, 7], 'fact', 'lighthouse', {'me': BOB}, [b('ease', 'smile', 'me'), b('most', 'look_up', 'me'), b('checking', 'look_down', 'me', **K)], push('Because')),
  S([8, 9], 'help', 'lighthouse', {'me': BOB, 'other': FRIEND}, [b("don't", 'beam_off', **K), b('arrive', 'smile', 'me'), b('worst', 'laugh', 'other'), b('sequel', 'laugh', 'me')], push('check'), options={'crowd': 0}),
  S([10, 11], 'warm', 'hanger', {'me': BOB, 'other': FRIEND}, [b('manners', 'hang_up', **K), b('gets', 'laugh', 'me'), b('found', 'laugh', 'other')], **SHEET)],
  design="""# MW12 Everyone Thinks She's the Quiet One (the playful one)
- **Main image:** the evidence board. EXHIBIT A is her howling with laughter, B a voice note, C a traffic cone nobody can explain.
- **Characters:** the quiet one has the bob and the red scarf; the best friend has long hair and a dark scarf.
- **Other props:** bright paper that bursts out when the friend walks in; one private word (SPOON) while polite people only have question marks; a tiny lighthouse on her head that keeps checking the room; the polite version of her on a coat hanger with a MANNERS tag.
- **Shots (7):** the board · polite, then a burst · the voice note gets a padlock · the word · the lighthouse sweeps the crowd (reveal) · it switches off for one person · manners on the hanger.
- **Motion:** still calm. Props arrive once on their word and then drift; nothing shakes or flashes.
- **Palette:** fog (new, pale morning blue-grey, the lightest page). **Warm turn:** rose from "With this one, you don't check" (line 8).
"""),
 'M13': dict(slug='gentler_than_their_home', palette='pine', to='amber', look='pain', turn=9, card='GENTLER THAN | THEIR *HOME', cover="The Parent Who's *Gentler", shots=[
  S([0], 'hook', 'oldhouse', {'me': ELDEST, 'kid': 'boy'}, [b('gentler', 'house_loud', **K), b('home', 'house_far')], push('gentler')),
  S([1, 2], 'feel', 'milk', {'me': ELDEST, 'kid': 'boy'}, [b('spills', 'spill', **K), b('body', 'held_breath'), b('okay', 'towel'), b('towel', 'smile', 'me')], push('second')),
  S([3, 4], 'feel', 'knock', {'me': ELDEST, 'kid': 'boy'}, [b('nobody', 'look_down', 'me'), b('knock', 'knock_soft', **K), b('come', 'let_in')], push('knock')),
  S([5], 'help', 'eyelevel', {'me': ELDEST, 'kid': 'boy'}, [b('sorry', 'offer_sorry', **K), b('four', 'smile', 'kid')], push('someone')),
  S([6], 'cost', 'stairs', {'me': ELDEST, 'other': CHILD}, [b('sit', 'look_down', 'me', **K), b('afraid', 'pop_in', 'other')], options={'quiet': True}, at='scene'),
  S([7], 'fact', 'eyelevel', {'me': ELDEST, 'kid': 'boy'}, [b('giving', 'give_heart', **K), b('given', 'smile', 'kid')], push('something'), options={'hole': True}),
  S([8, 9], 'help', 'blocks', {'me': ELDEST, 'kid': 'boy'}, [b('wrong', 'block_in', **K), b('fluent', 'smile', 'me')], push('words')),
  S([10, 11], 'warm', 'milk', {'me': ELDEST, 'kid': 'boy', 'f2': 'child'}, [b('ends', 'noise_end', **K), b('welcome', 'smile', 'me'), b('found', 'smile', 'kid')], push('ends'), options={'hall': True}, start={'spill': 0}, **SHEET)],
  design="""# MW13 The Parent Who's Gentler Than Their Home Was
- **Main image:** a parent with a heart-shaped hole in the chest gives that heart to a small child ("something they were never given").
- **Characters:** the parent has a bun and the red scarf; a small boy. On the stairs the child beside the parent is the child they were (same bun, same scarf).
- **Other props:** spilled milk, old red shouts that rise for one second, then a towel; three soft knocks; letter blocks that spell SORY until the child adds the R; an old noise that crumbles at the kitchen doorway.
- **Shots (8):** walking away from the loud house · milk · knocking · sorry, at eye level · stairs at night · the heart (reveal) · the blocks · the kitchen where the shouting ends.
- **Palette:** pine (new, deep green). **Warm turn:** amber from "You'll get some words wrong" (line 9).
"""),
 'M14': dict(slug='gentle_man_loud_house', palette='cocoa', to='peach', look='pain', turn=9, card='THE GENTLE | *MAN', cover='The Gentle Man From a Loud *House', shots=[
  S([0], 'hook', 'housewithin', {'me': MAN_RED}, [b('gentle', 'look_down', 'me'), b('shouting', 'house_loud2', **K)], push('gentle')),
  S([1, 2], 'feel', 'handle', {'me': MAN_RED}, [b('turns', 'turn_slow', **K), b('quieter', 'open_slow'), b('louder', 'smile', 'me')], push('make')),
  S([3, 4], 'feel', 'housewithin', {'me': MAN_RED}, [b('deciding', 'eyes_close', 'me'), b('decides', 'house_calm', **K)], push('Every'), start={'hin': 1}),
  S([5, 6], 'fact', 'headlights', {'me': BOY_RED}, [b('hear', 'car_in'), b('pull', 'look_up', 'me'), b('promise', 'promise_light', **K)], push('promise')),
  S([7, 8], 'help', 'couch', {'me': MAN_RED, 'other': 'bob', 'kid': GIRLCHILD}, [b('small', 'blanket', **K), b('things', 'eyes_close', 'kid'), b('sorry', 'look_down', 'me'), b('means', 'smile', 'other')], push('seen')),
  S([9], 'help', 'doorway', {'me': 'bob', 'other': MAN_RED}, [b('someone', 'cloud_ease', 'me', **K), b('walk', 'smile', 'me')]),
  S([10, 11], 'warm', 'housewithin', {'me': MAN_RED, 'other': 'bob', 'kid': GIRLCHILD}, [b('become', 'boy_out', **K), b('welcome', 'smile', 'me'), b('found', 'smile', 'other'), b('people', 'smile', 'kid')], push('become'), start={'hcalm': 1, 'hin': 0}, **SHEET)],
  design="""# MW14 The Gentle Man From a Loud House
- **Main image:** a round window in his chest with the loud old house inside it. He decides, and the house goes quiet; at the end the boy he was steps out of its door.
- **Characters:** a big man with a moustache in the red scarf, the boy he was (same tufts, same scarf), a partner with a bob, a small daughter.
- **Other props:** a door handle turned so slowly that its sound rings disappear; headlights across a boy's bedroom wall; one small light closed in his hands.
- **Shots (7):** the house within · the handle · he decides · headlights and the promise (reveal) · the sofa, one blanket over a sleeping child · he walks in and her cloud lifts · the boy steps out, his people lean in.
- **Palette:** cocoa (new, dark warm brown). **Warm turn:** peach from "And if you're him" (line 9).
"""),
 'M15': dict(slug='happy_without_a_pause', palette='ink', to='amber', look='aspiration', turn=9, card='HAPPY WITHOUT | A *PAUSE', cover="The Friend Who's *Happy for You", shots=[
  S([0], 'hook', 'lantern', {'me': HER, 'other': FBOB}, [b('happy', 'lantern_up', **K), b('pause', 'smile', 'other')], push('happy')),
  S([1, 2], 'cost', 'lantern', {'me': HER, 'f1': 'woman', 'f2': 'bearded', 'f3': 'elder'}, [b('lucky', 'dull1'), b('careful', 'dull2'), b('subject', 'dull3', **K), b('change', 'turn_away', 'f3')], start={'lit': 1}),
  S([3, 4], 'feel', 'call', {'me': HER, 'other': FBOB}, [b('screams', 'joy_burst', **K), b('phone', 'laugh', 'other'), b('easy', 'mess_show')], push('screams')),
  S([5], 'help', 'scales', {'me': HER, 'other': FBOB}, [b('saw', 'weigh_mine'), b('taken', 'level', **K)], options={'left': 'heart', 'right': 'heart'}),
  S([6, 7], 'fact', 'shine', {'me': HER, 'other': FBOB}, [b('hurting', 'look_down', 'me'), b('different', 'shine_up', **K), b('shines', 'smile', 'me')], push('different')),
  S([8, 9], 'help', 'lantern', {'me': HER, 'other': FBOB}, [b("don't", 'lantern_free', **K), b('smaller', 'smile', 'me')], push('make'), start={'lcover': 1, 'lit': 0.6}),
  S([10, 11], 'warm', 'shine', {'me': HER, 'other': FBOB, 'f2': 'man', 'f3': 'woman'}, [b('likes', 'smile', 'other'), b('happy', 'sky_lights', **K), b('found', 'pop_in', 'f2'), b('people', 'pop_in', 'f3')], push('This'), options={'sky': True}, **SHEET)],
  design="""# MW15 The Friend Who's Happy for You
- **Main image:** her good news as a paper lantern in the dark. Three people each take a little of its light away; one friend simply stands in it.
- **Characters:** the long-haired heroine in the red scarf; the glad friend has a bob and a pale scarf.
- **Other props:** a phone call seen from both ends, joy flying through the wall as paper, and only then the friend's own leaking ceiling; a hill with the sun behind her.
- **Shots (7):** the lantern · it dims three times · the call · the scales stay level · she shines and the friend stays (reveal) · the cloth comes off · lanterns rise from everyone.
- **Palette:** ink. **Warm turn:** amber from "You don't have to make the news smaller" (line 9).
"""),
 'M16': dict(slug='funny_friend', palette='plum', to='peach', look='pain', turn=9, card='THE FUNNY | *FRIEND', cover="What Her Jokes Are *For", shots=[
  S([0], 'hook', 'standup', {'me': BOB}, [b('funny', 'crowd_laugh', **K), b('jokes', 'look_down', 'me')], push('people')),
  S([1], 'feel', 'wrap', {'me': BOB}, [b('worst', 'look_down', 'me'), b('turn', 'wrap_up', **K)], push('worst')),
  S([2, 3], 'feel', 'supper', {'me': BOB, 'f1': 'man', 'f2': 'woman', 'f3': 'bearded'}, [b('laughing', 'laugh', 'f1', **K), b('whole', 'laugh', 'f2'), b('checking', 'look_up', 'me'), b('loud', 'laugh', 'f3')], push('checking'), options={'set': 'party'}),
  S([4, 5], 'cost', 'wrap', {'me': BOB, 'other': 'man'}, [b('adds', 'smile', 'me'), b('someone', 'lean_in', 'other'), b('bit', 'laugh', 'me', **K)], push('someone'), start={'wrapped': 1}),
  S([6], 'fact', 'standup', {'me': BOB}, [b('skipped', 'look_down', 'me'), b('room', 'crowd_silent', **K)], push('room'), start={'crowdl': 1}),
  S([7, 8], 'cost', 'carry', {'me': BOB}, [b('carry', 'load_up', **K), b('evening', 'forced_smile', 'me')], push('carry')),
  S([9, 10], 'help', 'wrap', {'me': BOB, 'other': FRIEND}, [b('never', 'smile', 'me'), b('fake', 'unwrap', **K), b('asked', 'lean_in', 'other')], push('still'), start={'wrapped': 1}),
  S([11], 'warm', 'couch', {'me': BOB, 'other': FRIEND, 'f2': 'man'}, [b('welcome', 'smile', 'me'), b('found', 'blanket', **K), b('people', 'smile', 'other')], push('found'), options={'item': 'stone'}, **SHEET)],
  design="""# MW16 What the Funny Friend's Jokes Are For
- **Main image:** her worst week as a cracked grey stone that she wraps in bright paper with a bow, so it looks like a present.
- **Characters:** the bob in the red scarf; one friend with long hair and a dark scarf who stays.
- **Other props:** a small comedy stage with paper HAs; the whole evening as a platform she carries on two hands.
- **Shots (8):** on stage · wrapping the stone · the table laughs, she checks · someone asks, she hands them the present · the room goes silent (reveal) · carrying the party · the paper opens again · sofa, the stone just sits on the table.
- **Palette:** plum. **Warm turn:** peach from "You really are funny" (line 9).
"""),
 'M17': dict(slug='in_love_with_potential', palette='midnight', to='rose', look='pain', turn=9, card='IN LOVE WITH | *POTENTIAL', cover='The Empath Who Falls for *Potential', shots=[
  S([0], 'hook', 'outline', {'me': HER, 'other': 'man'}, [b('falls', 'outline_on', **K), b('potential', 'smile', 'me')], push('falls')),
  S([1, 2], 'feel', 'setplace', {'me': HER, 'guest': 'man'}, [b('good', 'guest_glow', **K), b('evening', 'smile', 'me'), b('time', 'guest_gone')], push('evening')),
  S([3, 4], 'feel', 'lens', {'me': HER, 'other': 'man'}, [b('blind', 'lens_in', **K), b('twice', 'look_down', 'other')], options={'inside': 'heart'}),
  S([5, 6], 'fact', 'setplace', {'me': GIRLCHILD, 'guest': 'man'}, [b('waiting', 'candle_down'), b('early', 'look_down', 'me', **K)], push('learned')),
  S([7, 8], 'cost', 'doorway', {'me': HER, 'other': {'preset': 'man', 'mood': 'tired'}}, [b('chair', 'look_up', 'me'), b('did', 'enter_right', 'other', **K), b('down', 'look_down', 'me')]),
  S([9, 10], 'help', 'outline', {'me': HER, 'other': 'man'}, [b('faith', 'light_bright', 'me'), b('promise', 'outline_off', **K), b('person', 'look_down', 'other')], push('promise'), start={'oline': 1}),
  S([11, 12], 'warm', 'outline', {'me': HER, 'f2': 'bob', 'f3': 'woman'}, [b('choose', 'own_step', **K), b('welcome', 'smile', 'me'), b('found', 'pop_in', 'f2'), b('people', 'pop_in', 'f3')], push('still'), options={'own': True}, **SHEET)],
  design="""# MW17 The Empath Who Falls for Potential
- **Main image:** beside an ordinary man stands a tall outline made of light, the man he could be. She looks at the outline. At the end the outline is her own, and she walks into it.
- **Characters:** the long-haired heroine in the red scarf. He is ordinary and tired, not cruel.
- **Other props:** a table laid for two where a figure of light sits for one good evening; the same chair in her childhood; a magnifying glass that finds a real heart in him.
- **Shots (7):** the outline · the good evening comes and goes · the lens · a small girl waits at the same table (reveal) · the real one arrives · the light leaves the outline · her own outline.
- **Palette:** midnight. **Warm turn:** rose from "Your faith in people was never foolish" (line 9).
"""),
 'M18': dict(slug='called_too_sensitive', palette='slate', to='amber', look='pain', turn=9, card='TOO *SENSITIVE', cover='The One They Call Too *Sensitive', shots=[
  S([0], 'hook', 'familycloud', {'me': GIRLCHILD, **FAM}, [b('someone', 'look_up', 'me', **K), b('called', 'laugh', 'f2')], push('someone')),
  S([1, 2], 'feel', 'couch', {'me': GIRLCHILD, 'other': 'man', 'f2': 'elder'}, [b('cried', 'tear', 'me', **K), b('Dad', 'look_down', 'other'), b('dramatic', 'laugh', 'f2')], push('cried'), options={'tv': True}),
  S([3, 4], 'help', 'barometer', {'me': GIRLCHILD}, [b('admitting', 'look_up', 'me'), b('noticed', 'needle_storm', **K)], push('noticed')),
  S([5], 'cost', 'familycloud', {'me': GIRLCHILD, **FAM}, [b('laughed', 'cloud_grow', **K), b('everyone', 'laugh', 'f2'), b('easier', 'laugh', 'f3'), b('looking', 'look_down', 'me')], push('easier')),
  S([6], 'fact', 'cloudcoat', {'me': GIRLCHILD}, [b('learned', 'tuck_cloud', **K), b('accurate', 'look_down', 'me')], push('sorry')),
  S([7, 8], 'cost', 'cloudcoat', {'me': HER}, [b('silly', 'forced_smile', 'me', **K), b('stupid', 'look_down', 'me')], push('Ignore'), start={'ctuck': 1}),
  S([9], 'help', 'portrait', {'me': {**HER, 'start': {'light': 0.3}}}, [b('then', 'look_up', 'me'), b('now', 'light_bright', 'me', **K)]),
  S([10], 'help', 'barometer', {'me': HER}, [b('early', 'needle_gold', **K), b('alone', 'light_bright', 'me')], push('never'), start={'needle': 1}),
  S([11], 'warm', 'familycloud', {'me': HER, 'f1': 'bob', 'f2': 'man', 'f3': 'woman'}, [b('welcome', 'look_up_all', **K), b('found', 'smile', 'me'), b('people', 'smile', 'f1')], push('found'), options={'size': 1, 'toward': True}, **SHEET)],
  design="""# MW18 The One They Call Too Sensitive
- **Main image:** a storm cloud over the family sofa that only the child looks at, while everyone laughs.
- **Characters:** small girl and grown woman, same long hair and red scarf. The family is not cruel, it just looks away.
- **Other props:** a big wall barometer (she was accurate, not dramatic); the cloud pushed under her coat, still dripping at the hem years later.
- **Shots (9):** the small cloud · film night, dad gone quiet · the needle goes to rain first · the cloud grows, they laugh · she tucks it under her coat (reveal) · grown, still hiding it · close on her, she looks up and her light comes on · the needle turns gold · new people on the sofa, and all of them look up.
- **Palette:** slate. **Warm turn:** amber from "It wasn't stupid then" (line 9).
"""),
 'M19': dict(slug='i_dont_mind_you_choose', palette='sage', to='rose', look='validation', turn=9, card="I DON'T MIND, | YOU *CHOOSE", cover="I Don't Mind, You *Choose", shots=[
  S([0], 'hook', 'menu', {'me': HER, 'other': 'man'}, [b('mind', 'menu_blank'), b('you', 'menu_pass', **K), b('choose', 'smile', 'me')], push('says')),
  S([1, 2], 'feel', 'conveyor', {'me': HER, 'f1': 'man', 'f2': 'bob'}, [b('restaurant', 'belt_run', **K), b('easy', 'forced_smile', 'me')], push('Everyone')),
  S([3], 'feel', 'circle', {'me': HER, 'f1': 'man', 'f3': 'woman'}, [b('guessing', 'thread_draw', **K), b('wants', 'look_down', 'me')]),
  S([4, 5], 'cost', 'spark', {'me': HER}, [b('answer', 'spark_on', **K), b('goes', 'spark_cover'), b('honestly', 'forced_smile', 'me')], push('half')),
  S([6], 'fact', 'spark', {'me': GIRLCHILD}, [b('once', 'spark_on'), b('problem', 'spark_shout', **K), b('turned', 'look_down', 'me')], push('wanting')),
  S([7, 8], 'cost', 'mirror', {'me': HER}, [b('blank', 'fog', **K), b('preference', 'look_down', 'me')]),
  S([9, 10], 'help', 'spark', {'me': HER, 'other': 'man'}, [b('waited', 'spark_stay', **K), b('never', 'smile', 'other'), b('twice', 'smile', 'me')], push('waited'), options={'covered': True}),
  S([11], 'warm', 'conveyor', {'me': HER, 'f1': 'man', 'f2': 'bob'}, [b('this', 'pick_it', **K), b('found', 'smile', 'me'), b('people', 'smile', 'f1')], push('found'), **SHEET)],
  design="""# MW19 The One Who Says I Don't Mind, You Choose
- **Main image:** her answer as a small gold spark over her open hand, and the cup she puts over it half a second later.
- **Characters:** the long-haired heroine in the red scarf; a partner with a moustache who learns to ask twice.
- **Other props:** a menu whose lines fade to a blank page; a belt of small choices (dinner, a film, a pillow, a cup) that she lets go by.
- **Shots (8):** the menu goes blank and across the table · the belt · threads from everyone into her · the spark, covered · a loud thing falls on a child's spark (reveal) · her own mirror fogs over · someone waits, the cup lifts · the belt has stopped and she takes one.
- **Palette:** sage. **Warm turn:** rose from "a long time since anyone waited" (line 9).
"""),
 'M20': dict(slug='if_she_lost_her_memory', palette='teal', to='peach', look='aspiration', turn=9, card='WHO COULD | EXPLAIN *YOU?', cover='The Person Who Could *Explain You', shots=[
  S([0], 'hook', 'pages', {'me': HER, 'other': FBOB}, [b('lost', 'drift_off', **K), b('explain', 'look_up', 'other')], push('tomorrow')),
  S([1, 2], 'feel', 'details', {'other': HER}, [b('tea', 'open'), b('cries', 'open2', **K)], options={'items': ['mug', 'cloud']}),
  S([3, 4], 'feel', 'versions', {'me': FBOB, 'her': HER}, [b('version', 'version1'), b('lost', 'version2'), b('haircut', 'version3', **K)]),
  S([5, 6], 'fact', 'versions', {'me': FBOB, 'her': HER}, [b('never', 'smile', 'me'), b('known', 'keep_all', **K)], [{'at': 'scene', 'size': 'mid'}, {'on': 'known', 'at': 'scene', 'size': 'wide', 'dur': 3.2}], start={'vers': 3}),
  S([7, 8], 'help', 'crowdfade', {'one': FBOB}, [b('someone', 'crowd_fade', **K), b('there', 'smile', 'one')], push('list')),
  S([9, 10], 'help', 'pages', {'me': HER, 'other': FBOB}, [b('knows', 'gather_up'), b('luckier', 'hand_back', **K), b('think', 'smile', 'me')], push('luckier'), start={'drift': 1}),
  S([11], 'warm', 'pages', {'me': HER, 'other': FBOB, 'f2': 'man', 'f3': 'woman'}, [b('welcome', 'book_glow', **K), b('found', 'smile', 'me'), b('people', 'smile', 'other')], push('found'), options={'book': True}, **SHEET)],
  design="""# MW20 The Person Who Could Explain You
- **Main image:** her memories drift out of her as paper sheets and one person catches every one, then hands them back as a bound book.
- **Characters:** the long-haired heroine in the red scarf; the keeper has a bob and a pale scarf, so any viewer can put a face there.
- **Other props:** tea and a small cloud (the details they know); paper-doll versions of her: the loud one, the lost one, that haircut; a wall of faces that fades to one.
- **Shots (7):** pages drift · tea, the voice before she cries · the versions · all of them kept (reveal) · one face stays · the book · both sit in the fold of the open book.
- **Palette:** teal. **Warm turn:** peach from "Some people love who you are today" (line 9).
"""),
})
for _k in ('M11','M12','M13','M14','M15','M16','M17','M18','M19','M20'): REELS[_k]['batch'] = 'MIRROR30 wave 2, 2026-12-24'
ONLY = set(sys.argv[1:])

for tid, r in REELS.items():
    t = TOPICS[tid]; name = f"MW{tid[1:]}_{r['slug']}"; out = ROOT / name
    if (ONLY and name[:4] not in ONLY) or (not ONLY and out.exists()): continue
    out.mkdir(exist_ok=True)
    assert t['slug'] == r['slug']
    n = len(t['script'])
    script = {'title': t['title'], 'voice': 'af_heart', 'speed': 1.0, 'lead': .15, 'outro': 3.0, 'gap': .4, 'music': 'none', 'sfx_soft': True,
              'caption_font': 'Fraunces', 'series': 'none', 'reveal': t['reveal'], 'hook_card': r['card'], 'hook_card_t': 1.3, 'cover': r['cover'], 'cover_t': 2.0,
              'script_method': 'flip', 'finish': {'look': r['look'], 'calm_from': r.get('turn', 9)}, 'sources': t['sources'],
              'post': {'caption': t['caption'], 'hashtags': t['hashtags']},
              'reel_lab': {'variant': name[:4], 'version': 'main', 'look': r['palette'], 'batch': r.get('batch', 'MIRROR30 wave 1, 2026-12-22'), 'topic': tid},
              'lines': [line(i, n, t['reveal'], x) for i, x in enumerate(t['script'])]}
    scenes = {'kit': 3, 'direction': 'world', 'palette': r['palette'], 'warm_turn': {'from_line': r.get('turn', 9), 'to': r['to'], 'over_lines': 2, 'env': .92}, 'shots': r['shots']}
    for f, d in (('script.json', script), ('scenes.json', scenes)): (out / f).write_text(json.dumps(d, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
    (out / 'DESIGN.md').write_text(r['design'], encoding='utf8'); (out / 'WISHLIST.md').write_text('none\n', encoding='utf8')
    print('wrote', out)
