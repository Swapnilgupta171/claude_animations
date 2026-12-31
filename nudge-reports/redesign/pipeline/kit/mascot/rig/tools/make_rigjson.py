"""Build step 4: merge the measured data (work/*_auto.json) with the hand-tuned tables below
into rig.json, the single data file the runtime reads.

rig.json is the file to tune afterwards. Re-running this script rebuilds it from scratch,
so copy any hand edits of rig.json back into the AUTHORED tables here first.
All coordinates are in canvas units: the 1254 x 1254 gen/ canvas, origin top-left, y down.
"""
import json
from pathlib import Path

RIG = Path(__file__).parents[1]
auto = json.load(open(RIG / 'work' / 'layers_auto.json'))
hw = json.load(open(RIG / 'work' / 'hands_wardrobe_auto.json'))
mouths = json.load(open(RIG / 'layers' / 'mouths' / 'mouths.json'))

POSE_NAMES = {'neutral': '01-neutral', 'curious': '02-curious', 'confused': '03-confused',
              'skeptical': '04-skeptical', 'surprised': '05-surprised', 'thinking': '06-thinking',
              'whisper': '07-whispering', 'aha': '08-aha', 'reveal': '09-the-reveal'}

# ---------------------------------------------------------------- authored tables
STAGE = dict(margin_x=330, pad_top=330, pad_bottom=90)   # room around the 1254 canvas for hats, props, umbrella
HAND_SLOTS = {   # where a library hand's palm centre sits when a pose has no own hand on that side
    'rest': {'L': [358, 856], 'R': [924, 857]},
    'hold': {'L': [300, 790], 'R': [990, 790]},          # raised, a little out: for held props
}
LIB_HAND_SCALE = 0.92
MOUTH_SCALE = 1.35
# per pose: mouth pivot nudges, idle defaults; 'front' is the synthesised straight-to-camera pose
POSE_EXTRA = {
    'neutral':   dict(mouth_dxy=[0, 0]),
    'curious':   dict(mouth_dxy=[0, 0]),
    'confused':  dict(mouth_dxy=[0, 6]),
    'skeptical': dict(mouth_dxy=[0, 2]),
    'surprised': dict(mouth_dxy=[0, 6]),
    'thinking':  dict(mouth_dxy=[0, 2]),
    'whisper':   dict(mouth_dxy=[0, 0]),
    'aha':       dict(mouth_dxy=[0, 0]),
    'reveal':    dict(mouth_dxy=[0, 0]),
}
# wardrobe: slot anchor + offset (canvas), width (canvas units), rotation (deg, counter-clockwise),
# z layer, and for props the grip point (item-image px, measured on gen/E-wardrobe) and the
# direction the handle points away from the hand ('axis', item-image vector), default hand side.
# z: back (behind body) | face (over face, under mouth) | neck | head | prop (held, under the hand) | hand (replaces a hand)
WARDROBE = {
    'fedora':     dict(slot='head', off=[0, 0], w=600, rot=13, pivot=[0.5, 0.80], z='head'),
    'tophat':     dict(slot='head', off=[-6, -8], w=440, rot=13, pivot=[0.5, 0.86], z='head'),
    'cap':        dict(slot='head', off=[6, 12], w=560, rot=12, pivot=[0.48, 0.80], z='head'),
    'sunhat':     dict(slot='head', off=[0, 10], w=760, rot=12, pivot=[0.5, 0.78], z='head'),
    'headphones': dict(slot='head', off=[0, 250], w=800, rot=10, pivot=[0.5, 0.5], z='head'),
    'sunglasses': dict(slot='eyes', off=[-4, 8], w=600, rot=14, pivot=[0.5, 0.5], z='face'),
    'beard':      dict(slot='mouth', off=[0, -26], w=360, rot=8, pivot=[0.5, 0.25], z='face',
                       mouth_hole=dict(c=[0, 22], r=[50, 38])),
    'bowtie':     dict(slot='neck', off=[0, 0], w=230, rot=6, pivot=[0.5, 0.5], z='neck'),
    'lei':        dict(slot='neck', off=[0, -6], w=470, rot=8, pivot=[0.5, 0.5], z='ring'),
    'scarf':      dict(slot='neck', off=[0, 60], w=400, rot=6, pivot=[0.5, 0.3], z='ring'),
    'swimring':   dict(slot='waist', off=[0, 0], w=560, rot=6, pivot=[0.5, 0.5], z='ring'),
    'magnifier':  dict(slot='hand', side='R', w=290, grip=[159, 461], axis=[0, -1], tilt=18, z='prop'),
    'wand':       dict(slot='hand', side='R', w=430, grip=[104, 320], axis=[1, -1], tilt=28, z='prop'),
    'megaphone':  dict(slot='hand', side='R', w=380, grip=[90, 349], axis=[0.25, -1], tilt=-8, z='prop'),
    'umbrella':   dict(slot='hand', side='L', w=780, grip=[360, 650], axis=[0, -1], tilt=12, z='prop_back',
                       hold=[250, 640]),
    'foamfinger': dict(slot='hand', side='R', w=250, grip=[145, 400], axis=[0, -1], tilt=10, z='hand'),
}
OUTFITS = {
    'plain': [], 'detective': ['fedora', 'magnifier'], 'magician': ['tophat', 'bowtie', 'wand'],
    'beach': ['sunhat', 'sunglasses', 'lei', 'umbrella'], 'fan': ['cap', 'scarf', 'foamfinger'],
    'dj': ['headphones', 'sunglasses'], 'announcer': ['cap', 'megaphone'], 'oldtimer': ['beard', 'bowtie'],
    'pool': ['swimring', 'sunglasses'],
}
ANCHORS_SHARED = {   # the hood never moves between poses, so these are shared
    'head': [640, 222], 'neck': [716, 876], 'waist': [700, 960],
}

