import json;from pathlib import Path
V=json.loads((Path(__file__).parent/'voice.json').read_text(encoding='utf8'))['lines'];w=lambda i,j=0:V[i]['words'][j][1]
DUR=37.6;BIG=[(30.2,30.3)]
STOPS=[(0,.01,240,1640,400,1),(5.15,5.85,860,1640,400,-1),(8.25,8.9,240,1610,420,1),(10.8,11.45,230,1630,390,1),(15.35,15.95,190,1660,360,1),(20.05,20.65,240,1620,420,1),(25.4,26.0,850,1610,420,-1),(28.35,29.05,240,1610,420,1),(33.4,34.7,540,1440,620,1)]
P={'R':'pointing'}
A=[(0,dict(pose='curious',look=(.5,-.9),hands={},hat=0,brow=0)),(w(1,0),dict(look='viewer')),(w(2,3),dict(pose='neutral',look=(.3,-.8))),(w(3,3),dict(pose='surprised',look=(-.6,-.8))),(w(3,7),dict(look='viewer')),
 (8.3,dict(pose='thinking',look=(.6,-.8))),(w(4,6),dict(pose='neutral',look='viewer')),(10.85,dict(pose='curious',look=(.6,-.8))),(w(5,6),dict(pose='neutral',look='viewer')),(w(6,0),dict(pose='whisper')),
 (15.35,dict(pose='curious',hat=1,look=(.5,-.9))),(w(7,4),dict(look='viewer',pose='skeptical')),(w(8,2),dict(pose='surprised',look=(.6,-.8))),(w(8,4),dict(look='viewer')),
 (20.1,dict(pose='aha',look='viewer')),(w(10,1),dict(pose='thinking',look=(.3,-.9))),(w(11,1),dict(look=(.8,-.8))),(w(11,5),dict(pose='neutral',hands=P,look='viewer')),
 (w(12,0),dict(pose='skeptical',hands={},look='viewer')),(w(13,1),dict(pose='curious',hat=2,look=(-.6,-.8))),(w(13,4),dict(look='viewer')),(28.4,dict(pose='whisper',hat=1,look='viewer')),(w(14,4),dict(look=(.6,-.8))),
 (w(15,0),dict(pose='thinking',look='viewer')),(w(15,7),dict(look=(.6,-.6))),(w(15,9),dict(pose='skeptical',look='viewer')),(33.5,dict(pose='neutral',hands=P,look=(0,-.9))),(w(17,3),dict(pose='reveal',hands={},look='viewer')),(36.1,dict(pose='neutral',hands=P,look=(0,-.9))),(36.7,dict(look='viewer'))]
BL=[.9,2.6,5.0,7.6,9.9,12.2,14.8,17.3,19.6,22.6,25.2,27.6,29.9,32.0,34.9,36.9]
CUES=[(.05,'impact-medium-soft',-9),(w(1,0),'foley-paper-slide',-12),(w(2,3),'foley-paper-touch',-12),(5.15,'whoosh-medium-soft',-13),(w(3,3),'impact-medium-soft',-8),(w(3,3)+.05,'writing-marker-draw',-13),(8.2,'whoosh-medium-soft',-13),(w(4,6),'impact-light-firm',-11),(10.75,'whoosh-medium-soft',-13),(w(5,6),'impact-medium-soft',-10),(w(6,0),'foley-paper-touch',-12),
 (15.3,'whoosh-medium-soft',-13),(w(7,4),'impact-light-firm',-11),(w(8,2),'props-page-turn',-11),(w(8,4),'impact-deep-soft',-8),(w(8,4)-.1,'writing-marker-draw',-13),(20.0,'whoosh-medium-soft',-13),(w(9,0),'impact-light-firm',-11),(w(10,1),'foley-paper-touch',-12),(w(11,1),'foley-paper-slide',-12),(w(11,5),'impact-medium-soft',-10),(25.35,'whoosh-medium-soft',-13),(w(12,2),'impact-medium-soft',-10),(w(13,4),'writing-marker-draw',-13),(28.3,'whoosh-medium-soft',-13),(w(14,4),'writing-marker-draw',-13),(w(15,4),'foley-paper-touch',-12),(w(15,7),'foley-paper-slide',-12),(w(15,9),'impact-medium-soft',-9),(33.4,'whoosh-slow-soft',-9),(w(16,0)+.05,'impact-deep-soft',-8),(36.1,'impact-light-firm',-10)]
GROOVE=[(0,w(3,3)-.1,False),(8.3,w(8,2)-.1,True),(20.2,w(12,0)-.1,True),(26.9,w(15,9)-.1,True),(34.2,37.0,False)]
CHORDS=[(w(8,4),[45,57,60,64]),(36.1,[48,60,64,67,72])]
