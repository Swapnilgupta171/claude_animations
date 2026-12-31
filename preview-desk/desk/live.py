"""Live drawing: serves the engines' own pages with small in-memory edits, so layers can be switched off.
The engine files on disk are never changed. If an engine changes and an edit no longer fits, that one switch
disappears from the desk; the picture still draws."""
import json
import re

BRIDGE = "<script>window.DESK_OFF={};window.DESK={off:DESK_OFF,layers:%s,ready:()=>false};</script>"


def fs_main(src, base):
    """engine/main.js of the Felt Sense engines."""
    layers = []

    def edit(layer, pat, rep):
        nonlocal src
        new, k = re.subn(pat, rep, src, count=1, flags=re.M)
        if k:
            src = new
            if layer and layer not in layers:
                layers.append(layer)

    edit("scene", r"^(function renderShot\(i, lt, d, t\) \{)", r"\1 if (OFF.scene) return;")
    edit("camera", r"const cam = \(typeof sh\.camera", "const cam = OFF.camera ? {} : (typeof sh.camera")
    edit("transition", r"const tr = i > 0 \? ", "const tr = i > 0 && !OFF.transition ? ")
    edit("hook", r"^  drawHookCard\(t\);", "  if (!OFF.hook) drawHookCard(t);")
    edit("caption", r"^  drawCaption\(t, sh\.capY\);", "  if (!OFF.caption) drawCaption(t, sh.capY);")
    edit(None, r"^    OP\.ready = true;", """    OP.ready = true;
    window.DESK.layers = %s.filter((l) => l !== 'camera' || !shots.some((s) => s.canvas));
    window.DESK.draw = (t) => draw(t); window.DESK.canvas = () => cv; window.DESK.ready = () => true;
    window.DESK.pick = (x, y, t) => {
      QA.symbols = []; QA.faces = []; draw(t); const S = QA.symbols, F = QA.faces; QA.symbols = null;
      const px = x * W, py = y * H, inside = (b) => px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3];
      const cap = captionList().find((c) => t >= c.s && t < c.e), sh = shots.filter((s) => s.at <= t).pop(), cy = (sh && sh.capY) ?? 1470;
      if (!OFF.caption && cap && Math.abs(py - cy) < 85) return { track: 'caption' };
      if (!OFF.hook && script.hook_card && t < (script.hook_card_t ?? 2.2) && py > 150 && py < 560) return { track: 'hook' };
      const s = S.find((q) => q.box && inside(q.box)); if (s) return { track: 'scene', what: s.type };
      if (F.some(inside)) return { track: 'scene', what: 'a face' };
      return { track: 'scene' };
    };""" % json.dumps(layers))
    return "const OFF = window.DESK_OFF;\n" + src


def fs_paths(src, base):
    """The engine asks for /script.json, /scenes.json and /data/...: point those at this project."""
    return re.sub(r"(['\"`])/(script\.json|scenes\.json|data/)", lambda m: f"{m.group(1)}{base}/{m.group(2)}", src)


def fs_index(src):
    css = "<style>html,body{background:#000!important}canvas,body.capture canvas{width:100vw!important;height:100vh!important;object-fit:contain}#play{display:none!important}</style>"
    return src.replace("</head>", BRIDGE % "[]" + css + "</head>")


GROUPS = {"vid": "footage", "doc": "document", "pin": "graphic", "plan": "graphic", "boxes": "graphic", "counter": "graphic", "det": "graphic", "vu": "graphic",
          "strobe": "light", "shade": "light", "hud": "hud", "tty": "text", "cap": "caption"}
# the smallest thing under the pointer wins; anything that fills the frame (shade, grain, backdrop) does not count
PICK = """const big=innerWidth*innerHeight*.7,el=[...document.querySelectorAll('[data-desk-item],[data-desk-item] *,[data-desk-layer=caption] *')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);
return r.width&&r.height&&r.width*r.height<big&&x*innerWidth>=r.left&&x*innerWidth<=r.right&&y*innerHeight>=r.top&&y*innerHeight<=r.bottom&&c.visibility!=='hidden'&&e.checkVisibility({opacityProperty:true})?{e,a:r.width*r.height}:null}).filter(Boolean).sort((p,q)=>p.a-q.a).map(q=>q.e.closest('[data-desk-item],[data-desk-layer=caption]'))[0];
return el?{track:el.dataset.deskLayer,item:el.dataset.deskItem}:{track:'scene'};"""


def css_layers(layers):
    return "<style>#bar{display:none!important}" + "".join(f"html.off-{l} [data-desk-layer={l}]{{visibility:hidden!important}}html.off-{l} [data-desk-layer={l}] *{{visibility:hidden!important}}" for l in layers) + "</style>"


TOGGLE = "for(const l of window.DESK.layers)document.documentElement.classList.toggle('off-'+l,!!DESK_OFF[l]);"


