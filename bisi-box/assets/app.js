/* Bisi Box demo: one cart across four kitchen brands. Vanilla JS, no libraries, nothing leaves the page. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
document.documentElement.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const nf=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0});
const inr=n=>'₹'+nf.format(Math.round(n));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- data ---------------- */
const BR={
 ss:{n:'Seal & Saffron',k:'Dum biryani',tag:'Biryani slow-cooked under a dough seal',p:'Long-grain basmati and bone-in meat, layered raw in the handi, sealed with atta and cooked on low heat until the steam does the work.',sig:'cdum',wm:'<span class="wm ss"><span class="seal">S&amp;S</span>Seal &amp; Saffron</span>',ic:['#6e1423','#f6a71a','S&S']},
 tt:{n:'Tawa Tantrum',k:'Rolls & bowls',tag:'North Indian rolls, tikka and rice bowls',p:'Flaky parathas off a hot tawa, charred tikka from the tandoor and slow dal makhani. Made for lunch at your desk.',sig:'kathi',wm:'<span class="wm tt"><span class="tawa"></span><span>tawa <b>tantrum</b></span></span>',ic:['#221d1c','#ff4a2b','TT']},
 hh:{n:'Hakka Habba',k:'Indo-Chinese wok',tag:'Indo-Chinese from a roaring wok',p:'Chilli chicken, hakka noodles and momos the way Bengaluru likes them: hot, garlicky and tossed over a flame you can hear.',sig:'chilli',wm:'<span class="wm hh"><span>Hakka</span><span>Habba</span></span>',ic:['#0e5a47','#ffd24a','HH']},
 gg:{n:'Gram & Greens',k:'Protein bowls',tag:'Protein bowls and big salads',p:'Grilled chicken, paneer, chickpeas and grains with proper dressings. Macros on every card, no sad lettuce.',sig:'psalad',wm:'<span class="wm gg"><span class="leaf"></span>gram &amp; greens</span>',ic:['#dff2b4','#1e4d1d','G&G']},
 sw:{n:'Bisi Box Sweets',k:'Desserts',tag:'House desserts',p:'',sig:'gj',wm:'<span class="wm sw">bisi box sweets</span>',ic:['#ffd8e4','#8a1846','♥']}
};
const BORD=['ss','tt','hh','gg','sw'];
const SZ={
 bir:[['Regular','serves 1',0],['Large','serves 2',170]],birv:[['Regular','serves 1',0],['Large','serves 2',140]],
 roll:[['Single roll','',0],['Double roll','',150]],bowl:[['Regular','',0],['Large','',90]],
 tik:[['6 pieces','',0],['10 pieces','',180]],wok:[['Regular','',0],['Large','',100]],dum:[['8 pieces','',0],['12 pieces','',70]],
 gg:[['Regular','',0],['Protein+','double protein',90]],jam:[['2 pieces','',0],['4 pieces','',70]],brw:[['1 slice','',0],['Box of 4','',330]]
};
const AD={
 bir:[['Extra burani raita',30],['Mirchi ka salan',40],['Boiled egg',25]],birn:[['Extra chicken piece',79]],
 roll:[['Egg layer',25],['Cheese',30],['Extra mint mayo',15]],
 bowl:[['Butter naan',45],['Extra gravy',40]],
 tik:[['Mint chutney',20],['Laccha onion',15,1],['Rumali roti',30]],
 wok:[['Extra veggies',30],['Schezwan dip',20]],wokn:[['Fried egg',25]],
 dum:[['Schezwan dip',20],['Mayo dip',15]],
 gg:[['Boiled egg',25],['Extra paneer',60],['Avocado',70]],
 jam:[],brw:[['Vanilla scoop',60]]
};
const SPL=['Mild','Medium','Spicy','Extra spicy'];
// id, brand, name, desc, price, type v/n/e, spice 0-3, jain option, protein g, img, size set, add sets, bestseller
const IT=[
 ['cdum','ss','Lucknowi Chicken Dum Biryani','Bone-in chicken and aged basmati, dum-cooked under a dough seal. With burani raita.',289,'n',2,0,32,'chicken-dum','bir',['bir','birn'],1],
 ['legdum','ss','Hyderabadi Leg-piece Biryani','A whole leg piece, fiery masala and mint. With raita, salan and onion-lemon.',329,'n',3,0,36,'leg-dum','bir',['bir','birn'],0],
 ['vdum','ss','Veg Dum Biryani','Seasonal vegetables, saffron and fried onion, sealed and slow-cooked. Jain version on request.',229,'v',2,1,9,'veg-dum','birv',['bir'],0],
 ['edum','ss','Egg Dum Biryani','Two masala-roasted eggs buried in spiced rice. With salan and raita.',239,'e',2,0,18,'egg-dum','birv',['bir'],0],
 ['kathi','tt','Chicken Tikka Kathi Roll','Charred chicken tikka, pickled onion and green chutney in a flaky paratha.',179,'n',2,0,26,'kathi-roll','roll',['roll'],1],
 ['bcb','tt','Butter Chicken Rice Bowl','Tandoori chicken in a smooth tomato-butter gravy over jeera rice.',269,'n',1,0,30,'butter-chicken','bowl',['bowl'],1],
 ['dalm','tt','Dal Makhani & Butter Naan','Black dal simmered overnight, with two butter naan, onion and lemon. Jain dal on request.',219,'v',1,1,14,'dal-makhani','bowl',['bowl'],0],
 ['tikka','tt','Tandoori Chicken Tikka','Yoghurt-marinated thigh pieces from the tandoor, with mint chutney.',299,'n',2,0,38,'chicken-tikka','tik',['tik'],0],
 ['ptikka','tt','Paneer Tikka Skewers','Fresh paneer, peppers and onion, charred and brushed with butter. Jain skewers on request.',259,'v',2,1,22,'paneer-tikka','tik',['tik'],0],
 ['chilli','hh','Chilli Chicken Dry','Crisp chicken tossed with green chilli, garlic, soy and spring onion.',259,'n',3,0,28,'chilli-chicken','wok',['wok'],1],
 ['noodles','hh','Veg Hakka Noodles','Thin noodles, cabbage, peppers and carrot, wok-tossed on high flame. Jain version without garlic and onion.',189,'v',1,1,7,'hakka-noodles','wok',['wok','wokn'],0],
 ['momos','hh','Spinach & Corn Momos','Steamed, thin-skinned, with a sharp red chilli chutney.',169,'v',1,0,8,'momos','dum',['dum'],0],
 ['spring','hh','Crispy Veg Spring Rolls','Six rolls, shatter-crisp, with sweet chilli dip.',159,'v',1,0,5,'spring-rolls','dum',['dum'],0],
 ['psalad','gg','Grilled Chicken Protein Salad','Grilled chicken, avocado, carrot and mixed leaves with a lemon-herb dressing.',279,'n',0,0,34,'protein-salad','gg',['gg'],1],
 ['pumpkin','gg','Roast Pumpkin & Chickpea Bowl','Roast pumpkin, spiced chickpeas, spinach, hung curd and lemon. Jain on request.',239,'v',0,1,16,'pumpkin-bowl','gg',['gg'],0],
 ['quinoa','gg','Quinoa Chicken Power Bowl','Herb chicken, quinoa, greens and avocado with a sesame-lime dressing.',299,'n',1,0,38,'quinoa-bowl','gg',['gg'],0],
 ['gj','sw','Gulab Jamun','Soft khoya jamun in warm cardamom syrup.',79,'v',0,1,3,'gulab-jamun','jam',['jam'],0],
 ['brownie','sw','Walnut Brownie','Dense, fudgy and properly chocolatey, with toasted walnuts.',119,'e',0,0,5,'brownie','brw',['brw'],0]
].map(a=>({id:a[0],b:a[1],n:a[2],d:a[3],p:a[4],t:a[5],sp:a[6],jain:!!a[7],pro:a[8],img:'assets/f/'+a[9]+'.webp',sz:SZ[a[10]],ad:[].concat(...a[11].map(k=>AD[k])),best:!!a[12]}));
const ITM=Object.fromEntries(IT.map(i=>[i.id,i]));
const TN={v:'Veg',n:'Non-veg',e:'Contains egg'};

const ZONES=[
 {z:'A',eta:'25–35 min',mid:30,fee:29,pins:['560102','560034','560068'],areas:['HSR Layout','Koramangala','Agara','Bommanahalli','Madiwala','Teachers Colony']},
 {z:'B',eta:'35–45 min',mid:40,fee:39,pins:['560076','560029','560047','560103','560095'],areas:['BTM Layout','BTM 1st Stage','Ejipura','Bellandur','Koramangala 6th Block','Jakkasandra','Kudlu Gate']},
 {z:'C',eta:'45–55 min',mid:50,fee:59,pins:['560038','560071','560037','560035','560078'],areas:['Indiranagar','Domlur','Marathahalli','Sarjapur Road','JP Nagar']}
];
const FREE_AT=499,PACK=15,GST=.05,CP='FIRSTDIRECT',CP_MIN=299,CP_MAX=120;
function resolveArea(str){const s=String(str||'').trim().toLowerCase();if(!s)return {err:'empty'};
 const pin=s.replace(/\s/g,'').match(/^\d{6}$/);
 for(const z of ZONES){if(pin&&z.pins.includes(pin[0]))return {z,label:pin[0]};
  const a=z.areas.find(x=>x.toLowerCase()===s)||z.areas.find(x=>s.length>=3&&x.toLowerCase().startsWith(s));if(a)return {z,label:a}}
 if(pin){if(/^560/.test(pin[0]))return {err:'far',label:pin[0]};return {err:'city',label:pin[0]}}
 if(/^\d+$/.test(s))return {err:'pin'};
 return {err:'unknown',label:str.trim()}}
