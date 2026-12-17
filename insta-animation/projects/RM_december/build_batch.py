"""Generate the RM_december projects (2026-12-06) from parts: hook x middle x ending, per topic.
  python build_batch.py            write every project that does not exist yet (RM01/RM02 are kept as built)
  python build_batch.py --force    rewrite script.json/scenes.json of existing generated projects (not RM01/RM02)
Scripts: SCRIPTS.md. Rules: PLAN.md (fonts every 5 reels, af_nicole for pain hooks and the Explaining Loop, music rotation).
"""
import json, sys, copy
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # insta-animation/projects
FORCE = '--force' in sys.argv
KEEP = {'RM01_manip_pain_partner_A', 'RM02_manip_pain_partner_B'}

FONTS = ['Fraunces', 'Georgia', 'Segoe Print', 'Constantia', 'Bookman Old Style', 'Candara']
MUSIC = {'pain': ['sad-piano-rain', 'sad-piano-1', 'sad-piano-2'],
         'aspiration': ['hopeful-warm', 'emotional-piano-1'],
         'validation': ['emotional-piano-2', 'strings-quartet'],
         'fear': ['tense-piano', 'tense-dread', 'cello']}
MUSIC_B = ['ambient-melancholic', 'sad-piano-story-past', 'strings-violin']   # Type B pool shares no track with the A pools
PALETTE = {'pain': 'ink', 'aspiration': 'dusk', 'validation': 'teal', 'fear': 'plum'}
OTHER_VOICE = {'aspiration': 'af_bella', 'validation': 'af_kore', 'fear': 'bf_isabella'}

def L(text, **k): return dict(text=text, **k)
def S(lines, role, scene, **k): return dict(lines=lines, role=role, scene=scene, **k)
def mood(p, m=None, **start):
    d = {'preset': p}
    if m: d['mood'] = m
    if start: d['start'] = start
    return d

# ── relationship contexts
CTX = {
    'partner': dict(me='woman', other='man', pos='HIS', name='Him', chat_in=["you're always blaming me", 'after everything i do??'],
                    bubble='after everything I do?', fooled='SUCH A GOOD HUSBAND'),
    'parent':  dict(me='girl', other='woman', pos='HER', name='Mom', chat_in=['so i was a bad mother?', 'after everything we did'],
                    bubble='so I was a bad mother?', fooled='SUCH A GOOD MOM'),
    'work':    dict(me='woman', other='bob', pos='HER', name='Priya · Work', chat_in=["wow. didn't expect that from you", 'everyone thinks you were harsh'],
                    bubble="you're so harsh", fooled='SO SWEET'),
    'dad':     dict(me='girl', other='bearded', pos='HIS', name='Dad', chat_in=['we did our best', 'why bring this up now'],
                    bubble='we did our best', fooled='SUCH A GOOD DAD'),
    'friend':  dict(me='girl', other='woman', pos='HER', name='Girls Group', chat_in=["lol she's so dramatic", 'classic her haha'],
                    bubble='it was just a joke', fooled='SO FUNNY'),
}

# ══ TOPIC 1: MANIPULATOR ══════════════════════════════════════════════════════════════════════
def manip_hook(h, c):
    if h == 'pain':
        return ([L('You bring up what they did.', gap=0.15), L("Ten minutes later, you're the one saying sorry.", gap=0.35)],
                [S([0, 1], 'hook', 'home', options={'mode': 'call', 'chat': {'time': '11:52', 'from': 'PM · ' + c['name'], 'in': c['chat_in'], 'out': ['', ''], 'typed': "i'm sorry. it's my fault"}},
                   cast={'me': mood(c['me'], 'tired')}, beats=[{'on': 'bring', 'do': 'notify'}, {'on': 'did', 'do': 'msgs'}, {'on': 'sorry', 'do': 'sent', 'key': True}],
                   path=[{'at': 'me', 'size': 'mid'}, {'on': 'did', 'at': 'phone', 'size': 'detail', 'after': 0.1, 'dur': 0.9}, {'on': 'sorry', 'at': 'me', 'size': 'mid', 'dur': 0.9}])],
                'YOU END UP | SAYING *SORRY')
    if h == 'aspiration':
        return ([L('A manipulator can fool almost anyone.', gap=0.2), L('Except the one who feels everything.', gap=0.4)],
                [S([0], 'hook', 'circle', cast={'me': mood(c['other'], 'calm'), 'f1': 'woman', 'f3': 'man', 'f4': 'girl'},
                   beats=[{'on': 'fool', 'do': 'smile', 'key': True}],
                   symbols=[{'show': 'tag', 'on': 'manipulator', 'label': c['fooled']}]),
                 S([1], 'hook', 'portrait', cast={'me': c['me']}, beats=[{'on': 'except', 'do': 'straighten'}, {'on': 'feels', 'do': 'light_on', 'key': True}, {'on': 'everything', 'do': 'light_bright'}])],
                'THEY FOOL | *EVERYONE')
    if h == 'validation':
        return ([L("You're not overthinking it.", gap=0.2), L('Their tears really do show up right on time.', gap=0.4)],
                [S([0], 'hook', 'mirror', cast={'me': c['me']}, beats=[{'on': 'overthinking', 'do': 'look_up'}, {'on': 'it', 'do': 'reflect_glow', 'key': True}],
                   symbols=[{'show': 'tag', 'on': 'not', 'label': 'OVERTHINKING'}, {'show': 'tag', 'on': 'it', 'cross': True}]),
                 S([1], 'hook', 'split', cast={'me': mood(c['me'], 'calm'), 'other': mood(c['other'], 'calm')},
                   beats=[{'on': 'tears', 'do': 'sob', 'who': 'other', 'key': True}, {'on': 'time', 'do': 'look_down'}])],
                "YOU'RE NOT | *OVERTHINKING")
    if h == 'fear':
        return ([L('Watch what happens the moment you catch them.', gap=0.2), L('The tears are the trap.', gap=0.4)],
                [S([0], 'hook', 'details', options={'items': ['grip_cup', 'phone_down']}, cast={'other': mood(c['other'], 'calm')},
                   beats=[{'on': 'watch', 'do': 'open'}, {'on': 'catch', 'do': 'open2', 'key': True}]),
                 S([1], 'hook', 'umbrella', cast={'me': c['me'], 'other': mood(c['other'], None, sob=1, sad=1)},
                   beats=[{'on': 'tears', 'do': 'sob', 'who': 'other'}, {'on': 'trap', 'do': 'shelter_other', 'key': True}])],
                'THE TEARS ARE | THE *TRAP')

