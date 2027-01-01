// The two backdrops of the opening, drawn in WebGL2: a railway tunnel, and dials and photos adrift in fog.
// The scene is drawn in HDR first; POST then adds glow, lens colour and grain.

const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray T; uniform float t; uniform vec2 res;
in vec2 uv; out vec4 O;
#define PI 3.14159265
#define ASP vec2(res.x/res.y,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float S(float a,float b,float x){return smoothstep(a,b,x);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// a photo, mirrored at its edges
vec3 E(int i,vec2 p,float lod){p=abs(fract(p*.5+.5)*2.-1.);return textureLod(T,vec3(clamp(p,.002,.998),i),lod).rgb;}
`

/** photos: 0 rails, 1 station */
export const TUNNEL = `${COMMON}
uniform float trav,speed,burn,out_; uniform vec2 vp; uniform vec4 G[12]; uniform float Ga[12];
vec3 tunnel(vec2 p){
  vec2 q=(p-vp)*ASP;q*=rot(.16*sin(t*.9)+.05);
  // a phone is tall, so the tunnel is too
  vec2 k=res.x>res.y?vec2(.58,.95):vec2(1.1,.52);
  float r=max(abs(q.x)*k.x,abs(q.y)*k.y)+1e-4;bool side=abs(q.x)*k.x>abs(q.y)*k.y;
  float u=side?q.y*k.y/r:q.x*k.x/r;float f=side?(q.x>0.?0.:1.):(q.y>0.?2.:3.);
  float z=.3/r,zz=z+trav;
  // photos of the line side, dragged out along the direction of travel
  vec3 c=vec3(0);float j=ign(gl_FragCoord.xy);
  for(int i=0;i<6;i++){float d=(float(i)+j)/6.*speed*1.1;c+=E(f==3.?1:0,vec2((zz+d)*.16+f*.37,u*.42+.5),3.);}
  c/=6.;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,1.,.8),.55);c=pow(c,vec3(1.7))*1.25;
  // light smeared into threads
  float th=n2(vec2(u*46.+f*31.,zz*.35)),th2=n2(vec2(u*150.+f*11.,zz*.6));
  vec3 tint=mix(vec3(.55,1.,.7),f<2.?vec3(.5,.75,1.):vec3(1.,.93,.72),h1(floor(u*9.)+f*7.));
  c+=tint*(pow(th,11.)*3.2+pow(th2,20.)*7.)*S(.06,.5,r)*(.35+.65*n2(vec2(zz*.5+u*3.,f)));
  // lamps overhead, lit windows going by, and the rails
  if(f==3.)c+=vec3(1.,.97,.86)*S(.2,.15,abs(abs(u)-.34))*S(.5,.42,abs(fract(zz*.55)-.5)*2.)*2.2*S(.05,.3,r);
  if(f<2.)c+=vec3(.7,1.,.86)*S(.13,.1,abs(u+.32))*step(.45,h1(floor(zz*1.3)+f*3.))*S(.5,.35,abs(fract(zz*1.3)-.5))*1.5;
  if(f==2.){float rl=S(.022,.008,abs(abs(u)-.36));c=mix(c,vec3(.85,1.,.95)*(1.4+1.4*n2(vec2(zz*.7,3.))),rl);c*=mix(.62,1.,rl);}
  // drawn frames rushing past
  float fw=min(.3/(r*r)/res.y,1.),g=fract(zz*.28),w=max(.006,fw*.45);c+=vec3(.85,1.,.95)*S(w*.8,0.,min(g,1.-g))*.9*S(.05,.3,r);
  // haze and the light ahead
  c=mix(c,vec3(.80,1.,.87)*1.25,exp(-r*r*34.)*.9);c+=vec3(.7,1.,.82)*.012/(r+.02);c*=mix(1.,.72,S(.3,1.1,r));
  return c;
}
float flower(vec2 q){float a=atan(q.y,q.x),r=length(q);float k=abs(fract(a/(PI/3.))-.5)*PI/3.;vec2 e=vec2(r*cos(k)-.62,r*sin(k))/vec2(.4,.2);return S(1.15,.85,length(e))+S(.19,.15,r);}
// how far a point is from the outline of a rectangle, in pixels
float rim(vec2 p,vec4 r){vec2 c=(r.xy+r.zw)*.5,h=(r.zw-r.xy)*.5;vec2 q=(abs(p-c)-h)*res;return abs(length(max(q,0.))+min(max(q.x,q.y),0.));}
void main(){vec2 p=uv;
  vec3 c=vec3(0);
  if(out_<1.){
    c=tunnel(p)*S(0.,.35,t);
    // flowers caught in the slipstream
    for(int i=0;i<6;i++){float n=float(i),g=fract(trav*.045+n*.167),s=.01*exp(g*4.6),a=n*2.4+1.;vec2 o=vec2(cos(a),sin(a))*(.10+.05*h1(n+2.));float v=0.;
      for(int m=0;m<4;m++){float b=1.-float(m)*.07*speed;v+=flower(((p-vp)*ASP/(s*9.)/b-o)*rot(n+trav*.1)*mat2(22.,0.,0.,22.))*(1.-float(m)*.2);}
      c+=vec3(.95,1.,.97)*v*.3*S(.1,.35,g)*S(1.,.7,g);}
    // the light that each piece of the page drags behind it
    for(int i=0;i<12;i++){if(Ga[i]<=0.)continue;float e=rim(p,G[i]);c+=vec3(.75,1.,.9)*(S(1.6,.2,e)+exp(-e*.07)*.14)*Ga[i];}
  }
  // exposure runs away from the light ahead
  float d=length((p-vp)*ASP);c*=1.+burn*1.6;c+=vec3(.86,1.,.9)*burn*burn*2.6*exp(-d*2.6*(1.5-burn));
  O=vec4(mix(c,vec3(1),out_),1);}`

/** photos: 0 sky, then the ones named in Qa.x */
export const DRIFT = `${COMMON}
uniform vec3 cam; uniform mat3 rotm; uniform float focus,aper,day,flare; uniform int N; uniform vec4 Qc[16],Qa[16],Qu[16],Qv[16]; uniform vec2 sun;
// Qc: centre, kind (0 photo, 1 dial, 2 dots, 3 pane of glass)   Qa: photo, opacity, brightness   Qu, Qv: half axes
// Colours are the home page's: the mellow green of its header, and the red of its strip. Where the two meet the fog goes dark, not brown.
const vec3 CREAM=vec3(.96,1.,.86),ROSE=vec3(.86,.16,.32);
vec3 green(float l){return mix(mix(vec3(.045,.075,.065),vec3(.33,.43,.34),S(0.,.55,l)),vec3(.88,.93,.76),S(.45,1.,l));}
vec3 red(float l){return mix(mix(vec3(.06,.008,.025),vec3(.52,.05,.18),S(0.,.55,l)),vec3(.95,.74,.70),S(.5,1.,l));}
float grey(vec3 c){return dot(c,vec3(.3,.55,.15));}
// x: how much of it there is, y: how much of that is the red arcs
vec2 dial(vec2 q,float soft,float seed){float r=length(q),a=atan(q.y,q.x),s=soft+.0025,o=0.,z=0.;
  o+=S(s*1.5,0.,abs(r-.96))*.9;o+=S(s*1.3,0.,abs(r-.7))*.5;
  float w=abs(fract(a/(2.*PI)*120.+.5)-.5)/120.*2.*PI*r;o+=S(s*1.2,0.,w)*S(.86,.87,r)*S(.935,.925,r)*.8;
  float w2=abs(fract(a/(2.*PI)*36.+.5)-.5)/36.*2.*PI*r;o+=S(s*1.4,0.,length(vec2(w2,r-.78)));
  z+=S(s*4.,s*2.,abs(r-.62))*step(mod(a+t*.7+seed,2.*PI),1.9);z+=S(s*2.5,s,abs(r-.55))*step(mod(-a+t*1.1+seed*2.,2.*PI),3.4)*.7;o+=z;
  o+=S(s*1.2,0.,min(abs(q.x),abs(q.y)))*step(r,1.1)*step(.2,r)*.22;return vec2(o,z/max(o,1e-3));}
