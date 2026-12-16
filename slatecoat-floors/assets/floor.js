/* Slatecoat floor renderer: WebGL2, one full-screen triangle, re-rendered on demand */
function makeFloor(cv,photo,maskImg){
 const gl=cv.getContext('webgl2',{antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const IW=1600,IH=1067;
 const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
 const FS=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D uPh,uMk,uHz;uniform vec2 uRes,uImg,uPtr;
uniform int uMode;uniform vec3 uPA[5],uPB[5];uniform float uWA[5],uWB[5];
uniform float uDrop,uGloss,uCut,uStain,uCrack,uOld,uLm,uChip,uLoupe,uShow;
uniform vec3 uC1,uC2,uC1b,uC2b;uniform int uModeB;
out vec4 o;
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(vec2 c,float k){uvec2 u=uvec2(ivec2(c)+ivec2(40000));return float(hu(u.x*1973u+hu(u.y*9277u+uint(k)*26699u)))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i,7.),h1(i+vec2(1,0),7.),f.x),mix(h1(i+vec2(0,1),7.),h1(i+vec2(1,1),7.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 pick(float r,bool b){float acc=0.;for(int i=0;i<5;i++){acc+=b?uWB[i]:uWA[i];if(r<=acc)return b?uPB[i]:uPA[i];}return b?uPB[0]:uPA[0];}
vec3 mean(bool b){vec3 s=vec3(0);for(int i=0;i<5;i++)s+=(b?uWB[i]*uPB[i]:uWA[i]*uPA[i]);return s;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// full-broadcast flake: overlapping irregular chips, two per cell, topmost wins
vec4 flake(vec2 q,float aa,out float spec){
 vec2 cl=floor(q);float z1=-1.,z2=-1.;vec3 c1=vec3(0),c2=vec3(0);float cov1=0.,s1=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)for(int k=0;k<2;k++){
  vec2 c=cl+vec2(i,j);float fk=float(k);
  vec2 ctr=c+vec2(h1(c,fk+1.),h1(c,fk+11.));float sz=.62+.5*h1(c,fk+21.),an=h1(c,fk+31.)*6.2832;
  vec2 d=q-ctr;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float a=atan(d.y,d.x);
  float rr=sz*(.6+.11*sin(3.*a+h1(c,fk+41.)*6.)+.08*sin(5.*a+h1(c,fk+51.)*6.)+.05*sin(2.*a));
  float cov=smoothstep(rr+aa,rr-aa,length(d*vec2(1.,1.18)));if(cov<=.001)continue;
  float z=h1(c,fk+61.);
  bool useB=h1(c,fk+71.)<uDrop;
  vec3 col=pick(h1(c,fk+81.),useB)*(.9+.2*h1(c,fk+91.));
  float sp=h1(c,fk+101.);
  if(z>z1){z2=z1;c2=c1;z1=z;c1=col;cov1=cov;s1=sp;}else if(z>z2){z2=z;c2=col;}
 }
 vec3 base=z2<0.?(uDrop>.5?uPB[0]:uPA[0])*.82:c2;
 spec=s1*cov1;
 return vec4(z1<0.?base:mix(base,c1,cov1),1.);
}
void main(){
 vec2 uv=vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y);vec2 p=uv*uImg;
 vec3 ph=texture(uPh,uv).rgb;float m=texture(uMk,uv).r;
 if(m<.003||uShow<.5){o=vec4(ph,1);return;}
 // loupe: a magnifier that remaps the floor coordinates around the pointer
 vec2 lp=uPtr*uImg;float ld=length((p-lp)*vec2(1.,1.));float LR=uRes.x>900.?150.:110.;LR*=uImg.x/uRes.x;
 bool inL=uLoupe>.5&&ld<LR;
 vec2 pp=inL?lp+(p-lp)/4.5:p;
 float hy=texture(uHz,vec2(pp.x/uImg.x,.5)).r;
 float yH=430.,dy=max(pp.y-yH,30.);
 vec2 F=vec2((pp.x-800.)*5./dy,5.*1400./dy);        // floor plane in feet
 bool before=uv.x<uCut;
 vec3 col;
 if(before){
  // bare concrete: the real photo, plus the condition you ticked
  col=ph;
  float st=fbm(F*.35+vec2(3.,8.));float blob=smoothstep(.62,.78,st+.18*fbm(F*2.1))*uStain;
  col*=1.-.42*blob;col=mix(col,col*vec3(.92,.9,.86),blob*.5);
  vec2 cq=F*.22+vec2(9.,1.)+vec2(vn(F*6.),vn(F*6.+3.))*.035;float cr=abs(fbm(cq)-.5)+.006*vn(F*40.);float crack=(1.-smoothstep(.0,.007,cr))*smoothstep(.45,.6,fbm(F*.5+2.))*uCrack;
  col*=1.-.55*crack;
  float pe=fbm(F*.5+vec2(1.,5.));float peel=smoothstep(.5,.53,pe)*uOld;float edge=smoothstep(.49,.5,pe)-smoothstep(.5,.515,pe);
  col=mix(col,vec3(.62,.6,.55)*(lum(ph)/.55),peel*.85);col*=1.-.35*edge*uOld;
 }else{
  vec2 fw=fwidth(F);float spec=0.;vec3 alb;
  float L=lum(textureLod(uPh,uv,5.5).rgb)/uLm;L=pow(L,.85);
  if(uMode==0){
   vec2 q=F/uChip;float aa=max(length(fwidth(q)),.02);
   vec4 fl=flake(q,aa*.7,spec);
   vec3 mn=mix(mean(false),mean(true),uDrop)*(.86+.28*vn(q*.85))*(.97+.06*vn(q*.21));
   alb=mix(fl.rgb,mn,smoothstep(.7,1.9,aa));
   spec*=1.-smoothstep(.5,1.4,aa);
  }else if(uMode==1){
   vec3 c=mix(uC1,uC1b,uDrop);alb=c*(.975+.05*vn(F*9.))*(.985+.03*fbm(F*.8));
  }else{
   vec3 a=mix(uC1,uC1b,uDrop),b=mix(uC2,uC2b,uDrop);
   vec2 w=F*.18;w+=vec2(fbm(w*1.3+1.7),fbm(w*1.3+8.3))*1.6;float n=fbm(w*1.1);
   float vein=pow(1.-abs(sin(n*7.+fbm(w*2.)*2.)),4.);float cl=fbm(w*.6+n);
   alb=mix(a,b,smoothstep(.25,.8,n*.7+cl*.5));alb=mix(alb,b*1.25,vein*.22);alb*=.9+.2*fbm(w*3.);
   spec=vein*.6;
  }
  float rd=max(pp.y-hy,0.);float rough=1.-uGloss;
  float ry=2.*hy-pp.y;vec2 ruv=vec2(pp.x/uImg.x,ry/uImg.y);
  float lod=rough*3.+.5+rd*(.004+rough*.012)+(uMode==0?.5:0.);
  vec3 rf=textureLod(uPh,clamp(ruv,vec2(0),vec2(1)),lod).rgb*smoothstep(-.04,.02,ruv.y);
  float w=pow(uGloss,1.6)*(.05+.48*exp(-rd/150.))*(uMode==2?1.15:1.);
  col=alb*L*(1.-w*.45)+rf*w;
  // the bright tubes and window catch on chips and veins
  col+=vec3(1.)*spec*uGloss*.10*smoothstep(.55,1.,lum(rf));
  col=mix(col,ph,0.);
 }
 vec3 res=mix(ph,col,m);
 if(inL){float e=smoothstep(LR,LR-3.*uImg.x/uRes.x,ld);res=mix(ph,res,1.);res*=1.-.25*smoothstep(LR*.82,LR,ld);if(ld>LR-2.5*uImg.x/uRes.x)res=vec3(1.);}
 o=vec4(res,1.);
}`;
 function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 function tex(unit,src,mip){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t}
 tex(0,photo,true);tex(1,maskImg,false);
 // per-column wall line (where the floor starts) and the photo's median floor brightness
 const c2=document.createElement('canvas');c2.width=IW;c2.height=IH;const x2=c2.getContext('2d',{willReadFrequently:true});
 x2.drawImage(maskImg,0,0,IW,IH);const md=x2.getImageData(0,0,IW,IH).data;x2.drawImage(photo,0,0,IW,IH);const pd=x2.getImageData(0,0,IW,IH).data;
 const hz=new Float32Array(IW),ls=[];for(let x=0;x<IW;x++){let y=0;while(y<IH-1&&md[(y*IW+x)*4]<128)y++;hz[x]=y;}
 for(let i=0;i<IW*IH;i+=97){if(md[i*4]>200){const j=i*4;ls.push((.2126*pd[j]+.7152*pd[j+1]+.0722*pd[j+2])/255)}}ls.sort((a,b)=>a-b);const lm=ls[ls.length>>1]||.6;
 gl.activeTexture(gl.TEXTURE2);const th=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,th);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,IW,1,0,gl.RED,gl.FLOAT,hz);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 const U={};['uPh','uMk','uHz','uRes','uImg','uPtr','uMode','uModeB','uDrop','uGloss','uCut','uStain','uCrack','uOld','uLm','uChip','uLoupe','uShow','uC1','uC2','uC1b','uC2b'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
 ['uPA','uPB','uWA','uWB'].forEach(n=>U[n]=gl.getUniformLocation(pr,n+'[0]'));
 gl.uniform1i(U.uPh,0);gl.uniform1i(U.uMk,1);gl.uniform1i(U.uHz,2);gl.uniform2f(U.uImg,IW,IH);gl.uniform1f(U.uLm,lm);
 const flat=a=>new Float32Array(a.flat());
 function setPal(A,B){const pal=P=>{const c=P.c.slice(0,5);while(c.length<5)c.push(c[0]);const w=P.w.slice(0,5);while(w.length<5)w.push(0);const s=w.reduce((a,b)=>a+b,0);return[c.map(h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]),w.map(v=>v/s)]};
  const [ca,wa]=pal(A),[cb,wb]=pal(B);gl.uniform3fv(U.uPA,flat(ca));gl.uniform3fv(U.uPB,flat(cb));gl.uniform1fv(U.uWA,new Float32Array(wa));gl.uniform1fv(U.uWB,new Float32Array(wb))}
 const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
 return{gl,lm,
  draw(S){const w=cv.width,h=cv.height;gl.viewport(0,0,w,h);gl.uniform2f(U.uRes,w,h);
   gl.uniform1i(U.uMode,S.mode);gl.uniform1f(U.uDrop,S.drop);gl.uniform1f(U.uGloss,S.gloss);gl.uniform1f(U.uCut,S.cut);
   gl.uniform1f(U.uStain,S.stain);gl.uniform1f(U.uCrack,S.crack);gl.uniform1f(U.uOld,S.old);gl.uniform1f(U.uChip,S.chip||.04);
   gl.uniform1f(U.uLoupe,S.loupe?1:0);gl.uniform2f(U.uPtr,S.px||.5,S.py||.8);gl.uniform1f(U.uShow,S.show===0?0:1);
   setPal(S.palA,S.palB);gl.uniform3fv(U.uC1,rgb(S.c1a));gl.uniform3fv(U.uC2,rgb(S.c2a));gl.uniform3fv(U.uC1b,rgb(S.c1b));gl.uniform3fv(U.uC2b,rgb(S.c2b));
   gl.drawArrays(gl.TRIANGLES,0,3)}}
}
/* close-up of a coated floor under a moving shop light: the dark interlude and the macro stills */
function makeMacro(cv){
 const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
 const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
 const FS=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uL;uniform float uT,uGl,uMet;uniform vec3 uP[5];uniform float uW[5];
out vec4 o;
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(vec2 c,float k){uvec2 u=uvec2(ivec2(c)+ivec2(40000));return float(hu(u.x*1973u+hu(u.y*9277u+uint(k)*26699u)))/4294967295.;}
vec3 pick(float r){float acc=0.;for(int i=0;i<5;i++){acc+=uW[i];if(r<=acc)return uP[i];}return uP[0];}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
 // camera 1.6 ft above the floor looking down at ~35 degrees
 vec3 ro=vec3(0.,1.6,0.);vec3 fw=normalize(vec3(0.,-.62,1.)),rt=vec3(1,0,0),up=cross(fw,rt);
 vec2 s=(uv-.5)*vec2(asp,1.);vec3 rd=normalize(fw*1.35+rt*s.x+up*s.y);
 if(rd.y>-.002){o=vec4(0,0,0,1);return;}
 float t=-ro.y/rd.y;vec3 P=ro+rd*t;vec2 q=P.xz/.035;
 vec2 cl=floor(q);float z1=-1.,z2=-1.;vec3 c1=vec3(0),c2=vec3(0);float cov1=0.;vec2 tilt=vec2(0);
 float aa=max(length(fwidth(q)),.02)*.7;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)for(int k=0;k<2;k++){
  vec2 c=cl+vec2(i,j);float fk=float(k);vec2 ctr=c+vec2(h1(c,fk+1.),h1(c,fk+11.));float sz=.62+.5*h1(c,fk+21.),an=h1(c,fk+31.)*6.2832;
  vec2 d=q-ctr;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float a=atan(d.y,d.x);
  float rr=sz*(.6+.11*sin(3.*a+h1(c,fk+41.)*6.)+.08*sin(5.*a+h1(c,fk+51.)*6.)+.05*sin(2.*a));
  float cov=smoothstep(rr+aa,rr-aa,length(d*vec2(1.,1.18)));if(cov<=.001)continue;float z=h1(c,fk+61.);
  vec3 col=pick(h1(c,fk+81.))*(.9+.2*h1(c,fk+91.));
  if(z>z1){z2=z1;c2=c1;z1=z;c1=col;cov1=cov;tilt=vec2(h1(c,fk+111.),h1(c,fk+121.))-.5;}else if(z>z2){z2=z;c2=col;}}
 vec3 alb=z1<0.?uP[0]*.8:mix(z2<0.?uP[0]*.8:c2,c1,cov1);
 float lx=uL.x*2.4;vec3 Lp=vec3(clamp(P.x*.55+lx*.45,lx-1.1,lx+1.1),3.,7.+uL.y*3.);vec3 Ld=normalize(Lp-P);float dist=length(Lp-P);vec3 V=-rd;
 float diff=max(Ld.y,0.)*3.2/(dist*dist);
 vec3 H=normalize(Ld+V);float topS=pow(max(H.y,0.),mix(60.,1400.,uGl))*mix(.25,1.5,uGl);
 vec3 Nf=normalize(vec3(tilt.x*.5,1.,tilt.y*.5));float glint=pow(max(dot(Nf,H),0.),90.)*cov1*(uMet>.5?1.6:.6);
 float fres=.04+.96*pow(1.-max(V.y,0.),5.);
 vec3 env=mix(vec3(.05,.055,.065),vec3(.16,.17,.19),smoothstep(-.2,.6,-rd.y))*fres*uGl*2.;
 vec3 col=alb*(.05+diff)+vec3(1.,.97,.9)*(topS+glint*.5)+env;
 col*=1.-.55*smoothstep(.45,1.1,length((uv-.5)*vec2(asp*.8,1.)));
 float fog=smoothstep(8.,22.,t);col=mix(col,vec3(.02),fog);
 o=vec4(pow(col,vec3(.4545)),1.);}`;
 function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 const U={};['uRes','uL','uT','uGl','uMet'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));U.uP=gl.getUniformLocation(pr,'uP[0]');U.uW=gl.getUniformLocation(pr,'uW[0]');
 const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
 return{gl,draw(S){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.uRes,cv.width,cv.height);gl.uniform2f(U.uL,S.lx,S.ly);gl.uniform1f(U.uGl,S.gloss);gl.uniform1f(U.uMet,S.met?1:0);
  const c=S.pal.c.slice(0,5),w=S.pal.w.slice(0,5);while(c.length<5)c.push(c[0]);while(w.length<5)w.push(0);const sm=w.reduce((a,b)=>a+b,0);
  gl.uniform3fv(U.uP,new Float32Array(c.map(lin).flat()));gl.uniform1fv(U.uW,new Float32Array(w.map(v=>v/sm)));gl.drawArrays(gl.TRIANGLES,0,3)}}
}
