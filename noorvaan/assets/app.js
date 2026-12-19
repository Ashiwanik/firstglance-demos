(function(){
'use strict';
const HOVER=matchMedia('(hover:hover) and (pointer:fine)').matches;
const WAI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const SVGNS='http://www.w3.org/2000/svg';
const mk=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const isMobile=()=>innerWidth<=820;

/* ---------- currency ---------- */
const RATE=88;let CUR=store.get('nv-cur')==='usd'?'usd':'inr';
const fmt=n=>CUR==='inr'?'₹'+Math.round(n).toLocaleString('en-IN'):'US$'+Math.round(n/RATE).toLocaleString('en-US');
const fmtR=(a,b)=>fmt(a)+' – '+fmt(b);
const curHooks=[];
function applyCur(){$$('[data-cur]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cur===CUR));$$('[data-inr]').forEach(e=>e.textContent=fmt(+e.dataset.inr));curHooks.forEach(f=>f())}
$$('[data-cur]').forEach(b=>b.addEventListener('click',()=>{CUR=b.dataset.cur;store.set('nv-cur',CUR);applyCur();SFX.tick();toast(CUR==='usd'?'Showing US$ at a fixed sample rate of ₹88 = US$1.':'Showing prices in ₹.')}));

/* ---------- toast + copy ---------- */
const toastEl=$('#toast');let toastT=0;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),3200)}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.copy;const ok=()=>toast('Copied '+t+'. A fictional handle for this demo.');if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,ok);else ok();SFX.tick()}));

/* ---------- in-page links ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1),t=id?document.getElementById(id):null;if(!t)return;e.preventDefault();
 t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});if(a.classList.contains('skip')){t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}});

/* ---------- reveals (only things below the fold start hidden) ---------- */
if(!reduce&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 $$('.rv').forEach(el=>{if(el.closest('.hero'))return;if(el.getBoundingClientRect().top>innerHeight*.94){el.classList.add('pre');io.observe(el)}});
 const hs=[...$$('.hero .rv'),...$$('.hero h1 .l>span')];hs.forEach(el=>el.classList.add('pre'));
 requestAnimationFrame(()=>requestAnimationFrame(()=>hs.forEach((el,i)=>setTimeout(()=>el.classList.remove('pre'),200+i*140))));
}

/* ---------- videos: HD/SD swap, play only on screen ---------- */
function vidSrc(v){if(v.dataset.ld)return;if(v.id==='heroV'&&innerWidth<=820&&document.readyState!=='complete'){addEventListener('load',()=>setTimeout(()=>{vidSrc(v);if(!reduce){const p=v.play();if(p&&p.catch)p.catch(()=>{})}},600),{once:true});return}v.dataset.ld=1;const src=(innerWidth<=820||(navigator.connection&&navigator.connection.saveData))&&v.dataset.sd?v.dataset.sd:v.dataset.hd;v.src=src}
const vids=$$('video[data-hd]');
if('IntersectionObserver'in window){const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){vidSrc(v);if(!reduce){const p=v.play();if(p&&p.catch)p.catch(()=>{})}}else v.pause()}),{rootMargin:'200px 0px'});vids.forEach(v=>vio.observe(v))}
else vids.forEach(v=>{vidSrc(v)});
if(reduce)vids.forEach(v=>{v.removeAttribute('autoplay');v.pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)vids.forEach(v=>v.pause())});

/* ---------- hero glints over the turning ring ---------- */
(function(){const cv=$('#glint');if(!cv||reduce)return;const x=cv.getContext('2d');let W=0,H=0,dpr=1,gl=[],on=true,last=0;
 function size(){dpr=Math.min(innerWidth<=820?1.5:2,devicePixelRatio||1);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr}
 size();addEventListener('resize',size);
 new IntersectionObserver(es=>{on=es[0].isIntersecting;if(on)requestAnimationFrame(f)},{}).observe(cv);
 function spawn(){const m=isMobile();const cx=m?W*.58:W*(.46+.54*.6),cy=m?H*.5:H*.46,rx=m?W*.3:W*.16,ry=m?H*.2:H*.18;const a=Math.random()*6.283,r=Math.sqrt(Math.random());
  gl.push({x:cx+Math.cos(a)*rx*r,y:cy+Math.sin(a)*ry*r,t:0,d:1400+Math.random()*900,s:6+Math.random()*12,rot:Math.random()*.6})}
 function star(g,k){const s=g.s*k;x.save();x.translate(g.x,g.y);x.rotate(g.rot);const grd=x.createRadialGradient(0,0,0,0,0,s*1.6);grd.addColorStop(0,'rgba(255,255,255,'+(.55*k)+')');grd.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=grd;x.beginPath();x.arc(0,0,s*1.6,0,6.283);x.fill();
  x.fillStyle='rgba(255,252,244,'+(.9*k)+')';x.beginPath();const w=s*.09;x.moveTo(0,-s*2.4);x.quadraticCurveTo(w,-w,s*2.4,0);x.quadraticCurveTo(w,w,0,s*2.4);x.quadraticCurveTo(-w,w,-s*2.4,0);x.quadraticCurveTo(-w,-w,0,-s*2.4);x.fill();x.restore()}
 function f(t){if(!on||document.hidden)return;const dt=Math.min(60,t-(last||t));last=t;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  if(gl.length<3&&Math.random()<.018)spawn();
  gl=gl.filter(g=>{g.t+=dt;const p=g.t/g.d;if(p>=1)return false;const k=Math.sin(p*Math.PI);star(g,k*k);return true});requestAnimationFrame(f)}
 requestAnimationFrame(f)})();

/* ---------- nav: solid, hide on scroll down, progress, active section ---------- */
const nav=$('#nav'),prog=$('#prog');let lastY=scrollY,drawerOpen=false;
const secs=['collections','design','atelier','natural-lab','services','visit'].map(id=>document.getElementById(id));
function onScroll(){const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
 nav.classList.toggle('solid',y>40);
 if(!drawerOpen){if(y>lastY+6&&y>700)nav.classList.add('hid');else if(y<lastY-6||y<700)nav.classList.remove('hid')}
 lastY=y;prog.style.transform='scaleX('+(h>0?y/h:0)+')';
 let act='';secs.forEach(s=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)act=s.id});
 $$('.nav ul a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+act));
 film();turn();mbar();}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{filmSize();onScroll()});

/* ---------- film: the word NOOR as a window onto light ---------- */
const fsec=$('#film'),fsvg=$('#fmask'),ftxt=$('#fmt'),fbg=$('#fbg'),fmsg=$('#fmsg'),fscr=$('#fscr'),fcap=$('#fcap'),fhint=$('#fhint');let fcur=0;
function filmSize(){const w=innerWidth,h=innerHeight;fsvg.setAttribute('viewBox','0 0 '+w+' '+h);ftxt.setAttribute('x',w/2);ftxt.setAttribute('y',h/2);ftxt.setAttribute('font-size',Math.min(w*.33,h*.6));ftxt.setAttribute('letter-spacing',-Math.min(w,h)*.006)}
filmSize();
function film(){if(reduce)return;const r=fsec.getBoundingClientRect(),tot=r.height-innerHeight;const p=clamp(-r.top/tot);fcur=p;
 const z=ease(clamp(p/.72));const s=1+z*1.9;const w=innerWidth,h=innerHeight;
 ftxt.setAttribute('transform','translate('+w/2+' '+h/2+') scale('+s+') translate('+(-w/2)+' '+(-h/2)+')');
 fbg.setAttribute('opacity',(1-ease(clamp((p-.28)/.42))).toFixed(3));
 const m=clamp((p-.66)/.2);fmsg.style.opacity=m;fmsg.style.transform='translateY('+(1-m)*24+'px)';fscr.style.opacity=m;fcap.style.opacity=clamp((p-.5)/.2);fhint.style.opacity=1-clamp(p/.12)}

/* ---------- sound: one context, one bus ---------- */
const AU={ctx:null};
function auInit(){if(AU.ctx)return true;const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;const c=AU.ctx=new C();
 AU.out=c.createGain();AU.out.gain.value=.26;const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.knee.value=6;lim.ratio.value=6;lim.attack.value=.005;lim.release.value=.3;AU.out.connect(lim);lim.connect(c.destination);
 AU.an=c.createAnalyser();AU.an.fftSize=512;AU.an.smoothingTimeConstant=.7;AU.cue=c.createGain();AU.cue.gain.value=.5;AU.cue.connect(AU.out);return true}
function tone(f,f2,dur,peak,type,when){const c=AU.ctx,t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.4);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.cue);o.start(t);o.stop(t+dur+.05)}
const SFX={last:0,ok(){if(!TR.live||!AU.ctx)return false;const n=performance.now();if(n-this.last<60)return false;this.last=n;return true},
 tick(){if(!this.ok())return;tone(2093,0,.35,.008,'sine');tone(3136,0,.28,.004,'sine',.01)},
 ting(){if(!this.ok())return;tone(1568,0,.6,.009,'sine');tone(2349,0,.5,.005,'sine',.03);tone(3520,0,.3,.003,'sine',.05)},
 warn(){if(!this.ok())return;tone(392,370,.25,.014,'sine')},
 done(){if(!TR.live||!AU.ctx)return;[1047,1319,1568,2093].forEach((f,i)=>tone(f,0,1.4,.008,'sine',i*.13))}};
const TR={on:true,live:false,starting:false,buf:null,ab:null,dec:null,src:null,LOOP:65.12};
const sndBtn=$('#snd'),sndLbl=$('#sndLbl'),sndSt=$('#sndSt'),hsnd=$('#hsnd'),hsndT=$('#hsndT');
if(store.get('nv-sound')==='0')TR.on=false;
function sndUI(){sndBtn.setAttribute('aria-pressed',TR.on);sndLbl.textContent=TR.on?'Sound on':'Sound off';sndBtn.setAttribute('aria-label',TR.on?'Sound on, turn off':'Sound off, turn on');
 const w=TR.on&&!TR.live&&!TR.starting;hsndT.textContent=w?'Tap anywhere for soft strings':TR.on?'Sound on · soft strings':'Sound off';hsnd.classList.toggle('show',w||TR.live);clearTimeout(sndUI.t);if(TR.live)sndUI.t=setTimeout(()=>hsnd.classList.remove('show'),5000)}
function trFetch(){if(TR.ab)return TR.ab;const a=document.createElement('audio'),op=a.canPlayType('audio/webm; codecs="opus"'),list=op?['assets/track.webm','assets/track.mp3']:['assets/track.mp3','assets/track.webm'];
 TR.ab=fetch(list[0]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null).then(first=>({first,list}));return TR.ab}