$('#areas').innerHTML=ZONES.flatMap(z=>z.areas.map(a=>'<option value="'+a+'"></option>')).join('');

/* ---------------- state ---------------- */
let S={lines:[],coupon:false,zone:null,when:{mode:'now',slot:''},stamps:3};
try{const raw=store.get('bb-state');if(raw){const o=JSON.parse(raw);if(o&&Array.isArray(o.lines)){S.lines=o.lines.filter(l=>ITM[l.id]&&l.qty>0&&l.qty<100);S.coupon=!!o.coupon;S.when=o.when||S.when;
 if(o.zone&&o.zone.z){const z=ZONES.find(x=>x.z===o.zone.z);if(z)S.zone={z,label:o.zone.label}}
 if(typeof o.stamps==='number'&&o.stamps>=0&&o.stamps<6)S.stamps=o.stamps}}}catch(e){}
function save(){store.set('bb-state',JSON.stringify({lines:S.lines,coupon:S.coupon,zone:S.zone?{z:S.zone.z.z,label:S.zone.label}:null,when:S.when,stamps:S.stamps}))}

function unit(l){const it=ITM[l.id];let p=it.p+(it.sz[l.size]||it.sz[0])[2];(l.adds||[]).forEach(i=>{if(it.ad[i])p+=it.ad[i][1]});return p}
function lineKey(l){return [l.id,l.size||0,(l.adds||[]).slice().sort().join('.'),l.spice,l.jain?1:0,l.note||''].join('|')}
function defLine(id){const it=ITM[id];return {id,size:0,adds:[],spice:it.sp,jain:false,note:'',qty:1}}
function calc(){
 const food=S.lines.reduce((a,l)=>a+unit(l)*l.qty,0);const count=S.lines.reduce((a,l)=>a+l.qty,0);
 const brands=BORD.filter(b=>S.lines.some(l=>ITM[l.id].b===b));
 const disc=S.coupon&&food>=CP_MIN?Math.min(CP_MAX,Math.round(food*.2)):0;
 const pack=brands.length*PACK;const taxable=food-disc+pack;const gst=Math.round(taxable*GST);
 const free=food-disc>=FREE_AT;const fee=S.zone?(free?0:S.zone.z.fee):null;
 const total=taxable+gst+(fee||0);
 const appFood=Math.round(food*1.18),appGst=Math.round((appFood+pack)*GST),appDel=(S.zone?S.zone.z.fee:29)+10,app=appFood+pack+appGst+12+appDel;
 return {food,count,brands,disc,pack,gst,free,fee,total,app,saved:Math.max(0,app-total),toFree:Math.max(0,FREE_AT-(food-disc))}}

/* ---------------- menu ---------------- */
const F={brand:'all',flt:new Set(),q:''};
const FL=[['veg','Veg only',i=>i.t==='v'],['jain','Jain option',i=>i.jain],['spicy','Spicy',i=>i.sp>=2],['pro','High protein',i=>i.pro>=25],['u200','Under ₹200',i=>i.p<200]];
function rTabs(){const h=['<button type="button" class="btab" data-b="all" aria-pressed="'+(F.brand==='all')+'"><i style="background:var(--fire);color:var(--ink)">all</i>All kitchens</button>'];
 BORD.forEach(b=>{const B=BR[b];h.push('<button type="button" class="btab" data-b="'+b+'" aria-pressed="'+(F.brand===b)+'"><i style="background:'+B.ic[0]+';color:'+B.ic[1]+'">'+esc(B.ic[2])+'</i>'+esc(B.n)+'</button>')});
 $('#btabs').innerHTML=h.join('')}
function rChips(){$('#fchips').innerHTML=FL.map(f=>'<button type="button" class="chip" data-f="'+f[0]+'" aria-pressed="'+F.flt.has(f[0])+'">'+(f[0]==='veg'?'<span class="vm v" aria-hidden="true"></span>':'')+(f[0]==='spicy'?'<span class="chili" aria-hidden="true"><i class="on"></i></span>':'')+f[1]+'</button>').join('')}
function chili(n){let h='<span class="chili" aria-label="Spice: '+(n?SPL[n]:'not spicy')+'" role="img">';for(let i=0;i<3;i++)h+='<i class="'+(i<n?'on':'')+'"></i>';return h+'</span>'}
function vm(t){return '<span class="vm '+t+'" role="img" aria-label="'+TN[t]+'"></span>'}
function defQty(id){const k=lineKey(defLine(id));const l=S.lines.find(x=>lineKey(x)===k);return l?l.qty:0}
function rGrid(){const q=F.q.trim().toLowerCase();
 const list=IT.filter(i=>(F.brand==='all'||i.b===F.brand)&&FL.every(f=>!F.flt.has(f[0])||f[2](i))&&(!q||(i.n+' '+i.d+' '+BR[i.b].n+' '+BR[i.b].k).toLowerCase().includes(q)));
 $('#rcount').textContent=list.length?list.length+(list.length===1?' dish':' dishes')+(F.brand!=='all'?' from '+BR[F.brand].n:' from all kitchens'):'';
 if(!list.length){$('#grid').innerHTML='<div class="empty"><b>Nothing matches that.</b><br>Try fewer filters, or search “biryani”, “paneer” or “noodles”. <br><button type="button" class="btn ghost sm" id="clrF" style="margin-top:14px">Clear filters</button></div>';return}
 $('#grid').innerHTML=list.map((i,ix)=>{const B=BR[i.b],dq=defQty(i.id);
  return '<article class="card" data-id="'+i.id+'"><div class="ph"><img src="'+i.img+'" alt="'+esc(i.n)+' (stock photo)" width="720" height="540" loading="lazy" decoding="async"><span class="bwm">'+B.wm+'</span>'+(i.best?'<span class="ribbon">Bestseller</span>':'')+'</div>'+
  '<div class="bd"><h3>'+vm(i.t)+'<span>'+esc(i.n)+'</span></h3><p class="ds">'+esc(i.d)+'</p><div class="meta">'+(i.sp||i.b!=='sw'&&i.b!=='gg'?chili(i.sp):'')+(i.pro>=20?'<span>'+i.pro+' g protein</span>':'')+(i.jain?'<span>Jain option</span>':'')+'</div>'+
  '<div class="ft"><span class="pr num">'+inr(i.p)+'</span><span class="acts"><button type="button" class="cust" data-cust="'+i.id+'" aria-label="Customise '+esc(i.n)+'">Customise</button>'+
  (dq?'<span class="stepper"><button type="button" data-dq="-1" data-id="'+i.id+'" aria-label="One less '+esc(i.n)+'">−</button><span class="num" aria-live="polite">'+dq+'</span><button type="button" data-dq="1" data-id="'+i.id+'" aria-label="One more '+esc(i.n)+'">+</button></span>':'<button type="button" class="add" data-add="'+i.id+'" aria-label="Add '+esc(i.n)+' to cart">Add <span aria-hidden="true">+</span></button>')+
  '</span></div></div></article>'}).join('')}
$('#btabs').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;F.brand=b.dataset.b;rTabs();rGrid();SFX.tick();$('[data-b="'+F.brand+'"]').focus({preventScroll:true})});
$('#fchips').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;const f=b.dataset.f;F.flt.has(f)?F.flt.delete(f):F.flt.add(f);b.setAttribute('aria-pressed',F.flt.has(f));rGrid();SFX.tick()});
let qT=0;$('#q').addEventListener('input',e=>{clearTimeout(qT);qT=setTimeout(()=>{F.q=e.target.value;rGrid()},120)});
$('#grid').addEventListener('click',e=>{
 if(e.target.closest('#clrF')){F.flt.clear();F.q='';F.brand='all';$('#q').value='';rTabs();rChips();rGrid();return}
 const a=e.target.closest('[data-add]');if(a){addLine(defLine(a.dataset.add),a);return}
 const c=e.target.closest('[data-cust]');if(c){openCust(c.dataset.cust);return}
 const d=e.target.closest('[data-dq]');if(d){const k=lineKey(defLine(d.dataset.id));const l=S.lines.find(x=>lineKey(x)===k);if(l){chg(l,+d.dataset.dq);const card=$('.card[data-id="'+d.dataset.id+'"]');const nb=card&&(card.querySelector('[data-dq="'+d.dataset.dq+'"]')||card.querySelector('[data-add]'));if(nb)nb.focus()}}});
function addLine(nl,src){const k=lineKey(nl);const ex=S.lines.find(x=>lineKey(x)===k);if(ex)ex.qty=Math.min(99,ex.qty+nl.qty);else S.lines.push(nl);
 changed();SFX.sizzle();const it=ITM[nl.id];toast(it.n+' added · '+BR[it.b].n);
 const cb=$('#cartBtn');cb.classList.remove('bump');void cb.offsetWidth;cb.classList.add('bump');
 if(src&&src.dataset.add){const card=$('.card[data-id="'+nl.id+'"]');const nb=card&&card.querySelector('[data-dq="1"]');if(nb)nb.focus()}}
function chg(l,d){l.qty+=d;if(l.qty<=0)S.lines=S.lines.filter(x=>x!==l);changed();d>0?SFX.tick():SFX.tock()}
function changed(){save();rGrid();rCart();mbarSync();if($('#dCk').open&&!$('#ck3').hidden)rReview()}

