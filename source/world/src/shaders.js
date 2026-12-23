export const COMMON = `
uniform vec3 uSun,uSunC,uAmb,uFogC,uSkyT,uEye;uniform float uNight,uTime,uFogD;uniform mat4 uVP,uLVP;uniform vec4 uRise;uniform vec4 uTap;uniform vec4 uTorch;uniform vec4 uWake;uniform vec3 uMine;
// Before a banner is chosen the land has no colour; then it spreads from the banner. uWake: where, how far, how grey
vec3 wake(vec3 c,vec3 w){if(uWake.w<.001)return c;float d=distance(w.xz,uWake.xy);float k=smoothstep(uWake.z-3.5,uWake.z,d)*uWake.w;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.80,.84,.98),k);float r=1.-abs(d-uWake.z+1.)/1.6;return c+uMine*max(r,0.)*uWake.w*1.4*step(.5,uWake.z);}
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
// The land rises out of the mist before the rider and sinks behind him. uRise: row of the rider, how far it stands ahead, how far behind, quiet (no movement)
float lift(float row,float seed){float d=row-uRise.x;float a=1.-smoothstep(uRise.y-7.,uRise.y,d+seed*5.);float b=smoothstep(-uRise.z,-uRise.z+4.,d-seed*2.);float k=min(a,b);float o=1.-k;return -o*o*9.*(1.-uRise.w)+sin(k*3.14159)*.22*(1.-uRise.w);}
float tap(vec2 p){float t=uTime-uTap.z;float d=distance(p,uTap.xy);return uTap.w*exp(-t*2.2)*exp(-d*.22)*sin(clamp(t*7.-d*1.5,0.,9.42))*.42;}
vec3 fog(vec3 c,vec3 w){float d=distance(w,uEye);vec3 v=normalize(w-uEye);float s=pow(max(dot(v,uSun),0.),6.);float k=1.-exp(-pow(d*uFogD,2.2));k=clamp(k+smoothstep(.4,-3.,w.y)*.85,0.,1.);return mix(wake(c,w),uFogC+uSunC*s*.28,k);}`;
export const SHADOW = `uniform sampler2DShadow uShadow;uniform float uSoft;
float shade(vec3 w,float bias){vec4 q=uLVP*vec4(w,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;s.z-=bias;float r=uSoft;return (texture(uShadow,s)+texture(uShadow,s+vec3(r,r*.4,0))+texture(uShadow,s+vec3(-r*.4,r,0))+texture(uShadow,s+vec3(-r,-r*.4,0))+texture(uShadow,s+vec3(r*.4,-r,0)))*.2;}`;
export const TORCH = `vec3 torch(vec3 w){float d=distance(w,uTorch.xyz+vec3(0,.9,0));float f=.93+.07*sin(uTime*11.)*sin(uTime*7.3);return vec3(1.6,.78,.28)*uTorch.w*f/(1.+d*d*.55);}`;
export const TILE_V = `in vec4 aP;in vec4 iA;in vec4 iB;in vec3 iO;in vec3 iQ;in vec4 iT;${COMMON}
out vec3 vW;out vec3 vL;out vec4 vK;out vec3 vO,vQ;out vec4 vT;flat out float vTop,vSide;
void main(){float up=lift(iB.w,iA.w)+tap(iA.xy);float top=iA.z+up;float y=mix(top-6.5,top-(1.-step(.5,aP.w))*0.,aP.y);if(aP.w<.5)y=top;else if(aP.w<1.5)y=top-.055;else if(aP.w<2.5)y=top-.055;else y=top-6.5;
vW=vec3(iA.x+aP.x,y,iA.y+aP.z);vL=vec3(aP.x,top-y,aP.z);vK=iB;vO=iO;vQ=iQ;vT=iT;vTop=top;vSide=aP.w;gl_Position=uVP*vec4(vW,1.);}`;
export const TILE_F = `${COMMON}${SHADOW}${TORCH}
in vec3 vW;in vec3 vL;in vec4 vK;in vec3 vO,vQ;in vec4 vT;flat in float vTop,vSide;uniform sampler2DArray uLand;uniform float uLod;out vec4 o;
uniform sampler3D uNoise;float n2(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNoise,vec3((i+f*f*(3.-2.*f)+.5)/32.,.0156),0.).r;}
float hexd(vec2 p){p=abs(p);return max(p.x,dot(p,vec2(.5,.8660254)))/.8660254;}
vec3 land(float b,vec2 uv){vec3 c=texture(uLand,vec3(uv,b)).rgb;float m=texture(uLand,vec3(uv*.23+.3,b)).g;return c*c*(.72+m*.75);}
void main(){vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 N=normalize(cross(dx,dy));if(dot(N,uEye-vW)<0.)N=-N;bool top=vSide<.5;float e=hexd(vL.xz);vec2 uv=vW.xz*.17;float seed=fract(vK.x*7.13+vW.y*0.);vec3 c;float shine=0.;
if(vK.z>1.5&&vSide<1.5){ // water
 float w=n2(vW.xz*1.7+vec2(uTime*.35,uTime*.22))+n2(vW.xz*3.1-vec2(uTime*.3,-uTime*.41))*.6;N=normalize(vec3((n2(vW.xz*2.3+uTime*.5)-.5)*.35,1.,(n2(vW.zx*2.3-uTime*.45)-.5)*.35));vec3 V=normalize(uEye-vW);float fr=pow(1.-max(dot(V,N),0.),3.);c=mix(vec3(.018,.075,.11),vec3(.05,.22,.25),w*.55);c=mix(c,vec3(.55,.75,.85),step(2.5,vK.x)*step(vK.x,3.5)*.55);c=mix(c,uFogC*.9,.2+fr*.7);shine=pow(max(dot(reflect(-uSun,N),V),0.),60.)*3.5+smoothstep(1.28,1.42,w)*.35;
 float edge=0.;edge+=smoothstep(.62,.93,vL.x*1.1547)*vO.x;edge+=smoothstep(.62,.93,-vL.x*1.1547)*vO.y;c+=vec3(.5)*smoothstep(.55,.9,edge+w*.1)*.25;
 float s=shade(vW+N*.05,.0016);o=vec4(fog(c*(uAmb*1.2+uSunC*.55*s)+uSunC*shine*s+torch(vW)*.25,vW),1.);return;}
bool rim=vSide>=.5&&vSide<1.5;
if(top||rim){vec3 a=land(vK.x,uv);if(vK.z>.5&&vK.z<1.5){vec3 r=land(5.,uv*1.5);if(vK.x>2.5&&vK.x<3.5)r=mix(r*.75,vec3(.62,.66,.74),.55);if(vK.x>3.5)r*=.42;a=mix(r,a,smoothstep(.72,1.06,e+n2(vW.xz*5.)*.3-.15));}
 c=a*(.9+.2*h1(seed*31.+3.));c*=mix(1.,.55,smoothstep(.955,.995,e));c+=c*smoothstep(.86,.94,e)*(1.-smoothstep(.94,.97,e))*.35;if(rim)c*=1.12;
 float ao=1.;vec2 D[6];D[0]=vec2(1,0);D[1]=vec2(-1,0);D[2]=vec2(.5,-.866);D[3]=vec2(-.5,-.866);D[4]=vec2(.5,.866);D[5]=vec2(-.5,.866);float A[6];A[0]=vO.x;A[1]=vO.y;A[2]=vO.z;A[3]=vQ.x;A[4]=vQ.y;A[5]=vQ.z;
 for(int i=0;i<6;i++){float d=.866-dot(vL.xz,D[i]);ao*=1.-A[i]*.62*smoothstep(.62,0.,d);}c*=ao;
}else{float y=vL.y;vec2 q=vec2(dot(vW.xz,vec2(N.z,-N.x)),y);vec2 px=floor(q*18.)/18.;float hang=.09+.17*n2(vec2(px.x*4.5,vK.w))+.05*n2(vec2(px.x*17.,3.));vec3 g=land(vK.x,uv);if(vK.z>.5&&vK.z<1.5)g=land(5.,uv);
 vec3 dirt=vK.x<.5?vec3(.20,.105,.052):vK.x<1.5?vec3(.21,.10,.045):vK.x<2.5?vec3(.085,.075,.072):vK.x<3.5?vec3(.21,.24,.31):vec3(.055,.042,.044);float st=n2(vec2(px.x*1.3,px.y*5.+vK.w));float bl=n2(px*vec2(3.2,4.6)+9.);dirt*=.62+.55*st+.35*step(.62,bl);{float ry=floor(y*1.7+n2(vec2(px.x*.6,vK.w))*1.2);float rx=floor(q.x*1.15+ry*.5+.5);float rh=h1(rx*3.7+ry*11.3+floor(vK.w));vec2 rf=vec2(fract(q.x*1.15+ry*.5+.5),fract(y*1.7+n2(vec2(px.x*.6,vK.w))*1.2));vec3 rock=(vK.x<1.5?vec3(.17,.14,.13):vK.x<2.5?vec3(.10,.10,.12):vK.x<3.5?vec3(.24,.27,.35):vec3(.07,.055,.06))*(.6+.7*rh)*(.75+.5*n2(px*vec2(3.,5.)))*mix(.45,1.,smoothstep(0.,.14,rf.y)*smoothstep(0.,.08,rf.x));rock*=1.+.5*smoothstep(.8,1.,rf.y);dirt=mix(dirt,rock,smoothstep(.75,1.5,y+n2(vec2(px.x*2.,vK.w))*.6));}if(vK.x>3.5)dirt+=vec3(1.4,.28,.03)*pow(n2(px*vec2(2.2,3.)+uTime*.12),7.)*2.6;
 c=px.y<hang?g*.86:dirt;c*=px.y>hang&&px.y<hang+.06?.55:1.;c*=1./(1.+max(y-.4,0.)*.32);}
if(vK.z>2.5&&!top&&!rim){float by=floor(vL.y*3.4);vec2 bq=vec2(dot(vW.xz,vec2(N.z,-N.x))*2.1+mod(by,2.)*.5,vL.y*3.4);vec2 bf=fract(bq);float m=step(.07,bf.x)*step(.11,bf.y);c=vec3(.30,.255,.215)*(.62+.6*h1(floor(bq.x)*7.+by*13.+vK.w))*(.35+.65*m)*(1.-smoothstep(1.6,4.2,vL.y)*.45);c+=.05*step(bf.y,.24)*m;}if(vK.z>2.5&&(top||rim))c=mix(c,vec3(.33,.29,.25)*(.75+.4*n2(vW.xz*6.)),.85);
if(vT.a>0.){float r=smoothstep(.74,.93,e)*(1.-smoothstep(.965,1.,e));vec3 k=vT.rgb*vT.rgb;float fill=min(vT.a,1.);float lu=clamp(dot(c,vec3(.6,1.3,.4)),0.,1.);c=mix(c,k*(.17+lu*.26),min(1.,fill*(top?1.12:.6)));c+=k*r*fill*1.15*step(vSide,1.5);}
float dif=max(dot(N,uSun),0.);float s=dif>0.?shade(vW+N*.06,.0014):0.;float sky=N.y*.5+.5;
c=c*(uAmb*(.55+.75*sky)+uSunC*dif*s+torch(vW)*(top||rim?1.:.45));if(vK.x>2.5&&vK.x<3.5&&top){vec2 g=mod(floor(vW.xz*24.),61.);c+=uSunC*s*pow(h1(g.x*1.37+g.y*83.1),42.)*.9;}
o=vec4(fog(c,vW),1.);}`;
export const TILE_D = `in vec4 aP;in vec4 iA;in vec4 iB;${COMMON}void main(){float top=iA.z+lift(iB.w,iA.w)+tap(iA.xy);float y=aP.w<.5?top:aP.w<2.5?top-.055:top-6.5;gl_Position=uLVP*vec4(iA.x+aP.x,y,iA.y+aP.z,1.);}`;
export const NONE_F = `void main(){}`;
// ---------- the figures: flat pictures that stand in the land and take its light ----------
const FIG = `in vec2 aQ;in vec4 iP;in vec4 iU;in vec4 iS;in vec4 iF;in vec4 iC;uniform vec3 uRight,uUp;
vec3 place(vec3 R,vec3 U,out vec2 uv){float q=aQ.x;if(iF.x>.5)q=-q;uv=vec2(mix(iU.x,iU.z,q+.5),mix(iU.w,iU.y,aQ.y));float g=iF.w;float up=g<0.?0.:lift(g,fract(iP.w*13.7))+tap(iP.xz);float sw=iF.y*aQ.y*aQ.y*(sin(uTime*1.3+iP.x*.7+iP.z*.5)*.045+sin(uTime*2.9+iP.x)*.014)*iS.y;return iP.xyz+vec3(0,up,0)+R*(aQ.x*iS.x+sw)+U*aQ.y*iS.y;}`;
export const FIG_V = `${COMMON}${FIG}out vec2 vU;out vec3 vW,vB;flat out vec3 vI2;flat out vec4 vI;out vec4 vC;flat out vec4 vR;out float vY;void main(){vec2 uv;vW=place(uRight,uUp,uv);vU=uv;vB=vec3(iP.x,vW.y,iP.z)+uSun*.35;vI2=vec3(iP.x,iP.y+(iF.w<0.?0.:lift(iF.w,fract(iP.w*13.7)))+iS.y*.45,iP.z)+uSun*.35;vI=vec4(iS.z,iF.z,iS.w,iF.x);vC=iC;vR=iU;vY=aQ.y;gl_Position=uVP*vec4(vW,1.);}`;
export const FIG_F = `${COMMON}${SHADOW}${TORCH}
in vec2 vU;in vec3 vW,vB;flat in vec3 vI2;flat in vec4 vI;in vec4 vC;flat in vec4 vR;in float vY;uniform sampler2DArray uArt;uniform vec3 uRight,uUp;out vec4 o;
void main(){vec2 sz=vec2(1024.);vec2 t=vU*sz;vec2 f=fract(t-.5);vec2 w=max(fwidth(t),.001);vec2 k=clamp((f-.5)/min(w,1.)+.5,0.,1.);vec2 uv=(floor(t-.5)+.5+k)/sz;vec4 c=textureGrad(uArt,vec3(uv,vI.x),dFdx(vU)*.7,dFdy(vU)*.7);if(c.a<.02)discard;float a=c.a;c.rgb/=a;a=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.)*vI.z;if(a<.05)discard;
vec3 b=c.rgb*c.rgb;vec2 L=vec2(dot(uSun,uRight),dot(uSun,uUp));L/=length(L)+.001;float flip=vI.w>.5?-1.:1.;vec2 q=clamp(vU+vec2(L.x*flip,-L.y)*3.5/sz,vR.xy,vR.zw);float edge=1.-texture(uArt,vec3(q,vI.x)).a;
float s=mix(shade(vI2,.0022),shade(vB,.0022),.3);float lum=dot(b,vec3(.3,.6,.1));vec3 col=b*(uAmb*1.12+uSunC*.72*s+torch(vB)*1.1);col+=(b*.7+.06)*uSunC*edge*s*1.25;col*=mix(.66,1.,smoothstep(0.,.22,vY));
float warm=smoothstep(.12,.5,b.r-b.b)*smoothstep(.3,.75,b.r)*smoothstep(.1,.45,b.g);col+=vec3(1.9,.95,.3)*warm*vI.y*(uNight*1.7+.04);
if(vC.a>0.){if(vC.a<.99)col=mix(col,vC.rgb*(.25+lum*1.5),vC.a);else col=vC.rgb;}
o=vec4(fog(col,vW),a);}`;
export const FIG_D = `${COMMON}${FIG}out vec2 vU;flat out vec2 vI;void main(){vec2 uv;vec3 w=place(normalize(vec3(uSun.z,0.,-uSun.x)),vec3(0,1,0),uv);vU=uv;vI=vec2(iS.z,iS.w);gl_Position=uLVP*vec4(w,1.);}`;
export const FIG_DF = `in vec2 vU;flat in vec2 vI;uniform sampler2DArray uArt;void main(){if(texture(uArt,vec3(vU,vI.x)).a*vI.y<.5)discard;}`;
// ---------- cloth in the wind ----------
export const FLAG_V = `in vec2 aQ;in vec4 iP;in vec4 iG;${COMMON}uniform vec3 uRight;out vec2 vU;out vec3 vW,vN;flat out float vK;void main(){float up=iG.w<0.?0.:lift(iG.w,.3)+tap(iP.xz);float x=aQ.x;float a=x*x*.16+x*.07;float t=uTime*4.2-x*6.+iP.w*9.;float z=sin(t)*a+sin(t*.6+aQ.y*3.)*a*.6;float dz=cos(t)*a*-6.;vec3 R=normalize(uRight+vec3(0.,0.,-.25)),B=normalize(cross(R,vec3(0,1,0)));vW=iP.xyz+vec3(0,up,0)+R*x*iG.x+vec3(0,1,0)*(aQ.y*iG.y-x*x*.12*iG.y+sin(t*.7)*a*.3)+B*z*iG.x;vN=normalize(B-R*dz*.35);vU=vec2((x+iG.z)/8.,1.-aQ.y);vK=iG.z;gl_Position=uVP*vec4(vW,1.);}`;
export const FLAG_F = `${COMMON}${SHADOW}${TORCH}in vec2 vU;in vec3 vW,vN;flat in float vK;uniform sampler2D uCloth;out vec4 o;void main(){vec4 c=texture(uCloth,vU);if(c.a<.5)discard;vec3 b=c.rgb*c.rgb;float d=dot(normalize(vN),uSun);float s=shade(vW,.002);vec3 v=b*(uAmb*1.2+uSunC*(abs(d)*.75+.22)*s+torch(vW));float e=1.-exp(-pow(distance(vW,uEye)*uFogD,2.2));o=vec4(mix(v,uFogC,e),1.);}`;
export const FLAG_D = `in vec2 aQ;in vec4 iP;in vec4 iG;${COMMON}uniform vec3 uRight;void main(){float up=iG.w<0.?0.:lift(iG.w,.3);vec3 w=iP.xyz+vec3(0,up,0)+normalize(uRight+vec3(0,0,-.25))*aQ.x*iG.x+vec3(0,aQ.y*iG.y,0);gl_Position=uLVP*vec4(w,1.);}`;
// ---------- sky ----------
export const SKY_V = `out vec2 vP;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;vP=p;gl_Position=vec4(p,1.,1.);}`;
export const SKY_F = `${COMMON}in vec2 vP;uniform mat4 uInv;uniform float uCloud;out vec4 o;
uniform sampler3D uNoise;float n(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNoise,vec3((i+f*f*(3.-2.*f)+.5)/32.,.0156),0.).r;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec4 q=uInv*vec4(vP,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);float y=max(d.y,0.);vec3 c=mix(uFogC,uSkyT,pow(smoothstep(0.,.55,y),.7));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,8.)*.16+pow(s,90.)*.5);
float disc=smoothstep(.9988,.9993,s);c+=mix(uSunC*3.5,vec3(1.5,1.6,1.9)*(.75+.3*n(d.xy*60.)),uNight)*disc;
if(y>.004){vec2 p=d.xz/(y+.12)*1.05+vec2(uTime*.012,uTime*.004);float f=fbm(p*1.3);float k=smoothstep(1.-uCloud,1.35-uCloud*.7,f+.12)*smoothstep(0.,.10,y);float l=fbm(p*1.3+uSun.xz*.22);vec3 lit=mix(uFogC*.75+uAmb*.35,uSunC*.75+uFogC*.65,clamp(.55+(f-l)*2.6,0.,1.));c=mix(c,lit,k*.88);
 if(uNight>.02){vec2 g=floor(d.xz/(y+.35)*170.);float r=h1(g.x+g.y*311.);c+=vec3(.9,.95,1.1)*step(.9965,r)*(.4+.6*sin(uTime*(1.+r*3.)+r*99.))*uNight*(1.-k)*smoothstep(.02,.2,y);float au=n(vec2(d.x*4.+uTime*.05,1.))*smoothstep(.05,.3,y)*smoothstep(.75,.3,y);c+=vec3(.05,.45,.32)*au*au*uNight*.55*(.6+.4*sin(d.x*40.+uTime));}}
o=vec4(c,1.);}`;
// ---------- small lights, leaves, snow, sparks ----------
export const DUST_V = `in vec4 iR;${COMMON}uniform vec3 uMid;uniform vec4 uDust;uniform float uPx;out vec4 vC;flat out float vS;
void main(){vec3 b=vec3(26.,11.,26.);float t=uTime;vec3 p=iR.xyz*b;float k=uDust.x;vec3 v=k<.5?vec3(.25,.05,.1):k<1.5?vec3(.9,-.75,.2):k<2.5?vec3(.18,.0,.1):k<3.5?vec3(.55,-1.15,.2):vec3(.5,1.05,-.2);p+=v*t*(.5+iR.w)+vec3(sin(t*.9+iR.w*40.),sin(t*.7+iR.w*77.)*.6,cos(t*.8+iR.w*31.))*.5;p=mod(p-uMid+b*.5,b)+uMid-b*.5;p.y=mod(p.y,11.)+.2;vec4 q=uVP*vec4(p,1.);gl_Position=q;float d=q.w;
vec3 c=k<.5?vec3(1.,.95,.65)*.7:k<1.5?mix(vec3(.75,.22,.05),vec3(.85,.5,.08),iR.w):k<2.5?vec3(.75,1.5,.45)*(.35+.65*max(0.,sin(t*(1.+iR.w)+iR.x*50.)))*1.8:k<3.5?vec3(.95):vec3(2.6,.75,.14)*(.6+.4*sin(t*9.+iR.w*60.));float sz=k<.5?.035:k<1.5?.085:k<2.5?.06:k<3.5?.06:.045;gl_PointSize=clamp(sz*(.6+iR.w)*uPx/d,1.,26.);float a=uDust.y*step(iR.w*.0+iR.x,uDust.z)*smoothstep(.6,3.,d)*(1.-smoothstep(14.,24.,d));vC=vec4(k>1.5&&k<2.5||k>3.5?c:c*(uAmb+uSunC*.6),a);vS=k;}`;
export const DUST_F = `in vec4 vC;flat in float vS;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);float a=vS>.5&&vS<1.5?step(abs(p.x)+abs(p.y)*1.7,1.):smoothstep(1.,.1,r);o=vec4(vC.rgb,vC.a*a);if(o.a<.01)discard;}`;
// ---------- after the picture: glow, miniature, colour ----------
export const FULL_V = `out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
export const DOWN_F = `in vec2 vU;uniform sampler2D uT;uniform vec2 uPix;uniform float uCut;out vec4 o;vec3 g(vec2 p){vec3 c=texture(uT,vU+p*uPix).rgb;return min(c,vec3(12.));}void main(){vec3 c=g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1));c*=.25;if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCut,uCut*2.6,l);}o=vec4(c,1.);}`;
export const BLUR_F = `in vec2 vU;uniform sampler2D uT;uniform vec2 uPix;out vec4 o;void main(){vec3 c=texture(uT,vU).rgb*.227;c+=(texture(uT,vU+uPix*1.385).rgb+texture(uT,vU-uPix*1.385).rgb)*.316;c+=(texture(uT,vU+uPix*3.23).rgb+texture(uT,vU-uPix*3.23).rgb)*.0703;o=vec4(c,1.);}`;
export const LAST_F = `in vec2 vU;uniform sampler2D uT,uB1,uB2,uB3,uSoftT;uniform vec4 uLens;uniform float uTime,uGlow,uDark,uFlash;uniform vec3 uTone;out vec4 o;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,vU).rgb;float m=smoothstep(uLens.y,uLens.z,abs(vU.y-uLens.x))*uLens.w;c=mix(c,texture(uSoftT,vU).rgb,m);vec3 b=texture(uB1,vU).rgb*.5+texture(uB2,vU).rgb*.6+texture(uB3,vU).rgb*.7;c+=b*uGlow;c=film(c*1.02);c=pow(c,vec3(1./2.1));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.28);c*=mix(vec3(1.),uTone,.5);vec2 q=vU-.5;c*=1.-dot(q,q)*uDark;c+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.98,78.23)))*43758.5)-.5)*.018;c=mix(c,vec3(1.,.95,.85),uFlash);o=vec4(c,1.);}`;
