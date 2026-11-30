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
 const wob=(rr,amp,ph)=>{ctx.beginPath();for(let i=0;i<=200;i++){const a=i/200*TAU,q=rr*R*(1+amp*(Math.sin(a*7+ph)*.5+Math.sin(a*13+ph*2)*.3+Math.sin(a*3+ph*3)*.2));i?ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q):ctx.moveTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.closePath()};
 const band=(r1,r2,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r1*R,0,TAU);ctx.arc(0,0,r2*R,0,TAU,true);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(0,0,r1*R,0,TAU);ctx.arc(0,0,Math.max(0,r2)*R,0,TAU,true);ctx.clip();
  for(let j=0;j<3;j++){ctx.globalAlpha=.10;ctx.fillStyle=j%2?'#fff':'#000';wob(r1-.004-j*.012,.006,r()*9);ctx.arc(0,0,Math.max(0,r2+.01+j*.01)*R,0,TAU,true);ctx.fill('evenodd')}
  ctx.globalAlpha=1;for(let k=0;k<70;k++){const a=r()*TAU,d=(r2+(r1-r2)*r())*R;const g=ctx.createRadialGradient(Math.cos(a)*d,Math.sin(a)*d,0,Math.cos(a)*d,Math.sin(a)*d,R*.05);g.addColorStop(0,r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(Math.cos(a)*d-R*.05,Math.sin(a)*d-R*.05,R*.1,R*.1)}ctx.restore()};
 const ring=(rr,col,w)=>{const g=ctx.createLinearGradient(-R,-R,R,R);g.addColorStop(0,'#8A6A2C');g.addColorStop(.3,'#F3DB9A');g.addColorStop(.5,'#B8893C');g.addColorStop(.7,'#F7E2A8');g.addColorStop(1,'#8A6A2C');ctx.strokeStyle=g;ctx.lineWidth=w*1.6;wob(rr,.0018,r()*9);ctx.stroke()};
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
 // loose petals
 for(let i=0;i<40;i++){const a=r()*TAU,d=R*(.45+r()*.5),c=FLOWER_PAL[Math.floor(r()*5)][0];ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d);ctx.rotate(r()*TAU);ctx.fillStyle=c;ctx.globalAlpha=.9;ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=R*.006;ctx.beginPath();const ps=R*(.012+r()*.01);ctx.ellipse(0,0,ps*.55,ps,0,0,TAU);ctx.fill();ctx.restore()}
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


