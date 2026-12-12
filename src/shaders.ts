// All radiance is evaluated in moving studio coordinates. No textures or wall clock.
export const quad = `#version 300 es
void main(){
  vec2 pos=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(pos*2.-1.,0.,1.);
}`
export const header = `#version 300 es
precision highp float;
out vec4 frag;
uniform vec2 res, center;
uniform float tm, zoom, yaw, pitch, roll, metal, exposure, phase, paper, clearBg, shape;
uniform vec3 tint;
const float PI=3.141592654;
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float grain(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z)-.5;
}
vec2 screen(){return (gl_FragCoord.xy-.5*res)/res.y;}
vec2 origin(){return vec2((center.x-.5)*res.x/res.y,.5-center.y);}
vec3 tonemap(vec3 x){
 x=max(x,vec3(0.));
 return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.45455));
}
vec3 finish(vec3 col) {
 return col+grain(gl_FragCoord.xy+floor(tm*24.))*(.014+.022*(1.-abs(col.g-.5)*2.));
}
`

export const sculpture =
  header +
  `
mat3 orientation;
float sdf(vec3 w) {
 vec3 p=orientation*w;
 float a=atan(p.y,p.x);
 float b=3.*a+tm*.33;
 vec2 q=vec2(length(p.xy)-(.992+.087*cos(b)),p.z-.247*sin(b));
 q=rot(1.5*a+tm*.4+phase)*q;
 float rib=cos(q.x*100.)*.00036*metal*shape;
 vec2 d=abs(q)-vec2(.422,.215+rib);
 return length(max(d+.112,0.))+min(max(d.x,d.y)+.112,0.)-.112;
}
vec3 normal(vec3 p){
 const vec2 e=vec2(.001,0.);
 return normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy),sdf(p+e.yxy)-sdf(p-e.yxy),sdf(p+e.yyx)-sdf(p-e.yyx)));
}
float band(float d,float w,float blur){return 1.-smoothstep(w,w+blur,abs(d));}
vec3 sky(vec3 r,vec3 pos,float rough) {
 r.xz=rot(tm*.23+phase*.26)*r.xz;
 r+=pos*.083;
 float x=r.x,y=r.y,z=r.z;
 float h=y+.33*x-.13*z;
 float panel=y-.38*x-.065*z;
 vec3 l=vec3(.002,.003,.006);
 // overhead softboxes, edge strips, reflected horizon and negative fill
 l+=vec3(.73,.83,1.)*pow(sat(.28+y*.85-z*.08),6.)*1.37;
 l+=vec3(.63,.77,1.)*band(h-.64,.083,.038+rough*.34)*(.37+1.4*sat(z+.6));
 l+=vec3(1.,.99,.96)*band(panel-.24,.013,.012+rough*.1)*3.*sat(-x+.23);
 l+=vec3(.94,.98,1.)*band(panel-.32,.008,.03+rough*.1)*sat(-x+.15);
 l+=vec3(.43,.58,.87)*band(h+.48,.003,.38+rough*.3)*.21;
 l+=vec3(.91,.96,1.)*band(h+.52,.018,.025+rough*.13)*sat(z+.8)*1.7;
 l+=vec3(.22,.32,.57)*band(z+.42,.023,.13+rough*.1)*sat(.6-y)*.42;
 l+=vec3(.99,.99,1.)*band(z+.79,.035,.018+rough*.1)*sat(.8-x)*1.2;
 l+=tint*tint*band(y-.18*z+.18,.013,.15+rough*.3)*sat(x+.1)*1.6;
 l+=vec3(.037,.18,1.)*sat(-x-z)*band(y-.11,.05,.52)*.62;
 l+=vec3(1.,.25,.064)*band(panel+.16,.005,.16)*sat(-z+.2)*.62;
 return l;
}
vec3 shade(vec3 p, vec3 v,vec3 n){
 float ndv=sat(dot(n,-v));
 float fres=pow(1.-ndv,3.);
 float ao=sat(.56*sdf(p+n*.23)/.23+.44*sdf(p+n*.48)/.48);
 ao=mix(.12,1.,ao*ao);
 vec3 r=reflect(v,n);
 vec3 L=normalize(vec3(-.4,.85,.64));
 float soft=sat(dot(n,L)*.62+.4);
 vec3 paint=(.012+pow(soft,1.75)*.77)*tint*tint;
 paint+=vec3(.018,.024,.06)*soft*soft;
 paint+=vec3(1.,.97,1.)*(.13*pow(sat(dot(L,r)),13.)+.56*pow(sat(dot(normalize(vec3(.9,.4,-.15)),r)),29.));
 paint+=vec3(.34,.55,1.)*pow(sat(dot(n,normalize(vec3(-.35,-.96,-.4)))),6.)*.31;
 paint+=fres*(.11+.42*soft)*mix(vec3(.46,.63,1.),vec3(1.),paper);
 if(metal<.001)return paint*ao;
 // Split the studio reflections along a dispersive coat.
 vec3 d=vec3(.019,.028,.035)*(.4+fres*1.6);
 vec3 s=vec3(sky(r+d,p,0.).r,sky(r,p,0.).g,sky(r-d,p,0.).b);
 vec3 q=refract(v,n,.68);
 vec3 i=reflect(q,normalize(n+p*.58));
 vec3 inner=vec3(sky(i+d*2.,-p,.3).r,sky(i,-p,.3).g,sky(i-d*2.,-p,.3).b);
 vec3 film=.5+.5*cos(vec3(.4,2.4,4.8)+ndv*23.+p.y*3.+tm*.66);
 vec3 silver=(s*(.54+.59*fres)+inner*.095)*(vec3(.73,.83,.95)+film*.36);
 silver+=fres*(.23+.16*sin(p.y*8.+tm))*(.05+film*film*vec3(.96,1.,1.5));
 silver+=vec3(.009,.018,.045)*soft*soft;
 silver+=pow(sat(dot(r,L)),260.)*3.;
 silver=mix(vec3(dot(silver,vec3(.24,.64,.12))),silver,.74);return mix(paint,silver*.7,metal)*ao;
}
void main(){
 vec2 xy=screen(), uv=(xy-origin())/zoom;
 vec3 dark=vec3(.012,.015,.025)+vec3(.04,.064,.125)*exp(-dot(uv,uv)*4.);
 vec3 light=vec3(.95,.95,.955)-.054*dot(xy,xy)+.018*xy.y;
 float shadow=exp(-sq((uv.y+.433)*25.)-sq(uv.x*4.6));
 light-=vec3(.18,.17,.14)*shadow;
 vec3 base=mix(dark,light,paper);
 vec3 ro=vec3(0,0,5.8), rd=normalize(vec3(uv*3.42,-5.8));
 float cx=cos(pitch),sx=sin(pitch),cy=cos(yaw),sy=sin(yaw),cz=cos(roll),sz=sin(roll);
 orientation=mat3(cy,0.,sy,0.,1.,0.,-sy,0.,cy)*mat3(1.,0.,0.,0.,cx,-sx,0.,sx,cx)*mat3(cz,-sz,0.,sz,cz,0.,0.,0.,1.);
 float b=dot(ro,rd), disc=b*b-30.75;
 float a=1.-clearBg;
 if(disc>0.){
   float depth=-b-sqrt(disc), stop=-b+sqrt(disc);
   float soft=1.;
   vec3 p;
   for(int j=0;j<114;j++){
     p=ro+rd*depth;
     float s=sdf(p);
     if(s<.00042/zoom){
       vec3 n=normal(p);
       vec3 col=shade(p,rd,n)*exposure;
       base=tonemap(col);
       a=1.;
       break;
     }
     depth+=s*.59;
     if(depth>stop)break;
   }
 }
 frag=vec4(finish(base),a);
}`