def manip_middle(m, c):
    if m == 'partner':
        return ([L('You finally say it: You hurt me.', gap=0.25), L("And suddenly he's the one in tears.", gap=0.15), L('After everything I do for you?', gap=0.3),
                 L("His hurt only shows up when he's caught,", gap=0.15), L("and it's gone the second you apologize.", gap=0.3),
                 L('Somehow, his mistake became your guilt.', gap=0.25), L('And what he did? No one mentions it again.', gap=0.55)],
                [S([0], 'feel', 'split', cast={'me': 'woman', 'other': mood('man', 'calm')}, beats=[{'on': 'finally', 'do': 'step_in'}, {'on': 'hurt', 'do': 'sad', 'who': 'other', 'key': True}]),
                 S([1, 2], 'feel', 'details', cast={'other': mood('man', 'calm')}, beats=[{'on': 'tears', 'do': 'sob', 'who': 'other', 'key': True}],
                   path=[{'at': 'other', 'size': 'mid'}, {'on': 'tears', 'at': 'other', 'size': 'close', 'dur': 0.6, 'ease': 'snap'}]),
                 S([3, 4], 'fact', 'split', cast={'me': 'woman', 'other': mood('man', 'calm')}, beats=[{'on': 'caught', 'do': 'sob', 'who': 'other'}, {'on': 'second', 'do': 'look_down'}, {'on': 'apologize', 'do': 'sob_off', 'who': 'other', 'key': True}]),
                 S([5], 'cost', 'portrait', cast={'me': 'woman'}, beats=[{'on': 'mistake', 'do': 'sad'}, {'on': 'guilt', 'do': 'look_down', 'key': True}], symbols=[{'show': 'tag', 'on': 'guilt', 'label': 'YOUR FAULT'}]),
                 S([6], 'cost', 'room', cast={'me': mood('woman', 'tired')}, beats=[{'on': 'did', 'do': 'cloud_in'}, {'on': 'again', 'do': 'clouds_stack', 'key': True}])])
    if m == 'parent':
        return ([L('You bring up something from your childhood.', gap=0.25), L('Her eyes fill before you finish.', gap=0.15), L('So I was a bad mother?', gap=0.3),
                 L("Now you're comforting her, for what she did to you.", gap=0.3), L("Her pain only appears when you're the one hurting,", gap=0.15),
                 L("and it disappears the moment you say, That's not what I meant.", gap=0.3), L('So you swallow it. Again.', gap=0.55)],
                [S([0], 'feel', 'memory', cast={'me': 'child', 'other': mood('woman', 'calm')}, beats=[{'on': 'childhood', 'do': 'thread_draw', 'key': True}]),
                 S([1, 2], 'feel', 'details', cast={'other': mood('woman', 'calm')}, beats=[{'on': 'eyes', 'do': 'tear', 'who': 'other'}, {'on': 'mother', 'do': 'sob', 'who': 'other', 'key': True}],
                   path=[{'at': 'other', 'size': 'mid'}, {'on': 'eyes', 'at': 'other', 'size': 'close', 'dur': 0.6, 'ease': 'snap'}]),
                 S([3], 'feel', 'umbrella', cast={'me': 'girl', 'other': mood('woman', None, sob=1, sad=1)}, beats=[{'on': 'comforting', 'do': 'shelter_other', 'key': True}]),
                 S([4, 5], 'fact', 'split', cast={'me': 'girl', 'other': mood('woman', 'calm')}, beats=[{'on': 'appears', 'do': 'sob', 'who': 'other'}, {'on': 'hurting', 'do': 'sad'}, {'on': 'disappears', 'do': 'sob_off', 'who': 'other', 'key': True}]),
                 S([6], 'cost', 'room', cast={'me': mood('girl', 'tired')}, beats=[{'on': 'swallow', 'do': 'cloud_in'}, {'on': 'again', 'do': 'clouds_stack', 'key': True}])])
    if m == 'work':
        return ([L('You tell a coworker she took credit for your work.', gap=0.25), L("By lunch, she's crying in the restroom,", gap=0.1), L("and everyone's looking at you.", gap=0.3),
                 L("I didn't think you'd be so harsh.", gap=0.3), L("Her feelings only show up when she's at fault,", gap=0.15),
                 L('and they vanish the moment you apologize.', gap=0.3), L("Now you're the difficult one.", gap=0.55)],
                [S([0], 'feel', 'office', cast={'me': 'woman', 'other': mood('bob', 'calm')}, beats=[{'on': 'coworker', 'do': 'walk_door', 'key': True}],
                   path=[{'at': 'desk', 'size': 'mid'}, {'on': 'credit', 'at': 'door', 'size': 'mid', 'dur': 1.0}]),
                 S([1, 2], 'feel', 'stage', options={'crowd': 4, 'crowd_side': 'around'}, cast={'me': 'woman', 'other': mood('bob', None, sad=1)},
                   beats=[{'on': 'crying', 'do': 'sob', 'who': 'other', 'key': True}, {'on': 'looking', 'do': 'look_down'}]),
                 S([3], 'feel', 'split', cast={'me': 'woman', 'other': mood('bob', None, sob=1)}, beats=[{'on': 'harsh', 'do': 'look_down', 'key': True}],
                   symbols=[{'show': 'tag', 'at': 'me', 'on': 'harsh', 'label': 'TOO HARSH'}]),
                 S([4, 5], 'fact', 'split', cast={'me': 'woman', 'other': mood('bob', 'calm')}, beats=[{'on': 'feelings', 'do': 'sob', 'who': 'other'}, {'on': 'fault', 'do': 'look_down'}, {'on': 'vanish', 'do': 'sob_off', 'who': 'other', 'key': True}]),
                 S([6], 'cost', 'portrait', cast={'me': 'woman'}, beats=[{'on': 'difficult', 'do': 'look_down', 'key': True}], symbols=[{'show': 'tag', 'on': 'difficult', 'label': 'THE DIFFICULT ONE'}])])

