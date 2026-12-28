// How light falls on everything: walls, leaves, stones, water, sky. All of it is drawn by small programs, no pictures are loaded.
export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}`;
/* two shadow pictures: one of the whole land, one sharp picture of the place where the camera looks */
export const ENV = `
uniform float uT,uNight,uSnow,uWet,uLit,uFD;uniform vec3 uSpec,uKey,uAmb,uFog,uLow,uDir,uTint;
uniform sampler2D uSh,uSh2;uniform mat4 uSM,uSM2;uniform float uShK,uShN;
float shade(vec3 w,vec3 n,float nl){if(uShK<.01)return 1.;
vec4 q=uSM2*vec4(w+n*(.05+.1*(1.-nl)),1.);vec2 e=abs(q.xy-.5);float s=0.,k=1.;
if(uShN>.5&&max(e.x,e.y)<.492){float z=q.z-.0007,p=uShN>1.5?1./1024.:1./2048.;vec2 c=fract(q.xy/p-.5);for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){float a=(i==-1?1.-c.x:i==2?c.x:1.)*(j==-1?1.-c.y:j==2?c.y:1.);s+=a*step(z,texture2D(uSh2,(floor(q.xy/p-.5)+.5+vec2(float(i),float(j)))*p).r);}return mix(1.,s/9.,uShK);}
q=uSM*vec4(w+n*.32,1.);if(abs(q.x-.5)>.499||abs(q.y-.5)>.499)return 1.;float z=q.z-.0009;const float p=1./2048.;
for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(i<3?-1.1:1.1,(i==1||i==3)?-1.1:1.1)*p;s+=step(z,texture2D(uSh,q.xy+o).r);}return mix(1.,s*.2,uShK);}
vec3 fogged(vec3 c,vec3 w,vec3 cam){float d=distance(w,cam);float f=1.-exp(-pow(d*.002*uFD,2.));float m=exp(-max(w.y,0.)*.13)*(1.-exp(-d*.0016))*.26*uFD;f=clamp(f+m*(1.-f),0.,1.);return mix(c,mix(uFog,uLow,.2),f);}`;

export const cityVert = `
attribute vec3 aC;attribute vec2 aF;attribute vec3 aW;
varying vec3 vC,vN,vP;varying vec2 vF;varying float vG;flat varying vec3 vW;
uniform float uT;uniform sampler2D uHgt;
void main(){vC=aC;vF=aF;vW=aW;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#ifdef USE_INSTANCING_COLOR
vC*=mix(vec3(1.),instanceColor,aW.y);
#endif
#endif
vec4 w=M*vec4(position,1.);float g=texture2D(uHgt,(w.xz/228.+.5)*.99602+.00199).r;vG=w.y-g;
if(aW.x>8.5&&aW.x<9.5)w.xz+=vec2(sin(uT*1.3+w.x*.35+w.z*.2)+.4*sin(uT*3.1+w.x*1.7+w.y*2.),cos(uT*1.1+w.z*.4)+.4*cos(uT*2.7+w.z*1.9))*.035*min(max(vG,0.),3.5);
vP=w.xyz;vN=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;

export const cityFrag = NOISE + ENV + `
uniform vec3 uMid;varying vec3 vC,vN,vP;varying vec2 vF;varying float vG;flat varying vec3 vW;
/* the skin of a wall or a roof. p = metres along and up */
vec3 skin(vec3 c,int m,vec2 p){
  float f=max(fwidth(p.x),fwidth(p.y)),k=smoothstep(.16,.05,f),v,e,j;vec2 q,id,s;float w=fb(p*.9);vec3 o=c*(.9+.2*w);
  if(k<.01)return o*(m==5||m==6?.88:.95);
  if(m==1){s=vec2(.46,.19);q=p/s;q.x+=mod(floor(q.y),2.)*.5;id=floor(q);q=fract(q);e=min(min(q.x,1.-q.x)*s.x,min(q.y,1.-q.y)*s.y);j=smoothstep(.006,.02+f,e);v=h1(id);vec3 b=c*(.78+.42*v);b=mix(b,b*vec3(1.12,.93,.86),step(.8,fract(v*7.)));b*=1.+.16*smoothstep(.7,.95,q.y)-.12*smoothstep(.3,.05,q.y);o=mix(c*.55+.1,b,j);}
  else if(m==2){s=vec2(.95,.46);q=p/s;float r=floor(q.y);q.x+=h1(vec2(r,3.))*.8+mod(r,2.)*.5;id=floor(q);q=fract(q);e=min(min(q.x,1.-q.x)*s.x,min(q.y,1.-q.y)*s.y);e+=(ns(p*9.)-.5)*.02;j=smoothstep(.01,.05+f,e);v=h1(id);vec3 b=c*(.84+.28*v)*(.93+.14*ns(p*6.));b*=1.+.18*smoothstep(.72,.95,q.y)-.14*smoothstep(.3,.04,q.y);o=mix(c*.58,b,j);}
  else if(m==3){s=vec2(.3,3.1);q=p/s;q.y+=h1(vec2(floor(q.x),1.));id=floor(q);q=fract(q);e=min(q.x,1.-q.x)*s.x;j=smoothstep(.004,.02+f,e)*smoothstep(0.,.006,min(q.y,1.-q.y));v=h1(id);float gr=ns(vec2(p.x*26.+v*40.,p.y*1.5));o=mix(c*.45,c*(.8+.3*v)*(.86+.26*gr)*(1.+.14*smoothstep(.6,.95,q.x)),j);}
  else if(m==4){o=c*(.9+.14*w+.08*ns(p*7.));o*=mix(1.,.86,smoothstep(.62,.8,fb(p*.5+4.)));}
  else if(m==5||m==6){s=m==5?vec2(.36,.34):vec2(.44,.36);q=p/s;float r=floor(q.y);q.x+=mod(r,2.)*.5;id=vec2(floor(q.x),r);q=fract(q);v=h1(id);float x=abs(q.x-.5)*2.,arc=m==5?.3*(1.-sqrt(max(0.,1.-x*x))):.04*x;float d=q.y-arc;j=smoothstep(-.02,.04+f*2.,d);vec3 b=c*(.8+.36*v)*(1.12-.42*q.y);b*=1.-.3*smoothstep(.86,1.,x);b*=1.+.22*smoothstep(.16,.05,d);vec3 u=c*(.8+.36*h1(vec2(floor(q.x+id.x+.5),r-1.)))*.6;o=mix(u,b,j);}
  else if(m==7){s=vec2(.12,1.);q=p/s;v=ns(vec2(p.x*22.,p.y*3.))*.6+ns(vec2(p.x*50.,p.y*5.))*.4;float r=fract(p.y/.5);o=c*(.62+.62*v)*(.78+.3*smoothstep(0.,.35,r));}
  else if(m==8){float g=fb(p*2.6);o=c*(.92+.14*g);vec2 z=p*3.2;id=floor(z);q=fract(z)-.5-(vec2(h1(id),h1(id+7.))-.5)*.5;o=mix(o,c*.6,smoothstep(.12,.06,length(q))*step(.72,h1(id+3.)));}
  return mix(c*(m==5||m==6?.88:.95)*(.9+.2*w),o,k);
}
void main(){
  vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing&&vW.x>8.5&&vW.x<9.5)n=normalize(n+v*.4);
  int kd=int(vW.x+.5),wm=kd/32;kd-=wm*32;float gloss=0.,glass=0.;vec3 e=vec3(0.),alb=vC;
  bool leaf=kd==9;
  if(wm>0)alb=skin(vC,wm,vF);
  else if(leaf)alb*=.93+.14*ns(vP.xz*1.7+vP.y);
  else if(kd==14){float s=fb(vP.xz*1.3+vP.y*1.9),c=ns(vec2(vP.x*2.+vP.z*2.,vP.y*7.));alb*=.8+.24*s+.16*c;alb=mix(alb,vec3(.16,.34,.07)*(.8+.5*s),smoothstep(.5,.85,n.y)*smoothstep(.42,.62,fb(vP.xz*.7+3.))*.75);alb*=mix(.7,1.,smoothstep(0.,.5,vG));}
  else if(kd==16){float a=atan(n.z,n.x);alb*=.74+.5*ns(vec2(a*5.+vP.y*1.6,vP.y*2.6))*ns(vec2(a*11.,vP.y*.8))+.2*ns(vP.xy*9.);alb=mix(alb,vec3(.14,.27,.05),smoothstep(.9,.1,vG)*.45*ns(vP.xz*4.+vP.y*3.));}
  else if(kd==17){alb*=.86+.2*n.y+.1*ns(vP.xy*3.);alb*=mix(.62,1.,smoothstep(.02,.07,abs(fract(vP.y*1.5)-.5)));}
  else if(kd==18){float r=fract(vP.y*3.6);alb*=.7+.45*r;}
  else if(kd==12)gloss=.6;
  else if(kd==20)gloss=1.;
  else if(kd==21){float a=ns(vP.xz*34.+vP.y*21.),b=ns(vec2(vP.x*60.-vP.y*30.,vP.z*60.+vP.y*24.));alb*=.88+.14*a+.1*b;gloss=.07;}
  else alb*=.93+.12*fb(vP.xz*.9+vP.y*.7);
  if(kd==10){ // one pane of glass
    glass=1.;float sd=floor(vW.y*512.+.37)/512.,s=h1(floor(vec2(sd*13.7,sd*3.1)+.013));float on=step(h1(vec2(s*7.,floor(uT*.05+s*9.))),.62*uLit);vec3 warm=mix(vec3(1.,.62,.3),vec3(1.,.82,.56),s);
    float cur=smoothstep(.3,.36,abs(vF.x))*.55;e+=warm*vec3(1.,.84,.6)*on*uNight*(1.02-.5*vF.y)*(1.-cur*.6);alb=mix(mix(vec3(.05,.1,.15),vec3(.1,.17,.22),vF.y+.5),vec3(.75,.66,.55),cur*.7);
  }
  if(kd>0&&kd<5){ // rows of windows, for big and far walls
    vec2 sz=kd==1?vec2(1.,1.5):kd==2?vec2(1.,2.6):kd==3?vec2(.8,1.15):vec2(1.6,1.6);
    vec2 g=vF/sz,id=floor(g),q=fract(g);vec2 fw=fwidth(g);float k=smoothstep(1.1,.45,max(fw.x,fw.y));
    vec2 pad=kd==4?vec2(.05):vec2(.23,.2);
    vec2 aa=fw*.8+.01,b=smoothstep(pad-aa,pad+aa,q)*smoothstep(pad-aa,pad+aa,1.-q);float in_=b.x*b.y;
    vec2 pf=pad-vec2(.07,.05);vec2 bf=smoothstep(pf-aa,pf+aa,q)*smoothstep(pf-aa,pf+aa,1.-q);float fr_=kd==4?0.:bf.x*bf.y*(1.-in_);
    float bar=kd==4?0.:max(smoothstep(.03+aa.x,.012,abs(q.x-.5)),smoothstep(.022+aa.y,.01,abs(q.y-.56)));in_*=1.-bar;fr_=max(fr_,b.x*b.y*bar);
    float sd=floor(vW.y*64.+.37)/64.,s=h1(id+floor(sd*13.7+.013)+.5),tick=floor(uT*.05+s*9.),on=h1(id*1.7+sd+mod(tick,17.)),floorOn=step(.86,h1(vec2(id.y,sd)));
    float lit=step(on,(kd==4?.93:.34+.3*floorOn)*uLit);
    vec3 warm=mix(vec3(1.,.66,.34),vec3(1.,.84,.62),s);warm=mix(warm,vec3(1.,.42,.46),step(.93,fract(s*7.3)));warm=mix(warm,vec3(.5,.78,1.),step(.95,fract(s*13.1)));
    float cur=step(fract(s*31.),.5)*smoothstep(.2,.17,abs(q.x-.5)-.0)*0.+step(fract(s*31.),.5)*step(.17,abs(q.x-.5));
    vec3 room=warm*(.65+.5*q.y)*(1.-cur*.5)*(.55+1.1*fract(s*5.1));
    float avg=(1.-2.*pad.x)*(1.-2.*pad.y);
    e+=room*vec3(1.,.88,.68)*mix(avg*.42*uLit,in_*lit,k)*uNight*(kd==4?.52:1.35);glass=mix(avg*.6,in_,k);
    vec3 gl=mix(vec3(.04,.08,.12),vec3(.13,.24,.32),q.y);gl=mix(gl,vec3(.7,.62,.52),kd==4?0.:cur*.45*(1.-uNight*.5));alb=mix(alb,gl,glass*.9);
    if(kd!=4){alb=mix(alb,vec3(.86,.8,.7),fr_*k);float sill=smoothstep(pad.x-.12,pad.x-.1,q.x)*smoothstep(pad.x-.12,pad.x-.1,1.-q.x);alb=mix(alb,vec3(.8,.74,.64),sill*k*smoothstep(.0,.01,q.y-(pf.y-.05))*step(q.y,pf.y));alb*=1.-.35*k*sill*smoothstep(.07,0.,abs(q.y-(pf.y-.09)));alb*=1.-.3*k*in_*smoothstep(1.-pad.y-.14,1.-pad.y,q.y);}
  }
  float dif=max(dot(n,uDir),0.),hemi=n.y*.5+.5;float sh=shade(vP,n,dif);
  if(kd==21)dif=mix(dif,dot(n,uDir)*.5+.5,.4);if(leaf)dif=mix(dif,dot(n,uDir)*.5+.5,.55);dif*=sh;
  float ao=mix(.6,1.,smoothstep(-.1,leaf?.9:1.7,vG));
  vec3 bounce=vec3(.42,.5,.2)*uKey*.16*(1.-hemi)*(1.-smoothstep(0.,5.,vG));
  vec3 c=alb*(uAmb*vec3(1.05,1.,.93)*(.5+.72*hemi)*ao+bounce+uKey*dif*mix(.8,1.,ao));
  if(leaf)c+=alb*vec3(1.,1.05,.5)*uKey*(.1+.5*pow(max(dot(-v,uDir),0.),3.))*mix(.35,1.,sh);
  c+=alb*vec3(1.,.52,.26)*uNight*uLit*.95*exp(-max(vP.y,0.)*.24)*(1.-.4*hemi);
  vec3 r=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),4.),sp=max(dot(r,uDir),0.);
  c+=glass*mix(uFog,uMid,.6)*(.13+.7*fr+.22*smoothstep(-.1,.6,r.y))+glass*uKey*pow(sp,60.)*1.6*sh;
  if(gloss>0.)c+=gloss*(uKey*(pow(sp,38.)*.9+pow(sp,7.)*.1)*sh+uMid*(.05+.35*fr));
  c+=fr*mix(uFog,uMid,.5)*(leaf?.07:.12);if(kd==21)c+=pow(1.-max(dot(n,v),0.),2.2)*(uKey*.10*sh+uAmb*.16)*(.35+alb);
  float sn=smoothstep(.35,.8,n.y)*uSnow*smoothstep(.05,.45,fb(vP.xz*.35)+.35);
  c=mix(c,vec3(.86,.9,1.)*(uAmb*1.05+uKey*max(dif,.12)*.8+vec3(1.,.6,.35)*uNight*.10*exp(-vP.y*.2)),sn*.9);
  c+=e;
  if(vW.z>0.)c+=vC*vW.z*mix(.35,1.,uNight)*(.35+.65*uLit);
  gl_FragColor=vec4(fogged(c,vP,cameraPosition),1.);
}`;

export const groundVert = `uniform mat4 uRM;varying vec3 vP,vN;varying vec4 vR;varying vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vU=vec2(w.x/260.+.5,.5-w.z/260.);vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const landFrag = NOISE + ENV + `
uniform sampler2D uAlb,uLight,uMask,uRef,uKind,uPave;uniform float uHasRef;varying vec3 vP,vN;varying vec4 vR;varying vec2 vU;
/* how a path is laid: returns colour change (rgb) and height (a) */
vec4 laid(vec2 p,int s,float f){
  if(s==0){ // big flat stones, each with its own tone
    vec2 z=p*.86,i=floor(z),q=fract(z);float d1=9.,d2=9.;vec2 b=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h1(i+g),h1(i+g+31.))*.72+.14,r=g+o-q;float d=max(abs(r.x),abs(r.y))*.45+length(r)*.62;if(d<d1){d2=d1;d1=d;b=i+g;}else if(d<d2)d2=d;}
    float e=(d2-d1)+(ns(p*7.)-.5)*.03,v=h1(b+5.),j=smoothstep(.02,.09+f,e);vec3 t=mix(vec3(.84,.8,.78),vec3(1.12,1.08,1.),v);t=mix(t,vec3(1.1,.86,.7),step(.78,fract(v*9.3)));t=mix(t,vec3(.86,.93,.98),step(.84,fract(v*5.7)));t*=.92+.12*ns(p*4.)+.1*ns(p*13.);t*=1.+.12*smoothstep(.2,.1,e);return vec4(mix(vec3(.5,.46,.36),t,j),j);}
  if(s==1){vec2 z=p*vec2(2.3,2.3);float a=.5;z=mat2(cos(a),-sin(a),sin(a),cos(a))*z;float r=floor(z.y);z.x+=mod(r,2.)*.5+h1(vec2(r,2.))*.2;vec2 i=vec2(floor(z.x),r),q=fract(z)-.5;float e=.5-max(abs(q.x),abs(q.y))-.12*length(q)*length(q),v=h1(i),j=smoothstep(.02,.12+f*2.,e);return vec4(mix(vec3(.56,.52,.5),vec3(.84+.3*v)*(1.+.12*q.y),j),j);}
  if(s==4){vec2 z=p*.95,i=floor(z),q=fract(z)-.5;float e=.5-max(abs(q.x),abs(q.y)),v=h1(i),j=smoothstep(.012,.05+f,e);vec3 t=vec3(.9+.2*v);float dd=abs(abs(q.x)+abs(q.y)-.3);t*=1.-.16*smoothstep(.035+f,.01,dd)*step(.35,fract(v*7.));return vec4(mix(vec3(.6,.55,.5),t*(.94+.1*ns(p*8.)),j),j);}
  if(s==5){vec2 z=p*1.05;float r=floor(z.y);z.x+=mod(r,2.)*.5;vec2 i=vec2(floor(z.x),r),q=fract(z)-.5;float l=length(q),a=atan(q.y,q.x),e=.47+.018*cos(a*14.)-l,v=h1(i),j=smoothstep(0.,.04+f,e);vec3 t=mix(vec3(1.),vec3(1.05,.86,.95),step(.6,v));t=mix(t,vec3(.78,.62,.52),step(.86,v));t*=1.-.2*smoothstep(.07,.03,abs(l-.34));vec2 w=fract(q*5.)-.5;t*=1.-.35*smoothstep(.16,.1,length(w))*step(l,.3);return vec4(mix(vec3(1.06,.98,.98),t,j),j);}
  float g=fb(p*1.5),k=ns(p*5.);vec2 z=p*3.4,i=floor(z),q=fract(z)-.5-(vec2(h1(i),h1(i+3.))-.5)*.5;float pb=smoothstep(.2,.12,length(q))*step(.7,h1(i+9.));return vec4(mix(vec3(.84+.3*g)*(.94+.12*k),vec3(1.15,1.12,1.08),pb),.5+.5*pb);
}
void main(){
  vec3 n=normalize(vN),a=texture2D(uAlb,vU).rgb,l=texture2D(uLight,vU).rgb;vec4 K=texture2D(uKind,vU);float m=texture2D(uMask,vU).r;vec2 p=vP.xz;
  float dc=distance(vP,cameraPosition),f=dc*.0011,near=smoothstep(130.,50.,dc);
  float g1=fb(p*.55),g2=ns(p*vec2(5.,5.)+g1*4.),g3=ns(p*13.);
  vec3 gr=a*(.84+.3*g1);gr=mix(gr,gr*vec3(1.16,1.1,.66),smoothstep(.45,.75,fb(p*.13+5.))*.45);gr*=mix(1.,.86+.2*g2+.12*g3,near);
  float st=smoothstep(.72,.58,n.y+(fb(p*.8)-.5)*.16)*step(1.,vP.y);float la=vP.y*1.7+fb(p*.4)*1.4,lf=fract(la);vec2 rp=vec2(p.x+p.y,p.x-p.y)*.55+h1(vec2(floor(la),2.))*9.;vec3 rk=vec3(.4,.36,.33)*(.72+.34*h1(floor(rp)+floor(la)*3.))*(.78+.34*smoothstep(0.,.8,lf))*(.86+.24*ns(p*4.+vP.y*3.));gr=mix(gr,rk,st*(1.-uSnow*.0));
  gr*=mix(.62,1.,smoothstep(-.95,.15,vP.y));
  float sd=(K.r-.5)*4.+(ns(p*2.3)-.5)*.22+(ns(p*6.)-.5)*.07,aa=.02+f;float path=smoothstep(aa,-aa,sd);float hgt=0.;
  if(sd<.35){int s=int(texelFetch(uKind,ivec2(vU*vec2(textureSize(uKind,0))),0).g*255./20.+.5);vec3 pc=texture2D(uPave,vU).rgb;vec4 q=laid(p,s,f*1.4);q.rgb=mix(vec3(.93),q.rgb,mix(.35,1.,smoothstep(150.,60.,dc)));vec3 c=pc*q.rgb;hgt=q.a;
    if(s!=3){float ring=smoothstep(-.34-aa,-.34+aa,sd);float u=fract((atan(p.y,p.x)*30.+p.x*.6+p.y*.8));c=mix(c,pc*mix(.72,.86,h1(floor(p*1.4)))*(.9+.2*ns(p*5.)),ring*.75);}
    c=mix(c,gr*.75,smoothstep(.56,.8,fb(p*1.7+3.))*smoothstep(-1.1,0.,sd)*.7*step(.2,K.b+.21));gr=mix(gr*mix(1.,.62,smoothstep(.35,.0,sd)),c,path);}
  vec3 v=normalize(cameraPosition-vP);float fr=pow(1.-max(v.y,0.),3.);
  float dif=max(dot(n,uDir),0.);dif*=shade(vP,n,dif);
  vec3 c=gr*(uAmb*(.6+.5*n.y)+uKey*dif);
  float sn=uSnow*smoothstep(.25,.6,fb(p*.4)+.25)*(1.-path*.6)*smoothstep(.55,.8,n.y);
  c=mix(c,vec3(.8,.85,1.)*(uAmb*.95+uKey*max(dif,.08)*.8),sn*.85);
  c+=l*(gr*.75+.12)*uNight*uLit*1.9;
  float pud=smoothstep(.42,.62,fb(p*.16));float w=path*(.25+.75*pud)*uWet*uWet*.8*step(vP.y,1.3);
  vec2 o=(vec2(ns(p*3.),ns(p*3.+9.))-.5)*.35;
  if(uHasRef>.5){vec3 r=texture2D(uRef,(vR.xy+o*(1.6-pud))/vR.w).rgb;c=mix(c,r,clamp(w*(.1+.8*fr)*mix(.35,1.,uNight),0.,.8));}
  gl_FragColor=vec4(fogged(c,vP,cameraPosition),1.);
}`;
export const waterFrag = NOISE + ENV + `
uniform sampler2D uRef,uMask;uniform float uHasRef;uniform vec3 uTop,uMid;varying vec3 vP;varying vec4 vR;varying vec2 vU;
void main(){
  vec3 v=normalize(cameraPosition-vP);float d=distance(vP,cameraPosition);
  vec2 p=vP.xz;float t=uT*.35;float ease=1./(1.+d*.004);
  vec2 g=vec2(fb(p*.22+vec2(t*.5,t*.3))-fb(p*.22+vec2(.6,0.)+vec2(t*.5,t*.3)),fb(p*.22+vec2(t*.5,t*.3))-fb(p*.22+vec2(0.,.6)+vec2(t*.5,t*.3)));
  g+=.35*vec2(ns(p*1.3+t*2.)-.5,ns(p*1.3-t*1.7+4.)-.5)*ease;
  vec3 n=normalize(vec3(g.x*.55*ease,1.,g.y*.55*ease));
  float fr=.05+.95*pow(1.-max(dot(n,v),0.),4.6);
  float sh=(vU.x>0.&&vU.x<1.&&vU.y>0.&&vU.y<1.)?texture2D(uMask,vU).g:0.;vec3 deep=mix(vec3(.015,.19,.4),vec3(.008,.02,.045),uNight);deep=mix(deep,mix(vec3(.07,.62,.66),vec3(.02,.1,.13),uNight),smoothstep(.05,.95,sh)*mix(.92,.45,uNight));
  vec2 z=p*.9+g*1.6;float ca=abs(ns(z+t*.6)-ns(z*1.3-t*.5+3.));ca=smoothstep(.09,.0,ca)*smoothstep(.35,.9,sh);deep+=ca*vec3(.2,.3,.24)*(1.-uNight)*smoothstep(90.,30.,d);
  vec3 sky=mix(uFog,uLow,.35);vec3 r=sky;
  if(uHasRef>.5)r=texture2D(uRef,(vR.xy+g*vec2(3.4,9.)*(.6+.4*ease))/vR.w).rgb;
  vec3 c=mix(deep*(uAmb*.85+uKey*.34+.05),r,clamp(fr*1.2+.04,0.,.9));float fo=smoothstep(.80,.93,sh+.09*fb(p*.8+t)+.03*sin(uT*.8+p.x*.1));fo*=1.-smoothstep(.94,.99,sh);c+=fo*(uAmb+uKey*.35)*.26*(.4+.6*fb(p*1.9-t));
  vec3 h=normalize(v+uSpec);c+=mix(uKey,vec3(.9,.82,.75),uNight)*pow(max(dot(n,h),0.),mix(300.,900.,uNight))*2.2;
  gl_FragColor=vec4(fogged(c,vP+vec3(0.,3.,0.),cameraPosition),1.);
}`;
export const skyFrag = NOISE + `
uniform float uT,uNight,uCloud,uMir;uniform vec3 uTop,uMid,uLow,uFog,uDir,uKey,uMoon;varying vec3 vD;
float puff(vec2 q){return ns(q)*.5+ns(q*2.03+7.)*.26+ns(q*4.1+3.)*.14+ns(q*8.3+1.)*.1;}
void main(){
  vec3 d=normalize(vD);float y=max(d.y,-.03);
  vec3 c=mix(uLow,uMid,smoothstep(.0,.13,y));c=mix(c,uTop,smoothstep(.06,.42,y));c=mix(mix(uFog,uLow,.2),c,smoothstep(-.004,.03,d.y));
  vec2 sp=vec2(atan(d.z,d.x)*62.,d.y*88.);vec2 i=floor(sp),f=fract(sp)-.5;float s=h1(i);
  float st=smoothstep(.13,.0,length(f-(vec2(h1(i+3.),h1(i+5.))-.5)*.6))*step(.915,s)*(.45+.55*sin(uT*(1.+s*2.)+s*60.));
  c+=st*uNight*uNight*vec3(.95,.95,1.)*smoothstep(.03,.2,y)*(1.-uCloud*.9)*1.3;
  float sun=max(dot(d,uDir),0.);c+=uKey*(pow(sun,900.)*4.+pow(sun,18.)*.12)*(1.-uNight);
  float mo=dot(d,uMoon);float disc=smoothstep(.99915,.99925,mo);vec2 mp=(d.xy-uMoon.xy)*70.;
  c+=uNight*(1.-uCloud*.7)*smoothstep(-.02,.02,d.y)*(disc*(1.-uMir)*vec3(1.,.95,.86)*(1.25-.5*fb(mp+4.))+vec3(.55,.55,.8)*(pow(max(mo,0.),500.)*.5+pow(max(mo,0.),40.)*.09));
  vec2 q=d.xz/(max(d.y,.0)+.2)*1.25+uT*.006;float cov=.6-.3*uCloud,cl=puff(q);float a=smoothstep(cov,cov+.13,cl)*smoothstep(.015,.12,y);
  if(a>.001){float up=puff(q+normalize(uDir.xz+.001)*.22);float li=clamp(.62+(cl-up)*2.4,0.,1.);vec3 w=mix(mix(uMid,uFog,.55)*.86,vec3(1.)*(.35+dot(uKey,vec3(.45))),li);w=mix(w,mix(uLow,uMid,.45)*.5,uNight);c=mix(c,w,a*(.8+.15*uCloud));}
  gl_FragColor=vec4(c,1.);
}`;