/* ---------------- customise sheet ---------------- */
let CU=null;const dCust=$('#dCust');
function openCust(id){const it=ITM[id];CU={id,size:0,adds:[],spice:it.sp,jain:false,note:'',qty:1};
 const spicy=!(it.b==='sw'||(it.b==='gg'&&it.sp===0));
 let h='<div class="cimg"><img src="'+it.img+'" alt="'+esc(it.n)+' (stock photo)" width="720" height="540"></div>'+BR[it.b].wm+
  '<h3 style="font:800 26px/1.1 var(--d);letter-spacing:-.03em;margin:12px 0 6px;display:flex;gap:10px;align-items:flex-start">'+vm(it.t)+'<span>'+esc(it.n)+'</span></h3><p style="color:var(--ink2);font-size:15px">'+esc(it.d)+'</p><div class="copts">';
 h+='<fieldset><legend>Portion</legend><div class="ropt">'+it.sz.map((s,i)=>'<label><input type="radio" name="cuS" value="'+i+'"'+(i===0?' checked':'')+'><span>'+s[0]+(s[1]?' <small>'+s[1]+'</small>':'')+(s[2]?' <small>+'+inr(s[2])+'</small>':'')+'</span></label>').join('')+'</div></fieldset>';
 if(spicy)h+='<fieldset><legend>Spice level</legend><div class="ropt">'+SPL.map((s,i)=>'<label><input type="radio" name="cuP" value="'+i+'"'+(i===it.sp?' checked':'')+'><span>'+s+(i===it.sp?' <small>chef’s pick</small>':'')+'</span></label>').join('')+'</div></fieldset>';
 if(it.jain)h+='<fieldset><legend>Jain</legend><div class="ropt"><label><input type="checkbox" id="cuJ"><span>Make it Jain <small>no onion, garlic, potato or root veg</small></span></label></div></fieldset>';
 if(it.ad.length)h+='<fieldset><legend>Add-ons</legend><div class="ropt" id="cuA">'+it.ad.map((a,i)=>'<label><input type="checkbox" name="cuA" value="'+i+'"'+(a[2]?' data-nj="1"':'')+'><span>'+a[0]+' <small>+'+inr(a[1])+'</small></span></label>').join('')+'</div></fieldset>';
 h+='<div class="fld"><label for="cuN">Note for the kitchen <span style="font-weight:500;color:var(--mut)">(optional)</span></label><textarea class="inp" id="cuN" maxlength="140" placeholder="e.g. less oil, cutlery please"></textarea></div></div>';
 $('#cuB').innerHTML=h;$('#cuH').textContent='Customise';cuSync();openD(dCust)}
function cuSync(){if(!CU)return;const it=ITM[CU.id];
 const s=$('input[name="cuS"]:checked',dCust);CU.size=s?+s.value:0;const p=$('input[name="cuP"]:checked',dCust);CU.spice=p?+p.value:it.sp;
 const j=$('#cuJ');CU.jain=!!(j&&j.checked);$$('input[name="cuA"]',dCust).forEach(x=>{if(x.dataset.nj){x.disabled=CU.jain;if(CU.jain)x.checked=false}});
 CU.adds=$$('input[name="cuA"]:checked',dCust).map(x=>+x.value);const n=$('#cuN');CU.note=n?n.value.trim().slice(0,140):'';
 $('#cuQn').textContent=CU.qty;$('#cuAdd').textContent='Add '+CU.qty+' · '+inr(unit(CU)*CU.qty)}
dCust.addEventListener('change',cuSync);dCust.addEventListener('input',e=>{if(e.target.id==='cuN')cuSync()});
$('#cuQ').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||!CU)return;CU.qty=Math.max(1,Math.min(20,CU.qty+ +b.dataset.q));cuSync();SFX.tick()});
$('#cuAdd').addEventListener('click',()=>{if(!CU)return;cuSync();addLine(Object.assign({},CU,{adds:CU.adds.slice()}));closeD(dCust)});

/* ---------------- cart ---------------- */
function lineOpts(l){const it=ITM[l.id],o=[];const s=it.sz[l.size]||it.sz[0];if(l.size)o.push(s[0]);
 if(l.spice!==it.sp&&!(it.b==='sw'))o.push(SPL[l.spice]);if(l.jain)o.push('Jain');(l.adds||[]).forEach(i=>{if(it.ad[i])o.push('+ '+it.ad[i][0])});if(l.note)o.push('“'+l.note+'”');return o.join(' · ')}
function rCartInto(el,P){const c=calc();
 if(!S.lines.length){el.innerHTML='<h3>Your order</h3><div class="cempty"><b>Your box is empty.</b>Add from any kitchen. Biryani and a protein bowl travel together just fine.</div>'+(S.zone?'<p class="zone">Delivering to <b>'+esc(S.zone.label)+'</b> · '+S.zone.z.eta+'</p>':'');return}
 let h='<h3>Your order <small>'+c.count+(c.count===1?' item':' items')+' · '+c.brands.length+(c.brands.length===1?' kitchen':' kitchens')+'</small></h3>';
 h+='<p class="one">'+(c.brands.length>1?'<b>'+c.brands.length+' kitchens, one delivery.</b> Each kitchen packs and seals its own pouch.':'Add from another kitchen. It still comes in the same delivery.')+'</p>';
 c.brands.forEach(b=>{const ls=S.lines.filter(l=>ITM[l.id].b===b);
  h+='<div class="cgrp"><div class="gh">'+BR[b].wm+'<small>sealed pouch · '+inr(PACK)+'</small></div>';
  ls.forEach(l=>{const it=ITM[l.id],ix=S.lines.indexOf(l),o=lineOpts(l);
   h+='<div class="cl"><span class="nm">'+vm(it.t)+'<span>'+esc(it.n)+'</span></span>'+(o?'<span class="op">'+esc(o)+'</span>':'')+'<span class="rt"><span class="num">'+inr(unit(l)*l.qty)+'</span><span class="mini"><button type="button" data-ci="'+ix+'" data-cd="-1" aria-label="One less '+esc(it.n)+'">−</button><span class="num">'+l.qty+'</span><button type="button" data-ci="'+ix+'" data-cd="1" aria-label="One more '+esc(it.n)+'">+</button></span></span></div>'});
  h+='</div>'});
 const cmsg=S.coupon?(c.disc?'<p class="cmsg ok">FIRSTDIRECT applied: 20% off, up to ₹120 (sample offer).</p>':'<p class="cmsg no">FIRSTDIRECT needs an item total of ₹299. Add '+inr(CP_MIN-c.food)+' more.</p>'):'<p class="cmsg" id="'+P+'cpM" aria-live="polite"></p>';
 h+='<div class="coup">'+(S.coupon?'<span class="inp" style="display:flex;align-items:center;font-weight:700;letter-spacing:.05em">FIRSTDIRECT</span><button type="button" class="btn ghost sm" data-cprm>Remove</button>':'<label class="sr" for="'+P+'cp">Coupon code</label><input class="inp" id="'+P+'cp" placeholder="Coupon code" autocomplete="off" autocapitalize="characters"><button type="button" class="btn ghost sm" data-cpap="'+P+'">Apply</button>')+'</div>'+cmsg;
 h+='<div class="bill num">';
 h+='<div class="r"><span>Item total</span><span>'+inr(c.food)+'</span></div>';
 if(c.disc)h+='<div class="r dis"><span>Coupon FIRSTDIRECT</span><span>−'+inr(c.disc)+'</span></div>';
 h+='<div class="r"><span>Packaging ('+c.brands.length+' sealed '+(c.brands.length===1?'pouch':'pouches')+' × '+inr(PACK)+')</span><span>'+inr(c.pack)+'</span></div>';
 h+='<div class="r"><span>GST 5% on food and packaging <span class="tag">sample</span></span><span>'+inr(c.gst)+'</span></div>';
 h+='<div class="r"><span>Delivery'+(S.zone?' to '+esc(S.zone.label):'')+'</span><span>'+(S.zone?(c.fee?inr(c.fee):'<b style="color:var(--ok)">FREE</b>'):'added at checkout')+'</span></div>';
 h+='<div class="fdbar" aria-hidden="true"><i style="width:'+Math.min(100,(c.food-c.disc)/FREE_AT*100)+'%"></i></div><p class="fdn">'+(c.free?'Free delivery unlocked on this order.':'Add '+inr(c.toFree)+' more for free delivery (orders of ₹499+).')+'</p>';
 h+='<div class="r tot"><span>'+(S.zone?'To pay':'Total before delivery')+'</span><span>'+inr(c.total)+'</span></div></div>';
 h+='<p class="save">You save about <b>'+inr(c.saved)+'</b> vs a typical delivery-app bill for the same food. <span style="opacity:.85">Illustrative sample: assumes app menu prices 18% higher plus a ₹12 platform fee and app delivery.</span></p>';
 h+='<p class="zone">'+(S.zone?'Delivering to <b>'+esc(S.zone.label)+'</b> · '+(S.when.mode==='later'&&S.when.slot?esc(slotLabel(S.when.slot)):S.zone.z.eta):'Delivery fee and ETA show once you add your area.')+'</p>';
 h+='<button type="button" class="btn pri full go" data-ck>Checkout · '+inr(c.total)+'</button>';
 el.innerHTML=h}
