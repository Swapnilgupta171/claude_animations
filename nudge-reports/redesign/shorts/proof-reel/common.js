/* shared drawn pieces: nothing from the other page's videos is ever shown */
function secret(n,w,h,stamp){bake(n,w,h,()=>{ctx.fillStyle='#F1ECDF';ctx.fill(rough(w,h,w,3));tex(w,h,'tw0',.3);ctx.fillStyle='#26211c';ctx.fillRect(-w/2+20,-h/2+20,w-40,h-40);
 ctx.fillStyle='#8d877c';ctx.beginPath();ctx.moveTo(-w*.1,-h*.2);ctx.lineTo(w*.14,-h*.11);ctx.lineTo(-w*.1,-h*.02);ctx.fill();
 ctx.fillStyle='#0c0a09';for(let i=0;i<3;i++)ctx.fillRect(-w*.36,h*(.22+i*.075),w*(.72-i*.14),h*.045);
 ctx.save();ctx.translate(0,h*.09);ctx.rotate(-.17);ctx.strokeStyle=ctx.fillStyle='#e8343f';ctx.lineWidth=w*.022;ctx.strokeRect(-w*.38,-w*.12,w*.76,w*.24);ctx.font=font(w*.2,900);ctx.textAlign='center';ctx.fillText(stamp,0,w*.072);ctx.restore()},{m:44,sb:18})}
function person(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y-46*s,56*s,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(x-112*s,y+132*s);ctx.bezierCurveTo(x-108*s,y+6*s,x+108*s,y+6*s,x+112*s,y+132*s);ctx.fill()}
function plane(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-s,y-s*.1);ctx.lineTo(x+s,y-s*.75);ctx.lineTo(x+s*.15,y+s*.8);ctx.lineTo(x-s*.1,y+s*.2);ctx.closePath();ctx.fill()}