function dec(ab){return new Promise((res,rej)=>{try{const p=AU.ctx.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)}catch(e){rej(e)}})}
function trLoad(){if(TR.dec)return TR.dec;TR.dec=trFetch().then(async({first,list})=>{let b=null;if(first)try{b=await dec(first)}catch(e){}
  if(!b){const r=await fetch(list[1]);if(!r.ok)throw 0;b=await dec(await r.arrayBuffer())}
  const d=b.getChannelData(0);let lead=0;while(lead<8192&&Math.abs(d[lead])<1e-5)lead++;TR.ls=lead/b.sampleRate;TR.le=Math.min(b.duration,TR.ls+TR.LOOP);TR.buf=b;return b});
 TR.dec.catch(()=>{TR.dec=null;TR.ab=null});return TR.dec}
function trChain(){if(TR.lp)return;const c=AU.ctx;TR.lp=c.createBiquadFilter();TR.lp.type='lowpass';TR.lp.frequency.value=18000;TR.lp.Q.value=.4;TR.mix=c.createGain();TR.fade=c.createGain();TR.fade.gain.value=0;
 TR.lp.connect(TR.mix);TR.mix.connect(TR.fade);TR.fade.connect(AU.out);TR.fade.connect(AU.an)}
const hold2=p=>{const n=AU.ctx.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(n);else{p.cancelScheduledValues(n);p.setValueAtTime(p.value,n)}};
function say(m){sndSt.textContent=m}
function begin(){if(!auInit()){say('This browser cannot play audio.');return}const c=AU.ctx;
 try{const u=c.createBufferSource();u.buffer=c.createBuffer(1,1,22050);u.connect(c.destination);u.start(0)}catch(e){}
 const p=c.resume();if(c.state==='running')go();else if(p&&p.then)p.then(()=>{if(c.state==='running')go()}).catch(()=>{})}
function go(){if(!TR.on||TR.live||TR.starting)return;const c=AU.ctx;TR.starting=true;trChain();sndUI();
 trLoad().then(()=>{if(!TR.on||!TR.starting)return;const st=c.currentTime+.05,s=c.createBufferSource();s.buffer=TR.buf;s.loop=true;s.loopStart=TR.ls;s.loopEnd=TR.le;s.connect(TR.lp);s.start(st,TR.ls);
  if(TR.src){try{TR.src.stop(st+3)}catch(e){}}TR.src=s;hold2(TR.fade.gain);TR.fade.gain.setValueAtTime(TR.fade.gain.value,st);TR.fade.gain.setTargetAtTime(1,st,reduce?.2:2.4);
  TR.starting=false;TR.live=true;sndUI();say('Sound on. Staring at the Night Sky, from Mixkit.');meterLoop()})
 .catch(()=>{TR.starting=false;say('The music could not load. Everything else works without it.');sndUI()})}
function soundOff(){TR.on=false;store.set('nv-sound','0');const was=TR.live||TR.starting;TR.live=false;TR.starting=false;sndUI();say('Sound off.');if(!AU.ctx||!was)return;
 const c=AU.ctx,n=c.currentTime;hold2(TR.fade.gain);TR.fade.gain.setTargetAtTime(0,n,.5);const s=TR.src;setTimeout(()=>{if(TR.src===s&&!TR.live&&!TR.starting){try{s.stop()}catch(e){}TR.src=null}},3500)}
function toggle(){if(TR.live||TR.starting){soundOff();return}TR.on=true;store.set('nv-sound','1');sndUI();begin()}
sndBtn.addEventListener('click',toggle);
const GEV=['pointerdown','pointerup','touchend','keydown','click'];
function firstGesture(e){if(!TR.on||TR.live||TR.starting){if(TR.live||!TR.on)disarm();return}
 if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;if(e.type==='pointerup'&&e.pointerType==='mouse')return;if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Tab'||e.repeat))return;
 if(e.target&&e.target.closest&&e.target.closest('[data-snd]'))return;begin()}
const disarm=()=>GEV.forEach(t=>removeEventListener(t,firstGesture,true));GEV.forEach(t=>addEventListener(t,firstGesture,true));
function tryAutoplay(){if(!TR.on)return;const pol=navigator.getAutoplayPolicy?(()=>{try{return navigator.getAutoplayPolicy('audiocontext')}catch(e){return''}})():'';
 if(pol==='allowed'){begin();return}if(pol==='disallowed'||pol==='allowed-muted')return;
 const sr=8000,n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>[...s].forEach((ch,i)=>v.setUint8(o+i,ch.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 const url=URL.createObjectURL(new Blob([b],{type:'audio/wav'})),a=new Audio(url);a.volume=.01;const done=()=>setTimeout(()=>URL.revokeObjectURL(url),4000);const p=a.play();if(p&&p.then)p.then(()=>{a.pause();done();if(TR.on&&!TR.live&&!TR.starting)begin()}).catch(done)}
sndUI();setTimeout(tryAutoplay,400);
/* gentle per-section mix: warmer (low-passed) in the atelier and form, open elsewhere */
function mixZone(){if(!TR.lp||!AU.ctx)return;const mid=innerHeight/2;let z='open';
 for(const id of ['atelier','visit','faq']){const el=document.getElementById(id);if(!el)continue;const r=el.getBoundingClientRect();if(r.top<mid&&r.bottom>mid)z=id}
 if(z===mixZone.z)return;mixZone.z=z;const f=z==='open'?18000:z==='atelier'?5200:3800;TR.lp.frequency.setTargetAtTime(f,AU.ctx.currentTime,.8)}
const eqBars=$$('#snd .eq i');let td=null;
function meterLoop(){if(!TR.live||!AU.an)return;if(!td)td=new Uint8Array(AU.an.frequencyBinCount);AU.an.getByteFrequencyData(td);
 [3,8,16,30].forEach((b,i)=>{eqBars[i].style.height=(3+td[b]/255*12).toFixed(1)+'px'});mixZone();setTimeout(()=>requestAnimationFrame(meterLoop),90)}

/* ---------- animated tab icon: a glint crossing a diamond ---------- */
(function(){const fav=$('#fav');if(!fav||reduce)return;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');let p=0,tm=0;
 function draw(){p+=.06;x.clearRect(0,0,64,64);x.fillStyle='#0a0d16';x.beginPath();x.roundRect?x.roundRect(0,0,64,64,14):x.rect(0,0,64,64);x.fill();
  x.strokeStyle='#d8c3a0';x.lineWidth=2.4;x.lineJoin='round';x.beginPath();x.moveTo(22,16);x.lineTo(42,16);x.lineTo(48,25);x.lineTo(32,50);x.lineTo(16,25);x.closePath();x.stroke();x.beginPath();x.moveTo(16,25);x.lineTo(48,25);x.stroke();
  const k=(Math.sin(p)+1)/2,gx=20+k*24,gy=20+Math.sin(p*1.3)*3,s=4+6*Math.pow(Math.max(0,Math.sin(p*2)),3);
  x.fillStyle='#fff';x.beginPath();x.moveTo(gx,gy-s*1.6);x.quadraticCurveTo(gx+.6,gy-.6,gx+s*1.6,gy);x.quadraticCurveTo(gx+.6,gy+.6,gx,gy+s*1.6);x.quadraticCurveTo(gx-.6,gy+.6,gx-s*1.6,gy);x.quadraticCurveTo(gx-.6,gy-.6,gx,gy-s*1.6);x.fill();
  try{fav.type='image/png';fav.setAttribute('href',cv.toDataURL('image/png'))}catch(e){}}
 function sync(){if(!document.hidden&&!tm)tm=setInterval(draw,160);else if(document.hidden&&tm){clearInterval(tm);tm=0}}
 document.addEventListener('visibilitychange',sync);sync()})();

/* ============================================================
   THE RING BUILDER
   ============================================================ */
const SHAPES={round:'Round brilliant',oval:'Oval',emerald:'Emerald',cushion:'Cushion',pear:'Pear',princess:'Princess',marquise:'Marquise',radiant:'Radiant'};
const DIM={round:[6.45,6.45],oval:[7.7,5.5],emerald:[7.0,5.0],cushion:[6.2,5.7],pear:[8.5,5.4],princess:[5.5,5.5],marquise:[10.0,5.0],radiant:[6.7,5.3]};
const SHAPE_F={round:1,oval:.8,emerald:.74,cushion:.72,pear:.78,princess:.7,marquise:.74,radiant:.73};
const COLS=['D','E','F','G','H','I','J'],COL_F={D:1.46,E:1.28,F:1.14,G:1,H:.88,I:.76,J:.65};
const CLAS=['FL/IF','VVS1','VVS2','VS1','VS2','SI1','SI2'],CLA_F={'FL/IF':1.62,VVS1:1.3,VVS2:1.18,VS1:1,VS2:.9,SI1:.77,SI2:.63};
const CUTS=['Excellent','Very good','Good'],CUT_F={Excellent:1,'Very good':.87,Good:.75};
const METALS={plat:{n:'Platinum',d:'Pt950',p:76000,c:['#5e6168','#f6f6f8','#bfc2c8','#ffffff','#7d8088'],sw:'linear-gradient(135deg,#f4f4f6,#9a9ca3)'},
 wg:{n:'18k white gold',d:'rhodium-plated',p:62000,c:['#65625c','#f7f5f0','#c6c3bb','#ffffff','#87837b'],sw:'linear-gradient(135deg,#f4f2ec,#a4a097)'},
 yg:{n:'18k yellow gold',d:'BIS hallmarked',p:62000,c:['#6b4a14','#ffe7a6','#d3a348','#fff6d8','#9a6d22'],sw:'linear-gradient(135deg,#ffe8a8,#b8862f)'},
 rg:{n:'18k rose gold',d:'BIS hallmarked',p:62000,c:['#6e3a28','#ffd8c4','#cf8b6c','#fff0e8','#9d5c43'],sw:'linear-gradient(135deg,#ffd9c6,#b9765a)'}};
const SETS={solitaire:{n:'Solitaire',nat:0,lab:0},halo:{n:'Halo',nat:52000,lab:18000},hidden:{n:'Hidden halo',nat:30000,lab:11000},pave:{n:'Pavé band',nat:58000,lab:21000},three:{n:'Three-stone',nat:0,lab:0},bezel:{n:'Bezel',nat:9000,lab:9000}};
const EX={shape:{round:'The most brilliant cut, with 57 facets arranged to return the most light. It hides colour and small inclusions well.',oval:'An elongated brilliant that looks larger than a round of the same weight and flatters the finger.',emerald:'A step cut: long, mirror-like facets with a quiet, glassy flash. It shows clarity plainly, so choose VS2 or better.',cushion:'Pillow-shaped with softened corners and broad flashes of light. A romantic, slightly vintage feel.',pear:'A teardrop that joins round and marquise. Worn with the point towards the fingertip, and guarded by a V-claw.',princess:'A square brilliant with crisp corners and lively sparkle. Each corner is protected by a claw.',marquise:'Long and boat-shaped, with the largest face-up size per carat. Both tips sit in V-claws.',radiant:'A rectangle with trimmed corners and brilliant faceting: round-like sparkle in a clean outline.'},
 colour:{D:'<b>D, colourless.</b> The top of the scale: icy and completely without colour. Rare and priced accordingly.',E:'<b>E, colourless.</b> Only a grader comparing it with a D could see the difference.',F:'<b>F, colourless.</b> The last of the colourless grades, and a quiet saving on D and E.',G:'<b>G, near colourless.</b> Looks white face up, especially in platinum or white gold. Our most chosen grade.',H:'<b>H, near colourless.</b> White to the eye in most settings, and good value in larger stones.',I:'<b>I, near colourless.</b> A faint warmth can show beside white metal. Lovely in yellow or rose gold.',J:'<b>J, near colourless.</b> A slight warmth you may notice. Pairs well with yellow gold and saves considerably.'},
 clarity:{'FL/IF':'<b>Flawless or internally flawless.</b> Nothing visible inside at ten times magnification. Exceptionally rare.',VVS1:'<b>Very, very slightly included.</b> Inclusions that a skilled grader struggles to find at ten times.',VVS2:'<b>Very, very slightly included.</b> Minute inclusions, still very hard to see at ten times.',VS1:'<b>Very slightly included.</b> Small inclusions visible at ten times, invisible to the eye. Excellent value.',VS2:'<b>Very slightly included.</b> Usually eye-clean in every shape. A popular balance of beauty and budget.',SI1:'<b>Slightly included.</b> Usually eye-clean in brilliant cuts. We check each stone by eye before offering it.',SI2:'<b>Slightly included.</b> Inclusions may show on a close look, especially in step cuts. Choose with care.'},
 cut:{Excellent:'<b>Excellent.</b> Proportions that return the most light. For a round, the grade that matters most for sparkle.','Very good':'<b>Very good.</b> Very close to excellent, with a little less brightness and a little less cost.',Good:'<b>Good.</b> Noticeably less lively. We rarely recommend it for a centre stone.'},
 setting:{solitaire:'A single stone on claws. Timeless, and it lets in the most light.',halo:'A frame of small diamonds around the centre stone, adding face-up size and sparkle.',hidden:'A row of small diamonds just under the stone, seen from the side: a quiet surprise for the wearer.',pave:'Small diamonds set along the shoulders, each held by tiny beads of metal.',three:'Two side stones of the same shape, sized in proportion to the centre.',bezel:'A smooth rim of metal around the stone. The most secure and practical for daily wear.'}};

const S={shape:'oval',carat:1.5,colour:'G',clarity:'VS1',cut:'Excellent',origin:'lab',metal:'plat',setting:'hidden',size:12,engrave:''};

/* --- illustrative price model --- */
function pcurve(pts,c){for(let i=1;i<pts.length;i++){if(c<=pts[i][0]){const a=pts[i-1],b=pts[i],t=(c-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],t)}}return pts[pts.length-1][1]}
const NAT_C=[[.3,.45],[.5,.55],[.7,.74],[.9,.86],[1,1],[1.5,1.42],[2,2.05],[3,2.85],[4,3.5],[5,4.1]],LAB_C=[[.3,.8],[.5,.86],[1,1],[2,1.18],[3,1.32],[5,1.48]];
function stonePrice(o,c){const nat=o.origin==='natural';const cut=o.shape==='round'?CUT_F[o.cut]:1;
 if(nat)return 585000*pcurve(NAT_C,c)*c*COL_F[o.colour]*CLA_F[o.clarity]*cut*SHAPE_F[o.shape];
 return 39000*pcurve(LAB_C,c)*c*Math.pow(COL_F[o.colour],.4)*Math.pow(CLA_F[o.clarity],.4)*Math.pow(cut,.5)*Math.pow(SHAPE_F[o.shape],.3)}
const sideCt=c=>Math.max(.15,Math.round(c*.35*20)/20);
function priceOf(o){const st=stonePrice(o,o.carat);let set=METALS[o.metal].p+(SETS[o.setting][o.origin==='natural'?'nat':'lab']);
 if(o.setting==='three')set+=2*stonePrice(o,sideCt(o.carat))+12000;
 if(o.setting==='halo'||o.setting==='hidden')set*=1+(o.carat-1)*.12;
 const tot=(st+set)*1.03,r=v=>{const q=v>1e6?5000:1000;return Math.round(v/q)*q};return{lo:r(tot*.94),hi:r(tot*1.08),st,set}}

/* --- shape geometry (mm, y down; length runs north–south) --- */
function outline(shape,L,W){const a=W/2,b=L/2,pts=[],N=180;
 if(shape==='round'||shape==='oval'){for(let i=0;i<N;i++){const t=i/N*Math.PI*2;pts.push([a*Math.cos(t),b*Math.sin(t)])}}
 else if(shape==='cushion'){const n=3.4;for(let i=0;i<N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t);pts.push([a*Math.sign(c)*Math.pow(Math.abs(c),2/n),b*Math.sign(s)*Math.pow(Math.abs(s),2/n)])}}
 else if(shape==='princess'){const k=.035*W;const P=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];densify(P,pts,N)}
 else if(shape==='emerald'||shape==='radiant'){const k=(shape==='emerald'?.17:.15)*W;const P=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];densify(P,pts,N)}
 else if(shape==='marquise'){for(let i=0;i<N;i++){const t=i/N*Math.PI*2,s=Math.sin(t),c=Math.cos(t);const y=-b*Math.cos(t);const x=a*Math.sign(s)*Math.pow(Math.abs(s),1.12);pts.push([x,y])}}
 else if(shape==='pear'){const yc=b-a,half=[];const M=90;for(let i=0;i<=M;i++){const u=i/M;let x,y;if(u<.62){const v=u/.62;y=-b+v*(yc+b);x=a*Math.pow(Math.sin(v*Math.PI/2),1.08)}else{const v=(u-.62)/.38;const ang=v*Math.PI/2;y=yc+a*Math.sin(ang);x=a*Math.cos(ang)}half.push([x,y])}
  half.forEach(p=>pts.push(p));for(let i=half.length-2;i>0;i--)pts.push([-half[i][0],half[i][1]])}
 return pts}