function rCart(){rCartInto($('#ctSide'),'s-');if($('#dCart').open)rCartInto($('#ctSheet'),'m-');const c=calc();$('#cartN').textContent=c.count;$('#cartBtn').setAttribute('aria-label','Open cart, '+c.count+(c.count===1?' item':' items')+', '+inr(c.total));
 $('#mbN').textContent=c.count+(c.count===1?' item':' items')+' · '+c.brands.length+(c.brands.length===1?' kitchen':' kitchens');$('#mbT').textContent=inr(c.total)}
function cartClick(e){const b=e.target.closest('[data-ci]');if(b){const l=S.lines[+b.dataset.ci];if(l){const ix=b.dataset.ci,d=b.dataset.cd,box=e.currentTarget;chg(l,+d);const nb=box.querySelector('[data-ci="'+ix+'"][data-cd="'+d+'"]');if(nb)nb.focus();else{const g=box.querySelector('[data-ck]')||box;g.focus&&g.focus()}}return}
 const ap=e.target.closest('[data-cpap]');if(ap){applyCoupon($('#'+ap.dataset.cpap+'cp').value,ap.dataset.cpap);return}
 if(e.target.closest('[data-cprm]')){S.coupon=false;changed();return}
 if(e.target.closest('[data-ck]')){openCheckout()}}
function applyCoupon(v,P){v=String(v||'').trim().toUpperCase();const m=$('#'+P+'cpM');
 if(!v){if(m){m.className='cmsg no';m.textContent='Type a code first, e.g. FIRSTDIRECT.'}return}
 if(v!==CP){SFX.warn();if(m){m.className='cmsg no';m.textContent='“'+v+'” isn’t a valid code. Try FIRSTDIRECT (sample).'}return}
 S.coupon=true;changed();SFX.pick();toast('FIRSTDIRECT applied')}
['#ctSide','#ctSheet'].forEach(s=>{$(s).addEventListener('click',cartClick);$(s).addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id&&/cp$/.test(e.target.id)){e.preventDefault();applyCoupon(e.target.value,e.target.id.slice(0,2))}})});
const dCart=$('#dCart');
function openCart(){rCartInto($('#ctSheet'),'m-');openD(dCart)}
$('#cartBtn').addEventListener('click',openCart);$('#mbGo').addEventListener('click',openCart);
$('#cpCode').addEventListener('click',()=>{S.coupon=true;changed();SFX.pick();
 const c=calc();toast(c.count?(c.disc?'FIRSTDIRECT applied to your cart':'FIRSTDIRECT saved. It works once your items total ₹299.'):'FIRSTDIRECT saved for your first order. Now pick some food.');
 if(c.count){if(innerWidth<980)openCart();else $('#menu').scrollIntoView({behavior:reduce?'auto':'smooth'})}else $('#menu').scrollIntoView({behavior:reduce?'auto':'smooth'})});

/* ---------------- delivery check + time slots ---------------- */
const OPEN=11*60+30,CLOSE=23*60+30;
function nowMin(){const d=new Date();return d.getHours()*60+d.getMinutes()}
function canNow(){const m=nowMin();return m>=OPEN&&m<=CLOSE-30}
function fmtT(m){let h=Math.floor(m/60)%24,mm=m%60;const ap=h>=12?'pm':'am';h=h%12||12;return h+(mm?':'+String(mm).padStart(2,'0'):'')+' '+ap}
function slots(){const out=[];const m=nowMin();let st=Math.max(OPEN+30,Math.ceil((m+60)/30)*30);for(let t=st;t<=CLOSE-30;t+=30)out.push('0-'+t);for(let t=OPEN+30;t<=CLOSE-30;t+=30)out.push('1-'+t);return out}
function slotLabel(v){const [d,t]=v.split('-');return (d==='0'?'Today':'Tomorrow')+', '+fmtT(+t)+'–'+fmtT(+t+30)}
function fillSlots(sel){const cur=S.when.slot;sel.innerHTML=slots().map(v=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+slotLabel(v)+'</option>').join('');if(!S.when.slot||!slots().includes(S.when.slot))S.when.slot=sel.value}
function whenSync(){const later=S.when.mode==='later';
 [['#wNow','#wLater','#wSlot'],['#cNow','#cLater','#cSlot']].forEach(([a,b,s])=>{$(a).setAttribute('aria-pressed',!later);$(b).setAttribute('aria-pressed',later);$(a).disabled=!canNow();const sel=$(s);sel.hidden=!later;if(later)fillSlots(sel)})}
if(!canNow())S.when.mode='later';
function setWhen(m){if(m==='now'&&!canNow()){toast('The kitchen is closed right now. Pick a slot.');m='later'}S.when.mode=m;whenSync();save();rCart();SFX.tick()}
$('#wNow').addEventListener('click',()=>setWhen('now'));$('#wLater').addEventListener('click',()=>setWhen('later'));
$('#cNow').addEventListener('click',()=>setWhen('now'));$('#cLater').addEventListener('click',()=>setWhen('later'));
$('#wSlot').addEventListener('change',e=>{S.when.slot=e.target.value;save();whenSync();rCart()});$('#cSlot').addEventListener('change',e=>{S.when.slot=e.target.value;save();whenSync();rCart()});
function areaMsg(r){if(r.err==='empty')return {ok:false,t:'Type a 6-digit pincode or an area, like HSR Layout.'};
 if(r.err==='pin')return {ok:false,t:'Pincodes have 6 digits, e.g. 560102.'};
 if(r.err==='far')return {ok:false,t:'We don’t reach '+r.label+' yet. We cover about 8 km around HSR Layout. For a big group, try a party order: we deliver those further.'};
 if(r.err==='city')return {ok:false,t:r.label+' is outside Bengaluru. We only cook in HSR Layout for now.'};
 if(r.err==='unknown')return {ok:false,t:'We couldn’t find “'+r.label+'”. Try your 6-digit pincode.'};
 const z=r.z,free='free above ₹499';return {ok:true,t:'<b class="z">Yes, we deliver to '+esc(r.label)+'.</b> About <b>'+z.eta+'</b> · delivery <b>'+inr(z.fee)+'</b>, '+free+'.'+(canNow()?'':' Kitchen opens at 11:30 am, so pick a slot.')}}
$('#dchk').addEventListener('submit',e=>{e.preventDefault();const r=resolveArea($('#dIn').value),m=areaMsg(r),o=$('#dRes');o.innerHTML=m.t;o.className='dres '+(m.ok?'ok':'no');
 if(m.ok){S.zone={z:r.z,label:r.label};save();rCart();$('#when').hidden=false;whenSync();SFX.pick()}else{SFX.warn()}});
if(S.zone){$('#dIn').value=S.zone.label;const m=areaMsg({z:S.zone.z,label:S.zone.label});$('#dRes').innerHTML=m.t;$('#dRes').className='dres ok';$('#when').hidden=false}

/* ---------------- dialogs ---------------- */
let lastF=null;
function openD(d){lastF=document.activeElement;$$('dialog[open]').forEach(x=>{if(x!==d)x.close()});if(!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}document.body.classList.add('dlg');mbarSync();
 const f=d.querySelector('.sbd input,.sbd button,.sbd [tabindex]')||d.querySelector('.x');setTimeout(()=>{if(d.id!=='dCust'&&d.id!=='dWa')(d.querySelector('.x')).focus();else f&&f.focus({preventScroll:true})},30)}
function closeD(d){if(d.open)d.close()}
$$('dialog.sh').forEach(d=>{d.addEventListener('close',()=>{if(!$$('dialog[open]').length)document.body.classList.remove('dlg');mbarSync();if(d.id==='dCk'&&!$('#ckOk').hidden)finishOrder();if(lastF&&document.contains(lastF)&&!$$('dialog[open]').length)try{lastF.focus({preventScroll:true})}catch(e){}});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))closeD(d)})});

/* ---------------- checkout ---------------- */
const dCk=$('#dCk');let ckStep=1;
function openCheckout(){if(!S.lines.length){toast('Your cart is empty.');return}closeD(dCart);
 $('#cName').value=store.get('bb-name')||$('#cName').value;$('#cPhone').value=store.get('bb-phone')||$('#cPhone').value;
 if(S.zone&&!$('#cArea').value)$('#cArea').value=S.zone.label;areaHint();ckShow(1);whenSync();openD(dCk);setTimeout(()=>{const f=[$('#cName'),$('#cPhone'),$('#cFlat'),$('#cArea')].find(x=>!x.value);(f||$('#ck1 button[type=submit]')).focus()},60)}
function ckShow(n){ckStep=n;$('#ck1').hidden=n!==1;$('#ck2').hidden=n!==2;$('#ck3').hidden=n!==3;$('#ckOk').hidden=n!==4;$('.steps3').hidden=n===4;
 $$('.steps3 i').forEach((x,i)=>x.classList.toggle('on',i<n));$('#ckH').textContent=n===4?'Order status':'Checkout';$('#ckB').scrollTop=0}
