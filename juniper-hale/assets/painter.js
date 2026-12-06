/* Juniper Hale · painter.js
   Turns a photograph into the three stages of an oil painting, entirely in WebGL2 (no library):
   1. structure tensor -> smoothed -> flow field (edge tangents and anisotropy)
   2. anisotropic Kuwahara filter (8 sectors, polynomial weights) for flat, directional paint
   3. line-integral convolution along the flow for brush drag and a stroke height map (impasto)
   4. flow-smoothed XDoG for the graphite sketch, a low-resolution Kuwahara for the underpainting
   The heavy passes run once, in strips across several frames so the page never stalls.
   The composite pass runs every frame: canvas weave, brush-stroke reveal masks, raking light. */
(function(){
'use strict';
const VS=`#version 300 es
in vec2 p;out vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const HEAD=`#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform vec2 uTx;`;
const FS={
sobel:HEAD+`uniform sampler2D uSrc;
vec3 s(float x,float y){return texture(uSrc,vUv+vec2(x,y)*uTx).rgb;}
void main(){vec3 gx=(-s(-1.,-1.)-2.*s(-1.,0.)-s(-1.,1.)+s(1.,-1.)+2.*s(1.,0.)+s(1.,1.))/4.;
vec3 gy=(-s(-1.,-1.)-2.*s(0.,-1.)-s(1.,-1.)+s(-1.,1.)+2.*s(0.,1.)+s(1.,1.))/4.;
o=vec4(dot(gx,gx),dot(gy,gy),dot(gx,gy),1.);}`,
blur:HEAD+`uniform sampler2D uSrc;uniform vec2 uDir;uniform float uSigma;
void main(){int K=int(ceil(uSigma*2.5));vec4 a=vec4(0.);float w=0.;
for(int i=-60;i<=60;i++){if(i<-K||i>K)continue;float f=float(i);float g=exp(-f*f/(2.*uSigma*uSigma));a+=texture(uSrc,vUv+uDir*uTx*f)*g;w+=g;}o=a/w;}`,
tfm:HEAD+`uniform sampler2D uSrc;
void main(){vec3 g=texture(uSrc,vUv).xyz;
float l1=.5*(g.y+g.x+sqrt(max(0.,g.y*g.y-2.*g.x*g.y+g.x*g.x+4.*g.z*g.z)));float l2=.5*(g.y+g.x-sqrt(max(0.,g.y*g.y-2.*g.x*g.y+g.x*g.x+4.*g.z*g.z)));
vec2 v=vec2(l1-g.x,-g.z);vec2 t=length(v)>0.?normalize(v):vec2(0.,1.);float phi=-atan(t.y,t.x);float A=(l1+l2>0.)?(l1-l2)/(l1+l2):0.;
o=vec4(t,phi,A);}`,
akf:HEAD+`uniform sampler2D uSrc,uTfm;uniform float uRadius,uHard,uQ;
void main(){vec4 t=texture(uTfm,vUv);float alpha=1.;float A=t.w;
float a=uRadius*clamp((alpha+A)/alpha,.1,2.);float b=uRadius*clamp(alpha/(alpha+A),.1,2.);
float cp=cos(t.z),sp=sin(t.z);mat2 R=mat2(cp,-sp,sp,cp);mat2 S=mat2(.5/a,0.,0.,.5/b);mat2 SR=S*R;
int mx=int(sqrt(a*a*cp*cp+b*b*sp*sp));int my=int(sqrt(a*a*sp*sp+b*b*cp*cp));
float zeta=2./uRadius;float zc=.58;float szc=sin(zc);float eta=(zeta+cos(zc))/(szc*szc);
vec4 m[8];vec3 s[8];for(int k=0;k<8;k++){m[k]=vec4(0.);s[k]=vec3(0.);}
for(int y=-40;y<=40;y++){if(y<-my||y>my)continue;for(int x=-40;x<=40;x++){if(x<-mx||x>mx)continue;
 vec2 v=SR*vec2(float(x),float(y));if(dot(v,v)>.25)continue;
 vec3 c=clamp(texture(uSrc,vUv+vec2(float(x),float(y))*uTx).rgb,0.,1.);
 float w[8];float sum=0.;float z,vxx,vyy;
 vxx=zeta-eta*v.x*v.x;vyy=zeta-eta*v.y*v.y;
 z=max(0.,v.y+vxx);w[0]=z*z;z=max(0.,-v.x+vyy);w[2]=z*z;z=max(0.,-v.y+vxx);w[4]=z*z;z=max(0.,v.x+vyy);w[6]=z*z;
 v=.70710678*vec2(v.x-v.y,v.x+v.y);vxx=zeta-eta*v.x*v.x;vyy=zeta-eta*v.y*v.y;
 z=max(0.,v.y+vxx);w[1]=z*z;z=max(0.,-v.x+vyy);w[3]=z*z;z=max(0.,-v.y+vxx);w[5]=z*z;z=max(0.,v.x+vyy);w[7]=z*z;
 for(int k=0;k<8;k++)sum+=w[k];float g=exp(-3.125*dot(v,v))/max(sum,1e-6);
 for(int k=0;k<8;k++){float wk=w[k]*g;m[k]+=vec4(c*wk,wk);s[k]+=c*c*wk;}}}
vec4 r=vec4(0.);for(int k=0;k<8;k++){if(m[k].w<=0.)continue;vec3 mu=m[k].rgb/m[k].w;vec3 sg=abs(s[k]/m[k].w-mu*mu);float s2=sg.r+sg.g+sg.b;
 float w=1./(1.+pow(uHard*1000.*s2,.5*uQ));r+=vec4(mu*w,w);}
o=vec4(clamp(r.rgb/max(r.w,1e-6),0.,1.),1.);}`,
/* brush drag: smooth the paint along the flow, and integrate grain along it into a stroke height map */
lic:HEAD+`uniform sampler2D uSrc,uTfm,uOrig;uniform float uLen,uGrain;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
void main(){vec2 px=vUv/uTx;vec3 c=texture(uSrc,vUv).rgb;float wc=1.;float h=vn(px/uGrain);float wh=1.;
for(int sg=0;sg<2;sg++){vec2 p=px;vec2 d=texture(uTfm,vUv).xy*(sg==0?1.:-1.);
 for(int i=1;i<=24;i++){if(float(i)>uLen)break;vec2 t=texture(uTfm,p*uTx).xy;if(dot(t,d)<0.)t=-t;d=t;p+=d;
  float k=1.-float(i)/(uLen+1.);if(float(i)<=uLen*.45){c+=texture(uSrc,p*uTx).rgb*k;wc+=k;}h+=vn(p/uGrain)*k;wh+=k;}}
c/=wc;h/=wh;
/* the filter eats small lights; a painter puts them back as bright dabs */
vec3 og=texture(uOrig,vUv).rgb;float dl=dot(og-c,vec3(.299,.587,.114));float hk=smoothstep(.1,.34,dl);c=mix(c,og*1.03,hk);
/* contrast the grain so it reads as bristle ridges */
h=smoothstep(.3,.7,h);o=vec4(c,h);}`,
/* graphite: flow-smoothed difference of Gaussians, plus the tone for hatching */
xdog:HEAD+`uniform sampler2D uA,uB,uTfm;uniform float uTau,uEps,uPhi;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float e(vec2 uv){float d=L(texture(uA,uv).rgb)-uTau*L(texture(uB,uv).rgb);return d>uEps?1.:1.+tanh(clamp(uPhi*(d-uEps),-9.,9.));}
void main(){vec2 px=vUv/uTx;float s=e(vUv);float w=1.;
for(int sg=0;sg<2;sg++){vec2 p=px;vec2 d=texture(uTfm,vUv).xy*(sg==0?1.:-1.);for(int i=1;i<=6;i++){vec2 t=texture(uTfm,p*uTx).xy;if(dot(t,d)<0.)t=-t;d=t;p+=d;float k=exp(-float(i*i)/18.);s+=e(p*uTx)*k;w+=k;}}
o=vec4(clamp(s/w,0.,1.),L(texture(uB,vUv).rgb),0.,1.);}`,
copy:HEAD+`uniform sampler2D uSrc;void main(){o=texture(uSrc,vUv);}`,
/* ---------- the composite, every frame ---------- */
comp:`#version 300 es
precision highp float;in vec2 vUv;out vec4 o;
uniform sampler2D uOil,uTfm,uSk,uUn;uniform vec2 uRes,uWork,uLight;uniform float uP,uT,uDpr,uBump,uFlat,uGrade;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+19.19));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
/* plain-weave canvas: warp and weft threads alternate over and under */
float weave(vec2 p){float per=2.6*uDpr;vec2 j=vec2(vn(p*.045),vn(p*.045+7.))*1.2;vec2 q=(p+j)/per;vec2 ci=floor(q),f=fract(q);
 float over=mod(ci.x+ci.y,2.);float wa=sin(f.x*3.14159),we=sin(f.y*3.14159);float th=.82+.18*h21(ci);return mix(wa*(.65+.35*we),we*(.65+.35*wa),over)*th;}
/* one stage of brushwork: strokes laid along a direction, each appearing at its own moment and dragged out along its length */
float strokes(vec2 wp,float q,float cell,float len,float wid,float seed,int mode,vec2 foc){
 if(q<=0.)return 0.;if(q>=1.)return 1.;
 vec2 g=wp/cell;vec2 gi=floor(g);float m=0.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 c=gi+vec2(float(i),float(j));
  for(int k=0;k<2;k++){vec2 r=h22(c+seed+float(k)*17.3);vec2 ctr=(c+r)*cell;
   vec2 d;if(mode==1){d=texture(uTfm,ctr/uWork).xy;}else if(mode==2){float a=-.5+(h21(c+seed*1.7+float(k))-.5)*.9;d=vec2(cos(a),sin(a));}else{float a=.75+(h21(c+seed+float(k)*3.1)-.5)*.5;d=vec2(cos(a),sin(a));}
   d=normalize(d+1e-5);vec2 n=vec2(-d.y,d.x);vec2 rel=wp-ctr;float u=dot(rel,d),v=dot(rel,n);
   float L=len*cell*(.7+.6*h21(c+seed+float(k)*5.3)),W=wid*cell*(.75+.5*h21(c+seed+float(k)*9.1));
   float ord;vec2 cu=ctr/uWork;
   if(mode==1){ord=.62*clamp(1.-length((cu-foc)*vec2(1.,.8))*1.7,0.,1.)+.38*h21(c+seed+float(k)*2.7);}
   else if(mode==2){ord=.55*h21(c+seed+float(k)*2.7)+.45*(1.-cu.y);}
   else{ord=.7*(1.-cu.y)+.3*h21(c+seed+float(k)*2.7);}
   float st=ord*.78,lf=clamp((q-st)/.2,0.,1.);if(lf<=0.)continue;
   float uu=(u+L*.5)/L;if(uu<0.||uu>lf)continue;
   float taper=.55+.45*sin(3.14159*clamp(uu,0.,1.));float hw=W*.5*taper;
   float bris=vn(vec2(v/W*9.+seed,c.x*3.1+float(k)));float dry=smoothstep(.55,1.,uu)*.7;
   float a=smoothstep(hw,hw*.6,abs(v))*smoothstep(dry*.9,dry*.9+.25,bris+.15);
   a*=smoothstep(0.,.04,uu)*smoothstep(lf,lf-.03,uu);m=max(m,a);}}
 return max(m,smoothstep(.86,1.,q));}
void main(){vec2 uv=vUv;vec2 dp=uv*uRes;vec2 wp=uv*uWork;
 float q1=clamp(uP/.27,0.,1.),q2=clamp((uP-.3)/.27,0.,1.),q3=clamp((uP-.6)/.33,0.,1.);
 vec2 foc=vec2(.5,.5);
 float wv=weave(dp);
 vec3 gesso=vec3(.93,.905,.86);
 /* sketch */
 vec4 oil0=texture(uOil,uv);if(any(isnan(oil0))||any(isinf(oil0)))oil0=vec4(gesso,0.);vec4 sk=texture(uSk,uv);if(any(isnan(sk))||any(isinf(sk)))sk=vec4(.97,lum(oil0.rgb),0.,1.);sk=clamp(sk,0.,1.);float tone=smoothstep(.0,.42,sk.g);
 float hd=.5+.5*sin(dot(dp,vec2(.7071,.7071))*6.2832/(4.2*uDpr)+vn(dp*.05)*2.);float hd2=.5+.5*sin(dot(dp,vec2(-.7071,.7071))*6.2832/(5.*uDpr)+vn(dp*.05+3.)*2.);
 float hatch=smoothstep(.8,.97,hd)*smoothstep(.45,.08,tone)*.8+smoothstep(.84,.97,hd2)*smoothstep(.18,.0,tone)*.6;
 float smudge=pow(1.-tone,2.6)*.2;
 float m1=q1>=1.?1.:strokes(wp,q1,uWork.x/30.,3.4,1.3,3.,0,foc);
 float graph=clamp((1.-sk.r)*.72+hatch*.3+smudge,0.,1.)*m1;
 vec3 paper=gesso*(.93+.07*wv);vec3 col=paper*(1.-graph*vec3(.78,.77,.72));if(any(isnan(col)))col=paper;vec3 safe=col;
 /* underpainting: a burnt sienna imprimatura, thin colour blocks, the drawing still showing through */
 float m2=q2<=0.?0.:q2>=1.?1.:strokes(wp,clamp((q2-.12)/.88,0.,1.),uWork.x/12.,2.6,1.05,11.,2,foc);
 /* first a toned ground glazed over the whole drawing, then the colour blocks */
 if(isnan(m2))m2=0.;float wash=smoothstep(0.,.3,q2)*(1.-m2);col=mix(col,col*vec3(.84,.6,.44),wash*.9);if(any(isnan(col)))col=safe;safe=col;
 vec3 un=texture(uUn,uv).rgb;if(any(isnan(un))||any(isinf(un)))un=oil0.rgb;float ul=lum(un);vec3 imp=vec3(.6,.33,.19);
 vec3 unc=mix(imp*(.5+1.25*ul),un*1.3,.55);unc=mix(unc,imp*1.2,.12);
 vec3 thin=unc*(.86+.14*wv)*(1.-(1.-sk.r)*.35);
 col=mix(col,thin,m2*.94);if(any(isnan(col)))col=safe;safe=col;
 /* oil */
 float m3=q3<=0.?0.:q3>=1.?1.:strokes(wp,q3,uWork.x/34.,2.9,.95,23.,1,foc);
 vec4 oil=oil0;vec3 oc=oil.rgb;float ol=lum(oc);oc=mix(vec3(ol),oc,1.16);oc=pow(oc,vec3(.96,.98,1.04));
 if(isnan(m3))m3=0.;col=mix(col,oc,m3);if(any(isnan(col)))col=safe;safe=col;
 /* raking light over the paint: ridges from the brush drag and the stroke edges, weave through thin paint */
 float H=wv*(1.-m3*.88)*.45+m3*(oil.a*.75+.2);
 float bump=uBump*uDpr;vec3 n=normalize(vec3(-dFdx(H)*bump,-dFdy(H)*bump,1.));
 vec3 Ld=normalize(vec3(uLight,.9));float dif=clamp(dot(n,Ld),0.,1.);float flat_=Ld.z;
 col*=mix(1.,.8+.2*dif/flat_+.0,1.-uFlat);
 if(any(isnan(col)))col=safe;vec3 hv=normalize(Ld+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),40.)*.14*m3*(1.-uFlat);col+=sp*vec3(1.,.95,.86);
 col=mix(col,col*vec3(1.03,1.,.95),uGrade);
 if(any(isnan(col))||any(isinf(col)))col=safe;o=vec4(clamp(col,0.,1.),1.);}`
};
function JHPaint(canvas,opts){
 opts=opts||{};
 let gl=null;try{gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:!!opts.preserve,powerPreference:opts.power||'high-performance'})}catch(e){}
 if(!gl)throw new Error('no webgl2');
 const fb16=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
 const IF=fb16?gl.RGBA16F:gl.RGBA8,TY=fb16?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
 const dbg=gl.getExtension('WEBGL_debug_renderer_info');const rend=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):'';
 const soft=/swiftshader|llvmpipe|software/i.test(rend);
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const vs=sh(gl.VERTEX_SHADER,VS);const P={};
 for(const k in FS){const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS[k]));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));const U={};const n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(pr,i);U[a.name]=gl.getUniformLocation(pr,a.name)}P[k]={pr,U}}
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tex=(w,h,data)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(data){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)}else gl.texImage2D(gl.TEXTURE_2D,0,IF,w,h,0,gl.RGBA,TY,null);return{t,w,h}};
 const rt=(w,h)=>{const T=tex(w,h);T.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.t,0);return T};
 function run(name,target,u,strip){const p=P[name];gl.useProgram(p.pr);let unit=0;
  for(const k in u){const l=p.U[k];if(l==null)continue;const v=u[k];
   if(v&&v.t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,v.t);gl.uniform1i(l,unit++)}else if(Array.isArray(v))gl.uniform2f(l,v[0],v[1]);else gl.uniform1f(l,v)}
  if(target){gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);gl.viewport(0,0,target.w,target.h);if(p.U.uTx)gl.uniform2f(p.U.uTx,1/target.w,1/target.h)}
  else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)}
  if(strip){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,strip[0],target.w,strip[1])}gl.drawArrays(gl.TRIANGLES,0,3);if(strip)gl.disable(gl.SCISSOR_TEST)}
 const S={ready:false,soft,rend,W:0,H:0};
 const nextFrame=()=>new Promise(r=>(opts.raf||requestAnimationFrame)(()=>r()));
 /* process an image. Resolves when all textures are built. onProgress(0..1) */
 S.load=async function(img,o){o=o||{};let W=o.w||800;if(soft&&!o.keepRes)W=Math.min(W,o.softW||520);
  const H=Math.round(W*(img.naturalHeight||img.height)/(img.naturalWidth||img.width));S.W=W;S.H=H;
  const k=W/800;const src0=tex(0,0,img);
  /* resample the photo to the working size first, so every pass works in the same pixel grid */
  const src=rt(W,H);run('copy',src,{uSrc:src0});
  const a=rt(W,H),b=rt(W,H),tf=rt(W,H);
  run('sobel',a,{uSrc:src});run('blur',b,{uSrc:a,uDir:[1,0],uSigma:2.2*k+.6});run('blur',a,{uSrc:b,uDir:[0,1],uSigma:2.2*k+.6});run('tfm',tf,{uSrc:a});
  const ak=rt(W,H),R=(o.radius||6.2)*k,strip=soft?Math.max(24,Math.round(H/10)):Math.max(48,Math.round(H/14));
  for(let y=0;y<H;y+=strip){run('akf',ak,{uSrc:src,uTfm:tf,uRadius:R,uHard:o.hard||8,uQ:o.q||8},[y,strip]);gl.flush();o.onProgress&&o.onProgress(.1+.6*y/H);await nextFrame()}
  /* a second, smaller pass flattens the paint further, like a loaded brush */
  const ak2=rt(W,H);for(let y=0;y<H;y+=strip*2){run('akf',ak2,{uSrc:ak,uTfm:tf,uRadius:Math.max(2,R*.45),uHard:o.hard||8,uQ:o.q||8},[y,strip*2]);gl.flush();await nextFrame()}
  const g1=rt(W,H),g2=rt(W,H);run('blur',a,{uSrc:src,uDir:[1,0],uSigma:.85*k+.35});run('blur',g1,{uSrc:a,uDir:[0,1],uSigma:.85*k+.35});
  const oil=rt(W,H);run('lic',oil,{uSrc:ak2,uTfm:tf,uOrig:g1,uLen:Math.round(12*k+4),uGrain:2.2*k+.9});o.onProgress&&o.onProgress(.8);await nextFrame();
  /* sketch */
  run('blur',a,{uSrc:src,uDir:[1,0],uSigma:1.6*(.85*k+.35)});run('blur',g2,{uSrc:a,uDir:[0,1],uSigma:1.6*(.85*k+.35)});
  const sk=rt(W,H);run('xdog',sk,{uA:g1,uB:g2,uTfm:tf,uTau:.985,uEps:-.004,uPhi:120});o.onProgress&&o.onProgress(.9);await nextFrame();
  /* underpainting: a quarter-size Kuwahara, then softened */
  const w4=Math.max(64,Math.round(W/4)),h4=Math.round(w4*H/W);const s4=rt(w4,h4),t4=rt(w4,h4),u4=rt(w4,h4),v4=rt(w4,h4);
  run('blur',b,{uSrc:src,uDir:[1,0],uSigma:1.6});run('blur',a,{uSrc:b,uDir:[0,1],uSigma:1.6});run('copy',s4,{uSrc:a});run('sobel',t4,{uSrc:s4});run('blur',u4,{uSrc:t4,uDir:[1,0],uSigma:2});run('blur',t4,{uSrc:u4,uDir:[0,1],uSigma:2});run('tfm',v4,{uSrc:t4});
  run('akf',u4,{uSrc:s4,uTfm:v4,uRadius:5,uHard:6,uQ:6});run('blur',t4,{uSrc:u4,uDir:[1,0],uSigma:1.2});run('blur',u4,{uSrc:t4,uDir:[0,1],uSigma:1.2});
  S.tx={oil,tf,sk,un:u4};[a,b,g1,g2,ak,ak2,s4,t4,v4,src].forEach(T=>{gl.deleteTexture(T.t);gl.deleteFramebuffer(T.f)});gl.deleteTexture(src0.t);
  S.ready=true;o.onProgress&&o.onProgress(1);return S};
 /* draw the painting at progress p (0 sketch .. 1 finished oil) */
 S.draw=function(u){if(!S.ready)return;u=u||{};
  run('comp',null,{uOil:S.tx.oil,uTfm:S.tx.tf,uSk:S.tx.sk,uUn:S.tx.un,uRes:[canvas.width,canvas.height],uWork:[S.W,S.H],uLight:u.light||[-.55,.45],uP:u.p==null?1:u.p,uT:u.t||0,uDpr:u.dpr||1,uBump:u.bump==null?1.5:u.bump,uFlat:u.flat||0,uGrade:u.grade==null?1:u.grade})};
 S.gl=gl;S.lost=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();S.lost=true;S.ready=false});
 return S}
window.JHPaint=JHPaint;
})();
