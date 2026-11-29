// Ivory Dental: high-quality 3D (SDF-sculpted teeth, hologram shader, spring physics)
import {THREE,base,shadowDisc,onVisible,reduce} from '../_lib/fg3d.js';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';

/* ---------- SDF toolkit ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
const rbox=(x,y,z,bx,by,bz,r)=>{const qx=Math.abs(x)-bx+r,qy=Math.abs(y)-by+r,qz=Math.abs(z)-bz+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r};
const ell=(x,y,z,rx,ry,rz)=>{const k0=Math.hypot(x/rx,y/ry,z/rz),k1=Math.hypot(x/(rx*rx),y/(ry*ry),z/(rz*rz));return k1?k0*(k0-1)/k1:-Math.min(rx,ry,rz)};
function rcone(px,py,pz,ax,ay,az,bx,by,bz,r1,r2){const bax=bx-ax,bay=by-ay,baz=bz-az,l2=bax*bax+bay*bay+baz*baz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
 const pax=px-ax,pay=py-ay,paz=pz-az,y=pax*bax+pay*bay+paz*baz,z=y-l2;const cx=pax*l2-bax*y,cy=pay*l2-bay*y,cz=paz*l2-baz*y;const x2=cx*cx+cy*cy+cz*cz,y2=y*y*l2,z2=z*z*l2;
 const k=Math.sign(rr)*rr*rr*x2;if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return(Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
const cap=(px,py,pz,ax,ay,az,bx,by,bz,r)=>rcone(px,py,pz,ax,ay,az,bx,by,bz,r,r);

function molar(x,y,z){
 if(Math.abs(x)>.72||Math.abs(z)>.6||y>.85||y<-1.05)return .2;
 let d=smin(rbox(x,y-.36,z,.44,.2,.38,.25),ell(x,y-.37,z,.5,.27,.44),.12);
 const C=[[.22,.19,.21],[-.22,.19,.2],[.23,-.19,.19],[-.22,-.19,.18],[0,.3,.13]];
 for(const [cx,cz,r] of C)d=smin(d,ell(x-cx,y-.5,z-cz,r,r*.78,r*.92),.11);
 d=smax(d,-ell(x,y-.67,z,.19,.1,.13),.08);
 d=smax(d,-cap(x,y,z,-.34,.63,0,.34,.63,0,.032),.05);
 d=smax(d,-cap(x,y,z,0,.63,-.3,0,.63,.3,.03),.05);
 d=smin(d,rbox(x,y-.04,z,.38,.2,.33,.17),.3);
 const zz=z*1.22;
 for(const s of [1,-1]){
  const r=smin(rcone(x,y,zz,s*.19,.02,0,s*.31,-.5,0,.2,.13),rcone(x,y,zz,s*.31,-.5,0,s*.23,-.97,.02,.13,.035),.12);
  d=smin(d,r,.15)}
 return d}
function pulpSdf(x,y,z){
 let d=rbox(x,y-.2,z,.21,.1,.17,.08);
 for(const [cx,cz] of [[.14,.11],[-.14,.11],[.14,-.11],[-.14,-.11]])d=smin(d,ell(x-cx,y-.33,z-cz,.06,.09,.06),.05);
 const zz=z*1.25;for(const s of [1,-1])d=smin(d,smin(rcone(x,y,zz,s*.13,.12,0,s*.28,-.5,0,.065,.04),rcone(x,y,zz,s*.28,-.5,0,s*.22,-.93,.02,.04,.012),.06),.07);
 return d}
function gumSdf(x,y,z){
 let d=rbox(x,y+.52,z,1.62,.6,.88,.42);
 for(const px of [-.6,.6])d=smin(d,ell(x-px,y-.02,z,.26,.22,.86),.22);
 for(const px of [-1.2,0,1.2])d=smax(d,-ell(x-px,y-.12,z,.4,.16,.42),.12);
 return d}

function sdfGeometry(fn,res,ext,{color}={}){
 const mc=new MarchingCubes(res,new THREE.MeshBasicMaterial(),false,false,260000);mc.isolation=0;
 const n=res,h=n/2,F=mc.field;
 for(let k=0;k<n;k++){const z=(k-h)/h*ext[2];for(let j=0;j<n;j++){const y=(j-h)/h*ext[1];const o=k*n*n+j*n;for(let i=0;i<n;i++)F[o+i]=-fn((i-h)/h*ext[0],y,z)}}
 mc.update();const cnt=mc.count;
 const P=mc.geometry.attributes.position.array.slice(0,cnt*3),N=mc.geometry.attributes.normal.array.slice(0,cnt*3);
 const col=color?new Float32Array(cnt*3):null;
 for(let i=0;i<cnt;i++){const a=i*3;P[a]*=ext[0];P[a+1]*=ext[1];P[a+2]*=ext[2];let nx=N[a]/ext[0],ny=N[a+1]/ext[1],nz=N[a+2]/ext[2];const l=Math.hypot(nx,ny,nz)||1;N[a]=nx/l;N[a+1]=ny/l;N[a+2]=nz/l;
  if(col){const c=color(P[a],P[a+1],P[a+2]);col[a]=c[0];col[a+1]=c[1];col[a+2]=c[2]}}
 mc.geometry.dispose();
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(col)g.setAttribute('color',new THREE.BufferAttribute(col,3));
 g.computeBoundingSphere();return g}

const mobile=innerWidth<760;
const toothColor=(x,y)=>{const t=Math.min(1,Math.max(0,(.12-y)/.5));const s=t*t*(3-2*t);return[1-.03*s,1-.08*s,1-.2*s]};
const toothGeo=sdfGeometry(molar,mobile?88:118,[.76,1.08,.64],{color:toothColor});

/* ---------- motion helpers ---------- */
class Spring{constructor(v=0,k=90,c=17){this.v=v;this.t=v;this.vel=0;this.k=k;this.c=c}
 step(dt){const n=Math.ceil(dt/.008);const h=dt/n;for(let i=0;i<n;i++){const a=this.k*(this.t-this.v)-this.c*this.vel;this.vel+=a*h;this.v+=this.vel*h}return this.v}}