function densify(P,out,N){const per=[];let tot=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);per.push(d);tot+=d}
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.max(2,Math.round(N*per[i]/tot));for(let j=0;j<n;j++){const t=j/n;out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}}
function centreOf(shape,L,W){return shape==='pear'?[0,(L/2-W/2)*.42]:[0,0]}
function rayHit(pts,c,ang){let best=null,bd=1e9;for(const p of pts){const a=Math.atan2(p[1]-c[1],p[0]-c[0]);let d=Math.abs(((a-ang+Math.PI*3)%(Math.PI*2))-Math.PI);if(d<bd){bd=d;best=p}}return best}
function offsetPts(pts,d){const n=pts.length;return pts.map((p,i)=>{const a=pts[(i-1+n)%n],b=pts[(i+1)%n];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
 // outward normal: pts run clockwise in screen space for most shapes; check via centroid
 let nx=ty,ny=-tx;if(nx*p[0]+ny*p[1]<0){nx=-nx;ny=-ny}return[p[0]+nx*d,p[1]+ny*d]})}
function resample(pts,step){const out=[];let acc=0;const n=pts.length;let per=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];per+=Math.hypot(b[0]-a[0],b[1]-a[1])}
 const cnt=Math.max(6,Math.round(per/step)),st=per/cnt;let need=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(need<=acc+l&&out.length<cnt){const t=(need-acc)/l;out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);need+=st}acc+=l}return out}
const pathOf=(pts,sx,sy,k)=>'M'+pts.map(p=>(sx+p[0]*k).toFixed(1)+' '+(sy+p[1]*k).toFixed(1)).join('L')+'Z';
function dims(shape,c){const k=Math.cbrt(c),d=DIM[shape];return[d[0]*k,d[1]*k]}

/* --- facet mesh: pavilion wedges seen through, crown facets on top --- */
function facets(shape,pts,c){const F=[];const step=shape==='emerald';
 if(step){const P8=[];const n=pts.length;const L=Math.max(...pts.map(p=>p[1]))*2,W=Math.max(...pts.map(p=>p[0]))*2,a=W/2,b=L/2,k=.17*W;const C=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
  const rings=[1,.86,.73,.6,.47];for(let r=0;r<rings.length-1;r++){for(let i=0;i<8;i++){const A=C[i],B=C[(i+1)%8],s1=rings[r],s2=rings[r+1];
   F.push({p:[[A[0]*s1,A[1]*s1],[B[0]*s1,B[1]*s1],[B[0]*s2,B[1]*s2],[A[0]*s2,A[1]*s2]],cls:'step',ang:Math.atan2((A[1]+B[1])/2,(A[0]+B[0])/2),ring:r,seed:hash(i*7+r*13)})}}
  const s=rings[rings.length-1];F.push({p:C.map(q=>[q[0]*s,q[1]*s]),cls:'table',ang:0,seed:.3});
  // pavilion hall-of-mirrors reflections
  return F}
 const G=[];for(let i=0;i<16;i++){const ang=-Math.PI/2+i/16*Math.PI*2;const h=rayHit(pts,c,ang);G.push(h)}
 const sc=(p,s)=>[c[0]+(p[0]-c[0])*s,c[1]+(p[1]-c[1])*s];
 for(let i=0;i<16;i++){const A=G[i],B=G[(i+1)%16];F.push({p:[c,A,B],cls:'pav',ang:Math.atan2((A[1]+B[1])/2-c[1],(A[0]+B[0])/2-c[0]),seed:hash(i*3+1)})}
 const T=[],SP=[];for(let j=0;j<8;j++){T.push(sc(G[2*j],.56));SP.push(sc(G[2*j+1],.79))}
 F.push({p:T,cls:'table',ang:0,seed:.5});
 for(let j=0;j<8;j++){const T0=T[j],T1=T[(j+1)%8],Sj=SP[j],Sm=SP[(j+7)%8],G0=G[2*j],G1=G[2*j+1],G2=G[(2*j+2)%16];
  F.push({p:[T0,T1,Sj],cls:'star',ang:Math.atan2(Sj[1]-c[1],Sj[0]-c[0]),seed:hash(j*5+2)});
  F.push({p:[T0,Sm,G0,Sj],cls:'kite',ang:Math.atan2(G0[1]-c[1],G0[0]-c[0]),seed:hash(j*11+3)});
  F.push({p:[Sj,G0,G1],cls:'ug',ang:Math.atan2(G1[1]-c[1],G1[0]-c[0])-.1,seed:hash(j*17+4)});
  F.push({p:[Sj,G1,G2],cls:'ug',ang:Math.atan2(G1[1]-c[1],G1[0]-c[0])+.1,seed:hash(j*19+5)})}
 return F}
function hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}