def manip_end(e, c):
    o = c['other']
    if e == 'B':
        return ([L('They use the same 4 moves every time. Do you know them?', caps='THEY USE | THE SAME *4 MOVES | EVERY TIME. | DO YOU *KNOW THEM?')],
                [S([0], 'cost', 'scales', cast={'me': c['me'], 'other': mood(o, None, sob=1, sad=1)}, options={'left': 'crack', 'right': 'tear'},
                   beats=[{'on': 'moves', 'do': 'weigh_mine', 'key': True}, {'on': 'know', 'do': 'tears_land'}], path=[{'at': 'beam', 'size': 'wide'}])])
    return ([L("But you feel everything. Even what's missing.", gap=0.5), L("Real pain is heavy. You've carried it.", gap=0.3), L('Theirs is loud, but it weighs nothing.', gap=0.45),
             L('So you stop picking up the guilt they hand you.', gap=0.35), L('You can stay kind, and never buy the act again.', gap=0.45),
             L('You were never too sensitive. You were right.', gap=0.55, vol=0.95), L("What's the worst thing they've ever said to you? Tell us below.")],
            [S([0], 'fact', 'stage', cast={'me': c['me'], 'other': mood(o, None, sob=1, sad=1)}, beats=[{'on': 'everything', 'do': 'light_on', 'key': True}],
               symbols=[{'show': 'tag', 'at': 'other', 'on': 'everything', 'label': c['pos'] + ' HURT'}, {'show': 'tag', 'at': 'other', 'on': 'missing', 'cross': True}]),
             S([1, 2], 'fact', 'scales', cast={'me': c['me'], 'other': mood(o, None, sob=1, sad=1)}, options={'left': 'crack', 'right': 'tear'},
               beats=[{'on': 'heavy', 'do': 'weigh_mine', 'key': True}, {'on': 'loud', 'do': 'tears_land'}, {'on': 'nothing', 'do': 'light_on'}],
               path=[{'at': 'beam', 'size': 'wide'}, {'on': 'loud', 'at': 'theirs', 'size': 'mid', 'dur': 0.8}, {'on': 'nothing', 'at': 'beam', 'size': 'wide', 'dur': 1.0}]),
             S([3], 'help', 'doorway', cast={'me': mood(c['me'], None, light=1), 'other': mood(o, None, sob=1)}, beats=[{'on': 'stop', 'do': 'straighten'}, {'on': 'hand', 'do': 'door_close', 'key': True}],
               symbols=[{'show': 'tag', 'on': 'picking', 'label': 'YOUR FAULT'}, {'show': 'tag', 'on': 'hand', 'gone': True}]),
             S([4], 'warm', 'bench', cast={'me': c['me'], 'other': mood(o, 'calm')}, beats=[{'on': 'kind', 'do': 'open_smile', 'key': True}, {'on': 'act', 'do': 'sob', 'who': 'other'}],
               symbols=[{'show': 'bubble', 'at': 'other', 'on': 'buy', 'label': c['bubble']}, {'show': 'bubble', 'at': 'other', 'on': 'act', 'cross': True}],
               path=[{'at': 'me', 'size': 'mid'}, {'on': 'act', 'at': 'gap', 'size': 'wide', 'dur': 1.0}]),
             S([5], 'warm', 'portrait', cast={'me': mood(c['me'], None, light=1)}, beats=[{'on': 'never', 'do': 'eyes_close'}, {'on': 'right', 'do': 'light_bright', 'key': True}, {'on': 'right', 'do': 'halo'}],
               symbols=[{'show': 'tag', 'on': 'sensitive', 'label': 'TOO SENSITIVE'}, {'show': 'tag', 'on': 'right', 'cross': True}]),
             S([6], 'warm', 'stage', cast={'me': mood(c['me'], None, light=1, halo=1)}, beats=[{'on': 'worst', 'do': 'smile', 'key': True}],
               symbols=[{'show': 'bubble', 'at': 'top', 'on': 'tell', 'label': 'tell us below'}])])

