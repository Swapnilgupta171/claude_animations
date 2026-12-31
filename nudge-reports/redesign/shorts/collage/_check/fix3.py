def sub(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:70],s.count(a));s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
sub('kit/board.js',[("o.t=s.T+.05*ln++;o.a='land'","o.solid=!ln;o.t=s.T+.05*ln++;o.a='land'"),
("al=ss(0,1,(l+.05)/.1)}","al=o.solid?1:ss(0,1,(l+.05)/.1)}"),
("[[1,1.075,0,0],[1.08,1.005,10,0],[1.045,1.06,-34,26],[1,1.07,22,-10],[1.075,1.01,-16,8]]","[[.98,1.035,0,0],[1.035,.98,10,0],[1.01,1.025,-30,24],[.98,1.035,20,-10],[1.035,.985,-16,8]]")])
sub('kit/send.py',[("V='-calm' if '--calm' in sys.argv else '';","V='-calm' if '--calm' in sys.argv else '';import os;TAG=os.environ.get('TAG','');NOTE=os.environ.get('NOTE','CALM VERSION: fewer moving parts, smoother. Use this one.');"),
("f'{n}{V} {k} '","f'{n}{V}{TAG} {k} '"),("f'{n}{V} {k} {o}\\n'","f'{n}{V}{TAG} {k} {o}\\n'"),
("'\\nCALM VERSION: fewer moving parts, smoother. Use this one.'","'\\n'+NOTE")])
