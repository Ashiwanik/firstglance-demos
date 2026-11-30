/* Root & Rise · artistic layer (FirstGlance Studio concept) */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=matchMedia('(hover:hover)').matches;
const body=document.body;
// grain
body.insertAdjacentHTML('beforeend','<div class="grain" aria-hidden="true"></div>');
// candle intro (once per session)
let seen=false;try{seen=sessionStorage.getItem('rr_intro')==='1'}catch(e){}
if(!seen&&!reduce){body.insertAdjacentHTML('afterbegin',`<div class="intro" id="intro" aria-hidden="true"><svg viewBox="0 0 90 150"><defs><radialGradient id="ig"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><radialGradient id="if"><stop offset="0" stop-color="#FFFBEA"/><stop offset=".45" stop-color="#FFE08F"/><stop offset="1" stop-color="#FF9E40" stop-opacity="0"/></radialGradient></defs><circle class="gl" cx="45" cy="38" r="40" fill="url(#ig)"/><path class="fl" d="M45 12c11 14 11 24 0 40-11-16-11-26 0-40Z" fill="url(#if)"/><rect x="40" y="52" width="10" height="3" fill="#2a1d12"/><rect x="25" y="55" width="40" height="90" rx="6" fill="#F4ECDD"/><rect x="25" y="55" width="12" height="90" rx="6" fill="#fff" opacity=".5"/></svg><div class="w">come as you are</div></div>`);
 const it=document.getElementById('intro');requestAnimationFrame(()=>setTimeout(()=>it.classList.add('lit'),250));setTimeout(()=>{it.classList.add('out');try{sessionStorage.setItem('rr_intro','1')}catch(e){}},1900);setTimeout(()=>it.remove(),3000)}
// ember cursor
if(hover&&!reduce){body.insertAdjacentHTML('beforeend','<div class="ember"></div><div class="ember-ring"></div>');const e=document.querySelector('.ember'),r=document.querySelector('.ember-ring');let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y;
 addEventListener('pointermove',ev=>{x=ev.clientX;y=ev.clientY;e.style.transform=`translate(${x}px,${y}px)`;r.classList.toggle('big',!!ev.target.closest('a,button,.li,.chip,.payopt,canvas,.stab,.cir'))},{passive:true});
 (function l(){rx+=(x-rx)*.15;ry+=(y-ry)*.15;r.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(l)})()}
// waves: <div class="wave" data-top="#hex" data-bottom="#hex"></div>
document.querySelectorAll('.wave').forEach((w,n)=>{const t=w.dataset.top,b=w.dataset.bottom,f=n%2;const p1=f?'M0 40 C 180 90 360 0 600 38 S 1000 85 1200 30 L1200 90 L0 90Z':'M0 30 C 220 0 380 85 620 45 S 980 0 1200 50 L1200 90 L0 90Z';const p2=f?'M0 55 C 260 95 420 20 640 52 S 1020 92 1200 48 L1200 90 L0 90Z':'M0 50 C 200 20 420 92 660 58 S 1000 20 1200 64 L1200 90 L0 90Z';
 w.style.background=t;w.innerHTML=`<svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="${p1}" fill="${b}" opacity=".45"/><path d="${p2}" fill="${b}"/><path d="${p2.split(' L1200')[0]}" fill="none" stroke="#C9A55C" stroke-opacity=".5" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>`});
// marquee duplicate
document.querySelectorAll('.marquee .tr').forEach(t=>{t.innerHTML+=t.innerHTML});
// botanical line art: <svg class="botan" data-kind="euc"> generated
const EUC=(()=>{let d='M10 290 C 60 230 90 170 150 110 S 240 30 290 10';const leaves=[[40,250,-30],[70,212,35],[95,180,-25],[125,140,40],[150,112,-35],[185,82,30],[215,60,-30],[248,36,35],[275,20,-25]];return{stem:d,leaves:leaves.map(([x,y,a],i)=>{const s=22-i*1.2;return`M${x} ${y} c ${s*.4} ${-s*.9} ${s*1.6} ${-s*1.1} ${s*1.9} ${-s*.3} c ${-s*.4} ${s*.9} ${-s*1.4} ${s*.9} ${-s*1.9} ${s*.3}`.replace(/c/g,'c')}).map((p,i)=>`<path d="${p}" transform="rotate(${leaves[i][2]} ${leaves[i][0]} ${leaves[i][1]})"/>`).join('')}})();
document.querySelectorAll('.botan').forEach(s=>{s.setAttribute('viewBox','0 0 300 300');s.innerHTML=`<g stroke="${s.dataset.col||'#C9A55C'}" stroke-width="1.3"><path d="${EUC.stem}"/>${EUC.leaves}</g>`;
 const ps=[...s.querySelectorAll('path')];ps.forEach((p,i)=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset ${i?1.2:2.4}s cubic-bezier(.65,0,.35,1) ${i?0.5+i*.12:0}s`});
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){ps.forEach(p=>p.style.strokeDashoffset=0);o.disconnect()}},{threshold:.2}).observe(s)});
// curtain reveal
// (observe the parent: a fully clipped element never counts as intersecting)
const cmap=new Map();const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(cmap.get(e.target)||[]).forEach(c=>c.classList.add('shown'));cio.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.curtain').forEach(c=>{const p=c.parentElement;if(!cmap.has(p)){cmap.set(p,[]);cio.observe(p)}cmap.get(p).push(c)});
// giant words parallax
const words=[...document.querySelectorAll('.bigword')];if(words.length&&!reduce){const tick=()=>{words.forEach(w=>{const s=w.parentElement.getBoundingClientRect(),p=(innerHeight-s.top)/(innerHeight+s.height);w.style.transform=`translate3d(${(-.2+p*.4)*(+w.dataset.dir||1)*innerWidth*.35}px,0,0)`})};addEventListener('scroll',()=>requestAnimationFrame(tick),{passive:true});tick()}
})();