/* --- render --- */
const svg=$('#ring');const PX=25,CX=300,CY=300;let R=null;
const defs=mk('defs',null,svg);
// shared gradients
defs.innerHTML='<radialGradient id="gVel" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="gBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" id="b0"/><stop offset=".22" id="b1"/><stop offset=".48" id="b2"/><stop offset=".62" id="b3"/><stop offset="1" id="b4"/></linearGradient>'+
 '<linearGradient id="gFadeM" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".14" stop-color="#333"/><stop offset=".34" stop-color="#fff"/><stop offset=".66" stop-color="#fff"/><stop offset=".86" stop-color="#333"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mBand" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><rect width="600" height="600" fill="url(#gFadeM)"/></mask>'+
 '<radialGradient id="gProng" cx="36%" cy="30%" r="75%"><stop offset="0" id="p0"/><stop offset=".18" id="p1"/><stop offset="1" id="p2"/></radialGradient>'+
 '<radialGradient id="gMelee" cx="46%" cy="42%" r="58%"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#d4dbea"/><stop offset=".72" stop-color="#8a94ab"/><stop offset=".9" stop-color="#4a536a"/><stop offset="1" stop-color="#e3e8f3"/></radialGradient>'+
 '<radialGradient id="gGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="gTable" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".45" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
 '<radialGradient id="gC1"><stop offset="0" stop-color="#ffd9a8" stop-opacity=".22"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="gC2"><stop offset="0" stop-color="#a8d4ff" stop-opacity=".16"/><stop offset="1" stop-color="#a8d4ff" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="gC3"><stop offset="0" stop-color="#f3b6ff" stop-opacity=".12"/><stop offset="1" stop-color="#f3b6ff" stop-opacity="0"/></radialGradient>';
const gCaus=mk('g',{id:'caus'},svg),gShadow=mk('g',null,svg),gBand=mk('g',null,svg),gUnder=mk('g',null,svg),gStones=mk('g',null,svg),gOver=mk('g',null,svg),gDim=mk('g',{opacity:.9},svg),gGl=mk('g',{style:'mix-blend-mode:screen'},svg);
const caus=[mk('ellipse',{fill:'url(#gC1)',rx:90,ry:40},gCaus),mk('ellipse',{fill:'url(#gC2)',rx:70,ry:30},gCaus),mk('ellipse',{fill:'url(#gC3)',rx:60,ry:26},gCaus)];
function setMetal(){const m=METALS[S.metal].c;['b0','b1','b2','b3','b4'].forEach((id,i)=>defs.querySelector('#'+id).setAttribute('stop-color',[m[0],m[2],m[1],m[3],m[4]][i]));
 defs.querySelector('#p0').setAttribute('stop-color',m[3]);defs.querySelector('#p1').setAttribute('stop-color',m[2]);defs.querySelector('#p2').setAttribute('stop-color',m[0])}
function drawStone(o,c,cx,cy,parent,main){const[L,W]=dims(o.shape,c),pts=outline(o.shape,L,W),cen=centreOf(o.shape,L,W),k=PX;
 const g=mk('g',{transform:'translate('+cx+' '+cy+')'},parent);
 const id='clip'+Math.random().toString(36).slice(2,8);const cp=mk('clipPath',{id},defs);mk('path',{d:pathOf(pts,0,0,k)},cp);
 const body=mk('g',{'clip-path':'url(#'+id+')'},g);mk('path',{d:pathOf(pts,0,0,k),fill:'#151a28'},body);
 const F=facets(o.shape,pts,cen),els=[];
 F.forEach(f=>{const e=mk('path',{d:'M'+f.p.map(p=>(p[0]*k).toFixed(1)+' '+(p[1]*k).toFixed(1)).join('L')+'Z',stroke:'rgba(255,255,255,.16)','stroke-width':.5,'stroke-linejoin':'round',opacity:f.cls==='pav'?1:.86},body);els.push({e,f,cur:-1})});
 const tint={D:0,E:0,F:.02,G:.04,H:.07,I:.11,J:.16}[o.colour];if(tint)mk('path',{d:pathOf(pts,0,0,k),fill:'#ffd98a',opacity:tint,style:'mix-blend-mode:multiply'},body);
 mk('path',{d:pathOf(pts,0,0,k),fill:'url(#gTable)'},body);
 mk('path',{d:pathOf(pts,0,0,k),fill:'none',stroke:'rgba(255,255,255,.6)','stroke-width':1.1},g);
 return{g,pts,cen,L,W,els,cx,cy,main}}
function prongPos(shape,pts,cen,L,W){const P=[],tip=(ang,v)=>P.push({p:rayHit(pts,cen,ang),v,ang});
 if(shape==='pear'){tip(-Math.PI/2,1);tip(Math.PI/2-.95,0);tip(Math.PI/2+.95,0)}
 else if(shape==='marquise'){tip(-Math.PI/2,1);tip(Math.PI/2,1);[.42,Math.PI-.42,-.42,Math.PI+.42].forEach(a=>tip(a,0))}
 else if(shape==='princess'){[-3,-1,1,3].forEach(q=>tip(q*Math.PI/4,1))}
 else if(shape==='emerald'||shape==='radiant'){const a=Math.atan2(L/2,W/2);[a,Math.PI-a,-a,Math.PI+a].forEach(x=>tip(x,0))}
 else{[-3,-1,1,3].forEach(q=>tip(q*Math.PI/4,0))}return P}
function drawProngs(st,parent,r){const P=prongPos(S.shape,st.pts,st.cen,st.L,st.W);const g=mk('g',{transform:'translate('+st.cx+' '+st.cy+')'},parent);
 P.forEach(q=>{const x=q.p[0]*PX,y=q.p[1]*PX;if(q.v){const a=Math.atan2(q.p[1]-st.cen[1],q.p[0]-st.cen[0]),ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca,w=r*1.35;
  mk('path',{d:`M${x-ca*r*.6+px*w} ${y-sa*r*.6+py*w} Q${x+ca*r*1.9} ${y+sa*r*1.9} ${x-ca*r*.6-px*w} ${y-sa*r*.6-py*w} Q${x+ca*r*.5} ${y+sa*r*.5} ${x-ca*r*.6+px*w} ${y-sa*r*.6+py*w}Z`,fill:'url(#gProng)',stroke:'rgba(0,0,0,.35)','stroke-width':.6},g)}
  else{const a=Math.atan2(q.p[1]-st.cen[1],q.p[0]-st.cen[0]);mk('ellipse',{cx:x+Math.cos(a)*r*.25,cy:y+Math.sin(a)*r*.25,rx:r,ry:r*.92,fill:'url(#gProng)',stroke:'rgba(0,0,0,.35)','stroke-width':.6},g)}})}
let melee=[];
function drawMeleeRow(st,off,d,parent,op){const ring=resample(offsetPts(st.pts,off),d*1.12);const g=mk('g',{transform:'translate('+st.cx+' '+st.cy+')',opacity:op||1},parent);
 if(op===undefined){mk('path',{d:pathOf(offsetPts(st.pts,off),0,0,PX),fill:'none',stroke:'url(#gBand)','stroke-width':(d+.42)*PX,'stroke-linejoin':'round'},g)}
 ring.forEach((p,i)=>{const x=p[0]*PX,y=p[1]*PX,r=d/2*PX;mk('circle',{cx:x,cy:y,r,fill:'url(#gMelee)',stroke:'rgba(255,255,255,.35)','stroke-width':.5},g);const sp=mk('path',{d:`M${x} ${y-r*.9}L${x+r*.12} ${y-r*.12}L${x+r*.9} ${y}L${x+r*.12} ${y+r*.12}L${x} ${y+r*.9}L${x-r*.12} ${y+r*.12}L${x-r*.9} ${y}L${x-r*.12} ${y-r*.12}Z`,fill:'#fff',opacity:0},g);melee.push({sp,ph:hash(i*3.7+off),x:st.cx+x,y:st.cy+y})});
 if(op===undefined)ring.forEach(p=>{});return ring}