export const veil =
  header +
  `
float ridge(float p,float w){return w/(w+abs(p));}
vec3 prism(float a){return .53+.47*cos(vec3(0.,2.,4.)+a);}
void main(){
 vec2 uv=rot(roll)*(screen()-origin())/zoom;
 float x=uv.x, y=uv.y;
 float a=tm*.54+phase;
 vec3 c=vec3(.0015,.002,.004);
 if(shape>.5){
   // Anamorphic pulse with asymmetric diffraction and ghost images
   float d=length(uv);
   vec2 s=vec2(x,y*1.6);
   float ang=atan(s.y,s.x);
   float axial=.01*ridge(y,.004)*exp(-abs(x)*2.);
   float streak=pow(sat(1.-abs(x)*.9),6.)*ridge(y,.00054);
   float spot=exp(-d*61.)+.105*exp(-d*8.);
   float glint=pow(max(0.,cos(ang*3.+a)),22.)*.5+pow(abs(sin(ang*13.+a)),32.)*.15;
   float ghost=exp(-abs(length(uv+vec2(.33,.0))-.083)*170.);
   c+=tint*tint*(spot*2.+streak*1.55+glint*exp(-d*25.)+.018*ghost+axial);
   c+=vec3(.23,.36,1.)*exp(-d*6.)*.09+vec3(1.,.88,.76)*(8.*exp(-d*157.)+streak*.34);
   c+=vec3(.68,.75,1.)*ridge(y,.00036)*exp(-abs(x)*2.2)*.13;
 }else{
   // Integrate fine filaments across a folded sheet, with wavenumber-dependent color.
   float f=sin(x*2.2-a*.61);
   float g=cos(x*4.+a*.65);
   float bend=x*.21+.13*f-.11*g;
   vec3 ice=vec3(.048,.19,1.);
   vec3 warm=tint*tint;
   for(int i=0;i<52;i++){
     float u=float(i)/51.;
     float j=x+u*.86;
     float fold=.27*sin(j*3.+a)+.17*cos(x*1.8-a*.86+3.*u)+.07*sin(j*4.6-a*1.6);
     float k=y-(bend*.34+fold+(.36+.25*mix(f,g,u))*(u-.5));
     float v=u+.23*sin(x*2.-a*.8);
     float wave=.35+.65*sq(sin(u*9.+x*2.-a));
     vec3 hue=mix(ice,warm,smoothstep(.38,.85,v));
     hue=mix(hue,vec3(.79,.88,1.),pow(sat(cos(16.*v-a)),12.)*.49);
     float w=.00024+sq(u-.6)*.002;
     float line=ridge(k,w);
     float glow=exp(-abs(k)*mix(60.,9.,u));
     c+=hue*(line*wave*.119+glow*.0115)*(.44+wave);
   }
   c+=vec3(.06,.1,.6)*exp(-abs(y-bend)*4.)*.057;
   c*=.28+1.32*exp(-x*x*1.6);
 }
 frag=vec4(finish(tonemap(c*exposure)),1.);
}`

