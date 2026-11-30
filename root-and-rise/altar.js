/* Root & Rise · hand-drawn interactive altar (FirstGlance Studio concept)
   Altar(canvas,{onFlower(count), interactive:true, seed}) */
(function(){
const TAU=Math.PI*2;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const PAL={indigo:'#2C3A66',indigo2:'#1F2A4D',rose:'#D88C8A',rose2:'#B9645F',mustard:'#D9A441',cream:'#F3E7CF',cream2:'#E7D6B4',teal:'#3E7C77',teal2:'#2C5E5A',leaf:'#6F8C5C',leaf2:'#8FA77A',leafD:'#4E6A42',gold:'#C9A55C',brass:'#B8893C',pink:'#EBA7B8',pink2:'#D97C97',white:'#FBF4EA',orange:'#E58A3A',amethyst:'#9C83C4',quartz:'#F1C4CC'};
const FLOWER_PAL=[[PAL.pink,PAL.pink2],[PAL.white,'#EADBC8'],['#F3B66B','#D98A3A'],['#C9A3E0','#9D75BE'],['#F28E7A','#C9604E']];

function drawStatic(ctx,R,seed){
 const r=rng(seed);
 // soft shadow under cloth
 ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=R*.08;ctx.shadowOffsetY=R*.03;ctx.fillStyle=PAL.indigo2;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.fill();ctx.restore();
 // fringe
 ctx.strokeStyle='rgba(243,231,207,.75)';ctx.lineWidth=Math.max(1,R*.004);for(let i=0;i<260;i++){const a=i/260*TAU+r()*.01,l=R*(.035+r()*.02);ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.995,Math.sin(a)*R*.995);ctx.quadraticCurveTo(Math.cos(a+.01)*(R+l*.6),Math.sin(a+.01)*(R+l*.6),Math.cos(a+(r()-.5)*.02)*(R+l),Math.sin(a+(r()-.5)*.02)*(R+l));ctx.stroke()}
 const band=(r1,r2,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r1*R,0,TAU);ctx.arc(0,0,r2*R,0,TAU,true);ctx.fill()};
 const ring=(rr,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,rr*R,0,TAU);ctx.stroke()};
 band(1,.92,PAL.indigo);
 for(let i=0;i<120;i++){const a=i/120*TAU;ctx.fillStyle=i%2?PAL.cream:PAL.mustard;ctx.beginPath();ctx.arc(Math.cos(a)*R*.96,Math.sin(a)*R*.96,R*(i%2?.006:.009),0,TAU);ctx.fill()}
 ring(.92,PAL.gold,R*.006);
 band(.92,.85,PAL.rose);
 for(let i=0;i<64;i++){const a=i/64*TAU,cx=Math.cos(a)*R*.885,cy=Math.sin(a)*R*.885;ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.fillStyle=PAL.white;ctx.beginPath();const s=R*.018;ctx.moveTo(0,-s);ctx.lineTo(s*.6,0);ctx.lineTo(0,s);ctx.lineTo(-s*.6,0);ctx.closePath();ctx.fill();ctx.fillStyle=PAL.rose2;ctx.beginPath();ctx.arc(0,0,s*.25,0,TAU);ctx.fill();ctx.restore()}
 band(.85,.8,PAL.mustard);
 ctx.strokeStyle=PAL.indigo;ctx.lineWidth=R*.005;ctx.beginPath();for(let i=0;i<=180;i++){const a=i/180*TAU,rr=R*(i%2?.808:.842);ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.stroke();
 ring(.8,PAL.gold,R*.004);
 band(.8,.6,PAL.cream);
 // lotus petals pattern on cream band
 for(let i=0;i<24;i++){const a=i/24*TAU;ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?'rgba(62,124,119,.18)':'rgba(216,140,138,.2)';ctx.strokeStyle=i%2?PAL.teal:PAL.rose2;ctx.lineWidth=R*.003;ctx.beginPath();ctx.moveTo(0,-R*.62);ctx.bezierCurveTo(R*.07,-R*.66,R*.05,-R*.75,0,-R*.79);ctx.bezierCurveTo(-R*.05,-R*.75,-R*.07,-R*.66,0,-R*.62);ctx.fill();ctx.stroke();ctx.restore()}
 band(.6,.5,PAL.teal);
 for(let i=0;i<48;i++){const a=i/48*TAU;ctx.fillStyle=PAL.cream;ctx.beginPath();ctx.arc(Math.cos(a)*R*.55,Math.sin(a)*R*.55,R*.0075,0,TAU);ctx.fill()}
 ring(.6,PAL.gold,R*.004);ring(.5,PAL.gold,R*.004);
 band(.5,.42,PAL.rose);
 for(let i=0;i<36;i++){const a=i/36*TAU;ctx.save();ctx.rotate(a);ctx.strokeStyle=PAL.white;ctx.lineWidth=R*.004;ctx.beginPath();ctx.moveTo(-R*.012,-R*.445);ctx.lineTo(0,-R*.475);ctx.lineTo(R*.012,-R*.445);ctx.stroke();ctx.restore()}
 band(.42,0,PAL.cream2);
 for(let i=0;i<72;i++){const a=i/72*TAU;ctx.strokeStyle=i%2?'rgba(185,100,95,.35)':'rgba(62,124,119,.35)';ctx.lineWidth=R*.003;ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.27,Math.sin(a)*R*.27);ctx.lineTo(Math.cos(a)*R*(i%2?.33:.38),Math.sin(a)*R*(i%2?.33:.38));ctx.stroke()}
 for(let i=0;i<36;i++){const a=i/36*TAU+.05;ctx.fillStyle=i%3?PAL.gold:PAL.rose2;ctx.beginPath();ctx.arc(Math.cos(a)*R*.395,Math.sin(a)*R*.395,R*.007,0,TAU);ctx.fill()}
 ctx.strokeStyle='rgba(201,165,92,.6)';ctx.lineWidth=R*.003;ctx.setLineDash([R*.01,R*.012]);ctx.beginPath();ctx.arc(0,0,R*.265,0,TAU);ctx.stroke();ctx.setLineDash([]);
 // fabric weave noise
 for(let i=0;i<5200;i++){const a=r()*TAU,d=Math.sqrt(r())*R*.99,x=Math.cos(a)*d,y=Math.sin(a)*d;ctx.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';ctx.fillRect(x,y,R*.006,R*.0015)}
 // greenery sprigs
 const N=14;for(let i=0;i<N;i++){const a=i/N*TAU+(r()-.5)*.18,r0=R*(.44+r()*.04),r1=R*(.9+r()*.06),bend=(r()-.5)*.5;
  const pts=[];for(let k=0;k<=12;k++){const t=k/12,rr=r0+(r1-r0)*t,aa=a+bend*t*t;pts.push([Math.cos(aa)*rr,Math.sin(aa)*rr,aa])}
  ctx.strokeStyle=PAL.leafD;ctx.lineWidth=R*.006;ctx.lineCap='round';ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  for(let k=1;k<=12;k++){const p=pts[k],side=k%2?1:-1,sz=R*(.028+.022*(1-k/12))*(.8+r()*.4);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(p[2]+Math.PI/2+side*(.7+r()*.3));
   ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=R*.01;ctx.shadowOffsetY=R*.004;ctx.fillStyle=r()<.5?PAL.leaf:PAL.leaf2;ctx.beginPath();ctx.ellipse(0,-sz,sz*.42,sz,0,0,TAU);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(40,60,30,.45)';ctx.lineWidth=R*.002;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-sz*1.8);ctx.stroke();ctx.restore()}}
 // dried orange slices
 for(let i=0;i<6;i++){const a=i/6*TAU+TAU/12+(r()-.5)*.2,d=R*(.7+r()*.06);drawOrange(ctx,Math.cos(a)*d,Math.sin(a)*d,R*.05,r()*TAU)}
 // flowers
 for(let i=0;i<10;i++){const a=i/10*TAU+(r()-.5)*.25,d=R*(.62+r()*.24);const p=FLOWER_PAL[i%FLOWER_PAL.length];drawFlower(ctx,Math.cos(a)*d,Math.sin(a)*d,R*(.05+r()*.025),r()*TAU,p,1,8)}
 for(let i=0;i<22;i++){const a=r()*TAU,d=R*(.5+r()*.45);drawDaisy(ctx,Math.cos(a)*d,Math.sin(a)*d,R*(.014+r()*.008),r()*TAU)}
 // crystals
 for(let i=0;i<5;i++){const a=i/5*TAU+.4+(r()-.5)*.3,d=R*(.46+r()*.03);drawCrystal(ctx,Math.cos(a)*d,Math.sin(a)*d,R*.03,r()*TAU,i%2?PAL.amethyst:PAL.quartz)}
 // brass bowl
 ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=R*.05;ctx.shadowOffsetY=R*.02;let g=ctx.createRadialGradient(-R*.06,-R*.08,R*.02,0,0,R*.25);g.addColorStop(0,'#F1D28C');g.addColorStop(.6,PAL.brass);g.addColorStop(1,'#7A5A22');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.24,0,TAU);ctx.fill();ctx.restore();
 g=ctx.createRadialGradient(R*.04,R*.05,R*.01,0,0,R*.2);g.addColorStop(0,'#3E6F78');g.addColorStop(1,'#1D3B43');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.195,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=R*.003;for(let k=1;k<4;k++){ctx.beginPath();ctx.arc(0,0,R*.05*k,0,TAU);ctx.stroke()}
 drawFlower(ctx,-R*.07,-R*.05,R*.045,.3,[PAL.white,'#EADBC8'],1,10);drawFlower(ctx,R*.08,R*.06,R*.035,1.2,[PAL.pink,PAL.pink2],1,8);
}
function drawOrange(ctx,x,y,s,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=s*.3;ctx.shadowOffsetY=s*.1;ctx.fillStyle='#C9651E';ctx.beginPath();ctx.arc(0,0,s,0,TAU);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='#F5C27A';ctx.beginPath();ctx.arc(0,0,s*.86,0,TAU);ctx.fill();ctx.fillStyle=PAL.orange;for(let i=0;i<9;i++){ctx.save();ctx.rotate(i/9*TAU);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,s*.78,-.28,.28);ctx.closePath();ctx.globalAlpha=.85;ctx.fill();ctx.restore()}ctx.globalAlpha=1;ctx.fillStyle='#F5C27A';ctx.beginPath();ctx.arc(0,0,s*.12,0,TAU);ctx.fill();ctx.restore()}
function drawFlower(ctx,x,y,s,rot,[c1,c2],k=1,n=8){if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot+(1-k)*-.8);ctx.scale(k,k);ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=s*.25;ctx.shadowOffsetY=s*.08;
 for(let i=0;i<n;i++){ctx.save();ctx.rotate(i/n*TAU);const g=ctx.createLinearGradient(0,0,0,-s);g.addColorStop(0,c2);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(s*.42,-s*.25,s*.36,-s*.95,s*.08,-s);ctx.lineTo(0,-s*.93);ctx.lineTo(-s*.08,-s);ctx.bezierCurveTo(-s*.36,-s*.95,-s*.42,-s*.25,0,0);ctx.fill();ctx.restore()}
 ctx.shadowColor='transparent';ctx.fillStyle='#E9B23A';ctx.beginPath();ctx.arc(0,0,s*.2,0,TAU);ctx.fill();ctx.fillStyle='#9C6A12';for(let i=0;i<10;i++){const a=i/10*TAU;ctx.beginPath();ctx.arc(Math.cos(a)*s*.12,Math.sin(a)*s*.12,s*.025,0,TAU);ctx.fill()}ctx.restore()}