def nw_short(src):
    layers = ["footage", "document", "graphic", "light", "hud", "text", "caption", "impact"]
    src = src.replace("d.items = (sc.items || []).map(it => { const m = M[it.k](it);",
                      "d.items = (sc.items || []).map((it, j) => { const m = M[it.k](it); m.el.dataset.deskLayer = (%s)[it.k] || 'graphic'; m.el.dataset.deskItem = `i${i}-${j}`;" % json.dumps(GROUPS))
    src = src.replace('<div id="redf">', '<div id="redf" data-desk-layer="impact">').replace('<div id="whtf">', '<div id="whtf" data-desk-layer="impact">')
    tail = """<script>(()=>{document.getElementById('bar').style.display='none';dispatchEvent(new Event('resize'));const D=window.DESK;D.ready=()=>!!window.READY;D.layers=%s;
D.draw=(t,p)=>{window.PLAYING=!!p;%srender(t)};D.pick=(x,y,t)=>{%s}})();</script>""" % (json.dumps(layers), TOGGLE, PICK)
    return src.replace("<script>\nconst Q", BRIDGE % "[]" + css_layers(layers) + "<script>\nconst Q", 1) + tail


LONG = {"ov": "film", "doc": "document", "img": "document", "board": "document", "loupe": "document", "shade": "light", "shadow": "light",
        **{k: "graphic" for k in ("clock", "route", "string", "inkc", "mapplan", "radar", "dots", "optical", "cursor", "rec", "code")}}


def nw_long(src):
    layers = ["scene", "film", "document", "graphic", "light", "text", "caption"]
    hook = """window.render = t => {"""
    boot = """SC.forEach((s, i) => { s.bp.dataset.deskLayer = 'scene'; s.bp.dataset.deskItem = `scene-${i}`; (s.layers || []).forEach((L, j) => { if (!L.dp) return; L.dp.dataset.deskLayer = (%s)[L.type] || 'text'; L.dp.dataset.deskItem = `l${i}-${j}`; }); });
$('caps').dataset.deskLayer = 'caption'; FILM.forEach(v => v.dataset.deskLayer = 'film');
window.DESK.layers = %s; window.DESK.draw = (t, p) => { %s render(t, !!p); grain(Math.floor(t * 24)); }; window.DESK.pick = (x, y, t) => { %s }; window.DESK.ready = () => !!window.READY;
""" % (json.dumps(LONG), json.dumps(layers), TOGGLE, PICK)
    if hook not in src:
        return src
    src = src.replace(hook, boot + hook, 1)
    return src.replace("</head>", BRIDGE % "[]" + css_layers(layers) + "</head>", 1) if "</head>" in src else src.replace("<style>", BRIDGE % "[]" + css_layers(layers) + "<style>", 1)


def nr_wall(src):
    css = "<style>html,body{background:#000!important;overflow:hidden}canvas{display:block;width:100vw!important;height:100vh!important;object-fit:cover}</style>"
    tail = """<script>(()=>{const D=window.DESK,O=window.DESK_OFF;D.layers=['scene','nudge','credit','text'].filter(l=>l!=='credit'||typeof credit==='function');
const n0=nudge,s0=beats,r0=rev,o0=over,c0=credit;nudge=(...a)=>O.nudge||n0(...a);beats=(...a)=>O.scene||s0(...a);rev=(...a)=>O.text||r0(...a);over=(...a)=>O.text||o0(...a);credit=(...a)=>O.credit||c0(...a);
const p0=put,l0=label,i0=ink,T={};let hits=null;label=(n,s,...a)=>{T[n]=s;return l0(n,s,...a)};ink=(n,s,...a)=>{T[n]=s;return i0(n,s,...a)};
const hit=(n,x,y,o)=>{const q=SP[n];if(!hits||!q)return;const k=kd(o.d||0)*(o.s||1);hits.push({n,x:540+(x-c_.x)*k/(o.s||1),y:HY+(y-c_.y)*k/(o.s||1),w:q.w*k/2,h:q.h*k/2})};
put=(n,x,y,o={})=>{if(O.text&&T[n])return;hit(n,x,y,o);return p0(n,x,y,o)};if(typeof fall==='function'){const f0=fall;fall=(n,...a)=>O.text&&T[n]?undefined:f0(n,...a)}const r1=rev;rev=(n,x,y,t,t0,o={})=>{if(t>=t0&&!O.text)hit(n,x+LX,y,{d:30,...o});return r1(n,x,y,t,t0,o)};
let last=-1;const want=t=>Math.min(Math.floor(DUR*FPS)-1,Math.floor(t*FPS+.01));
D.ready=()=>!!window.ready;D.canvas=()=>cv;D.draw=(t)=>{const i=want(t);last=t;const go=()=>render(cv.getContext('2d'),t);go();for(let k=0;k<8;k++)loadN(Math.min(want(DUR),i+k)).then(()=>{if(!k&&last===t)go()}).catch(()=>{})};
D.pick=(x,y,t)=>{const n=where(t),px=x*W,py=y*H;if(Math.abs(px-n[0])<n[2]*.42&&Math.abs(py-n[1]+n[2]*.0)<n[2]*.55)return{track:'nudge'};
hits=[];D.draw(t);const S=hits;hits=null;const s=S.filter(h=>Math.abs(px-h.x)<h.w&&Math.abs(py-h.y)<h.h&&h.w*h.h*4<W*H*.8).pop();if(!s)return{track:'scene'};
return T[s.n]?{track:'text',item:'lab-'+s.n,what:'the label '+T[s.n]}:{track:'scene',what:'the picture '+s.n}}})();</script>"""
    return src.replace('<canvas id="cv">', BRIDGE % "[]" + css + '<canvas id="cv">', 1) + tail