let stones=[];
function render(){[gShadow,gBand,gUnder,gStones,gOver,gDim,gGl].forEach(g=>g.innerHTML='');gBand.setAttribute('mask','url(#mBand)');$$('clipPath',defs).forEach(c=>c.remove());melee=[];stones=[];setMetal();
 const[L,W]=dims(S.shape,S.carat);const bw=2.3*PX,half=W/2*PX;
 mk('ellipse',{cx:CX,cy:CY+10,rx:Math.max(180,half*2.2),ry:Math.max(90,L/2*PX*1.5),fill:'url(#gVel)'},gShadow);
 // band (shoulders) with gentle taper, fading where it curves round the finger
 const x0=24,x1=576,hw=bw/2,hwE=hw*.78;mk('path',{d:`M${x0} ${CY-hwE} Q${CX} ${CY-hw*1.06} ${x1} ${CY-hwE} L${x1} ${CY+hwE} Q${CX} ${CY+hw*1.06} ${x0} ${CY+hwE}Z`,fill:'url(#gBand)'},gBand);
 mk('path',{d:`M${x0} ${CY-hwE*.05} Q${CX} ${CY-hw*.06} ${x1} ${CY-hwE*.05}`,stroke:'rgba(255,255,255,.35)','stroke-width':.8,fill:'none'},gBand);
 if(S.setting==='pave'){const d=1.3,st=d*1.12*PX,gap=half+(S.setting==='three'?0:.5*PX)+st*.6;for(const sgn of[-1,1]){for(let x=gap,i=0;x<262;x+=st,i++){const px=CX+sgn*x,r=d/2*PX*(1-Math.max(0,(x-170)/400));mk('circle',{cx:px,cy:CY,r,fill:'url(#gMelee)',stroke:'rgba(255,255,255,.3)','stroke-width':.5},gBand);
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(b=>mk('circle',{cx:px+b[0]*st*.5,cy:CY+b[1]*r*.95,r:1.7,fill:'url(#gProng)'},gBand));
   const sp=mk('path',{d:`M${px} ${CY-r*.9}L${px+r*.12} ${CY-r*.12}L${px+r*.9} ${CY}L${px+r*.12} ${CY+r*.12}L${px} ${CY+r*.9}L${px-r*.12} ${CY+r*.12}L${px-r*.9} ${CY}L${px-r*.12} ${CY-r*.12}Z`,fill:'#fff',opacity:0},gBand);melee.push({sp,ph:hash(i*5.3+sgn),x:px,y:CY})}}}
 // centre stone + sides
 const centre={cx:CX,cy:CY};let sides=[];
 if(S.setting==='three'){const cs=sideCt(S.carat),[l2,w2]=dims(S.shape,cs),off=(W/2+.45+w2/2)*PX;sides=[{cx:CX-off,cy:CY,c:cs},{cx:CX+off,cy:CY,c:cs}]}
 const tmp=drawStone(S,S.carat,CX,CY,gUnder,true);// geometry only, replaced below
 tmp.g.remove();
 if(S.setting==='hidden'){drawMeleeRow({pts:tmp.pts,cx:CX,cy:CY},.16,.72,gUnder,.9)}
 if(S.setting==='halo'){drawMeleeRow({pts:tmp.pts,cx:CX,cy:CY},.95,1.15,gUnder)}
 sides.forEach(s=>{const st=drawStone(S,s.c,s.cx,s.cy,gStones,false);stones.push(st);drawProngs(st,gOver,.32*PX)});
 const st=drawStone(S,S.carat,CX,CY,gStones,true);stones.push(st);
 if(S.setting==='bezel'){const g=mk('g',{transform:'translate('+CX+' '+CY+')'},gOver);mk('path',{d:pathOf(offsetPts(st.pts,.36),0,0,PX),fill:'none',stroke:'url(#gBand)','stroke-width':.95*PX,'stroke-linejoin':'round'},g);mk('path',{d:pathOf(offsetPts(st.pts,-.1),0,0,PX),fill:'none',stroke:'rgba(0,0,0,.45)','stroke-width':1.2},g);mk('path',{d:pathOf(offsetPts(st.pts,.82),0,0,PX),fill:'none',stroke:'rgba(255,255,255,.25)','stroke-width':.8},g)}
 else drawProngs(st,gOver,(S.setting==='halo'?.36:.42)*PX*Math.min(1.25,Math.max(.85,Math.cbrt(S.carat))));
 // dimension lines (technical drawing, hairline champagne)
 const ext=(S.setting==='halo'?2.1:S.setting==='bezel'?1.3:.5)*PX,top=CY-L/2*PX-ext-18,rx=CX+(sides.length?0:0)+W/2*PX+ext+18;
 const dl=(x1,y1,x2,y2)=>mk('line',{x1,y1,x2,y2,stroke:'#d8c3a0','stroke-width':.7,opacity:.75},gDim);
 const lx=CX-W/2*PX,rx2=CX+W/2*PX;dl(lx,top,rx2,top);dl(lx,top-5,lx,top+5);dl(rx2,top-5,rx2,top+5);
 const t1=mk('text',{x:CX,y:top-9,'text-anchor':'middle',fill:'#d8c3a0','font-size':12,'font-family':'Jost, sans-serif','letter-spacing':'1'},gDim);t1.textContent=W.toFixed(1)+' mm';
 if(S.shape!=='round'){const vx=Math.min(574,rx+(sides.length?0:0));const yT=CY-L/2*PX,yB=CY+L/2*PX;if(!sides.length){dl(vx,yT,vx,yB);dl(vx-5,yT,vx+5,yT);dl(vx-5,yB,vx+5,yB);const t2=mk('text',{x:vx+8,y:CY+4,fill:'#d8c3a0','font-size':12,'font-family':'Jost, sans-serif','letter-spacing':'1',transform:`rotate(90 ${vx+8} ${CY+4})`,'text-anchor':'middle'},gDim);t2.textContent=L.toFixed(1)+' mm'}}
 // glints pool
 glints=[];for(let i=0;i<4;i++){const g=mk('g',{opacity:0},gGl);mk('circle',{r:14,fill:'url(#gGlow)'},g);mk('path',{d:'M0 -26Q1.2 -1.2 26 0Q1.2 1.2 0 26Q-1.2 1.2 -26 0Q-1.2 -1.2 0 -26Z',fill:'#fff'},g);glints.push({g,t:1,d:1,x:0,y:0,s:1})}
 shade(true);}
let glints=[];
/* light: pointer, device tilt, or a slow orbit */
const LI={a:-2.2,ta:-2.2,e:.6,te:.6,move:0,user:0};
function shade(force){const t=performance.now()/1000;const la=LI.a,le=LI.e;
 stones.forEach(st=>st.els.forEach(o=>{const f=o.f;let v;
  if(f.cls==='table')v=.66+.24*Math.cos(la*1.3+t*.08)+.08*le;
  else if(f.cls==='pav')v=.46+.62*Math.cos(f.ang*2-la*2.4+f.seed*6.283);
  else if(f.cls==='step')v=.62+.42*Math.cos(f.ang-la*1.7+f.ring*1.9+f.seed*2);
  else{const m=f.cls==='star'?3:f.cls==='kite'?2:4;v=.6+.5*Math.cos(f.ang*m-la*3+f.seed*6.283+t*.05)}
  v=Math.pow(clamp(v),1.15)*(.86+.22*le);
  let col;const fire=f.cls!=='table'&&f.seed>.82&&v>.55;
  if(fire){const h=((la*57+f.seed*360+t*8)%360+360)%360;col=`hsl(${h.toFixed(0)},62%,${(62+v*22).toFixed(0)}%)`}
  else{const q=clamp(v);const r=Math.round(q<.5?lerp(10,120,q*2):lerp(120,252,(q-.5)*2)),g=Math.round(q<.5?lerp(13,130,q*2):lerp(130,254,(q-.5)*2)),b=Math.round(q<.5?lerp(24,156,q*2):lerp(156,255,(q-.5)*2));col=`rgb(${r},${g},${b})`}
  if(force||col!==o.cur){o.e.setAttribute('fill',col);o.cur=col}}));
 melee.forEach(m=>{const v=Math.pow(clamp(.5+.5*Math.cos(m.ph*12.57+la*3.2+t*.6)),8);m.sp.setAttribute('opacity',(v*.95).toFixed(2))});
 // caustics thrown on the velvet, opposite the light
 const R0=Math.max(120,dims(S.shape,S.carat)[0]/2*PX+60);caus.forEach((e,i)=>{const a=la+Math.PI+(i-1)*.5;e.setAttribute('cx',CX+Math.cos(a)*R0*(1+i*.15));e.setAttribute('cy',CY+Math.sin(a)*R0*.75*(1+i*.1));e.setAttribute('transform',`rotate(${(a*57.3).toFixed(1)} ${CX+Math.cos(a)*R0} ${CY+Math.sin(a)*R0*.75})`)})}
function glintStep(dt){const st=stones[stones.length-1];if(!st)return;
 glints.forEach(g=>{g.t+=dt/g.d;if(g.t>=1){if(Math.random()<(.012+LI.move*.08)*(reduce?0:1)){const bright=st.els.filter(o=>o.f.cls!=='pav'&&o.cur&&o.cur.startsWith('rgb(2'));const pick=bright.length?bright[Math.floor(Math.random()*bright.length)]:st.els[Math.floor(Math.random()*st.els.length)];const P=pick.f.p;const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cy=P.reduce((s,p)=>s+p[1],0)/P.length;g.x=st.cx+cx*PX;g.y=st.cy+cy*PX;g.t=0;g.d=.9+Math.random()*.8;g.s=.35+Math.random()*.5*Math.min(1.6,Math.cbrt(S.carat))}else{g.g.setAttribute('opacity',0);return}}
  const k=Math.sin(g.t*Math.PI);g.g.setAttribute('opacity',(k*k).toFixed(3));g.g.setAttribute('transform',`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${(g.t*30).toFixed(1)}) scale(${(g.s*(.4+.6*k)).toFixed(3)})`)})}
const stage=$('#stage');let stageOn=false,lastT=0;
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;LI.ta=Math.atan2(y,x)*1.6+x*2;LI.te=clamp(.4+Math.hypot(x,y)*1.4);LI.move=Math.min(1,LI.move+.08);LI.user=performance.now()});
addEventListener('deviceorientation',e=>{if(e.gamma==null||!stageOn)return;LI.ta=(e.gamma/30)+(e.beta-40)/40;LI.te=.6;LI.move=Math.min(1,LI.move+.03);LI.user=performance.now()});
function loop(t){if(!stageOn)return;const dt=Math.min(.06,(t-(lastT||t))/1000);lastT=t;
 if(performance.now()-LI.user>2500&&!reduce)LI.ta+=dt*.35;
 LI.a=lerp(LI.a,LI.ta,reduce?1:.07);LI.e=lerp(LI.e,LI.te,.05);LI.move*=.95;shade(false);glintStep(dt);requestAnimationFrame(loop)}
new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!stageOn){stageOn=true;lastT=0;requestAnimationFrame(loop)}else if(!v)stageOn=false},{rootMargin:'100px'}).observe(stage);
function flash(){if(reduce)return;LI.ta+=1.4;LI.move=1}

/* --- controls --- */
function radios(host,name,items,cur,label){host.innerHTML=items.map(it=>`<label><input type="radio" name="${name}" value="${esc(it.v)}" ${it.v===cur?'checked':''} ${it.dis?'disabled':''} aria-label="${esc(it.aria||it.l)}"><span>${it.h||esc(it.l)}</span></label>`).join('')}
const shapeIcon=sh=>{const[L,W]=DIM[sh],m=Math.max(L,W),k=30/m;return`<svg viewBox="-18 -18 36 36" aria-hidden="true"><path d="${pathOf(outline(sh,L,W),0,0,k)}"/></svg>`};
radios($('#shapes'),'shape',Object.keys(SHAPES).map(k=>({v:k,l:SHAPES[k],h:shapeIcon(k)+`<span>${k==='round'?'Round':SHAPES[k]}</span>`})),S.shape);
radios($('#colours'),'colour',COLS.map(c=>({v:c,l:c,aria:'Colour '+c})),S.colour);
radios($('#clarities'),'clarity',CLAS.map(c=>({v:c,l:c,aria:'Clarity '+c})),S.clarity);
radios($('#cuts'),'cut',CUTS.map(c=>({v:c,l:c,aria:'Cut grade '+c})),S.cut);
radios($('#metals'),'metal',Object.keys(METALS).map(k=>({v:k,l:METALS[k].n,h:`<i class="sw" style="background:${METALS[k].sw}"></i>${METALS[k].n}`})),S.metal);
radios($('#settings'),'setting',Object.keys(SETS).map(k=>({v:k,l:SETS[k].n})),S.setting);
const sizeSel=$('#size');for(let n=5;n<=25;n++){const o=document.createElement('option');o.value=n;o.textContent='Indian '+n;sizeSel.appendChild(o)}sizeSel.value=S.size;
const usSize=n=>{const circ=40+n,us=(circ-36.5)/2.55;return{circ,us:Math.round(us*4)/4}};
const caratEl=$('#carat');
$('#bform').addEventListener('change',e=>{const t=e.target;if(t.name&&t.type==='radio'){S[t.name]=t.value;if(t.name!=='colour'&&t.name!=='clarity'&&t.name!=='cut')flash();else LI.move=.8;SFX.ting();update(true)}});
caratEl.addEventListener('input',()=>{S.carat=+caratEl.value;update(true)});caratEl.addEventListener('change',()=>SFX.tick());
sizeSel.addEventListener('change',()=>{S.size=+sizeSel.value;SFX.tick();update(false)});
$('#engrave').addEventListener('input',e=>{S.engrave=e.target.value.slice(0,20);engr()});
function engr(){['#engr','#engrM'].forEach(sel=>{const s=$(sel);if(!s)return;const m=METALS[S.metal].c;const txt=S.engrave.trim();
 s.innerHTML=`<defs><linearGradient id="eg${sel.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m[0]}"/><stop offset=".25" stop-color="${m[2]}"/><stop offset=".5" stop-color="${m[1]}"/><stop offset=".75" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient><linearGradient id="ef${sel.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".14" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient></defs>`+
 `<rect x="2" y="6" width="516" height="34" rx="17" fill="url(#eg${sel.slice(1)})"/><rect x="2" y="6" width="516" height="34" rx="17" fill="url(#ef${sel.slice(1)})"/>`+
 (txt?`<text x="260" y="29.5" text-anchor="middle" font-family="Noto Serif Display, serif" font-style="italic" font-size="17" fill="rgba(255,255,255,.55)" transform="translate(0 .8)">${esc(txt)}</text><text x="260" y="29.5" text-anchor="middle" font-family="Noto Serif Display, serif" font-style="italic" font-size="17" fill="rgba(0,0,0,.62)">${esc(txt)}</text>`:
 `<text x="260" y="29" text-anchor="middle" font-family="Jost, sans-serif" font-size="11" letter-spacing="3" fill="rgba(0,0,0,.4)">YOUR WORDS, ENGRAVED HERE</text>`)})}