# ---------------------------------------------------------------- merge
# which screen side each library hand is drawn for (it is mirrored on the other side)
HAND_FACES = {'relaxed': 'L', 'presenting': 'R', 'pointing': 'R', 'fist': 'L', 'whisper': 'R',
              'chin': 'R', 'shrug': 'R', 'grip': 'L'}
for k, v in HAND_FACES.items():
    hw['hands'][k]['faces'] = v
rig = dict(
    version=1, canvas=[1254, 1254], stage=STAGE, ink=auto['ink'], cream=[253, 236, 214],
    eye_cream=[255, 243, 228], tail_y=auto['tail_y'], void_bbox=auto['void_bbox'],
    layers=dict(body=auto['body'], tail=auto['tail'], void='../work/void.png'),
    mouths=dict(dir='mouths', **mouths, scale=MOUTH_SCALE),
    hand_slots=HAND_SLOTS, lib_hand_scale=LIB_HAND_SCALE, hands=hw['hands'],
    wardrobe={}, outfits=OUTFITS, anchors=ANCHORS_SHARED, poses={},
)
for k, v in WARDROBE.items():
    rig['wardrobe'][k] = dict(hw['wardrobe'][k], **v)
for name, stem in POSE_NAMES.items():
    p = auto['poses'][stem]
    eyes = p['eyes']
    # pupil size shared by both eyes of a pose (the larger measurement: one is often clipped by a lid)
    maj = max(eyes[s]['pupil']['ax'][0] for s in 'LR'); mnr = max(eyes[s]['pupil']['ax'][1] for s in 'LR')
    mr = p['mouth_rest']; ex = POSE_EXTRA[name]
    piv = [(mr['bbox'][0] + mr['bbox'][2]) / 2 + ex['mouth_dxy'][0], mr['bbox'][1] + 6 + ex['mouth_dxy'][1]]
    ec = [eyes[s]['white']['c'] for s in 'LR']
    rig['poses'][name] = dict(
        src=f'gen/B-poses/{stem}.png',
        eyes={s: dict(img=eyes[s]['img'], at=eyes[s]['at'], c=eyes[s]['white']['c'], bbox=eyes[s]['bbox'],
                      pupil_default=eyes[s]['pupil']['c']) for s in 'LR'},
        pupil=dict(rx=round(mnr, 1), ry=round(maj, 1)),
        body=p.get('body'), brows=p['brows'], mouth_rest=dict(img=mr['img'], at=mr['at']),
        mouth=dict(pivot=[round(piv[0], 1), round(piv[1], 1)], view='3q', rot=0),
        hands=p['hands'],
        anchors=dict(eyes=[round((ec[0][0] + ec[1][0]) / 2, 1), round((ec[0][1] + ec[1][1]) / 2, 1)],
                     mouth=[round(piv[0], 1), round(piv[1], 1)]),
    )
# synthesised straight-to-camera pose: neutral face, pupils centred, symmetric 'front' mouths, no smirk
fr = json.loads(json.dumps(rig['poses']['neutral']))
fr['src'] = 'synthesised from neutral'
fr['mouth']['view'] = 'front'
fr['mouth']['pivot'] = [fr['mouth']['pivot'][0] - 6, fr['mouth']['pivot'][1] + 4]
fr['anchors']['mouth'] = fr['mouth']['pivot']
fr['default_look'] = [0.0, 0.05]
fr['default_mouth'] = 'closed'
rig['poses']['front'] = fr
json.dump(rig, open(RIG / 'rig.json', 'w'), indent=1)
print('rig.json written:', len(rig['poses']), 'poses,', len(rig['hands']), 'hands,', len(rig['wardrobe']), 'wardrobe items')