function drawDaisy(ctx,x,y,s,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=PAL.white;for(let i=0;i<7;i++){ctx.save();ctx.rotate(i/7*TAU);ctx.beginPath();ctx.ellipse(0,-s*.6,s*.25,s*.6,0,0,TAU);ctx.fill();ctx.restore()}ctx.fillStyle='#E9B23A';ctx.beginPath();ctx.arc(0,0,s*.28,0,TAU);ctx.fill();ctx.restore()}
function drawCrystal(ctx,x,y,s,rot,col){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=s*.4;ctx.shadowOffsetY=s*.15;const pts=[[0,-s],[s*.7,-s*.3],[s*.55,s*.7],[-s*.5,s*.75],[-s*.75,-s*.2]];ctx.fillStyle=col;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.7,-s*.3);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s*.55,s*.7);ctx.lineTo(-s*.5,s*.75);ctx.closePath();ctx.fill();ctx.restore()}

window.Altar=function(canvas,opts={}){
 const ctx=canvas.getContext('2d'),DPR=Math.min(devicePixelRatio||1,2),seed=opts.seed||7,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let S,R,off,rot=0,vel=.0009,drag=false,lx=0,moved=0,light={x:.35,y:.3,tx:.35,ty:.3},flowers=[],lights=[],t0=performance.now(),vis=true,intro=0;
 const CAND=[];for(let i=0;i<6;i++){const a=i/6*TAU-Math.PI/2;CAND.push({a,d:.52,lit:true,k:1})}
 function build(){const w=canvas.clientWidth;S=w;R=w*.44;canvas.width=w*DPR;canvas.height=w*DPR;off=document.createElement('canvas');off.width=off.height=Math.ceil((R*2.2)*DPR);const o=off.getContext('2d');o.setTransform(DPR,0,0,DPR,0,0);o.translate(R*1.1,R*1.1);drawStatic(o,R,seed)}
 build();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,150)});
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(canvas);
 function local(e){const b=canvas.getBoundingClientRect();const x=(e.clientX-b.left)-S/2,y=(e.clientY-b.top)-S/2;const c=Math.cos(-rot),s=Math.sin(-rot);return{x:(x*c-y*s)/R,y:(x*s+y*c)/R,sx:(e.clientX-b.left)/S,sy:(e.clientY-b.top)/S,d:Math.hypot(x,y)/R}}
 if(opts.interactive!==false){
  canvas.style.touchAction='pan-y';
  canvas.addEventListener('pointerdown',e=>{drag=true;moved=0;lx=e.clientX;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{const p=local(e);light.tx=p.sx;light.ty=p.sy;if(drag){const dxp=e.clientX-lx;moved+=Math.abs(dxp);vel=dxp*.0009;lx=e.clientX}canvas.style.cursor=p.d<1?(drag?'grabbing':'pointer'):'default'});
  canvas.addEventListener('pointerup',e=>{drag=false;if(moved<6){const p=local(e);if(p.d>1.02)return;
   const hit=CAND.find(c=>Math.hypot(p.x-Math.cos(c.a)*c.d,p.y-Math.sin(c.a)*c.d)<.06);
   if(hit){hit.lit=!hit.lit;opts.onCandle&&opts.onCandle(hit.lit);return}
   if(p.d<.26){CAND.forEach(c=>c.lit=true);opts.onCandle&&opts.onCandle(true);return}
   const pal=FLOWER_PAL[flowers.length%FLOWER_PAL.length];flowers.push({x:p.x,y:p.y,s:.06+Math.random()*.02,r:Math.random()*TAU,pal,t:performance.now(),n:7+Math.floor(Math.random()*4)});
   for(let i=0;i<14;i++)lights.push({x:p.x,y:p.y,a:Math.random()*TAU,v:.002+Math.random()*.004,t:performance.now()});
   opts.onFlower&&opts.onFlower(flowers.length,e)}});
  canvas.addEventListener('pointerleave',()=>{light.tx=.35;light.ty=.3});
 }
 this.addFlower=(x,y)=>{flowers.push({x,y,s:.07,r:Math.random()*TAU,pal:FLOWER_PAL[flowers.length%5],t:performance.now(),n:8})};
 this.count=()=>flowers.length;
 function frame(now){requestAnimationFrame(frame);if(!vis)return;const t=now-t0;intro=Math.min(1,t/1600);const ei=1-Math.pow(1-intro,3);
  if(!drag)vel+=(.0009-vel)*.02;if(!reduce)rot+=vel;light.x+=(light.tx-light.x)*.06;light.y+=(light.ty-light.y)*.06;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,S,S);
  ctx.save();ctx.translate(S/2,S/2);ctx.scale(.9+.1*ei,.9+.1*ei);ctx.globalAlpha=ei;ctx.rotate(rot);
  ctx.drawImage(off,-R*1.1,-R*1.1,R*2.2,R*2.2);
  // user flowers
  flowers.forEach(f=>{const k=Math.min(1,(now-f.t)/900),e=1-Math.pow(1-k,3)*(1-k*.2);const ov=k<1?1+Math.sin(k*Math.PI)*.15:1;drawFlower(ctx,f.x*R,f.y*R,f.s*R,f.r,f.pal,e*ov,f.n)});
  // candles
  CAND.forEach((c,i)=>{const x=Math.cos(c.a)*c.d*R,y=Math.sin(c.a)*c.d*R,s=R*.045;c.k+=((c.lit?1:0)-c.k)*.12;
   ctx.save();ctx.translate(x,y);ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=s*.5;ctx.shadowOffsetY=s*.15;let g=ctx.createRadialGradient(0,0,s*.6,0,0,s);g.addColorStop(0,'#d9dde0');g.addColorStop(1,'#8f969b');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,s,0,TAU);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='#FBF6EC';ctx.beginPath();ctx.arc(0,0,s*.82,0,TAU);ctx.fill();ctx.fillStyle='#3a2a1a';ctx.beginPath();ctx.arc(0,0,s*.08,0,TAU);ctx.fill();ctx.restore()});
  ctx.restore();
  // flames & glow in screen space (always upright)
  ctx.save();ctx.translate(S/2,S/2);
  CAND.forEach((c,i)=>{if(c.k<.02)return;const a=c.a+rot,x=Math.cos(a)*c.d*R*(.9+.1*ei),y=Math.sin(a)*c.d*R*(.9+.1*ei),s=R*.045,fl=1+Math.sin(now*.017+i*1.7)*.08+Math.sin(now*.041+i)*.05,sw=Math.sin(now*.009+i)*s*.08;
   ctx.globalCompositeOperation='lighter';let g=ctx.createRadialGradient(x,y,0,x,y,s*5);g.addColorStop(0,`rgba(255,190,110,${.32*c.k*ei})`);g.addColorStop(1,'rgba(255,190,110,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,s*5,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=c.k*ei;ctx.scale(1,fl*c.k);g=ctx.createRadialGradient(0,-s*.6,0,0,-s*.6,s*.9);g.addColorStop(0,'#FFF7DC');g.addColorStop(.45,'#FFD27A');g.addColorStop(1,'rgba(255,140,50,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-s*1.7);ctx.bezierCurveTo(s*.5+sw,-s*.9,s*.45,0,0,0);ctx.bezierCurveTo(-s*.45,0,-s*.5+sw,-s*.9,0,-s*1.7);ctx.fill();ctx.restore()});
  // sparkles from new flowers
  lights=lights.filter(l=>now-l.t<1400);lights.forEach(l=>{const k=(now-l.t)/1400,c=Math.cos(rot),s=Math.sin(rot),lx2=(l.x*c-l.y*s)*R,ly2=(l.x*s+l.y*c)*R,d=k*R*.35;ctx.globalAlpha=1-k;ctx.fillStyle=k<.5?'#FFE6A8':'#F3C9D4';ctx.font=`${R*.04}px serif`;ctx.textAlign='center';ctx.fillText('✦',lx2+Math.cos(l.a)*d,ly2+Math.sin(l.a)*d-k*R*.08)});ctx.globalAlpha=1;
  ctx.restore();
  // ambient light + vignette
  const lx=light.x*S,ly=light.y*S;ctx.globalCompositeOperation='soft-light';let g=ctx.createRadialGradient(lx,ly,0,lx,ly,S*.7);g.addColorStop(0,'rgba(255,230,180,.55)');g.addColorStop(1,'rgba(0,0,0,.22)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(S/2,S/2,R*.995*(.9+.1*ei),0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
 }
 requestAnimationFrame(frame);
};
})();