# ══ TOPIC 2: EXPLAINING LOOP ══════════════════════════════════════════════════════════════════
def expl_hook(h, c):
    if h == 'pain':
        return ([L("You've explained it calmly. Five times.", gap=0.2), L('And nothing changed.', gap=0.4)],
                [S([0], 'hook', 'home', options={'mode': 'call', 'chat': {'time': '2:14', 'from': 'AM · ' + c['name'], 'in': c['chat_in'], 'out': ['', ''], 'typed': "i've explained this so many times"}},
                   cast={'me': mood(c['me'], 'tired')}, beats=[{'on': 'explained', 'do': 'notify'}, {'on': 'calmly', 'do': 'msgs'}, {'on': 'times', 'do': 'type_delete', 'key': True}],
                   path=[{'at': 'me', 'size': 'mid'}, {'on': 'calmly', 'at': 'phone', 'size': 'detail', 'dur': 0.9}]),
                 S([1], 'hook', 'room', cast={'me': mood(c['me'], 'tired')}, beats=[{'on': 'nothing', 'do': 'cloud_in'}, {'on': 'changed', 'do': 'slump', 'key': True}])],
                'FIVE TIMES. | NOTHING *CHANGED')
    if h == 'aspiration':
        return ([L('The day you stop explaining', gap=0.1), L('is the day they lose their hold on you.', gap=0.4)],
                [S([0], 'hook', 'home', options={'morning': True}, cast={'me': c['me']}, beats=[{'on': 'stop', 'do': 'phone_flip', 'key': True}],
                   path=[{'at': 'phone', 'size': 'detail'}, {'on': 'explaining', 'at': 'me', 'size': 'mid', 'dur': 0.8}]),
                 S([1], 'hook', 'portrait', cast={'me': c['me']}, beats=[{'on': 'day', 'do': 'straighten'}, {'on': 'lose', 'do': 'light_on'}, {'on': 'hold', 'do': 'light_bright', 'key': True}])],
                'STOP | *EXPLAINING')
    if h == 'validation':
        return ([L("You're not bad at explaining.", gap=0.2), L("They're choosing not to hear.", gap=0.4)],
                [S([0], 'hook', 'mirror', cast={'me': c['me']}, beats=[{'on': 'bad', 'do': 'look_up'}, {'on': 'explaining', 'do': 'reflect_glow', 'key': True}],
                   symbols=[{'show': 'tag', 'on': 'not', 'label': 'BAD AT WORDS'}, {'show': 'tag', 'on': 'explaining', 'cross': True}]),
                 S([1], 'hook', 'split', cast={'me': mood(c['me'], 'calm'), 'other': mood(c['other'], 'calm')},
                   beats=[{'on': 'choosing', 'do': 'turn_away', 'who': 'other', 'key': True}, {'on': 'hear', 'do': 'calm'}])],
                "THEY'RE NOT | *LISTENING")
    if h == 'fear':
        return ([L('Every time you explain your hurt,', gap=0.1), L('you teach them something.', gap=0.4)],
                [S([0], 'hook', 'details', options={'items': ['phone_up', 'clock']}, cast={'other': mood(c['other'], 'calm')},
                   beats=[{'on': 'explain', 'do': 'open'}, {'on': 'hurt', 'do': 'open2', 'key': True}]),
                 S([1], 'hook', 'doorway', cast={'me': c['me'], 'other': mood(c['other'], 'calm')}, beats=[{'on': 'teach', 'do': 'door_try', 'key': True}])],
                "YOU'RE *TEACHING | THEM")

