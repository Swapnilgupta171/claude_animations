# venv python (scipy). From the masks dumped by analyze_faces.py, saves per pose:
#   <pose>_mouth.npy  : baked mouth area (dilated) to paint black, so code-drawn mouths replace it
#   <pose>_eyeL.npy / _eyeR.npy : filled eye whites (incl. pupils) for blinks
# plus rig.json with bboxes and mouth centre/size. Component ids were picked by hand from analyze output.
import json
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
W = Path(__file__).parent / 'masks'
PICK = {  # pose: (mouth id, left-eye id, right-eye id)
    'master': (8, 7, 3), '01-neutral': (8, 7, 3), '02-curious': (8, 6, 3), '03-confused': (8, 6, 3),
    '04-skeptical': (7, 6, 4), '05-surprised': (7, 4, 3), '06-thinking': (8, 5, 3),
    '07-whispering': (8, 7, 4), '08-aha': (6, 4, 3), '09-the-reveal': (7, 6, 3),
}
rig = {}
for pose, (m, el, er) in PICK.items():
    light = np.load(W / f'{pose}_light.npy')
    lab, _ = nd.label(light)
    def comp(i, dil=0):
        mm = nd.binary_fill_holes(lab == i)
        if dil: mm = nd.binary_dilation(mm, iterations=dil)
        return mm
    mouth = comp(m, 5); L = comp(el, 1); R = comp(er, 1)
    np.save(W / f'{pose}_mouth.npy', mouth); np.save(W / f'{pose}_eyeL.npy', L); np.save(W / f'{pose}_eyeR.npy', R)
    def bb(mm):
        ys, xs = np.where(mm); return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    mb = bb(comp(m))
    rig[pose] = dict(mouth_bbox=mb, mouth_c=[(mb[0] + mb[2]) / 2, (mb[1] + mb[3]) / 2],
                     eyeL=bb(L), eyeR=bb(R))
json.dump(rig, open(Path(__file__).parent / 'rig.json', 'w'), indent=1)
print(json.dumps(rig, indent=0))
