import json;from pathlib import Path
V=json.loads((Path(__file__).parent/'voice.json').read_text(encoding='utf8'))['lines'];w=lambda i,j=0:V[i]['words'][j][1]
DUR=30.6;BIG=[(10.1,11.5)]
STOPS=[(0,.01,250,1610,440,1),(3.65,4.3,850,1630,400,-1),(6.35,6.95,240,1610,420,1),(10.15,10.5,540,1555,720,1),(11.2,11.8,230,1620,400,1),(21.2,21.9,860,1620,400,-1),(26.1,27.4,540,1440,620,1)]
P={'R':'pointing'}
A=[(0,dict(pose='curious',look=(.5,-.9),hands={},hat=0,brow=0)),(w(0,4),dict(pose='surprised',look='viewer')),(w(0,7),dict(pose='neutral',hands=P,look=(.6,-.8))),(3.7,dict(pose='whisper',hands={},look='viewer')),(w(1,5),dict(pose='curious',look=(-.6,-.8))),
 (6.4,dict(pose='thinking',look=(.6,-.8))),(w(2,5),dict(look='viewer')),(w(3,2),dict(pose='skeptical',look='viewer')),(w(3,6),dict(pose='aha',look='viewer',brow=.5)),(11.25,dict(pose='curious',hat=1,look=(.5,-.9),brow=0)),(w(4,10),dict(look='viewer')),
 (w(5,3),dict(pose='surprised',look=(.6,-.8))),(w(5,8),dict(pose='skeptical',look='viewer')),(w(6,0)-.05,dict(pose='whisper',look='viewer')),(w(6,4),dict(look=(.6,-.8))),(21.2,dict(pose='curious',look=(-.6,-.8))),(w(7,7),dict(look='viewer',pose='neutral')),(w(7,10),dict(pose='skeptical',look=(-.6,-.7))),(w(7,13),dict(look='viewer')),
 (26.1,dict(pose='neutral',hands=P,look=(0,-.9))),(w(9,1),dict(pose='reveal',hands={},look='viewer')),(28.9,dict(pose='neutral',hands=P,look=(0,-.9))),(29.5,dict(look='viewer'))]
BL=[1.0,3.0,5.6,7.9,9.9,12.4,14.9,17.0,19.8,22.3,24.0,25.9,28.0,30.0]
CUES=[(.05,'impact-medium-soft',-9),(w(0,1),'writing-marker-draw',-13),(w(0,4),'foley-paper-touch',-12),(w(0,5),'foley-paper-slide',-13),(w(0,7),'impact-light-firm',-12),(3.65,'whoosh-medium-soft',-12),(w(1,1),'writing-marker-draw',-13),(w(1,3),'writing-marker-draw',-14),(w(1,5),'impact-medium-soft',-10),(6.35,'whoosh-medium-soft',-13),(w(2,0),'foley-paper-touch',-12),(w(3,2),'writing-marker-draw',-13),(w(3,5),'impact-medium-soft',-10),(10.15,'whoosh-slow-soft',-11),
 (11.2,'whoosh-medium-soft',-13),(w(4,2),'foley-paper-touch',-12),(w(4,7),'props-page-turn',-12),(w(5,3),'impact-medium-soft',-9),(w(5,9),'foley-paper-slide',-13),(w(6,0),'props-page-turn',-12),(w(6,4),'impact-deep-soft',-8),(21.15,'whoosh-medium-soft',-13),(w(7,7),'foley-paper-touch',-13),(w(7,10),'foley-paper-slide',-12),(w(7,13),'impact-medium-soft',-10),(26.1,'whoosh-slow-soft',-9),(w(8,0)+.05,'impact-deep-soft',-8),(28.9,'impact-light-firm',-10)]
GROOVE=[(0,3.6,False),(3.75,w(3,5)-.1,True),(11.3,w(5,3)-.1,True),(17.6,w(6,4)-.1,False),(21.2,w(7,10)-.1,True),(27.0,30.0,False)]
CHORDS=[(w(6,4),[45,57,60,64]),(28.9,[48,60,64,67,72])]