def expl_middle(m, c):
    if m == 'partner':
        return ([L("It's 2 AM, and you're typing the message again.", gap=0.3), L('Softer this time. No blame. Just how it felt.', gap=0.3),
                 L('You delete, You hurt me, and write, I felt a little hurt.', gap=0.3), L('You add, Sorry if this sounds dramatic.', gap=0.3),
                 L('He reads it. Can we not do this right now?', gap=0.3), L("And tomorrow, you'll try again.", gap=0.55)],
                [S([0], 'feel', 'home', options={'mode': 'call', 'chat': {'time': '2:03', 'from': 'AM · Him', 'in': ['k', 'can we talk later'], 'out': ['', ''], 'typed': 'i just want you to understand how it felt'}},
                   cast={'me': mood('woman', 'tired')}, beats=[{'on': 'typing', 'do': 'msgs'}, {'on': 'again', 'do': 'type_delete', 'key': True}], path=[{'at': 'phone', 'size': 'detail'}, {'on': 'again', 'at': 'me', 'size': 'mid', 'dur': 0.8}]),
                 S([1], 'feel', 'portrait', options={'night': True}, cast={'me': mood('woman', 'tired')}, beats=[{'on': 'softer', 'do': 'look_down'}, {'on': 'felt', 'do': 'eyes_close', 'key': True}]),
                 S([2], 'feel', 'stage', cast={'me': 'woman'}, beats=[{'on': 'delete', 'do': 'look_down', 'key': True}],
                   symbols=[{'show': 'bubble', 'on': 'delete', 'label': 'YOU HURT ME'}, {'show': 'bubble', 'on': 'write', 'label': 'I FELT A LITTLE HURT'}]),
                 S([3], 'cost', 'mirror', cast={'me': 'woman'}, beats=[{'on': 'sorry', 'do': 'forced_smile'}, {'on': 'dramatic', 'do': 'fog', 'key': True}], symbols=[{'show': 'tag', 'on': 'dramatic', 'label': 'DRAMATIC'}]),
                 S([4], 'cost', 'split', cast={'me': 'woman', 'other': mood('man', 'calm')}, beats=[{'on': 'reads', 'do': 'look_up'}, {'on': 'now', 'do': 'turn_away', 'who': 'other', 'key': True}]),
                 S([5], 'cost', 'wide', options={'frost': True}, cast={'me': mood('woman', 'tired')}, beats=[{'on': 'tomorrow', 'do': 'look_down'}, {'on': 'again', 'do': 'slump', 'key': True}])])
    if m == 'dad':
        return ([L('You sit him down and explain how it felt growing up.', gap=0.3), L("You've practiced it in your head for years.", gap=0.3),
                 L('He says, We did our best. You had everything.', gap=0.3), L('So you explain it again, smaller this time,', gap=0.15),
                 L('until your pain sounds like a complaint.', gap=0.3), L('And you leave feeling like the ungrateful one.', gap=0.55)],
                [S([0], 'feel', 'cafe', cast={'me': 'girl', 'other': mood('bearded', 'calm')}, beats=[{'on': 'explain', 'do': 'thread_draw', 'key': True}]),
                 S([1], 'feel', 'memory', cast={'me': 'child', 'other': mood('bearded', 'tired')}, beats=[{'on': 'years', 'do': 'thread_draw', 'key': True}]),
                 S([2], 'feel', 'stage', cast={'me': 'girl', 'other': mood('bearded', 'calm')}, beats=[{'on': 'everything', 'do': 'look_down', 'key': True}],
                   symbols=[{'show': 'bubble', 'at': 'other', 'on': 'best', 'label': 'WE DID OUR BEST'}, {'show': 'bubble', 'at': 'other', 'on': 'everything', 'label': 'YOU HAD EVERYTHING'}]),
                 S([3], 'fact', 'scales', cast={'me': 'girl', 'other': mood('bearded', 'calm')}, options={'left': 'heart', 'right': 'cloud'}, beats=[{'on': 'smaller', 'do': 'weigh_theirs', 'key': True}], path=[{'at': 'beam', 'size': 'wide'}]),
                 S([4], 'cost', 'portrait', cast={'me': 'girl'}, beats=[{'on': 'pain', 'do': 'sad', 'key': True}], symbols=[{'show': 'tag', 'on': 'complaint', 'label': 'COMPLAINING'}]),
                 S([5], 'cost', 'stage', cast={'me': mood('girl', 'tired')}, beats=[{'on': 'leave', 'do': 'turn_away', 'key': True}], symbols=[{'show': 'tag', 'on': 'ungrateful', 'label': 'UNGRATEFUL'}])])
    if m == 'friend':
        return ([L('Your friend makes the same joke about you in the group chat.', gap=0.3), L('You text her privately. Calm. Careful. Kind.', gap=0.3),
                 L("It was just a joke. You're too sensitive.", gap=0.3), L('So you explain why it hurt, then explain your explanation.', gap=0.3),
                 L("Three paragraphs later, you're apologizing for bringing it up.", gap=0.3), L("And the joke? She'll make it again.", gap=0.55)],
                [S([0], 'feel', 'home', options={'mode': 'call', 'chat': {'time': '9:41', 'from': 'PM · Girls Group', 'in': ["lol she's so dramatic", 'classic her haha'], 'out': ['', ''], 'typed': "that wasn't funny"}},
                   cast={'me': mood('girl', 'tired')}, beats=[{'on': 'friend', 'do': 'notify'}, {'on': 'joke', 'do': 'msgs', 'key': True}],
                   path=[{'at': 'me', 'size': 'mid'}, {'on': 'joke', 'at': 'phone', 'size': 'detail', 'dur': 0.9}]),
                 S([1], 'feel', 'portrait', cast={'me': 'girl'}, beats=[{'on': 'text', 'do': 'look_down'}, {'on': 'kind', 'do': 'forced_smile', 'key': True}]),
                 S([2], 'feel', 'split', cast={'me': 'girl', 'other': mood('woman', 'calm')}, beats=[{'on': 'joke', 'do': 'laugh', 'who': 'other', 'key': True}, {'on': 'sensitive', 'do': 'sad'}],
                   symbols=[{'show': 'tag', 'at': 'me', 'on': 'sensitive', 'label': 'TOO SENSITIVE'}]),
                 S([3], 'fact', 'stage', cast={'me': 'girl'}, beats=[{'on': 'explanation', 'do': 'weary', 'key': True}],
                   symbols=[{'show': 'bubble', 'on': 'explain', 'label': 'IT HURT BECAUSE...'}, {'show': 'bubble', 'on': 'explanation', 'label': 'WHAT I MEANT...'}]),
                 S([4], 'cost', 'room', cast={'me': mood('girl', 'tired')}, beats=[{'on': 'paragraphs', 'do': 'cloud_in'}, {'on': 'apologizing', 'do': 'slump', 'key': True}]),
                 S([5], 'cost', 'stage', options={'crowd': 3, 'crowd_side': 'around'}, cast={'me': 'girl', 'other': mood('woman', 'calm')},
                   beats=[{'on': 'joke', 'do': 'applause'}, {'on': 'again', 'do': 'laugh', 'who': 'other', 'key': True}])])