function err(id,m){const e=$('#'+id+'E'),i=$('#'+id);e.textContent=m||'';i.setAttribute('aria-invalid',m?'true':'false');return !m}
function areaHint(){const r=resolveArea($('#cArea').value);$('#cAreaH').textContent=r.z?r.z.eta+' · delivery '+inr(r.z.fee)+', free above ₹499':'We deliver about 8 km around HSR Layout.'}
$('#cArea').addEventListener('input',areaHint);
['cName','cPhone','cFlat','cArea'].forEach(id=>$('#'+id).addEventListener('blur',()=>{if($('#'+id).value)v1(id)}));
function v1(only){let ok=true;const ch=(id,m)=>{if(only&&only!==id)return;ok=err(id,m)&&ok};
 const nm=$('#cName').value.trim();ch('cName',nm.length<2?'Please add your name.':'');
 const ph=$('#cPhone').value.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');ch('cPhone',/^[6-9]\d{9}$/.test(ph)?'':'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.');
 ch('cFlat',$('#cFlat').value.trim().length<4?'Add a flat, house or office so the rider can find you.':'');
 const r=resolveArea($('#cArea').value);ch('cArea',r.z?'':areaMsg(r).t.replace(/<[^>]+>/g,''));
 return ok}
$('#ck1').addEventListener('submit',e=>{e.preventDefault();if(!v1()){SFX.warn();const f=$('#ck1 [aria-invalid="true"]');f&&f.focus();return}
 const r=resolveArea($('#cArea').value);S.zone={z:r.z,label:r.label};$('#dIn').value=r.label;$('#when').hidden=false;
 store.set('bb-name',$('#cName').value.trim());store.set('bb-phone',$('#cPhone').value.trim());save();rCart();ckShow(2);SFX.pick();$('#ck2 input:checked').focus()});
$('#ck2').addEventListener('submit',e=>{e.preventDefault();rReview();ckShow(3);SFX.pick();$('#place').focus()});
$$('[data-back]').forEach(b=>b.addEventListener('click',()=>{ckShow(+b.dataset.back);SFX.tick();const f=$('#ck'+b.dataset.back+' input');f&&f.focus()}));
function rReview(){const c=calc();const pay=($('input[name="pay"]:checked')||{}).value||'UPI';
 let h='<div class="r"><span>Deliver to</span><span style="text-align:right"><b>'+esc($('#cName').value.trim())+'</b><br>'+esc($('#cFlat').value.trim())+', '+esc(S.zone?S.zone.label:'')+'</span></div>';
 h+='<div class="r"><span>When</span><span>'+(S.when.mode==='later'?esc(slotLabel(S.when.slot)):'Now · '+(S.zone?S.zone.z.eta:''))+'</span></div>';
 h+='<div class="r"><span>Payment</span><span>'+esc(pay)+' (demo)</span></div><hr style="border:0;border-top:1px solid var(--line);margin:6px 0">';
 c.brands.forEach(b=>{S.lines.filter(l=>ITM[l.id].b===b).forEach(l=>{h+='<div class="r"><span>'+l.qty+' × '+esc(ITM[l.id].n)+' <span class="cap">'+esc(BR[b].n)+'</span></span><span class="num">'+inr(unit(l)*l.qty)+'</span></div>'})});
 h+='<hr style="border:0;border-top:1px solid var(--line);margin:6px 0"><div class="r"><span>Item total</span><span class="num">'+inr(c.food)+'</span></div>'+(c.disc?'<div class="r"><span>FIRSTDIRECT</span><span class="num" style="color:var(--ok)">−'+inr(c.disc)+'</span></div>':'')+
 '<div class="r"><span>Packaging</span><span class="num">'+inr(c.pack)+'</span></div><div class="r"><span>GST 5% (sample)</span><span class="num">'+inr(c.gst)+'</span></div><div class="r"><span>Delivery</span><span class="num">'+(c.fee?inr(c.fee):'FREE')+'</span></div>'+
 '<div class="r" style="font:800 20px/1.2 var(--d);border-top:1.5px solid var(--ink);padding-top:8px;margin-top:4px"><span>To pay</span><span class="num">'+inr(c.total)+'</span></div>';
 $('#ckRv').innerHTML=h}

/* ---------------- confirmation + tracker ---------------- */
const STG=[['Order received','The kitchen has your order','rec'],['Cooking at the kitchen','Each brand’s station starts on its dishes','pot'],['Packed with tamper-proof seal','Hot items in one bag, every pouch sealed','seal'],['Out for delivery','Rider on the way (demo, no real rider)','bike'],['Delivered','Check the seals, then eat it hot','home']];
let trkT=[],ordered=null;
$('#place').addEventListener('click',()=>{const c=calc();const id='BB-'+String(Math.floor(1000+Math.random()*9000));
 ordered={id,total:c.total,food:c.food};
 const later=S.when.mode==='later';
 $('#okH').textContent='Order '+id+' placed.';
 $('#okP').textContent=(later?'Scheduled for '+slotLabel(S.when.slot)+'. ':'Arriving in about '+S.zone.z.eta+'. ')+c.count+(c.count===1?' item':' items')+' from '+c.brands.length+(c.brands.length===1?' kitchen':' kitchens')+', one rider, '+inr(c.total)+' to pay ('+(($('input[name="pay"]:checked')||{}).value||'UPI')+').';
 ckShow(4);SFX.done();$('#ckOk').focus();runTracker(later)});
function runTracker(later){trkT.forEach(clearTimeout);trkT=[];const mid=S.zone?S.zone.z.mid:35;const base=new Date();
 let startM=base.getHours()*60+base.getMinutes();if(later){const [d,t]=S.when.slot.split('-');startM=+t-mid}
 const off=[0,2,Math.round(mid*.55),Math.round(mid*.6),mid];
 $('#trk').innerHTML='<span class="fill" id="trkF"></span>'+STG.map((s,i)=>'<li><span class="dot"><svg aria-hidden="true"><use href="#i-'+(i===4?'check':s[2])+'"/></svg></span><span><b>'+s[0]+'</b><small>'+s[1]+'</small></span><time>'+fmtT(((startM+off[i])%1440+1440)%1440)+'</time></li>').join('');
 const lis=$$('#trk li'),rider=$('#rider'),road=rider.parentElement;rider.style.left='60px';
 const delays=reduce?[0,600,1200,1800,2400]:[0,2600,6200,9400,15000];
 const set=k=>{lis.forEach((li,i)=>{li.classList.toggle('done',i<k||(k===4&&i===4));li.classList.toggle('on',i===k&&k<4)});
  const a=lis[0].offsetTop+19,b=lis[k].offsetTop+19;$('#trkF').style.height=(b-a)+'px';
  const W=road.clientWidth;rider.style.left=(k<3?60:k===3?Math.round(W*.55):W-108)+'px';
  $('#trkN').textContent='Simulated and sped up. Demo status: '+STG[k][0]+'.';if(k)SFX.tick();if(k===4){SFX.done();stampAdd()}};
 delays.forEach((d,k)=>trkT.push(setTimeout(()=>set(k),d)))}
function finishOrder(){trkT.forEach(clearTimeout);trkT=[];if(ordered){if(!ordered.stamped)stampAdd();S.lines=[];S.coupon=false;ordered=null;changed()}ckShow(1)}
$('#okDone').addEventListener('click',()=>{closeD(dCk);$('#menu').scrollIntoView({behavior:reduce?'auto':'smooth'})});

/* ---------------- loyalty ---------------- */
function rStamps(fresh){const el=$('#stamps');let h='';for(let i=0;i<6;i++){const on=i<S.stamps;h+='<span class="stamp'+(on?' on':'')+(i===5&&!on?' gift':'')+(fresh&&i===S.stamps-1?' new':'')+'">'+(on?'<svg aria-hidden="true"><use href="#i-box"/></svg>':i===5?'free':(i+1))+'</span>'}
 el.innerHTML=h;el.setAttribute('aria-label',S.stamps+' of 6 stamps collected (sample)');
 $('#stampT').textContent=S.stamps>=5?'Your next direct order gets a free dessert (sample).':S.stamps+' of 6 stamps (sample card). '+(5-S.stamps)+' more '+((5-S.stamps)===1?'order':'orders')+' until dessert is on us. Place a demo order to see a stamp land.'}
function stampAdd(){if(!ordered||ordered.stamped)return;ordered.stamped=true;if(ordered.food<249)return;S.stamps=(S.stamps+1)%6;save();rStamps(true)}

/* ---------------- brands ---------------- */
$('#bgrid').innerHTML=['ss','tt','hh','gg'].map(b=>{const B=BR[b],s=ITM[B.sig];return '<article class="bc '+b+'"><img src="'+s.img+'" alt="'+esc(s.n)+' (stock photo)" width="720" height="540" loading="lazy" decoding="async"><span class="cap">Stock photo</span>'+B.wm.replace('class="wm ','class="wm big ')+'<h3>'+esc(B.tag)+'</h3><p>'+esc(B.p)+'</p><div class="sig"><span>Signature: <b>'+esc(s.n)+'</b> · '+inr(s.p)+'</span><button type="button" class="btn" data-gob="'+b+'">See '+esc(B.n)+' menu</button></div></article>'}).join('');
$('#bgrid').addEventListener('click',e=>{const b=e.target.closest('[data-gob]');if(!b)return;F.brand=b.dataset.gob;F.flt.clear();rTabs();rChips();rGrid();$('#menu').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>{const t=$('[data-b="'+F.brand+'"]');t&&t.focus({preventScroll:true})},reduce?0:600)});

/* ---------------- bulk / party ---------------- */
const BK={ss:{v:['Veg dum biryani with raita',170,1],n:['Chicken dum biryani, raita and salan',210]},
 tt:{v:['Dal makhani, paneer butter masala and naan',190,1],n:['Butter chicken, dal makhani and naan',225],sv:['Paneer tikka (2 pcs)',80,1],sn:['Chicken tikka (3 pcs)',95]},
 hh:{v:['Hakka noodles and chilli paneer',160,1],n:['Hakka noodles and chilli chicken',185],sv:['Veg spring rolls (2 pcs)',50],sn:['Veg momos (3 pcs)',55]},
 gg:{v:['Roast pumpkin and chickpea bowl',180,1],n:['Grilled chicken protein bowl',215]},
 sw:{d:['Gulab jamun (2 pcs)',40,1],d2:['Walnut brownie',60]}};