function spec(o){return`${SHAPES[o.shape]}, ${o.carat.toFixed(2)} ct, ${o.colour}, ${o.clarity}${o.shape==='round'?', '+o.cut.toLowerCase()+' cut':''}, ${o.origin==='natural'?'natural':'lab-grown'}, ${METALS[o.metal].n.toLowerCase()}, ${SETS[o.setting].n.toLowerCase()}, Indian size ${o.size}${o.engrave.trim()?', engraved “'+o.engrave.trim()+'”':''}`}
let rT=0;
function update(re){const[L,W]=dims(S.shape,S.carat);const isR=S.shape==='round';
 $$('#cuts input').forEach(i=>i.disabled=!isR);$('#cutGrp').style.opacity=isR?1:.55;
 caratEl.style.setProperty('--p',((S.carat-.5)/4.5*100)+'%');caratEl.setAttribute('aria-valuetext',S.carat.toFixed(2)+' carats');
 $('#oShape').textContent=SHAPES[S.shape];$('#oCarat').textContent=S.carat.toFixed(2)+' ct';$('#oColour').textContent=S.colour;$('#oClarity').textContent=S.clarity;$('#oCut').textContent=isR?S.cut:'Not graded';
 $('#oOrigin').textContent=S.origin==='natural'?'Natural':'Lab-grown';$('#oMetal').textContent=METALS[S.metal].n;$('#oSetting').textContent=SETS[S.setting].n;
 const u=usSize(S.size);$('#oSize').textContent='Indian '+S.size;$('#sizeEq').innerHTML=`<b>US ${u.us}</b> · about ${u.circ.toFixed(1)} mm inside`;
 const face=isR?`${W.toFixed(1)} mm across`:`${L.toFixed(1)} × ${W.toFixed(1)} mm`;
 $('#exShape').textContent=EX.shape[S.shape];
 $('#exCarat').innerHTML=`<b>${S.carat.toFixed(2)} ct is a weight, not a size.</b> Face up, this ${SHAPES[S.shape].toLowerCase()} measures about ${face}. Prices step up at 1, 1.5 and 2 ct.`;
 $('#exColour').innerHTML=EX.colour[S.colour];
 $('#exClarity').innerHTML=EX.clarity[S.clarity]+((S.shape==='emerald')&&/SI/.test(S.clarity)?' Step cuts show inclusions more, so we would suggest VS2 or better.':'');
 $('#exCut').innerHTML=isR?EX.cut[S.cut]:'Cut grade is given for round brilliants only. For fancy shapes we judge proportion, symmetry and any bow-tie shadow by eye.';
 $('#exSetting').textContent=EX.setting[S.setting]+(S.setting==='three'?` Side stones about ${sideCt(S.carat).toFixed(2)} ct each.`:'');
 $('#f4c').textContent=S.carat.toFixed(2)+' ct';$('#f4cs').textContent='About '+face+' face up';
 $('#f4o').textContent=S.colour;$('#f4os').textContent=['D','E','F'].includes(S.colour)?'Colourless':'Near colourless';
 $('#f4l').textContent=S.clarity;$('#f4ls').textContent=/FL/.test(S.clarity)?'No inclusions at 10×':/VVS/.test(S.clarity)?'Very hard to find at 10×':/VS/.test(S.clarity)?'Eye-clean, seen at 10×':'Usually eye-clean';
 $('#f4u').textContent=isR?S.cut:'By eye';$('#f4us').textContent=isR?'Graded on the report':'Fancy shapes are not cut-graded';
 $('#labL').innerHTML=`<b>${SHAPES[S.shape]}</b> · ${S.carat.toFixed(2)} ct · ${S.colour} · ${S.clarity}`;$('#labR').textContent=(S.origin==='natural'?'Natural':'Lab-grown')+' · '+METALS[S.metal].n;
 $('#ringD').textContent='A '+spec(S)+' ring, seen from above.';
 priceUI();engr();
 if(re){cancelAnimationFrame(rT);rT=requestAnimationFrame(render)}}
function priceUI(){const p=priceOf(S);$('#price').textContent=fmtR(p.lo,p.hi);
 const bd=`Centre stone about ${fmt(p.st*1.03)} · ${S.setting==='three'?'side stones, ':''}setting and ${METALS[S.metal].n.toLowerCase()} about ${fmt(p.set*1.03)} · incl. 3% GST.`;
 $('#priceBd').textContent=bd;$('#priceBdM').textContent=bd;$('#miniSpec').textContent=(S.origin==='natural'?'Natural':'Lab-grown')+' · '+S.carat.toFixed(2)+' ct'}
curHooks.push(priceUI);
/* actions */
$$('[data-act]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.act;
 if(a==='save'){store.set('nv-design',JSON.stringify(S));toast('Design saved on this device. It will be here when you return.');SFX.ting()}
 else if(a==='share'){toast('Share link copied (demo). Nothing was sent.');SFX.tick()}
 else if(a==='reserve'){const p=priceOf(S);prefill('Engagement',bandOf((p.lo+p.hi)/2),'My design: '+spec(S)+'. Illustrative '+fmtR(p.lo,p.hi)+'.');}}));
try{const sv=JSON.parse(store.get('nv-design')||'null');if(sv&&SHAPES[sv.shape]){Object.assign(S,sv);caratEl.value=S.carat;sizeSel.value=S.size;$('#engrave').value=S.engrave||'';['shape','colour','clarity','cut','origin','metal','setting'].forEach(n=>{const i=document.querySelector(`input[name="${n}"][value="${CSS.escape(S[n])}"]`);if(i)i.checked=true})}}catch(e){}
update(true);

/* ============================================================ collections + drawer */
const P=[
 {id:'cushion',n:'Sehar',cat:'engagement',cl:'Engagement',line:'Cushion solitaire on a band of floating dots.',nat:385000,lab:105000,metal:'Platinum',stones:'Cushion centre, 1.50 ct shown; eight bezel-set dots on the band',ring:{shape:'cushion',carat:1.5,setting:'solitaire',metal:'plat'}},
 {id:'roundrose',n:'Chandni',cat:'engagement',cl:'Engagement',line:'Round brilliant on a slim rose-gold pavé band.',nat:425000,lab:98000,metal:'18k rose gold',stones:'Round brilliant centre, 1.50 ct shown; pavé shoulders, 0.22 ct total',ring:{shape:'round',carat:1.5,setting:'pave',metal:'rg'}},
 {id:'asscher',n:'Dhruv',cat:'engagement',cl:'Engagement',line:'A square step-cut stone on four claws and a knife-edge band.',nat:460000,lab:115000,metal:'Platinum',stones:'Square emerald-cut centre, 1.70 ct shown',ring:{shape:'emerald',carat:1.7,setting:'solitaire',metal:'plat'}},
 {id:'split',n:'Bhanwar',cat:'engagement',cl:'Engagement',line:'Round centre in a swirl of pavé that splits around the stone.',nat:540000,lab:135000,metal:'18k white gold',stones:'Round brilliant centre, 2.00 ct shown; pavé split shank, 0.48 ct total',ring:{shape:'round',carat:2,setting:'pave',metal:'wg'}},
 {id:'studs',n:'Gul',cat:'earrings',cl:'Solitaire earrings',line:'Round solitaire studs in a fine flower frame.',nat:165000,lab:48000,metal:'18k rose gold',stones:'Two round brilliants, 1.00 ct total weight shown'},
 {id:'line',n:'Lakeer',cat:'bracelets',cl:'Tennis bracelet',line:'A fine line of round diamonds around a pear-shaped halo.',nat:285000,lab:92000,metal:'18k white gold',stones:'Round brilliants, 2.10 ct total; pear halo centre'},
 {id:'pendant',n:'Tara',cat:'pendants',cl:'Pendant',line:'A sunburst halo pendant on a cable chain.',nat:195000,lab:62000,metal:'18k white gold',stones:'Round centre, 0.70 ct shown; halo, 0.36 ct total'},
 {id:'eternity',n:'Saath',cat:'bands',cl:'Eternity & bands',line:'Halo ring with a matching contoured pavé band.',nat:310000,lab:110000,metal:'18k rose and white gold',stones:'Round centre, 0.90 ct shown; pavé bands, 0.55 ct total'},
 {id:'cluster',n:'Phool',cat:'bridal',cl:'High jewellery',line:'Marquise and pear petals opening around a round brilliant.',nat:620000,lab:185000,metal:'18k yellow gold',stones:'Round centre, 1.20 ct; seven marquise and pear petals, 1.40 ct total'},
 {id:'bridal',n:'Mehfil',cat:'bridal',cl:'Bridal set',line:'Necklace and drop earrings of pear and marquise diamonds.',nat:1850000,lab:640000,metal:'18k rose gold',stones:'Pear, marquise and round diamonds, about 9.5 ct total'},
 {id:'bridalruby',n:'Gulnar',cat:'bridal',cl:'Bridal set',line:'A collar of diamond fans with a single ruby at its heart.',nat:2200000,lab:780000,metal:'18k rose gold',stones:'Round and baguette diamonds, about 11 ct total; ruby centre (sample)'}];