def expl_end(e, c):
    o = c['other']
    if e == 'B':
        return ([L('There are 4 lines they use to keep you explaining. Have you heard them?', caps='THERE ARE *4 LINES | THEY USE TO KEEP | YOU EXPLAINING. | HAVE YOU *HEARD THEM?')],
                [S([0], 'cost', 'doorway', cast={'me': c['me'], 'other': mood(o, 'calm')}, beats=[{'on': 'explaining', 'do': 'door_try', 'key': True}])])
    return ([L("Here's the hard part. They already understand.", gap=0.5), L("People who care don't need a case file to stop hurting you.", gap=0.3),
             L("Every explanation just teaches them you'll stay.", gap=0.45), L('Your hurt is real, even if they never say sorry.', gap=0.35),
             L('Close the chat. Keep the lesson.', gap=0.45), L('You were never meant to earn kindness by hurting longer.', gap=0.55, vol=0.95),
             L('What did they say when you finally explained? Tell us below.')],
            [S([0], 'fact', 'lens', cast={'me': c['me'], 'other': mood(o, 'calm')}, options={'inside': 'heart'}, beats=[{'on': 'already', 'do': 'lens_in', 'key': True}]),
             S([1], 'fact', 'pinboard', cast={'me': c['me']}, options={'cards': ['face', 'cloud', 'crack', 'clock'], 'who': o},
               beats=[{'on': 'people', 'do': 'pin'}, {'on': 'care', 'do': 'pin2'}, {'on': 'case', 'do': 'pin3'}, {'on': 'file', 'do': 'connect', 'key': True}]),
             S([2], 'fact', 'doorway', cast={'me': c['me'], 'other': mood(o, 'calm')}, beats=[{'on': 'stay', 'do': 'door_try', 'key': True}]),
             S([3], 'help', 'mirror', cast={'me': c['me']}, beats=[{'on': 'real', 'do': 'reflect_glow', 'key': True}, {'on': 'sorry', 'do': 'straighten'}]),
             S([4], 'help', 'home', cast={'me': c['me']}, beats=[{'on': 'close', 'do': 'phone_flip', 'key': True}, {'on': 'lesson', 'do': 'lamp_on'}],
               path=[{'at': 'phone', 'size': 'detail'}, {'on': 'keep', 'at': 'me', 'size': 'mid', 'dur': 0.8}]),
             S([5], 'warm', 'portrait', cast={'me': mood(c['me'], None, light=1)}, beats=[{'on': 'never', 'do': 'eyes_close'}, {'on': 'kindness', 'do': 'light_bright', 'key': True}, {'on': 'longer', 'do': 'halo'}]),
             S([6], 'warm', 'stage', cast={'me': mood(c['me'], None, light=1, halo=1)}, beats=[{'on': 'say', 'do': 'smile', 'key': True}],
               symbols=[{'show': 'bubble', 'at': 'top', 'on': 'tell', 'label': 'tell us below'}])])