window.Altar=function(canvas,o={}){
 const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,seed=o.seed||7,ASP=o.aspect||.82,SEATS=o.seats||0;
 let W,H,R,CX,CY,DPR,off,rot=0,vel=.0008,drag=false,lx=0,moved=0,k=.6,kT=.6,light={x:.4,y:.25,tx:.4,ty:.25},vis=true,t0=performance.now();
 const flowers=[],sparks=[],embers=[],smoke=[],ripples=[];let hover=-1,sel=-1,name='';
 // candles: tealights on rose band + 3 pillars near bowl
 const CAND=[];for(let i=0;i<6;i++)CAND.push({a:i/6*TAU+TAU/12,d:.53,h:.03,w:.042,lit:true,k:1,tea:true});
 [[-.45,.33,.26],[1.65,.34,.19],[3.3,.33,.14]].forEach(([a,d,h])=>CAND.push({a,d,h,w:.055,lit:true,k:1,tea:false}));
 function build(){DPR=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=W*ASP;canvas.style.height=H+'px';canvas.width=W*DPR;canvas.height=H*DPR;R=SEATS?(W<520?W*.31:W*.3):W*.44;CX=W/2;CY=SEATS?H*.55:H*.54;
  off=document.createElement('canvas');off.width=off.height=Math.ceil(R*2.2*DPR);const c2=off.getContext('2d');c2.setTransform(DPR,0,0,DPR,0,0);c2.translate(R*1.1,R*1.1);drawStatic(c2,R,seed)}
 build();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,150)});
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(canvas);
 const toScreen=(x,y)=>{const c=Math.cos(rot),s=Math.sin(rot),xr=(x*c-y*s)*R,yr=(x*s+y*c)*R;return[CX+xr,CY+yr*k,yr/R]};
 const toLocal=(px,py)=>{const x=(px-CX)/R,y=(py-CY)/k/R,c=Math.cos(-rot),s=Math.sin(-rot);return{x:x*c-y*s,y:x*s+y*c,d:Math.hypot(x,y)}};
 function seatPos(i){const a=-Math.PI/2+i/(SEATS+1)*TAU,rr=R*(W<520?1.4:1.36);const x=CX+Math.cos(a)*rr,yr=Math.sin(a)*rr,y=CY+yr*k,p=.82+.18*(yr/rr+1)/2;return[x,y,p,yr]}
 function seatAt(px,py){if(!SEATS)return-1;for(let i=0;i<=SEATS;i++){const[x,y,p]=seatPos(i),s=R*.17*p,hit=Math.max(s*1.15,22);if(Math.hypot(px-x,(py-(y-s*.15))*1.2)<hit)return i}return-1}
 const ptr=e=>{const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 if(o.interactive!==false){canvas.style.touchAction='pan-y';
  canvas.addEventListener('pointerdown',e=>{drag=true;moved=0;lx=e.clientX});
  addEventListener('pointerup',()=>drag=false);
  canvas.addEventListener('pointermove',e=>{const[px,py]=ptr(e);light.tx=px/W;light.ty=py/H;kT=.56+(py/H-.5)*.1;
   if(drag&&e.buttons){const d=e.clientX-lx;moved+=Math.abs(d);vel=d*.0009;lx=e.clientX}
   const h=seatAt(px,py);if(h!==hover){hover=h;o.onHover&&o.onHover(h,...(h>=0?seatPos(h):[0,0]))}
   const l=toLocal(px,py);canvas.style.cursor=h>=0?(h===0?'default':'pointer'):l.d<1.02?(drag&&e.buttons?'grabbing':'pointer'):'default'});
  canvas.addEventListener('pointerleave',()=>{light.tx=.4;light.ty=.25;kT=.6;if(hover!==-1){hover=-1;o.onHover&&o.onHover(-1)}});
  canvas.addEventListener('click',e=>{if(moved>6)return;const[px,py]=ptr(e);
   const si=seatAt(px,py);if(si>0){sel=si;o.onSeat&&o.onSeat(si);burst(...seatPos(si).slice(0,2),'#FFE3A6');return}if(si===0)return;
   // candle hit (front to back)
   const order=CAND.map((c,i)=>{const[sx,sy,dep]=toScreen(Math.cos(c.a)*c.d,Math.sin(c.a)*c.d);return{c,sx,sy,dep}}).sort((a,b)=>b.dep-a.dep);
   for(const q of order){const h=q.c.h*R;if(Math.abs(px-q.sx)<q.c.w*R*1.1&&py<q.sy+q.c.w*R*.6&&py>q.sy-h-R*.08){q.c.lit=!q.c.lit;if(!q.c.lit)for(let j=0;j<16;j++)smoke.push({x:q.sx,y:q.sy-h,t:performance.now()+j*40,a:Math.random()*TAU});o.onCandle&&o.onCandle(q.c.lit);return}}
   const l=toLocal(px,py);if(l.d>1.02)return;
   if(l.d<.21){ripples.push({t:performance.now()});ripples.push({t:performance.now()+220});o.onBowl&&o.onBowl();return}
   const pal=FLOWER_PAL[flowers.length%FLOWER_PAL.length];flowers.push({x:l.x,y:l.y,s:.065+Math.random()*.02,r:Math.random()*TAU,pal,t:performance.now(),n:7+Math.floor(Math.random()*4)});burst(px,py,'#FFE6A8');o.onFlower&&o.onFlower(flowers.length,e)});
 }
 function burst(x,y,col){for(let i=0;i<16;i++)sparks.push({x,y,a:Math.random()*TAU,v:.6+Math.random()*1.4,t:performance.now(),col})}
 this.addFlower=(x,y)=>{flowers.push({x,y,s:.075,r:Math.random()*TAU,pal:FLOWER_PAL[flowers.length%5],t:performance.now(),n:8})};
 this.selectSeat=i=>{sel=i};this.setName=n=>{name=n};this.count=()=>flowers.length;this.seatScreen=i=>seatPos(i);
 function cushion(i,now){const[x,y,p]=seatPos(i),host=i===0,on=i===sel,hv=i===hover&&!host,s=R*(W<520?.2:.17)*p,lift=(on?6:hv?4:0)*p,COLS=['#D88C8A','#3E7C77','#D9A441','#2C3A66','#C98B7E','#6F8C5C'],col=host?'#C9A55C':COLS[i%6];
  ctx.save();ctx.translate(x,y-lift);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.filter='blur(6px)';ctx.beginPath();ctx.ellipse(0,s*.32+lift,s*1.05,s*.42,0,0,TAU);ctx.fill();ctx.filter='none';
  if(on){const g=ctx.createRadialGradient(0,0,0,0,0,s*2.2);g.addColorStop(0,'rgba(255,210,122,.45)');g.addColorStop(1,'rgba(255,210,122,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,s*2.2,s*1.4,0,0,TAU);ctx.fill()}
  let g=ctx.createLinearGradient(0,-s*.6,0,s*.4);g.addColorStop(0,shade(col,30));g.addColorStop(1,shade(col,-35));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,s,s*.5,0,0,Math.PI);ctx.lineTo(-s,-s*.36);ctx.ellipse(0,-s*.36,s,s*.5,0,Math.PI,TAU);ctx.closePath();ctx.fill();
  g=ctx.createRadialGradient(-s*.3,-s*.4,0,0,-s*.38,s*1.1);g.addColorStop(0,shade(col,45));g.addColorStop(1,col);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-s*.38,s*.92,s*.46,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.38)';ctx.setLineDash([s*.07,s*.07]);ctx.lineWidth=Math.max(1,s*.03);ctx.beginPath();ctx.ellipse(0,-s*.38,s*.7,s*.33,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
  for(let j=0;j<8;j++){const a=j/8*TAU;ctx.strokeStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.moveTo(0,-s*.38);ctx.lineTo(Math.cos(a)*s*.9,-s*.38+Math.sin(a)*s*.44);ctx.stroke()}
  ctx.fillStyle=shade(col,-40);ctx.beginPath();ctx.ellipse(0,-s*.38,s*.1,s*.06,0,0,TAU);ctx.fill();
  ctx.textAlign='center';
  if(host){ctx.font=`italic 500 ${Math.max(12,s*.42)}px "Cormorant Garamond",serif`;ctx.fillStyle='#E2C68A';ctx.fillText('Kayleigh',0,-s*.95)}
  else if(on){ctx.font=`italic 500 ${Math.max(13,s*.46)}px "Cormorant Garamond",serif`;ctx.fillStyle='#FFE3A6';ctx.fillText(name||'You',0,-s*1.2);
   const fl=1+Math.sin(now*.02)*.08;ctx.save();ctx.translate(0,-s*.55);ctx.scale(1,fl);g=ctx.createRadialGradient(0,-s*.36,0,0,-s*.36,s*.35);g.addColorStop(0,'#FFF7DC');g.addColorStop(.5,'#FFD27A');g.addColorStop(1,'rgba(255,140,50,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-s*.55);ctx.bezierCurveTo(s*.18,-s*.3,s*.16,0,0,0);ctx.bezierCurveTo(-s*.16,0,-s*.36,-s*.3,0,-s*.55);ctx.fill();ctx.restore()}
  else{ctx.font=`500 ${Math.max(10,s*.26)}px Jost,sans-serif`;ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText(i,0,-s*.12)}
  ctx.restore()}
 function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b));return`rgb(${r},${g},${b})`}
 function candle(c,i,now,ei){const[sx,sy]=toScreen(Math.cos(c.a)*c.d,Math.sin(c.a)*c.d);const w=c.w*R,h=c.h*R,ry=w*k*.9;c.k+=((c.lit?1:0)-c.k)*.1;
  ctx.save();ctx.translate(sx,sy);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(w*.25,ry*.3,w*1.15,ry*1.05,0,0,TAU);ctx.fill();
  if(c.tea){let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#7d858a');g.addColorStop(.5,'#e3e7ea');g.addColorStop(1,'#7d858a');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,w,ry,0,0,Math.PI);ctx.lineTo(-w,-h);ctx.ellipse(0,-h,w,ry,0,Math.PI,TAU);ctx.closePath();ctx.fill();ctx.fillStyle='#FBF6EC';ctx.beginPath();ctx.ellipse(0,-h,w*.86,ry*.86,0,0,TAU);ctx.fill()}
  else{let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#d9ccb2');g.addColorStop(.35,'#FFF8EA');g.addColorStop(1,'#bfae8c');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,w,ry,0,0,Math.PI);ctx.lineTo(-w,-h);ctx.ellipse(0,-h,w,ry,0,Math.PI,TAU);ctx.closePath();ctx.fill();
   ctx.fillStyle='#F7EEDC';ctx.beginPath();ctx.ellipse(0,-h,w,ry,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(-w*.2,-h-ry*.1,w*.55,ry*.45,0,0,TAU);ctx.fill();
   ctx.fillStyle='#F7EEDC';ctx.beginPath();ctx.moveTo(w*.6,-h);ctx.quadraticCurveTo(w*.75,-h*.7,w*.62,-h*.55);ctx.quadraticCurveTo(w*.5,-h*.7,w*.45,-h);ctx.fill();
   if(c.k>.05){const g2=ctx.createRadialGradient(0,-h,0,0,-h,w*1.2);g2.addColorStop(0,`rgba(255,200,120,${.5*c.k})`);g2.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=g2;ctx.beginPath();ctx.ellipse(0,-h,w,ry,0,0,TAU);ctx.fill()}}
  ctx.fillStyle='#2a1d12';ctx.fillRect(-.8,-h-w*.32,1.6,w*.32);
  if(c.k>.02){const fh=(c.tea?w*1.25:w*1.6)*(1+Math.sin(now*.017+i*1.7)*.08+Math.sin(now*.043+i)*.05)*c.k,sw=Math.sin(now*.009+i)*w*.1,fy=-h-w*.25;
   ctx.globalCompositeOperation='lighter';let g=ctx.createRadialGradient(0,fy-fh*.4,0,0,fy-fh*.4,fh*3.2);g.addColorStop(0,`rgba(255,190,110,${.35*c.k*ei})`);g.addColorStop(1,'rgba(255,190,110,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,fy-fh*.4,fh*3.2,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
   g=ctx.createRadialGradient(0,fy-fh*.3,0,0,fy-fh*.3,fh*.8);g.addColorStop(0,'#FFFBEA');g.addColorStop(.35,'#FFE08F');g.addColorStop(.75,'#FF9E40');g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.globalAlpha=ei;ctx.beginPath();ctx.moveTo(sw,fy-fh);ctx.bezierCurveTo(fh*.32+sw*.5,fy-fh*.5,fh*.28,fy,0,fy);ctx.bezierCurveTo(-fh*.28,fy,-fh*.32+sw*.5,fy-fh*.5,sw,fy-fh);ctx.fill();
   ctx.fillStyle='rgba(120,170,255,.55)';ctx.beginPath();ctx.ellipse(0,fy-fh*.06,fh*.09,fh*.12,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
   if(!reduce&&Math.random()<.035*c.k)embers.push({x:sx+sw,y:sy+fy-fh,vx:(Math.random()-.5)*.3,vy:-.4-Math.random()*.5,t:now})}
  ctx.restore()}
 function frame(now){requestAnimationFrame(frame);if(!vis)return;const ei=1-Math.pow(1-Math.min(1,(now-t0)/1600),3);
  if(!drag)vel+=(.0008-vel)*.02;if(!reduce)rot+=vel;k+=(kT-k)*.05;light.x+=(light.tx-light.x)*.06;light.y+=(light.ty-light.y)*.06;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);ctx.globalAlpha=ei;
  // ground shadow
  ctx.save();ctx.filter='blur(18px)';ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(CX+R*.04,CY+R*.09*k+R*.02,R*1.06,R*1.06*k,0,0,TAU);ctx.fill();ctx.restore();
  // seats behind altar
  const seatList=[];for(let i=0;SEATS&&i<=SEATS;i++)seatList.push([i,seatPos(i)[3]]);
  seatList.filter(s=>s[1]<0).sort((a,b)=>a[1]-b[1]).forEach(s=>cushion(s[0],now));
  // cloth thickness + disc
  ctx.save();ctx.translate(CX,CY);ctx.scale(1,k);ctx.fillStyle='#141c30';ctx.beginPath();ctx.arc(0,R*.035/k,R*1.005,0,TAU);ctx.fill();ctx.rotate(rot);ctx.drawImage(off,-R*1.1,-R*1.1,R*2.2,R*2.2);
  flowers.forEach(f=>{const q=Math.min(1,(now-f.t)/900),e=1-Math.pow(1-q,3),ov=q<1?1+Math.sin(q*Math.PI)*.18:1;drawFlower(ctx,f.x*R,f.y*R,f.s*R,f.r,f.pal,e*ov,f.n)});
  // bowl ripples
  ripples.forEach(rp=>{const q=(now-rp.t)/1600;if(q<0||q>1)return;ctx.strokeStyle=`rgba(220,245,255,${.55*(1-q)})`;ctx.lineWidth=R*.006;ctx.beginPath();ctx.arc(0,0,R*.02+q*R*.17,0,TAU);ctx.stroke()});
  ctx.restore();
  // gold shimmer sweep + ambient light (clipped to cloth)
  ctx.save();ctx.beginPath();ctx.ellipse(CX,CY,R,R*k,0,0,TAU);ctx.clip();
  const sweep=((now*.00012)%1.6-.3)*W*1.4;let g=ctx.createLinearGradient(sweep-W*.15,0,sweep+W*.15,H);g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(.5,'rgba(255,240,200,.13)');g.addColorStop(1,'rgba(255,240,200,0)');ctx.globalCompositeOperation='overlay';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='soft-light';g=ctx.createRadialGradient(light.x*W,light.y*H,0,light.x*W,light.y*H,W*.75);g.addColorStop(0,'rgba(255,228,175,.6)');g.addColorStop(1,'rgba(0,0,0,.35)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.globalCompositeOperation='source-over';
  // standing objects: candles depth-sorted
  CAND.map((c,i)=>({c,i,dep:toScreen(Math.cos(c.a)*c.d,Math.sin(c.a)*c.d)[2]})).sort((a,b)=>a.dep-b.dep).forEach(q=>candle(q.c,q.i,now,ei));
  // seats in front
  seatList.filter(s=>s[1]>=0).sort((a,b)=>a[1]-b[1]).forEach(s=>cushion(s[0],now));
  // embers
  ctx.globalCompositeOperation='lighter';for(let i=embers.length-1;i>=0;i--){const e=embers[i],q=(now-e.t)/2600;if(q>1){embers.splice(i,1);continue}e.x+=e.vx+Math.sin(now*.003+i)*.15;e.y+=e.vy;ctx.fillStyle=`rgba(255,200,120,${(1-q)*.9})`;ctx.beginPath();ctx.arc(e.x,e.y,1.6*(1-q)+.4,0,TAU);ctx.fill()}
  ctx.globalCompositeOperation='source-over';
  // smoke
  for(let i=smoke.length-1;i>=0;i--){const s=smoke[i],q=(now-s.t)/2200;if(q>1){smoke.splice(i,1);continue}if(q<0)continue;ctx.fillStyle=`rgba(220,220,215,${.22*(1-q)})`;ctx.beginPath();ctx.arc(s.x+Math.sin(q*6+s.a)*R*.03*q,s.y-q*R*.35,R*.012+q*R*.03,0,TAU);ctx.fill()}
  // sparkles
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i],q=(now-p.t)/1300;if(q>1){sparks.splice(i,1);continue}const d=p.v*q*R*.22;ctx.globalAlpha=1-q;ctx.fillStyle=p.col;ctx.font=`${R*.05}px serif`;ctx.textAlign='center';ctx.fillText('✦',p.x+Math.cos(p.a)*d,p.y+Math.sin(p.a)*d*.7-q*R*.1)}
  ctx.globalAlpha=1}
 requestAnimationFrame(frame);
};
})();