function dragRot(el){const st={vy:0,dx:0,dy:0,down:false,lx:0,ly:0,touched:false};
 el.addEventListener('pointerdown',e=>{st.down=true;st.lx=e.clientX;st.ly=e.clientY;st.touched=true;el.style.cursor='grabbing'});
 addEventListener('pointerup',()=>{st.down=false;el.style.cursor=''});
 addEventListener('pointermove',e=>{if(!st.down)return;const dx=e.clientX-st.lx,dy=e.clientY-st.ly;st.lx=e.clientX;st.ly=e.clientY;st.vy=dx*.01;st.dx+=dx*.01;st.dy=Math.max(-.5,Math.min(.5,st.dy+dy*.006))});
 return st}
function loop(el,fn){const vis=onVisible(el);let last=performance.now(),T=0;(function f(now){requestAnimationFrame(f);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(!vis.v)return;T+=dt;fn(dt,T)})(last)}
const mouse={x:0,y:0};addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth-.5;mouse.y=e.clientY/innerHeight-.5});

/* ================= HERO ================= */
{const cv=document.getElementById('hero3d');const H=base(cv,{fov:30,cam:[0,.15,6.4],look:[0,-.05,0],env:1.15,exposure:1.08});
 const tl=new THREE.DirectionalLight(0x9fe9ff,1.3);tl.position.set(-4,2,-3);H.s.add(tl);
 const front=new THREE.DirectionalLight(0xffffff,.6);front.position.set(0,0,6);H.s.add(front);
 const root=new THREE.Group(),g=new THREE.Group();root.add(g);H.s.add(root);
 const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,roughness:.2,clearcoat:1,clearcoatRoughness:.07,sheen:.35,sheenRoughness:.4,sheenColor:new THREE.Color(0xe9fbff),specularIntensity:.8});
 const tooth=new THREE.Mesh(toothGeo,mat);tooth.scale.setScalar(1.38);tooth.position.y=.12;g.add(tooth);
 const sh=shadowDisc(3,.32);sh.position.y=-1.95;H.s.add(sh);
 // orbit rings
 const ringM=a=>new THREE.MeshBasicMaterial({color:0x1FA59A,transparent:true,opacity:a,depthWrite:false});
 const rings=[[1.55,.55],[1.85,.25],[2.2,.12]].map(([r,a],i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.0055,8,220),ringM(a));m.rotation.x=Math.PI/2+.28;m.rotation.y=i*.12;root.add(m);return m});
 // orbiting beads on ring 1
 const beads=[0,2.1,4.2].map(a=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),new THREE.MeshBasicMaterial({color:0x1FA59A}));b.userData.a=a;rings[0].add(b);return b});
 // soft sparkles
 const N=70,pg=new THREE.BufferGeometry(),pp=new Float32Array(N*3),seed=[];for(let i=0;i<N;i++){seed.push([Math.random()*6.28,1.4+Math.random()*1.6,(Math.random()-.5)*3.2,.05+Math.random()*.2])}
 pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
 const spr=new THREE.Points(pg,new THREE.PointsMaterial({color:0x7fd8e8,size:.045,transparent:true,opacity:.75,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t})()}));H.s.add(spr);
 const drag=dragRot(cv);
 const S={y:new Spring(reduce?0:2.6,38,9.5),s:new Spring(reduce?1:.55,38,10),ry:new Spring(reduce?-.5:-3.4,26,9),rx:new Spring(.15,70,14),rz:new Spring(0,70,14),ring:new Spring(reduce?1:0,22,8)};
 S.y.t=0;S.s.t=1;S.ry.t=-.55;S.ring.t=1;
 const hero=document.querySelector('.hero');let spin=0;
 loop(cv,(dt,t)=>{
  const p=Math.min(1,Math.max(0,scrollY/hero.offsetHeight));
  spin+=dt*(reduce?0:.32)+drag.vy;drag.vy*=Math.pow(.02,dt);
  S.ry.t=-.55+spin+p*2.2;S.rx.t=.15+mouse.y*.35+drag.dy-p*.25;S.rz.t=-mouse.x*.18;
  S.y.t=-p*.6;S.s.t=1-p*.18;if(!drag.down)drag.dy*=Math.pow(.15,dt);
  for(const k in S)S[k].step(dt);
  g.position.y=S.y.v+Math.sin(t*1.2)*.07;g.rotation.set(S.rx.v,S.ry.v,S.rz.v);g.scale.setScalar(S.s.v);
  root.position.x=mouse.x*.15;
  rings.forEach((r,i)=>{r.scale.setScalar(.6+.4*S.ring.v+i*0);r.material.opacity=[.55,.25,.12][i]*Math.min(1,S.ring.v);r.rotation.z=t*(i%2?-.12:.18)});
  beads.forEach(b=>{const a=b.userData.a+t*.6;b.position.set(Math.cos(a)*1.55,Math.sin(a)*1.55,0)});
  sh.scale.setScalar((1.15-g.position.y*.25)*S.s.v);sh.material.opacity=Math.max(0,1-g.position.y*.5);
  for(let i=0;i<N;i++){const [a,r,y0,sp]=seed[i];const aa=a+t*sp;pp[i*3]=Math.cos(aa)*r;pp[i*3+1]=y0+Math.sin(t*.7+a)*.18;pp[i*3+2]=Math.sin(aa)*r}pg.attributes.position.needsUpdate=true;
  H.r.render(H.s,H.c)})}