# ── captions
CAP_A = {
    ('manip', 'partner'): "His tears only show up when he's caught. Yours are real, and that's how you tell the difference.",
    ('manip', 'parent'): "Her pain only shows up when you're the one hurting. You can love her and still name what happened.",
    ('manip', 'work'): "Her tears showed up right when she was caught. Calm, kind, and clear is not harsh.",
    ('expl', 'partner'): "If you've explained it five times, he already understands. Your hurt doesn't need a better paragraph.",
    ('expl', 'dad'): "They tried, and it still hurt. Both can be true.",
    ('expl', 'friend'): "A real friend changes after the first explanation, not the fifth.",
}
CAP_B = {  # from SCRIPTS.md Type B captions
    ('manip', 'partner'): "#3 is the one he used on you. 👇\n\n4 moves a manipulative partner uses when you call him out:\n\n1. The tears flip: he's caught, so suddenly he's the one who's hurt.\n2. \"After everything I do for you\": every favor becomes a debt you owe.\n3. The memory twist: \"That's not what happened,\" until you doubt yourself.\n4. The cold punishment: he goes silent until you apologize first.\n\nIf he only feels hurt when he's at fault, it isn't hurt. It's a shield.\n\nWhich one have you lived through? Tell us below.",
    ('manip', 'parent'): "The 4th one is why you still feel guilty. 👇\n\n4 moves a manipulative parent uses when you bring up the past:\n\n1. \"So I was a bad mother?\": your hurt becomes an attack on them.\n2. The sacrifice list: \"We gave up everything for you.\"\n3. The rewrite: \"That never happened. You're exaggerating.\"\n4. The guilt hand-off: they cry, and you end up comforting them.\n\nYou can love them and still name what happened.\n\nWhich one did you grow up with? Tell us below.",
    ('manip', 'work'): "Everyone at work falls for #2. 👇\n\n4 moves a manipulative coworker uses when you call them out:\n\n1. Public tears: they cry where everyone can see.\n2. The tone switch: \"I didn't think you'd be so harsh.\" Now your tone is the problem, not what they did.\n3. First story wins: they tell their version before you can.\n4. The non-apology: \"Sorry you feel that way.\"\n\nStay calm, keep the facts, and write things down.\n\nWhich one has someone used on you? Tell us below.",
    ('expl', 'partner'): "If he's said #2, read this twice. 👇\n\n4 lines that keep you explaining, and keep him the same:\n\n1. \"Can we not do this right now?\": there's never a right time.\n2. \"You're overthinking it.\": your feelings get treated like a mistake in thinking.\n3. \"I already said sorry.\": the apology ends the talk, not the behavior.\n4. \"Why are you bringing up old stuff?\": it's old because it never got fixed.\n\nYou don't need a better explanation. You need someone willing to hear the first one.\n\nWhich one have you heard this week? Tell us below.",
    ('expl', 'dad'): "#1 made you feel ungrateful for years. 👇\n\n4 lines parents use that keep you explaining:\n\n1. \"We did our best.\": their effort becomes the reason your hurt doesn't count.\n2. \"You had everything.\": food and a roof don't cancel how it felt.\n3. \"Other kids had it worse.\": someone else's pain doesn't shrink yours.\n4. \"Why are you bringing this up now?\": because you finally feel safe enough to.\n\nBoth can be true: they tried, and it still hurt.\n\nWhich one did you hear growing up? Tell us below.",
    ('expl', 'friend'): "If she says #3, it was never a joke. 👇\n\n4 lines that keep you explaining to a friend:\n\n1. \"It was just a joke.\": a joke that hurts you every time isn't a joke.\n2. \"You're too sensitive.\": your reaction becomes the problem.\n3. \"Everyone else found it funny.\": the group becomes her proof.\n4. \"Okay, I'm sorry you're upset.\": sorry for your feelings, not her words.\n\nA real friend changes after the first explanation.\n\nWhich one has a friend said to you? Tell us below.",
}
CTA_A = {'manip': "What's the worst thing they've ever said to you? Tell us below.", 'expl': 'What did they say when you finally explained? Tell us below.'}
TOPIC = {'manip': (manip_hook, manip_middle, manip_end, ['partner', 'parent', 'work']),
         'expl': (expl_hook, expl_middle, expl_end, ['partner', 'dad', 'friend'])}