$('#bBrands').innerHTML=BORD.map(b=>'<label><input type="checkbox" name="bb" value="'+b+'"'+(['ss','tt','sw'].includes(b)?' checked':'')+'><span>'+esc(BR[b].n)+'</span></label>').join('');
const tm=new Date();tm.setDate(tm.getDate()+1);const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tmr=new Date();tmr.setDate(tmr.getDate()+3);$('#bDate').min=isoD(tm);$('#bDate').value=isoD(tmr);
let BQ=null;
function bulk(){const head=Math.round(+$('#bHead').value),bud=+$('#bBud').value,pref=$('#bVeg').value,brands=$$('input[name="bb"]:checked').map(x=>x.value);
 $('#bBudO').textContent=inr(bud);let ok=true;
 const he=$('#bHeadE');if(!(head>=10&&head<=500)){he.textContent=head>500?'For more than 500 people, WhatsApp us and we’ll plan it together.':'Party orders start at 10 people.';ok=false}else he.textContent='';
 const dv=$('#bDate').value;const de=$('#bDateE');if(!dv||dv<$('#bDate').min){de.textContent='Pick a date from tomorrow onwards.';ok=false}else de.textContent='';
 const mains=brands.filter(b=>b!=='sw');const be=$('#bBrE');if(!mains.length){be.textContent='Pick at least one kitchen besides Sweets.';ok=false}else be.textContent='';
 if(!ok){BQ=null;setBres('<p class="eye">Your estimate</p><h3>Almost there.</h3><p style="color:var(--on2);margin-top:8px">Fix the highlighted field and the menu appears here.</p>');return}
 const veg=pref==='veg'||pref==='jain',jain=pref==='jain',wN=pref==='nv'?.7:pref==='mix'?.5:0;
 const mainOf=b=>{const k=BK[b];if(veg)return (jain&&!k.v[2])?null:{n:k.v[0],p:k.v[1],t:'v'};return {n:k.n[0]+' / '+k.v[0].toLowerCase(),p:Math.round(k.n[1]*wN+k.v[1]*(1-wN)),t:'mix',nn:k.n[0],vv:k.v[0]}};
 let ms=mains.map(mainOf).filter(Boolean);if(!ms.length){setBres('<p class="eye">Your estimate</p><h3>Pick a kitchen with Jain mains.</h3><p style="color:var(--on2)">Seal &amp; Saffron, Tawa Tantrum, Hakka Habba and Gram &amp; Greens all have one.</p>');BQ=null;return}
 const fac=n=>n===1?1:n===2?.6:.45;let menu=[];
 for(let n=Math.min(3,ms.length);n>=1;n--){const sel=ms.slice(0,n);const cost=sel.reduce((a,m)=>a+m.p*fac(n),0);if(cost<=bud||n===1){menu=sel.map(m=>Object.assign({},m,{pp:Math.round(m.p*fac(n)),c:'Main'}));break}}
 let per=menu.reduce((a,m)=>a+m.pp,0);
 const stB=['tt','hh'].find(b=>mains.includes(b));if(stB){const k=BK[stB];let s=veg?k.sv:(wN>=.5?k.sn:k.sv);if(jain&&!s[2])s=null;if(s&&per+s[1]<=bud){menu.push({n:s[0],pp:s[1],t:s===k.sn?'n':'v',c:'Starter'});per+=s[1]}}
 if(brands.includes('sw')){const d=jain?BK.sw.d:(bud-per>=60?BK.sw.d2:BK.sw.d);if(per+d[1]<=bud){menu.push({n:d[0],pp:d[1],t:d===BK.sw.d2?'e':'v',c:'Dessert'});per+=d[1]}}
 const under=per>bud;const sub=per*head,disc=head>=50?Math.round(sub*.08):0,gst=Math.round((sub-disc)*GST),del=sub-disc>=5000?0:99,tot=sub-disc+gst+del;
 BQ={head,bud,pref,brands,menu,per,sub,disc,gst,del,tot,date:dv,type:$('#bType').value};
 const pn={mix:'Mixed veg and non-veg',veg:'All veg',jain:'All veg, Jain',nv:'Mostly non-veg'}[pref];
 let h='<p class="eye">Suggested menu · sample estimate</p><h3>'+head+' people · '+esc(BQ.type)+'</h3><p style="color:var(--on2);font-size:14.5px">'+esc(pn)+' · '+esc(new Date(dv+'T12:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}))+'</p>';
 h+='<p class="ph num">'+inr(per)+' <small>per head + GST</small></p>'+(under?'<p style="color:var(--tur);font-size:14px">That’s a little over your ₹'+bud+' budget: our lightest menu for these kitchens.</p>':'');
 h+='<ul>'+menu.map(m=>'<li>'+(m.t==='mix'?'<span style="display:flex;gap:3px;margin-top:3px"><span class="vm n" role="img" aria-label="Non-veg"></span><span class="vm v" role="img" aria-label="Veg"></span></span>':vm(m.t))+'<span>'+esc(m.t==='mix'?m.nn+' + '+m.vv.toLowerCase():m.n)+'<small>'+m.c+(m.t==='mix'?' · split '+Math.round(wN*100)+'% non-veg':'')+'</small></span><span class="num">'+inr(m.pp)+'</span></li>').join('')+'<li><span class="vm v" role="img" aria-label="Veg"></span><span>Salad, raita, plates, cutlery and serving spoons<small>Included</small></span><span>₹0</span></li></ul>';
 h+='<div class="bt num"><div class="r"><span>Food ('+head+' × '+inr(per)+')</span><span>'+inr(sub)+'</span></div>'+(disc?'<div class="r"><span>Bulk discount 8% (50+ people, sample)</span><span>−'+inr(disc)+'</span></div>':'')+'<div class="r"><span>GST 5% (sample)</span><span>'+inr(gst)+'</span></div><div class="r"><span>Delivery in our zone</span><span>'+(del?inr(del):'FREE')+'</span></div><div class="r t"><span>Estimated total</span><span>'+inr(tot)+'</span></div></div>';
 h+='<button type="button" class="btn wa" id="bWa"><svg aria-hidden="true"><use href="#i-wa"/></svg>Preview WhatsApp message</button><p class="cap" style="margin-top:10px">Sample estimate for the demo. A real quote is confirmed by the kitchen.</p>';
 setBres(h)}
let bresH='';function setBres(h){if(h!==bresH){bresH=h;$('#bres').innerHTML=h}}
$('#bform').addEventListener('input',bulk);$('#bform').addEventListener('change',bulk);$('#bform').addEventListener('submit',e=>e.preventDefault());
const dWa=$('#dWa');
function waText(){const q=BQ;const pn={mix:'Mixed veg and non-veg',veg:'All veg',jain:'All veg, Jain',nv:'Mostly non-veg'}[q.pref];
 return 'Hi Bisi Box! Party order enquiry from your website.\n\nOccasion: '+q.type+'\nDate: '+new Date(q.date+'T12:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'\nPeople: '+q.head+' ('+pn+')\nKitchens: '+q.brands.map(b=>BR[b].n).join(', ')+'\nBudget: '+inr(q.bud)+' per head\n\nSuggested menu:\n'+q.menu.map(m=>'• '+(m.t==='mix'?m.nn+' + '+m.vv.toLowerCase():m.n)+' ('+m.c.toLowerCase()+')').join('\n')+'\n• Salad, raita, plates and cutlery\n\nEstimate: '+inr(q.per)+' per head, about '+inr(q.tot)+' with GST and delivery (sample).\n\nPlease confirm availability and timing. Thank you!'}
$('#bres').addEventListener('click',e=>{if(e.target.closest('#bWa')&&BQ){$('#waMsg').textContent=waText();openD(dWa);SFX.pick()}});
$('#waCopy').addEventListener('click',()=>{const t=$('#waMsg').textContent;const ok=()=>toast('Message copied. (Demo: nothing was sent.)');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>toast('Copy blocked here. Select the text to copy it.'));else toast('Select the text to copy it.')});

/* ---------------- FAQ ---------------- */
const FAQ=[
 ['Where do you deliver, and when?','Kitchen hours are 11:30 am to 11:30 pm, every day. We deliver within about 8 km of HSR Layout: HSR, Koramangala, Agara, BTM Layout, Ejipura, Bellandur, Indiranagar, Domlur, Marathahalli and nearby. Check your pincode at the top of the page. Delivery is ₹29 to ₹59 by distance, and free on orders of ₹499 or more (sample fees).'],
 ['Can I really mix brands in one order?','Yes. All four brands cook in the same kitchen, so one rider brings everything. Each brand packs its own sealed pouch and you pay one delivery fee.'],
 ['Do you have Jain food? What about allergens?','Dishes marked “Jain option” can be made with no onion, garlic, potato or root vegetables. Choose “Make it Jain” when you customise. Our kitchen handles nuts, dairy, gluten, egg and soy, so we can’t promise a dish is free of traces. Tell us about allergies in the kitchen note or call before ordering.'],
 ['How is the food packed?','Food-grade containers, hot and cold items kept apart, and a tamper-proof seal on every pouch. If a seal is broken when it arrives, don’t eat it: message us and we replace or refund it.'],
 ['What if something is missing or wrong?','Tell us within 60 minutes of delivery with a photo. We refund that item to your original payment method or send it again, your choice (sample policy). Refunds to UPI and cards usually take 3 to 5 working days.'],
 ['Can I schedule for later?','Yes. Choose “Schedule” at the top of the page or in checkout and pick a 30-minute slot today or tomorrow. Office and party orders need 24 hours’ notice.'],
 ['How do I pay?','UPI, debit or credit card, or cash on delivery up to ₹2,000. On this demo, no payment is taken and no payment details are asked for.'],
 ['Why are direct prices lower than on the apps?','Delivery apps commonly charge restaurants 18 to 30% commission per order. Ordering direct skips that, so we keep our menu prices lower and add a first-order coupon and a loyalty card. The “you saved” line in the cart is an illustration, not a quote from any app.']
];
$('#faqL').innerHTML=FAQ.map((q,i)=>'<div class="qa"><h3 style="font:inherit"><button type="button" aria-expanded="false" aria-controls="fa'+i+'" id="fq'+i+'">'+esc(q[0])+'<i aria-hidden="true"></i></button></h3><div class="ans" id="fa'+i+'" role="region" aria-labelledby="fq'+i+'" hidden><p>'+esc(q[1])+'</p></div></div>').join('');
$('#faqL').addEventListener('click',e=>{const b=e.target.closest('button[aria-expanded]');if(!b)return;const a=$('#'+b.getAttribute('aria-controls'));const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!open);SFX.tick();
 if(reduce){a.hidden=open;return}
 if(open){a.style.height=a.scrollHeight+'px';requestAnimationFrame(()=>{a.style.height='0px'});setTimeout(()=>{a.hidden=true;a.style.height=''},400)}else{a.hidden=false;a.style.height='0px';requestAnimationFrame(()=>{a.style.height=a.scrollHeight+'px'});setTimeout(()=>{a.style.height=''},420)}});

/* ---------------- toast ---------------- */
const toastEl=$('#toast');let tT=0;function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>toastEl.classList.remove('on'),2400)}