/* ================= HOLOGRAM ================= */
const holoMat=(color,lines=1)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
 uniforms:{uC:{value:new THREE.Color(color)},uT:{value:0},uScan:{value:0},uA:{value:1},uL:{value:lines},uRoot:{value:0}},
 vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform vec3 uC;uniform float uT,uScan,uA,uL,uRoot;varying vec3 vN,vV,vP;
 void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
  float ln=smoothstep(.86,1.,abs(sin(vP.y*62.)))*uL;
  float sc=exp(-pow((vP.y-uScan)*16.,2.));
  float rt=uRoot*smoothstep(.05,-.15,vP.y);
  vec3 c=uC*(f*1.7+ln*.28+sc*1.3+.05)+vec3(.8,.95,1.)*sc*.35+vec3(.7,.6,1.)*rt*(f*1.6+.25);
  gl_FragColor=vec4(c,clamp((f*.95+ln*.22+sc*.7+.035+rt*.4)*uA,0.,1.));}`});
{const cv=document.getElementById('holo3d');const H=base(cv,{fov:30,cam:[0,.25,6.6],look:[0,-.1,0],env:0,exposure:1});H.s.environment=null;
 const g=new THREE.Group();H.s.add(g);
 const pulpGeo=sdfGeometry(pulpSdf,mobile?56:72,[.5,1.08,.36]);
 const SC=1.55;
 const enamel=new THREE.Mesh(toothGeo,holoMat(0x7FE3FF,1));const dentin=new THREE.Mesh(toothGeo,holoMat(0xFFC872,.5));const pulp=new THREE.Mesh(pulpGeo,holoMat(0xFF5F8A,.6));
 [enamel,dentin,pulp].forEach(m=>{m.scale.setScalar(SC);g.add(m)});dentin.scale.setScalar(SC*.84);dentin.position.y=-.02;
 // vertex sparkle points
 const pos=toothGeo.attributes.position.array,step=mobile?18:9,pts=[];for(let i=0;i<pos.length/3;i+=step)pts.push(pos[i*3],pos[i*3+1],pos[i*3+2]);
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 const dots=new THREE.Points(pg,new THREE.PointsMaterial({color:0xbff3ff,size:.012,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));dots.scale.setScalar(SC);g.add(dots);
 // scan plane
 const scanM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0}},
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vU;void main(){float r=length(vU-.5)*2.;float ring=smoothstep(.03,0.,abs(r-.96))+smoothstep(.02,0.,abs(r-.7))*.4;float fill=(1.-r)*.12;float grid=(step(.97,fract(vU.x*24.))+step(.97,fract(vU.y*24.)))*.12*(1.-r);float a=(ring+fill+grid)*step(r,1.);gl_FragColor=vec4(vec3(.5,.9,1.)*a,a);}`});
 const scan=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),scanM);scan.rotation.x=-Math.PI/2;H.s.add(scan);
 // floor: concentric rings + light beam
 const floor=new THREE.Group();floor.position.y=-1.85;H.s.add(floor);
 [1.1,1.5,1.95,2.5].forEach((r,i)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+(i==1?.035:.012),160,1,0,i==1?Math.PI*1.4:Math.PI*2),new THREE.MeshBasicMaterial({color:0x7FE3FF,transparent:true,opacity:[.5,.7,.25,.12][i],side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;floor.add(m)});
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.25,3.6,64,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vU;void main(){float a=pow(1.-vU.y,2.)*.16;gl_FragColor=vec4(vec3(.45,.85,1.)*a,a);}`}));beam.position.y=1.8;floor.add(beam);
 // rising data particles
 const RN=90,rp=new Float32Array(RN*3),rs=[];for(let i=0;i<RN;i++)rs.push([Math.random()*6.28,.3+Math.random()*1.2,Math.random(),.08+Math.random()*.15]);
 const rgeo=new THREE.BufferGeometry();rgeo.setAttribute('position',new THREE.BufferAttribute(rp,3));H.s.add(new THREE.Points(rgeo,new THREE.PointsMaterial({color:0x7FE3FF,size:.025,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending})));
 const names=['Enamel','Dentin','Pulp & nerve','Roots'];let layer=0;
 const A=[0,1,2,3].map(i=>new Spring(i==0?1:.25,60,15)),E=new Spring(0,50,12);
 document.getElementById('layers').addEventListener('click',e=>{const b=e.target.closest('.layer');if(!b)return;layer=+b.dataset.l;document.querySelectorAll('.layer').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('layername').textContent=names[layer];});
 const drag=dragRot(cv);let spin=.4;const RX=new Spring(.1,60,13);
 const g1=document.getElementById('g1'),pct=document.getElementById('scanpct'),bar=document.getElementById('scanbar');let scanP=0;
 loop(cv,(dt,t)=>{
  A.forEach((s,i)=>{s.t=layer===0?(i==0?1:i==3?0:.3):(i===layer?1:i==0?.22:.12);s.step(dt)});E.t=(layer==1||layer==2)?1:0;E.step(dt);
  spin+=dt*(reduce?0:.28)+drag.vy;drag.vy*=Math.pow(.02,dt);RX.t=.1+drag.dy+mouse.y*.15;RX.step(dt);if(!drag.down)drag.dy*=Math.pow(.15,dt);
  g.rotation.set(RX.v,spin,0);g.position.y=Math.sin(t*.9)*.05;
  const sy=-1.05+((t*.32)%1)*1.95;
  [enamel,dentin,pulp].forEach(m=>{m.material.uniforms.uT.value=t;m.material.uniforms.uScan.value=sy});
  enamel.material.uniforms.uA.value=.25+.75*A[0].v+.0;enamel.scale.setScalar(SC*(1+.07*E.v));
  enamel.material.uniforms.uRoot.value=A[3].v;
  dentin.material.uniforms.uA.value=A[1].v*.9;pulp.material.uniforms.uA.value=.15+A[2].v*1.1;
  dots.material.opacity=.15+.45*A[0].v;dots.scale.setScalar(SC*(1+.07*E.v));
  scan.position.y=sy*SC+g.position.y;const w=Math.max(.15,1-Math.pow(Math.abs(sy-.1)/1.15,2.2));scan.scale.setScalar(.55+.6*w);scanM.uniforms.uT.value=t;
  floor.children.forEach((r,i)=>{if(r.geometry.type==='RingGeometry')r.rotation.z=t*(i%2?.25:-.15)});
  for(let i=0;i<RN;i++){const [a,r,o,sp]=rs[i];const k=(o+t*sp)%1;rp[i*3]=Math.cos(a+t*.1)*r*1.3;rp[i*3+1]=-1.85+k*3.6;rp[i*3+2]=Math.sin(a+t*.1)*r*1.3}rgeo.attributes.position.needsUpdate=true;
  scanP=Math.min(100,scanP+dt*22);g1.setAttribute('stroke-dashoffset',264*(1-scanP/100));pct.textContent=Math.round(scanP)+'%';bar.style.width=scanP+'%';if(scanP>=100&&((t*10)|0)%30==0)scanP=0;
  H.r.render(H.s,H.c)})}

/* ================= IMPLANT ================= */
{const cv=document.getElementById('imp3d');const H=base(cv,{fov:30,cam:[2.1,1.5,6],look:[0,.1,0],env:1.1,exposure:1.05});
 const g=new THREE.Group();H.s.add(g);
 const gumGeo=sdfGeometry(gumSdf,mobile?84:110,[2.1,1.05,1.3]);
 const gum=new THREE.Mesh(gumGeo,new THREE.MeshPhysicalMaterial({color:0xE88D99,roughness:.38,clearcoat:.8,clearcoatRoughness:.25,sheen:.8,sheenColor:new THREE.Color(0xffd0d6),sheenRoughness:.5,transparent:true,opacity:.9}));gum.position.y=-.1;gum.renderOrder=2;g.add(gum);
 const toothM=new THREE.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,roughness:.2,clearcoat:1,clearcoatRoughness:.07,sheen:.3,sheenColor:new THREE.Color(0xe9fbff)});
 [-1.2,1.2].forEach(x=>{const n=new THREE.Mesh(toothGeo,toothM);n.scale.setScalar(.92);n.position.set(x,.3,0);n.rotation.y=x>0?.25:-.25;g.add(n)});
 const ti=new THREE.MeshPhysicalMaterial({color:0xc3cbd2,metalness:1,roughness:.22,clearcoat:.5,clearcoatRoughness:.2});
 const post=new THREE.Group();post.add(new THREE.Mesh(new THREE.CylinderGeometry(.2,.13,1.25,48),ti));
 const thr=[];for(let i=0;i<=320;i++){const t=i/320,a=t*Math.PI*2*10,r=.215-.075*t;thr.push(new THREE.Vector3(Math.cos(a)*r,.55-1.15*t,Math.sin(a)*r))}
 post.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thr),900,.036,10),ti));
 const collar=new THREE.Mesh(new THREE.CylinderGeometry(.25,.22,.14,48),ti);collar.position.y=.66;post.add(collar);post.scale.setScalar(.78);g.add(post);
 const abut=new THREE.Group();const ab1=new THREE.Mesh(new THREE.CylinderGeometry(.15,.24,.42,48),new THREE.MeshPhysicalMaterial({color:0xdcc79a,metalness:1,roughness:.2,clearcoat:.6}));abut.add(ab1);const ab2=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.3,24),ti);ab2.position.y=-.3;abut.add(ab2);g.add(abut);
 const crown=new THREE.Mesh(toothGeo,new THREE.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,roughness:.16,clearcoat:1,clearcoatRoughness:.05,sheen:.3,clippingPlanes:[new THREE.Plane(new THREE.Vector3(0,1,0),-.02)]}));
 H.r.localClippingEnabled=true;crown.scale.setScalar(.92);g.add(crown);
 // click pulse
 const pulse=new THREE.Mesh(new THREE.RingGeometry(.3,.33,64),new THREE.MeshBasicMaterial({color:0x1FA59A,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));pulse.rotation.x=-Math.PI/2;g.add(pulse);let pulseT=9;
 const sl=document.getElementById('assemble'),note=document.getElementById('stepnote'),st=[...document.querySelectorAll('.steps span')];
 const NOTES=[['1 · The post','A small titanium post is placed in the jaw. Over a few weeks the bone heals around it, like a new root.'],['2 · The abutment','A connector clicks onto the post, rising just above the gum line to hold the new tooth.'],['3 · The crown','A custom crown, colour-matched to your smile, is fixed on top.'],['✓ Done','A permanent tooth that looks, feels and bites like your own. Smile away.']];
 let lastK=-1;function setNote(v){const k=v<.3?0:v<.6?1:v<.92?2:3;if(k!==lastK){note.classList.remove('swap');void note.offsetWidth;note.classList.add('swap');note.innerHTML=`<b>${NOTES[k][0]}</b>${NOTES[k][1]}`;st.forEach((s,i)=>s.classList.toggle('on',i===k));lastK=k}}
 const P=new Spring(0,40,12.6);let auto=true,autoT=-1;
 sl.addEventListener('input',()=>{auto=false;P.t=sl.value/100;setNote(P.t)});setNote(0);
 new IntersectionObserver(e=>{if(e[0].isIntersecting&&auto&&autoT<0)autoT=0},{threshold:.45}).observe(cv);
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const eo=x=>1-Math.pow(1-x,3);
 const drag=dragRot(cv);let rot=-.35,prev=[0,0,0];
 loop(cv,(dt,t)=>{
  if(auto&&autoT>=0){autoT+=dt;const k=Math.min(1,autoT/5.5);P.t=k;sl.value=k*100;setNote(k);if(k>=1)auto=false}
  P.step(dt);const v=Math.max(0,Math.min(1.05,P.v));
  const a=eo(sm(0,.3,v)),b=eo(sm(.32,.6,v)),c=eo(sm(.62,.92,v));
  post.position.y=-.57+2.6*(1-a);post.rotation.y=(1-a)*14;
  abut.position.y=.19+1.9*(1-b);abut.visible=b>.002;abut.rotation.y=(1-b)*3;
  crown.position.y=.21+2.1*(1-c);crown.visible=c>.002;crown.rotation.y=(1-c)*1.6;crown.rotation.z=(1-c)*.15;
  gum.material.opacity=.55+.4*c;
  const cur=[a>.995?1:0,b>.995?1:0,c>.995?1:0];cur.forEach((x,i)=>{if(x&&!prev[i]){pulseT=0;pulse.position.y=[.02,.02,.05][i]}});prev=cur;
  pulseT+=dt;const pk=Math.min(1,pulseT/.9);pulse.scale.setScalar(1+pk*3.2);pulse.material.opacity=(1-pk)*.8;
  rot+=drag.vy;drag.vy*=Math.pow(.02,dt);g.rotation.y=rot+Math.sin(t*.4)*.12;g.rotation.x=drag.dy*.5;if(!drag.down)drag.dy*=Math.pow(.15,dt);
  H.r.render(H.s,H.c)})}
