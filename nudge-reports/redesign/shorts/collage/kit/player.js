// Preview player: audio is the clock. draw(t) must be a pure function of t. ?bare&t=3.2 shows one clean frame.
export function player({total,draw,audio}){
 const q=new URLSearchParams(location.search),$=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
 const bar=$('<div id="bar"><button id="pp" type="button">Play</button><span id="time"></span><input id="seek" type="range" min="0" step="0.01" aria-label="Seek"><button id="rs" type="button">Restart</button></div>'),big=$('<button id="big" type="button" aria-label="Play">▶</button>');
 document.body.append(bar,big);const a=new Audio(audio);a.preload='auto';window.audio=a;window.TOTAL=total;
 const sk=bar.querySelector('#seek'),tm=bar.querySelector('#time'),pp=bar.querySelector('#pp'),st=document.getElementById('stage'),fit=document.getElementById('fit');sk.max=total;
 const size=()=>{const r=fit.getBoundingClientRect();st.style.transform=`scale(${Math.min(r.width/1080,r.height/1920)})`};addEventListener('resize',size);
 if(q.has('bare'))document.body.classList.add('bare');size();
 let at=+(q.get('t')||0),wall=0,ended=false;
 const show=t=>{draw(t);sk.value=t;tm.textContent=t.toFixed(1)+' / '+total.toFixed(1)+' s'};
 const ui=()=>{pp.textContent=a.paused?'Play':'Pause';big.style.display=a.paused&&!q.has('bare')?'':'none'};
 const go=()=>{if(a.paused){if(at>=total-.1)at=0;a.currentTime=at;a.play()}else a.pause()};
 window.__seek=t=>{at=Math.max(0,Math.min(total-.01,t));a.currentTime=at;show(at)};
 a.onplay=a.onpause=ui;a.onended=()=>{at=total-.01;ui()};pp.onclick=big.onclick=go;bar.querySelector('#rs').onclick=()=>{__seek(0);if(a.paused)go()};
 sk.oninput=()=>__seek(+sk.value);st.onclick=go;
 addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&e.code==='Space')return;if(e.code==='Space'){e.preventDefault();go()}if(e.code==='ArrowRight')__seek(at+1);if(e.code==='ArrowLeft')__seek(at-1)});
 let last=0;const loop=n=>{const dt=(n-last)/1000;last=n;if(!a.paused){at+=dt;if(Math.abs(at-a.currentTime)>.07)at=a.currentTime;at=Math.min(at,total-.01);show(at)}requestAnimationFrame(loop)};
 ui();show(at);requestAnimationFrame(loop);window.__ready=true;
}
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},
 out3=x=>1-Math.pow(1-cl(x),3),out5=x=>1-Math.pow(1-cl(x),5),back=x=>{x=cl(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)},rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const one=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+src));i.src=src});
let busy=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));   // at most 4 at a time, 5 tries: the little preview server drops bursts
export const load=async src=>{while(busy>=4)await wait(15);busy++;try{for(let n=0;;n++)try{return await one(src)}catch(e){if(n>=4)throw e;await wait(200*(n+1))}}finally{busy--}};