/* ---------------- sticky cart bar: rect check on scroll, never over content ---------------- */
const mbar=$('#mbar'),foot=$('#foot');
function mbarSync(){const mob=innerWidth<980,c=S.lines.reduce((a,l)=>a+l.qty,0);
 const fr=foot.getBoundingClientRect();const footIn=fr.top<innerHeight-40;const dlg=document.body.classList.contains('dlg');
 const on=mob&&c>0&&!dlg&&!footIn;mbar.classList.toggle('on',on);mbar.setAttribute('aria-hidden',on?'false':'true');mbar.inert=!on;
 document.body.classList.toggle('mb-pad',mob&&c>0)}
addEventListener('resize',mbarSync,{passive:true});

/* ---------------- header progress + active link ---------------- */
const prog=$('#prog'),navA=$$('.nav a');
function onScroll(){const h=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
 let cur='';for(const a of navA){const s=$(a.getAttribute('href'));if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=a.getAttribute('href')}navA.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===cur));
 mbarSync();asmFrame();kitMix()}
let ticking=false;addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;onScroll()})}},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const el=$(a.getAttribute('href'));if(!el)return;e.preventDefault();el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});if(a.classList.contains('skip')){const t=$('#btabs button');t&&t.focus({preventScroll:true})}});

/* ---------------- motion 1: dishes assemble into one sealed box ---------------- */
const asm=$('#asm'),stage=$('#stage'),dishes=$$('.dish',stage),lid=$('#lid'),seal=$('#seal'),boxEl=$('#box'),asmLis=$$('#asmSteps li');
let AG=null,aCur=0,aTgt=0,aRun=false;
function asmGeo(){const sr=stage.getBoundingClientRect(),br=boxEl.getBoundingClientRect(),dw=dishes[0].offsetWidth;
 AG={w:sr.width,h:sr.height,dw,bx:br.left-sr.left+br.width/2-sr.width/2,by:br.top-sr.top+br.height*.22-sr.height/2,bw:br.width}}
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
function asmApply(p){if(!AG)asmGeo();const {w,h,dw,bx,by,bw}=AG;const mob=innerWidth<980;
 const endX=[-.26,.26,-.09,.09],endY=[0,0,-.04,-.04];
 dishes.forEach((d,i)=>{const f=d.dataset.from.split(',').map(Number);
  const sx=mob?f[0]*Math.min(w/2-dw/2-4,dw*.9):f[0]*(w/2-dw/2-10),sy=mob?-h/2+dw/2+6+(f[1]>0?dw*1.22:0):-.32*h+(f[1]>0?dw*1.25:0);
  const t=ease((p-i*.07)/.5);const x=sx+(bx+endX[i]*bw-sx)*t,y=sy+(by+endY[i]*bw-sy)*t-Math.sin(t*Math.PI)*(mob?30:60),s=1-.55*t,r=(1-t)*(i%2?8:-8);
  d.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+r.toFixed(1)+'deg) scale('+s.toFixed(3)+')';
  const wm=d.querySelector('.wm');if(wm)wm.style.opacity=t>.6?0:1});
 const lt=ease((p-.62)/.16);lid.style.transform='scaleY('+lt.toFixed(3)+')';
 const st=ease((p-.8)/.12);seal.style.transform='scale('+st.toFixed(3)+') rotate('+((1-st)*-30-8).toFixed(1)+'deg)';
 const k=p<.34?0:p<.7?1:2;asmLis.forEach((li,i)=>li.classList.toggle('on',i===k))}
function asmFrame(){if(reduce)return;const r=asm.getBoundingClientRect();const span=r.height-innerHeight;aTgt=span>0?Math.min(1,Math.max(0,-r.top/span)):0;
 if(!aRun&&r.bottom>-50&&r.top<innerHeight+50){aRun=true;requestAnimationFrame(asmLoop)}}
function asmLoop(){aCur+=(aTgt-aCur)*.14;if(Math.abs(aTgt-aCur)<.0008)aCur=aTgt;asmApply(aCur);if(aCur!==aTgt)requestAnimationFrame(asmLoop);else aRun=false}
addEventListener('resize',()=>{AG=null;asmApply(reduce?1:aCur)},{passive:true});
if(reduce){asmApply(1)}else asmApply(0);