vec3 fogc(vec2 d){float l=mix(.04,.42,S(.5,-.55,d.y));
  l=mix(l,grey(E(0,vec2(d.x*.5+.5+t*.01,d.y*.6+.55),3.))*.7,.45);
  float w=S(.0,1.1,d.y*.8-(d.x-sun.x)*.6+.5*(n2(d*1.5+t*.05)-.5));
  vec3 c=green(l)*S(.85,.1,w)+red(l*.9+.1)*S(.25,1.,w);
  return c+CREAM*.30*exp(-length(d-sun)*2.1);}
void main(){vec2 s=(uv-.5)*ASP;vec3 ro=cam,rd=rotm*normalize(vec3(s,-1.3)),sd=normalize(rd);
  vec3 fog=mix(fogc(s+sd.xy*.5),vec3(1),day),c=fog;float j=ign(gl_FragCoord.xy)*6.283;
  for(int i=0;i<N;i++){
    vec3 u=Qu[i].xyz,v=Qv[i].xyz,n=cross(u,v);float dn=dot(rd,n);if(abs(dn)<1e-6)continue;float k=dot(Qc[i].xyz-ro,n)/dn;if(k<.04)continue;
    vec3 h=ro+rd*k-Qc[i].xyz;vec2 q=vec2(dot(h,u)/dot(u,u),dot(h,v)/dot(v,v)); // -1..1
    float coc=aper*abs(1./focus-1./k);if(coc<.0007)coc=0.;
    float lu=length(u),lv=length(v),sr=coc*k/lu; // blur, in units of the quad
    if(max(abs(q.x),abs(q.y))>1.06+sr)continue;
    float kind=Qc[i].w,al=0.;vec3 col=vec3(0);
    if(kind<.5||kind>2.5){
      vec2 m=(1.-abs(q))*vec2(lu,lv);float e=min(m.x,m.y),sf=.0016*k+coc*k*.5,ins=S(-sf,sf,e),ed=S(sf+.0022,0.,abs(e));
      float sheen=pow(max(0.,sin((q.x*.5+q.y*.3)*3.+t*1.1+float(i))),10.);
      if(kind<.5){vec3 tx=vec3(0);float lod=max(0.,log2(max(k/(lu*2.)/res.y*1000.,coc*k/(lu*2.)*460.)));
        for(int b=0;b<8;b++){float r=sqrt((float(b)+.5)/8.)*sr*.5,a=float(b)*2.39996+j;tx+=textureLod(T,vec3(clamp(q*.5+.5+vec2(cos(a),sin(a)*lu/lv)*r,.002,.998),Qa[i].x),lod).rgb/8.;}
        float g=grey(tx);tx=mix(mod(float(i),3.)<1.?red(g):green(g),tx,.15);col=tx*Qa[i].z*ins+sheen*ins*.1;al=ins;}
      else{col=vec3(.82,.92,.72)*ins*(.10+.16*sheen);al=ins*.16;}
      float lw=ed/(1.+coc*240.);col+=CREAM*lw*1.2;al=max(al,lw);}
    else if(kind<1.5){vec2 o=dial(q,sr*.8+.0012*k/lu,float(i));al=clamp(o.x,0.,1.)*.8/(1.+sr*26.);col=mix(CREAM,ROSE,o.y)*al*Qa[i].z;}
    else{vec2 g=(q*.5+.5)*vec2(44.,26.),id=floor(g);float on=step(.3,h2(id))*step(.36,h2(floor(id/4.)+9.)),sf=sr*13.;al=on*S(.24+sf,.16-sf*.3,length(fract(g)-.5))/(1.+sf*6.)*.75*step(max(abs(q.x),abs(q.y)),1.);col=CREAM*al;}
    float a=Qa[i].y*S(.16,.62,k);col=mix(col,fog*al,(1.-exp(-max(0.,k-.9)*.55))*(1.-day)*.8);
    c=c*(1.-al*a)+col*a;
  }
  // dust
  for(int i=0;i<3;i++){float z=1.+float(i)*.8;vec2 g=(s*rot(.2*float(i))+ro.xy*.5/z+t*.02)*z*7.,id=floor(g),o=vec2(h2(id),h2(id+7.))*.7+.15;c+=CREAM*S(.05,.0,length(fract(g)-o))*step(.72,h2(id+3.))*.3*(1.-day);}
  // the light source and its flat flare
  float fd=length(s-sun),sx=abs(s.x-sun.x),sy=abs(s.y-sun.y);c+=flare*(CREAM*(.0062/(fd*fd+.012)+exp(-sy*90.-sx*3.)*.7)+ROSE*(exp(-sy*60.-sx*1.3)*.7+exp(-sy*14.-sx*2.)*.16));
  O=vec4(c,1);}`

export const POST = `#version 300 es
precision highp float;uniform sampler2D S0;uniform vec2 res;uniform float t,bloom,ca,grain,vig;in vec2 uv;out vec4 O;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 A(vec2 p,float l){return textureLod(S0,p,l).rgb;}
vec3 tent(vec2 p,float l){vec2 e=exp2(l)/res,x=vec2(e.x,0),y=vec2(0,e.y),d=vec2(e.x,-e.y);return (A(p,l)*4.+(A(p+x,l)+A(p-x,l)+A(p+y,l)+A(p-y,l))*2.+A(p+e,l)+A(p-e,l)+A(p+d,l)+A(p-d,l))/16.;}
void main(){vec2 p=vec2(uv.x,1.-uv.y),d=p-.5,o=d*dot(d,d)*ca*3.6;vec3 c=vec3(A(p+o,0.).r,A(p,0.).g,A(p-o,0.).b);
  if(bloom>0.){vec3 b=vec3(0);float w=0.;for(int i=2;i<8;i++){float k=1.-float(i-2)*.1;b+=tent(p,float(i))*k;w+=k;}c+=max(b/w-.34,0.)*1.65*bloom*(1.-min(c,1.)*.55);}
  c*=1.-vig*dot(d,d)*1.5;
  float m=max(c.r,max(c.g,c.b))-1.;if(m>0.)c=mix(c,vec3(1),1.-exp(-m*1.1));
  float g=h2(gl_FragCoord.xy+fract(t*7.13)*311.)+h2(gl_FragCoord.xy*1.3+fract(t*3.7)*97.)-1.;c+=g*grain*(1.-.6*clamp(dot(c,vec3(.33)),0.,1.));
  O=vec4(clamp(c,0.,1.),1);}`