TITLE = {'manip': 'The Guilt Flip', 'expl': 'The Explaining Loop'}

# ── order: 12 hook x middle combos (each hook and each middle spread out), each as manip A, manip B, expl A, expl B
HOOKS = ['pain', 'aspiration', 'validation', 'fear']
COMBOS = [(0, 0), (1, 1), (2, 2), (3, 0), (0, 1), (1, 2), (2, 0), (3, 1), (0, 2), (1, 0), (2, 1), (3, 2)]
order = []
for h, m in COMBOS:
    for t in ('manip', 'expl'):
        for e in ('A', 'B'):
            order.append((t, HOOKS[h], m, e))

mus_turn = {}
def next_music(key, pool):
    k = mus_turn.get(key, 0); mus_turn[key] = k + 1
    return pool[k % len(pool)]

made = []
for n, (t, h, mi, e) in enumerate(order, 1):
    hook_f, mid_f, end_f, rels = TOPIC[t]; rel = rels[mi]; c = CTX[rel]
    name = f'RM{n:02d}_{t}_{h}_{rel}_{e}'
    P = ROOT / name
    if name in KEEP or (P.exists() and not FORCE and (P / 'script.json').exists()):
        made.append((name, 'kept')); continue
    hl, hs, card = hook_f(h, c); ml, ms = mid_f(rel, c); el, es = end_f(e, c)
    nicole = h == 'pain' or t == 'expl'
    sp_body, sp_end = (1.2, [1.06, 1.04, 1.04, 1.04, 1.0, 0.94, 1.1]) if nicole else (1.05, [1.0, 1.0, 1.0, 1.0, 0.98, 0.95, 1.05])
    lines = [dict(x, speed=sp_body) for x in hl + ml]
    lines += [dict(x, speed=(sp_end[i] if e == 'A' else (1.06 if nicole else 1.0))) for i, x in enumerate(el)]
    off_m, off_e = len(hl), len(hl) + len(ml)
    shots = copy.deepcopy(hs)
    for s in copy.deepcopy(ms): s['lines'] = [i + off_m for i in s['lines']]; shots.append(s)
    for s in copy.deepcopy(es): s['lines'] = [i + off_e for i in s['lines']]; shots.append(s)
    music = next_music(h, MUSIC[h]) if e == 'A' else next_music('B', MUSIC_B)
    script = {
        'title': f'{TITLE[t]}: {h} hook, {rel}, Type {e}',
        'voice': 'af_nicole' if nicole else OTHER_VOICE[h], 'speed': 0.95, 'lead': 0.15, 'outro': 1.6 if e == 'A' else 2.4, 'gap': 0.25,
        'series': 'boundaries', 'music': f'file:pixabay/{music}.mp3', 'music_norm': 'rms', 'music_db': -5, 'music_duck': 0.3,
        'sfx_soft': True, 'caption_font': FONTS[((n - 1) // 5) % len(FONTS)], 'reveal': off_e,
        'hook_card': card, 'hook_card_t': 1.25, 'script_method': 'classic',
        'finish': {'look': h, **({'calm_from': off_e + 3} if e == 'A' else {})},
        'sources': [f'RM_december/SCRIPTS.md: {t} hook {h} + middle {rel} + Type {e}.'],
        'post': {'caption': CAP_A[(t, rel)] + '\n\n' + CTA_A[t] if e == 'A' else CAP_B[(t, rel)], 'hashtags': ['empath', 'emotionalmanipulation' if t == 'manip' else 'boundaries', 'feltsense']},
        'reel_lab': {'variant': f'RM_december {t} {h} {rel} {e}', 'hook_type': h, 'pillar': '1 personality', 'funnel': 'describe me',
                     'target_action': 'comment' if e == 'A' else 'read caption + comment'},
        'lines': lines,
    }
    if e == 'B': script.update({'format': 'short', 'banner': 'READ THE CAPTION', 'cards_at': off_e})
    scenes = {'kit': 3, 'direction': 'world', 'palette': PALETTE[h], 'shots': shots}
    if e == 'A': scenes['warm_turn'] = {'from_line': off_e + 3, 'to': 'amber', 'over_lines': 2}
    P.mkdir(exist_ok=True)
    for fn, obj in (('script.json', script), ('scenes.json', scenes)):   # write only on change: a newer script.json makes make.py redo the voice
        txt = json.dumps(obj, ensure_ascii=False, indent=2)
        if not (P / fn).exists() or (P / fn).read_text(encoding='utf-8') != txt: (P / fn).write_text(txt, encoding='utf-8')
    made.append((name, f"{script['voice']} · {script['caption_font']} · {music} · {len(lines)} lines"))

(Path(__file__).parent / 'BATCH.md').write_text('# RM_december batch (generated by build_batch.py)\n\n' +
    '\n'.join(f'{i}. {n} | {info}' for i, (n, info) in enumerate(made, 1)) + '\n', encoding='utf-8')
for i, (n, info) in enumerate(made, 1): print(i, n, info)