const grid=$('#grid');
grid.innerHTML=P.map((p,i)=>`<button class="card rv" type="button" data-id="${p.id}" data-cat="${p.cat}" aria-label="${esc(p.n)}, ${esc(p.cl)}. Open details">
 <div class="ph"><img src="assets/p/${p.id}-s.webp" srcset="assets/p/${p.id}-s.webp 480w, assets/p/${p.id}.webp 880w" sizes="(max-width:560px) 30vw, (max-width:1020px) 45vw, 30vw" width="880" height="1100" loading="lazy" decoding="async" alt="">${HOVER?`<img data-src="assets/p/${p.id}-d.webp" width="880" height="1100" decoding="async" alt="">`:''}<span class="qv">Quick view</span></div>
 <div class="meta"><span class="no">${String(i+1).padStart(2,'0')}</span><h3>${esc(p.n)}</h3><span class="fr num" data-from="${p.lab}"></span><p class="ln">${esc(p.line)}</p></div></button>`).join('')+`<a class="card own rv" href="#design" data-cat="engagement"><div class="ph"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="62" r="24" fill="none" stroke="#d8c3a0" stroke-width="1.2"/><path d="M36 30h28l-14 20z" fill="none" stroke="#ece8e1" stroke-width="1.2" stroke-linejoin="round"/><path d="M36 30l7-8h14l7 8M43 22l7 8 7-8M50 30v20" fill="none" stroke="#ece8e1" stroke-width=".8" opacity=".7"/></svg><span class="qv">Design it</span></div><div class="meta"><span class="no">12</span><h3>Yours</h3><span class="fr">your budget</span><p class="ln">Not here yet? Choose the stone, metal and setting and see it live.</p></div></a>`;