export const dustVertex = `#version 300 es
precision highp float;
uniform vec2 res, center;
uniform float tm, zoom, roll, pitch, yaw, phase, shape, exposure;
uniform vec3 tint;
out vec4 c;
out float blur;
mat2 rot(float a){float s=sin(a),v=cos(a);return mat2(v,s,-s,v);}
float hash(float n){
  vec3 p=fract(vec3(n)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
void main(){
 float id=float(gl_VertexID);
 float r=hash(id+23.),u=hash(id+53.),v=hash(id+71.);
 float d=hash(id+121.)-.5;
 float a=u*6.283185, b=v*6.283185;
 float time=tm*.54;
 vec3 p;
 vec3 dust=vec3(cos(a)*sin(b),sin(a)*sin(b),cos(b));
 if(shape<.5){
   float x=(u-.5)*3.8;
   float z=(v-.5)*2.9;
   float y=.125*sin(x*3.+z*3.+time)+.12*cos(z*4.2-x*1.7-time*.73)+.045*sin(x*5.-z*4.+time);
   p=vec3(x,y+.043*d,z);
   p.y+=.19*z;
 }else{
   float k=a*1.5+time;
   float l=.308+.03*sin(b*11.+time)+.012*d;
   vec2 q=rot(k)*vec2(l*cos(b),l*.42*sin(b));
   float radius=.646+q.x+.058*cos(3.*a+time);
   p=vec3(radius*cos(a),radius*sin(a),.16*sin(3.*a+time)+q.y)*.56;
 }
 float stray=step(.971,r);
 p+=dust*(stray*.68+phase*(.2+1.15*hash(id+13.)));
 p.xz=rot(yaw)*p.xz; p.yz=rot(pitch)*p.yz; p.xy=rot(roll)*p.xy;
 float eye=2.4-p.z;
 float scale=2.4/max(.03,eye);
 vec2 xy=scale*p.xy*zoom;
 xy.x*=res.y/res.x;
 gl_Position=vec4(xy*2.+vec2(center.x*2.-1.,1.-center.y*2.),0.,1.);
 if(eye<.06)gl_Position=vec4(4.);
 blur=clamp((abs(p.z-.12)-.06)*.9,0.,1.);
 float size=(1.+pow(r,5.)*2.4+blur*blur*7.+stray*blur*12.)*scale;
 gl_PointSize=clamp(res.y/1080.*size*pow(zoom,.55),1.,res.y*.092);
 float streak=sin(p.x*4.+p.z*3.-time*2.)+p.y;
 vec3 tone=mix(vec3(.22,.43,1.),tint,smoothstep(-.6,.62,streak));
 tone=mix(tone,vec3(.89,.94,1.),pow(hash(id+5.),5.)*.93);
 float light=.5+.5*pow(sin(time*3.+a*12.+b*6.),2.);
 c=vec4(tone,smoothstep(.3,1.,eye)*2.3*exposure*light*(.15+r*.8)*(.45+.55*pow(abs(sin(b*4.+time)),3.))/(1.+blur*blur*7.));
}`
export const dustFragment = `#version 300 es
precision highp float;
in vec4 c;
in float blur;
out vec4 frag;
void main(){
 float d=length(gl_PointCoord*2.-1.);
 float alpha=(1.-smoothstep(.65,1.,d))*(.55+.45*exp(-6.*d*d));
 frag=vec4(c.rgb,alpha*c.a);
}`