/* ---------------- motion 2: steam over the hero plate ---------------- */
(function(){const cv=$('#steam');if(!cv||reduce)return;const ctx=cv.getContext('2d');if(!ctx)return;
 const spr=document.createElement('canvas');spr.width=spr.height=64;const sx=spr.getContext('2d');const g=sx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');sx.fillStyle=g;sx.fillRect(0,0,64,64);
 let W=0,H=0,P=[],vis=true,raf=0,last=0;
 function size(){const r=cv.getBoundingClientRect(),dpr=Math.min(1.5,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 function spawn(){return {x:W*(.28+Math.random()*.5),y:H*(.36+Math.random()*.24),vx:(Math.random()-.5)*6,vy:-(20+Math.random()*22),s:26+Math.random()*36,a:0,life:0,max:4.5+Math.random()*3,ph:Math.random()*6.28}}
 function frame(t){raf=0;if(!vis||document.hidden)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;ctx.clearRect(0,0,W,H);
  while(P.length<34)P.push(Object.assign(spawn(),{life:Math.random()*4}));
  for(const p of P){p.life+=dt;const k=p.life/p.max;if(k>=1){Object.assign(p,spawn());continue}
   p.x+=(p.vx+Math.sin(p.life*1.3+p.ph)*10)*dt;p.y+=p.vy*dt;const s=p.s*(1+k*2.2);const a=Math.sin(Math.PI*k)*.5;ctx.globalAlpha=a;ctx.drawImage(spr,p.x-s/2,p.y-s/2,s,s)}
  ctx.globalAlpha=1;raf=requestAnimationFrame(frame)}
 function go(){if(!raf&&vis&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
 size();addEventListener('resize',size,{passive:true});
 const chk=()=>{const r=cv.getBoundingClientRect();vis=r.bottom>0&&r.top<innerHeight;go()};addEventListener('scroll',chk,{passive:true});document.addEventListener('visibilitychange',chk);chk()})();

/* ---------------- kitchen video: lazy, pauses off-screen, chapters ---------------- */
const kv=$('#kVid'),chap=$$('#chap span'),vp=$('#vp');let kvLoaded=false,kvUser=reduce?'pause':'';
function kvCheck(){const r=kv.getBoundingClientRect();const near=r.top<innerHeight+300&&r.bottom>-300,inV=r.top<innerHeight&&r.bottom>0;
 if(near&&!kvLoaded){kvLoaded=true;kv.src=innerWidth<700?kv.dataset.sd:kv.dataset.hd;kv.load()}
 if(inV&&kvUser!=='pause'&&kv.paused&&kvLoaded){const p=kv.play();p&&p.catch&&p.catch(()=>{})}else if(!inV&&!kv.paused)kv.pause()}
function vpUI(){const pl=!kv.paused;vp.setAttribute('aria-label',pl?'Pause video':'Play video');$('#vpI').setAttribute('d',pl?'M7 5h3v14H7zM14 5h3v14h-3z':'M8 5v14l11-7z')}
kv.addEventListener('play',vpUI);kv.addEventListener('pause',vpUI);
kv.addEventListener('timeupdate',()=>{const t=kv.currentTime;const k=t<2.8?0:t<5.6?1:t<8.4?2:3;chap.forEach((c,i)=>c.classList.toggle('on',i===k))});
vp.addEventListener('click',()=>{if(!kvLoaded){kvLoaded=true;kv.src=innerWidth<700?kv.dataset.sd:kv.dataset.hd}if(kv.paused){kvUser='';kv.play().catch(()=>{})}else{kvUser='pause';kv.pause()}});
addEventListener('scroll',kvCheck,{passive:true});chap[0].classList.add('on');vpUI();

/* ---------------- sound: on by default, low, one bus ---------------- */
const AU={ctx:null};const TR={on:store.get('bb-sound')!=='0',live:false,starting:false,src:null};
const sndBtn=$('#snd'),hint=$('#sndHint');
function sndUI(){sndBtn.setAttribute('aria-pressed',TR.on);sndBtn.classList.toggle('live',TR.live&&!reduce);sndBtn.setAttribute('aria-label',TR.on?'Music on, turn off':'Music off, turn on');$('#sndL').textContent=TR.on?'Sound on':'Sound off'}
let hT=0;function showHint(m,ms){hint.textContent=m;hint.classList.add('on');clearTimeout(hT);hT=setTimeout(()=>hint.classList.remove('on'),ms||3200)}
function auInit(){if(AU.ctx)return true;const Cx=window.AudioContext||window.webkitAudioContext;if(!Cx)return false;const c=AU.ctx=new Cx();
 AU.out=c.createGain();AU.out.gain.value=.13;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;AU.out.connect(lim);lim.connect(c.destination);
 AU.cue=c.createGain();AU.cue.gain.value=.9;AU.cue.connect(AU.out);AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=18000;AU.lp.connect(AU.out);
 AU.mus=c.createGain();AU.mus.gain.value=0;AU.mus.connect(AU.lp);return true}
function tone(f,dur,peak,when,type){const c=AU.ctx,t0=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(AU.cue);o.start(t0);o.stop(t0+dur+.05)}
let nBuf=null;function noise(){if(nBuf)return nBuf;const c=AU.ctx,b=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.2?1:.35);return nBuf=b}
const SFX={l:0,ok(){if(!TR.live||!AU.ctx)return false;const n=performance.now();if(n-this.l<45)return false;this.l=n;return true},
 tick(){if(this.ok())tone(1046,.08,.04)},tock(){if(this.ok())tone(660,.08,.035)},pick(){if(this.ok()){tone(784,.12,.05);tone(1568,.08,.012,.01)}},warn(){if(this.ok()){tone(330,.2,.05);tone(311,.2,.035,.06)}},
 sizzle(){if(!this.ok())return;const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t0=c.currentTime;s.buffer=noise();f.type='bandpass';f.frequency.value=5200;f.Q.value=.8;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.09,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.32);s.connect(f);f.connect(g);g.connect(AU.cue);s.start(t0);s.stop(t0+.4);tone(880,.1,.03,.02)},
 done(){if(!TR.live||!AU.ctx)return;[523,659,784,1046].forEach((f,i)=>tone(f,.8,.04,i*.09))}};
let ab=null;function fetchTrack(){if(ab)return ab;const a=document.createElement('audio'),op=a.canPlayType('audio/webm; codecs="opus"');const list=op?['assets/track.webm','assets/track.mp3']:['assets/track.mp3'];
 ab=(async()=>{for(const u of list){try{const r=await fetch(u);if(!r.ok)continue;const buf=await r.arrayBuffer();return await new Promise((res,rej)=>{const p=AU.ctx.decodeAudioData(buf,res,rej);if(p&&p.catch)p.catch(rej)})}catch(e){}}throw new Error('no audio')})();ab.catch(()=>{ab=null});return ab}
function begin(){if(!auInit())return;const c=AU.ctx;const p=c.resume();if(c.state==='running')go();else if(p&&p.then)p.then(()=>{if(c.state==='running')go()}).catch(()=>{})}
function go(){if(!TR.on||TR.live||TR.starting)return;TR.starting=true;const c=AU.ctx;
 fetchTrack().then(b=>{if(!TR.on){TR.starting=false;return}
  /* the loop is exactly 64 beats at 130 bpm; skip the encoder's silent lead-in so it meets itself */
  const d=b.getChannelData(0);let lead=0;while(lead<8000&&Math.abs(d[lead])<1e-4)lead++;const ls=lead/b.sampleRate,le=Math.min(b.duration,ls+64*60/130);
  const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=ls;s.loopEnd=le;s.connect(AU.mus);s.start(c.currentTime+.05,ls);TR.src=s;
  const g=AU.mus.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(1,c.currentTime,reduce?.2:1.2);
  TR.starting=false;TR.live=true;sndUI();disarm();kitMix()})
 .catch(()=>{TR.starting=false;showHint('Music could not load. Everything else works.')})}
function stop(){TR.on=false;store.set('bb-sound','0');TR.live=false;TR.starting=false;sndUI();if(!AU.ctx||!TR.src)return;const c=AU.ctx,g=AU.mus.gain,s=TR.src;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.setTargetAtTime(0,c.currentTime,.25);setTimeout(()=>{try{s.stop()}catch(e){}if(TR.src===s)TR.src=null},1500)}
sndBtn.addEventListener('click',()=>{if(TR.on){stop();showHint('Sound off. We’ll remember.',2000)}else{TR.on=true;store.set('bb-sound','1');sndUI();begin()}});
/* in the kitchen section the music drops back and darkens so the footage leads */
let kmLast=-1;function kitMix(){if(!TR.live||!AU.ctx)return;const r=$('#kitchen').getBoundingClientRect();const inK=r.top<innerHeight*.5&&r.bottom>innerHeight*.5?1:0;if(inK===kmLast)return;kmLast=inK;const t=AU.ctx.currentTime;
 AU.lp.frequency.cancelScheduledValues(t);AU.lp.frequency.setTargetAtTime(inK?1400:18000,t,.5);AU.mus.gain.setTargetAtTime(inK?.7:1,t,.5)}
const GEV=['pointerdown','touchend','keydown','click'];
function first(e){if(!TR.on||TR.live){if(TR.live)disarm();return}if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;if(e.type==='keydown'&&(e.key==='Tab'||e.key==='Escape'||e.key==='Shift'))return;if(e.target&&e.target.closest&&e.target.closest('[data-snd]'))return;begin()}
function disarm(){GEV.forEach(ty=>removeEventListener(ty,first,true))}
GEV.forEach(ty=>addEventListener(ty,first,true));
function tryAuto(){if(!TR.on)return;let pol='';try{pol=navigator.getAutoplayPolicy?navigator.getAutoplayPolicy('audiocontext'):''}catch(e){}
 if(pol==='allowed'){begin();return}
 const nudge=()=>setTimeout(()=>{if(TR.on&&!TR.live)showHint('Sound is on. It starts with your first tap or key.',3600)},900);
 if(pol==='disallowed'||pol==='allowed-muted'){nudge();return}
 try{const sr=8000,n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>[...x].forEach((ch,i)=>v.setUint8(o+i,ch.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  const url=URL.createObjectURL(new Blob([b],{type:'audio/wav'})),a=new Audio(url);a.volume=.01;const done=()=>setTimeout(()=>URL.revokeObjectURL(url),4000);
  const p=a.play();if(p&&p.then)p.then(()=>{a.pause();done();if(TR.on&&!TR.live&&!TR.starting)begin()}).catch(()=>{done();nudge()})}catch(e){nudge()}}
document.addEventListener('visibilitychange',()=>{if(!AU.ctx)return;if(document.hidden)AU.ctx.suspend().catch(()=>{});else if(TR.live)AU.ctx.resume().catch(()=>{})});

/* ---------------- animated tab icon: a hot box that steams ---------------- */
const fav=$('#fav'),fc=document.createElement('canvas');fc.width=fc.height=64;let favT=0;
function favDraw(){const x=fc.getContext('2d');if(!x)return;const tt=performance.now()/1000;x.clearRect(0,0,64,64);
 x.fillStyle='#24100a';x.beginPath();x.roundRect?x.roundRect(0,0,64,64,14):x.rect(0,0,64,64);x.fill();
 x.fillStyle='#ff5b14';x.beginPath();x.roundRect?x.roundRect(12,32,40,24,4):x.rect(12,32,40,24);x.fill();x.fillStyle='#ffc233';x.fillRect(9,26,46,8);
 x.strokeStyle='#fff1e2';x.lineWidth=3.2;x.lineCap='round';
 for(let i=0;i<3;i++){const ph=(tt*1.4+i*.33)%1,y0=22-ph*10,a=Math.sin(Math.PI*ph);x.globalAlpha=a;x.beginPath();const cx=22+i*10;x.moveTo(cx,y0);x.bezierCurveTo(cx-4,y0-4,cx+4,y0-8,cx,y0-12);x.stroke()}
 x.globalAlpha=1;try{fav.setAttribute('href',fc.toDataURL('image/png'))}catch(e){}}
function favSync(){const on=!reduce&&!document.hidden;if(on&&!favT)favT=setInterval(favDraw,180);else if(!on&&favT){clearInterval(favT);favT=0}}
document.addEventListener('visibilitychange',favSync);

/* ---------------- start ---------------- */
rTabs();rChips();rGrid();rCart();rStamps(false);whenSync();bulk();sndUI();favDraw();favSync();onScroll();kvCheck();tryAuto();
window.__bb={S,calc,resolveArea,bulk:()=>BQ,ITM,lineKey};
})();