function cardPrices(){$$('.card .fr[data-from]').forEach(e=>e.textContent='from '+fmt(+e.dataset.from))}cardPrices();curHooks.push(cardPrices);
$$('.chip').forEach(c=>c.addEventListener('click',()=>{const f=c.dataset.f;$$('.chip').forEach(x=>x.setAttribute('aria-pressed',x===c));$$('.card').forEach(k=>{const on=f==='all'||k.dataset.cat===f;k.classList.toggle('out',!on)});SFX.tick()}));
const drawer=$('#drawer'),scrim=$('#scrim'),dBody=$('#dBody');let lastFocus=null,dCur=null;
function openD(id){const p=P.find(x=>x.id===id);if(!p)return;dCur=p;lastFocus=document.activeElement;$('#dCat').textContent=p.cl;
 dBody.innerHTML=`<div class="gal" id="gal"><img class="on" src="assets/p/${p.id}.webp" width="880" height="1100" alt="${esc(p.n)}: ${esc(p.line)} (stock photo)"><img src="assets/p/${p.id}-d.webp" width="880" height="1100" alt="${esc(p.n)}, closer detail (stock photo)"></div>
 <div class="thumbs" role="group" aria-label="Gallery"><button type="button" aria-pressed="true" data-g="0" aria-label="Full view"><img src="assets/p/${p.id}.webp" alt=""></button><button type="button" aria-pressed="false" data-g="1" aria-label="Detail view"><img src="assets/p/${p.id}-d.webp" alt=""></button></div>
 <h3 id="dTitle">${esc(p.n)}</h3><p class="lede" style="margin:0">${esc(p.line)}</p>
 <div class="opt"><div><b>Natural</b><span class="num" data-inr2="${p.nat}"></span></div><div><b>Lab-grown</b><span class="num" data-inr2="${p.lab}"></span></div></div>
 <p class="cap">From prices, sample. Illustrative, final price on the certified stones you choose.</p>
 <dl class="dl"><dt>Metal</dt><dd>${esc(p.metal)}</dd><dt>Diamonds</dt><dd>${esc(p.stones)}</dd><dt>Made</dt><dd>To order in our Mumbai atelier, about four to six weeks</dd><dt>Comes with</dt><dd>Grading certificate for the centre stone, BIS hallmark on gold (sample)</dd></dl>
 <div class="acts"><button class="btn" type="button" id="dRes">Reserve a viewing for ${esc(p.n)}</button>${p.ring?'<button class="btn ghost" type="button" id="dDes">Start from this ring</button>':''}<button class="btn wa" type="button" id="dWa">${WAI}Ask about ${esc(p.n)}</button></div>
 <p class="cap" style="margin-top:22px">Photographs: stock images (Pexels) standing in for the piece.</p>`;
 dPrices();
 $$('.thumbs button',dBody).forEach(b=>b.addEventListener('click',()=>{const g=+b.dataset.g;$$('.thumbs button',dBody).forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#gal img',dBody).forEach((im,i)=>im.classList.toggle('on',i===g));SFX.tick()}));
 $('#dWa').addEventListener('click',()=>waAsk('Hello Noorvaan, I saw '+p.n+' ('+p.cl.toLowerCase()+') on your website. Could you share more photos and the price in natural and lab-grown?'));
 $('#dRes').addEventListener('click',()=>{closeD();prefill(/Bridal/.test(p.cl)?'Wedding or bridal set':p.cat==='engagement'?'Engagement':'A gift',bandOf(p.lab*1.6),'I would like to see '+p.n+' ('+p.cl.toLowerCase()+'), natural and lab-grown options.')});
 const dd=$('#dDes');if(dd)dd.addEventListener('click',()=>{closeD();Object.assign(S,p.ring);caratEl.value=S.carat;['shape','metal','setting'].forEach(n=>{const i=document.querySelector(`input[name="${n}"][value="${S[n]}"]`);if(i)i.checked=true});update(true);setTimeout(()=>$('#design').scrollIntoView({behavior:reduce?'auto':'smooth'}),reduce?0:500)});
 drawer.removeAttribute('inert');drawer.setAttribute('aria-hidden','false');drawer.classList.add('on');scrim.classList.add('on');drawerOpen=true;document.documentElement.style.overflow='hidden';setTimeout(()=>$('#dClose').focus(),reduce?0:300);SFX.ting()}
function dPrices(){$$('[data-inr2]',dBody).forEach(e=>e.textContent='from '+fmt(+e.dataset.inr2))}curHooks.push(()=>{if(dCur)dPrices()});
function closeD(){if(!drawer.classList.contains('on'))return;drawer.classList.remove('on');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');drawer.setAttribute('inert','');drawerOpen=false;document.documentElement.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
grid.addEventListener('pointerover',e=>{const c=e.target.closest('.card');if(!c)return;const d=c.querySelector('img[data-src]');if(d){d.src=d.dataset.src;d.removeAttribute('data-src')}});
grid.addEventListener('click',e=>{const c=e.target.closest('.card');if(c&&!c.classList.contains('own'))openD(c.dataset.id)});
$('#dClose').addEventListener('click',closeD);scrim.addEventListener('click',closeD);
document.addEventListener('keydown',e=>{if(!drawerOpen)return;if(e.key==='Escape'){closeD();return}
 if(e.key==='Tab'){const f=$$('button,a[href],input,select,textarea',drawer).filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});

/* ============================================================ turning diamond (scroll-scrubbed frames) */
const tsec=$('#atelier'),tc=$('#turnC'),tx=tc.getContext('2d'),NF=48,frames=[];let tLoaded=false,tShown=-1,beatOn=0;
function tLoad(){if(tLoaded)return;tLoaded=true;for(let i=0;i<NF;i++){const im=new Image();im.decoding='async';im.src='assets/turn/t'+String(i).padStart(2,'0')+'.webp';im.onload=()=>{if(i===tShown||tShown<0){tShown=-1;turn()}};frames.push(im)}}
new IntersectionObserver(es=>{if(es[0].isIntersecting)tLoad()},{rootMargin:'60% 0px'}).observe(tsec);
function turn(){if(!tLoaded)return;const r=tsec.getBoundingClientRect(),tot=r.height-innerHeight,p=reduce?.5:clamp(-r.top/tot);
 let i=Math.round(p*(NF-1));let im=frames[i];if(!im||!im.complete||!im.naturalWidth){for(let d=1;d<NF;d++){const a=frames[i-d],b=frames[i+d];if(a&&a.complete&&a.naturalWidth){im=a;break}if(b&&b.complete&&b.naturalWidth){im=b;break}}}
 if(im&&im.complete&&im.naturalWidth&&tShown!==i){tx.drawImage(im,0,0,760,760);tShown=i}
 if(reduce)return;const b=Math.min(2,Math.floor(p*3));if(b!==beatOn){beatOn=b;$$('.turn .beat').forEach((e,k)=>e.classList.toggle('on',k===b))}
 $('#tn').textContent='0'+(b+1);$('#tp').style.setProperty('--tp',clamp(p).toFixed(3))}

/* ============================================================ natural vs lab bars */
function cmp(){const base={shape:'round',carat:1,colour:'G',clarity:'VS1',cut:'Excellent'};const n=stonePrice({...base,origin:'natural'},1)*1.03,l=stonePrice({...base,origin:'lab'},1)*1.03;
 const r=v=>Math.round(v/1000)*1000;const nl=r(n*.9),nh=r(n*1.12),ll=r(l*.85),lh=r(l*1.2);
 $('#cmpN').textContent=fmtR(nl,nh);$('#cmpL').textContent=fmtR(ll,lh);const M=nh*1.05;
 $('#cmpNb').style.left=(nl/M*100)+'%';$('#cmpNb').style.width=((nh-nl)/M*100)+'%';$('#cmpLb').style.left=(ll/M*100)+'%';$('#cmpLb').style.width=Math.max(1.2,(lh-ll)/M*100)+'%'}
cmp();curHooks.push(cmp);

/* ============================================================ reviews */
(function(){const q=$$('#qs blockquote');let i=0,tm=0;const show=n=>{i=(n+q.length)%q.length;q.forEach((b,k)=>b.classList.toggle('on',k===i));$('#qc').textContent='0'+(i+1)+' / 0'+q.length};
 $('#qp').addEventListener('click',()=>{show(i-1);SFX.tick();clearInterval(tm)});$('#qn').addEventListener('click',()=>{show(i+1);SFX.tick();clearInterval(tm)});
 if(!reduce)tm=setInterval(()=>{if(!document.hidden)show(i+1)},9000)})();

/* ============================================================ FAQ */
$$('.qa button').forEach(b=>b.addEventListener('click',()=>{const a=document.getElementById(b.getAttribute('aria-controls')),open=b.getAttribute('aria-expanded')==='true';
 b.setAttribute('aria-expanded',!open);if(open){a.style.height=a.scrollHeight+'px';requestAnimationFrame(()=>a.style.height='0px')}else{a.style.height=a.scrollHeight+'px';const done=()=>{if(b.getAttribute('aria-expanded')==='true')a.style.height='auto';a.removeEventListener('transitionend',done)};a.addEventListener('transitionend',done);if(reduce)a.style.height='auto'}SFX.tick()}));

/* ============================================================ appointment form */
const BANDS=[150000,400000,800000,1500000];
function bandOf(v){for(let i=0;i<BANDS.length;i++)if(v<BANDS[i])return i;return 4}
function budLabels(){const L=[`Under ${lk(150000)}`,`${lk(150000)} to ${lk(400000)}`,`${lk(400000)} to ${lk(800000)}`,`${lk(800000)} to ${lk(1500000)}`,`Above ${lk(1500000)}`];$$('[data-bl]').forEach(s=>s.textContent=L[+s.dataset.bl])}
const lk=v=>CUR==='inr'?'₹'+(v/100000).toString().replace(/\.0$/,'')+' lakh':'US$'+(Math.round(v/RATE/100)*100).toLocaleString('en-US');
budLabels();curHooks.push(budLabels);
const form=$('#aform'),stp=$$('.stp',form),bars=$$('.steps i',form);let step=1;const titles=['Occasion','Budget','Salon or video','Date and time','Your details','Review'];
const A={date:null,time:null};
function prefill(occ,b,note){const o=form.querySelector(`input[name="occ"][value="${occ}"]`);if(o)o.checked=true;const bb=form.querySelector(`input[name="bud"][data-b="${b}"]`);if(bb)bb.checked=true;
 $('#fnote').value=note;const c=$('#carry');c.style.display='block';c.innerHTML='<b>Carried over:</b> '+esc(note);go2(1);
 $('#visit').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(()=>{const f=form.querySelector('input[name="occ"]:checked');f&&f.focus({preventScroll:true})},reduce?0:900);toast('Your choices are carried into the appointment form.')}
function go2(n){step=n;stp.forEach(s=>s.classList.toggle('on',+s.dataset.s===n));bars.forEach((b,i)=>b.classList.toggle('on',i<Math.min(n,6)));
 $('#stn').textContent=n<=6?'Step '+n+' of 6':'Done';$('#stt').textContent=n<=6?titles[n-1]:'Demo confirmation';
 $('#back').style.visibility=n>1&&n<7?'visible':'hidden';$('#fnav').style.display=n===7?'none':'flex';$('#next').innerHTML=n===6?'Confirm request <span class="ar"></span>':'Continue <span class="ar"></span>';
 if(n===4)cal();if(n===6)review()}
const val=r=>{const v=form.querySelector(`input[name="${r}"]:checked`);return v?v.value:''};
function err(id,m,inp){$('#'+id).textContent=m;if(inp)inp.setAttribute('aria-invalid',m?'true':'false');return!m}
function check(n){if(n===4){if(!A.date||!A.time){$('#eDate').textContent=!A.date?'Please choose a date.':'Please choose a time.';SFX.warn();return false}$('#eDate').textContent='';return true}
 if(n===5){const fn=$('#fn'),fp=$('#fp'),fe=$('#fe');let ok=true;
  ok=err('efn',fn.value.trim().length<2?'Please tell us your name.':'',fn)&&ok;
  const d=fp.value.replace(/\D/g,'');ok=err('efp',d.length<10||d.length>13?'Please enter a mobile number of 10 digits, with or without +91.':'',fp)&&ok;
  ok=err('efe',fe.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fe.value.trim())?'That email looks incomplete.':'',fe)&&ok;
  if(!ok){SFX.warn();const f=form.querySelector('[aria-invalid="true"]');f&&f.focus()}return ok}return true}
['fn','fp','fe'].forEach(id=>$('#'+id).addEventListener('blur',()=>{if($('#'+id).getAttribute('aria-invalid')==='true')check(5)}));
$('#next').addEventListener('click',()=>{if(!check(step))return;if(step===6){go2(7);SFX.done();$('#doneT').textContent=`Thank you, ${$('#fn').value.trim().split(' ')[0]}. In a real booking we would confirm your ${val('where')==='Video consultation'?'video consultation':'salon viewing'} on ${fmtDate(A.date)} at ${A.time} by message.`;form.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});return}
 go2(step+1);SFX.tick();const h=stp[step-1].querySelector('h3');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}});
$('#back').addEventListener('click',()=>{go2(Math.max(1,step-1));SFX.tick()});
$('#again').addEventListener('click',()=>{form.reset();A.date=A.time=null;$('#carry').style.display='none';go2(1)});
form.addEventListener('change',e=>{if(e.target.name==='where'){A.time=null;if(step===4)cal()}if(e.target.type==='radio')SFX.tick()});
const fmtDate=d=>d?d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}):'';
function cal(){const days=$('#days'),now=new Date();now.setHours(0,0,0,0);const start=new Date(now);start.setDate(start.getDate()+1);const N=21;
 const first=new Date(start);const lead=(first.getDay()+6)%7;
 $('#calM').textContent=start.toLocaleDateString('en-IN',{month:'long'})+' – '+new Date(start.getTime()+(N-1)*864e5).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
 let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span class="dw" aria-hidden="true">${d}</span>`).join('');for(let i=0;i<lead;i++)h+='<span></span>';
 for(let i=0;i<N;i++){const d=new Date(start.getTime()+i*864e5);d.setHours(12);const mon=d.getDay()===1,key=d.toISOString().slice(0,10),full=!mon&&hash(d.getDate()*31+d.getMonth())>.78;
  const sel=!!A.date&&A.date.toISOString().slice(0,10)===key;h+=`<button type="button" data-d="${key}" ${mon||full?'disabled':''} aria-pressed="${sel}" aria-label="${d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}${mon?', closed':full?', fully booked':''}">${d.getDate()}<small>${mon?'closed':full?'full':d.toLocaleDateString('en-IN',{month:'short'})}</small></button>`}
 days.innerHTML=h;$$('button',days).forEach(b=>b.addEventListener('click',()=>{A.date=new Date(b.dataset.d+'T12:00:00');A.time=null;cal();SFX.tick();const t=$('#times button:not(:disabled)');t&&t.focus()}));times()}
function times(){const t=$('#times');if(!A.date){t.innerHTML='<p class="ex" style="margin:0">Choose a date to see times.</p>';return}const vid=val('where')==='Video consultation';const slots=vid?['10:30','12:00','16:00','18:00','20:00']:['11:00','12:30','14:00','15:30','17:00','18:30'];
 t.innerHTML=slots.map((s,i)=>{const taken=hash(A.date.getDate()*7+i*13)>.7;return`<button type="button" data-t="${s}" ${taken?'disabled':''} aria-pressed="${A.time===s}" aria-label="${s}${taken?', taken':''}">${s}</button>`}).join('');
 $$('button',t).forEach(b=>b.addEventListener('click',()=>{A.time=b.dataset.t;$$('button',t).forEach(x=>x.setAttribute('aria-pressed',x===b));$('#eDate').textContent='';SFX.tick()}))}
function review(){const rows=[['Occasion',val('occ')],['Budget',val('bud')],['Where',val('where')],['When',fmtDate(A.date)+' at '+A.time],['Name',$('#fn').value.trim()],['Mobile',$('#fp').value.trim()],['Email',$('#fe').value.trim()||'Not given'],['Notes',$('#fnote').value.trim()||'None']];
 $('#rev').innerHTML=rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}
go2(1);

/* ============================================================ sticky mobile bar */
const mb=$('#mbar'),hiders=new Set();
if('IntersectionObserver'in window){const hio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)hiders.add(e.target);else hiders.delete(e.target)}),{rootMargin:'0px 0px -10% 0px'});['#design','#visit','footer.site'].forEach(s=>hio.observe($(s)))}
function mbar(){const vis=['design','visit'].some(i=>{const q=document.getElementById(i).getBoundingClientRect();return q.top<innerHeight*.9&&q.bottom>innerHeight*.15})||document.querySelector('footer.site').getBoundingClientRect().top<innerHeight*.95;const on=scrollY>innerHeight*.7&&!vis&&!drawerOpen;mb.classList.toggle('on',on);mb.toggleAttribute('inert',!on);mb.setAttribute('aria-hidden',!on)}


/* ============================================================ v2: WhatsApp (demo), 10+1 plan */
function waAsk(msg){toast('Demo: this opens WhatsApp to the salon with your message ready. Nothing was sent.');try{SFX.tick()}catch(e){}}
const mWa=$('#mWa');if(mWa)mWa.addEventListener('click',()=>waAsk('Hello Noorvaan, I would like to know more.'));
(function(){const pm=$('#pm');if(!pm)return;const svg=$('#beadSvg');const N=11;
 for(let k=0;k<N;k++){const a=-Math.PI/2+k*2*Math.PI/N;const c=document.createElementNS(SVGNS,'circle');c.setAttribute('cx',(Math.cos(a)*96).toFixed(2));c.setAttribute('cy',(Math.sin(a)*96).toFixed(2));c.setAttribute('r',k===N-1?13:10.5);c.setAttribute('class','b');svg.appendChild(c)}
 const ring=document.createElementNS(SVGNS,'circle');ring.setAttribute('r',96);ring.setAttribute('fill','none');ring.setAttribute('stroke','rgba(21,25,36,.12)');ring.setAttribute('stroke-width','.8');svg.insertBefore(ring,svg.firstChild);
 const beads=$$('.b',svg);let filled=false,anim=0;
 function fill(n){beads.forEach((b,k)=>{b.classList.toggle('paid',k<Math.min(n,10));b.classList.toggle('gift',k===10&&n>=11)});$('#pMo').textContent=Math.max(1,Math.min(n,11));$('#pMs').textContent=n>=11?'Ten paid by you, one added by us.':n+(n===1?' payment':' payments')+' in.'}
 function play(){if(reduce){fill(11);return}clearInterval(anim);let n=0;fill(0);anim=setInterval(()=>{n++;fill(n);if(n>=11)clearInterval(anim)},170)}
 function upd(){const m=+pm.value,y=m*10,g=m,tt=y+g;pm.style.setProperty('--f',((m-2000)/48000*100)+'%');
  $('#pmO').textContent=fmt(m);$('#pY').textContent=fmt(y);$('#pG').textContent=fmt(g);$('#pT').textContent=fmt(tt);
  const ok=P.filter(p=>p.lab<=tt).sort((a,b)=>b.lab-a.lab);const best=ok[0];
  $('#pF').innerHTML=best?'Enough for <b>'+esc(best.n)+'</b>, '+esc(best.cl.toLowerCase())+', in lab-grown (from '+fmt(best.lab)+')'+(ok.length>1?', or '+(ok.length-1)+' other piece'+(ok.length>2?'s':'')+'.':'.'):'A lovely start towards <b>Gul</b> studs, from '+fmt(48000)+'. Most clients top up at the salon.'}
 pm.addEventListener('input',()=>{upd();try{SFX.tick()}catch(e){}});pm.addEventListener('change',play);
 curHooks.push(upd);upd();fill(0);
 if('IntersectionObserver' in window){new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!filled){filled=true;setTimeout(play,500);o.disconnect()}},{threshold:.35}).observe($('#beads'))}else fill(11);
 $('#pGo').addEventListener('click',()=>{const m=+pm.value;prefill('For myself',bandOf(m*11),'I would like to start the 10 + 1 plan at '+fmt(m)+' a month.')});
 $('#pWa').addEventListener('click',()=>waAsk('Hello Noorvaan, I would like to start the 10 + 1 plan at '+fmt(+pm.value)+' a month.'));
})();
applyCur();onScroll();
})();
