import { header } from '../shaders.js'
// Field coordinates are in frame-height units. The following functions are pure in t.
export const base =
  header +
  `
#define TAU 6.28318530718
float h(vec2 p){return grain(p+phase)+.5;}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p); f*=f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);
}
float fb(vec2 p){float y=0.,s=.52;for(int i=0;i<5;i++){y+=s*n(p);p=mat2(1.73,-1.12,1.12,1.73)*p+1.75;s*=.51;}return y;}
float G(float x,float w){return exp(-sq(x/w));}
float L(float x,float w){return w/(abs(x)+w);}
float ring(float x,float w){return 1.-smoothstep(.0,w+fwidth(x),abs(x));}
vec3 spec(float x){return .5+.5*cos(vec3(.1,2.2,4.3)+x);}
vec3 boxlight(vec3 r){
 float a=r.y+.32*r.x, b=r.z-.4*r.y;
 vec3 v=vec3(.012,.019,.04)+vec3(.75,.87,1.)*(G(a-.62,.13)+G(a-.83,.018)*2.+G(b+.35,.04)*1.1);
 v+=tint*(G(a+.35,.19)*.54+G(b+.12,.013)*1.2);
 v+=vec3(1.,.56,.36)*G(a+.68,.06)+vec3(.09,.19,.8)*G(r.z+.8,.25);
 return v;
}
`
export const setup = `
void main(){
 vec2 p=rot(roll)*(screen()-origin())/zoom;
 vec2 m=vec2(yaw,pitch);
 float x=p.x,y=p.y,r=length(p),a=atan(y,x),t=tm+phase;
 vec3 col=vec3(.008,.009,.017); float alpha=1.;
`
export const end = `
 frag=vec4(finish(max(col,vec3(0.))*exposure),alpha);
}`
export const fields = {
  pillar: `
 vec2 q=rot(.39+m.x*.4)*p;
 float f=0.,w=0.;
 for(int i=0;i<35;i++){
   float z=(float(i)-17.)*.017;
   vec3 v=vec3(q.x,q.y,z);
   float g=length(v.xz);
   float th=atan(v.x,v.z)+q.y*4.+t*1.27;
   float d=g-.08-.035*sin(3.*th+sin(q.y*9.+t+th))-.032*sin(th*2.-t+q.y*5.);
   f+=.068*G(d,.019)+.0065*G(d,.088);
   w+=.057*L(d,.002);
 }
 vec3 hue=mix(tint,vec3(.39,.12,1.),sat(.46-q.y*.83));
 col+=hue*(1.0*f+G(q.x,.31)*.34)+vec3(1.,.83,1.)*(1.2*w+f*f*1.2);
 col+=tint*.066*G(q.x,.65)+grain(gl_FragCoord.xy)*.026;
 `,
  prism: `
 float h1=(.58-.78*y)*(.9+.15*sin(t*.6));
 float d=abs(x-.06*sin(t*.8+y*.85))-h1;
 vec3 caustic=vec3(G(d-.02,.071),G(d,.077),G(d+.03,.079));
 float power=sat(.84-y*1.5);
 col+=caustic*mix(vec3(1.,.9,.59),tint,sat(.45-y))*power;
 col+=vec3(.26,.31,.33)*G(d,.25)*power+tint*.09*G(x,.58);
 col+=vec3(.53,.46,.38)*G(y+.4,.16)*G(x,.52)+.082*vec3(1.,.86,.64)*G(y-.36,.19);
 `,
  silk: `
 vec2 q=rot(.54)*p*3.3;
 float folds=sin(q.y*5.+1.45*sin(q.x*.99+q.y*.92+t*.69)+sin(q.x*2.4+q.y*1.3-t*.48)*.32);
 float shine=sin(4.*q.y+1.6*cos(1.3*q.x+.9*t)+sin(5.*q.y+q.x+t)*.8);
 float b=sat(.48+.38*folds+.21*shine+.11*sin(5.*q.y-t));
 col+=tint*(.12*b+.88*pow(b,1.73))+vec3(.24,.18,.23)*pow(b,6.);
 col+=grain(gl_FragCoord.xy)*.085;
 `,
  aurora: `
 float u=x*.94+.51+.18*sin(t*.77+x*3.);
 float d=y+.031+.14*sin(x*3.8+.81*t)+.09*fb(vec2(7.*x,t*.6));
 vec3 hue=mix(vec3(.27,.075,.95),vec3(.01,.55,1.),smoothstep(0.,.36,u));
 hue=mix(hue,tint,smoothstep(.28,.5,u));hue=mix(hue,vec3(.12,.2,1.),smoothstep(.64,1.,u));
 float b=smoothstep(-.26,.4,d)*(.86+.21*n(vec2(x*30.,t))+.08*n(vec2(x*175.,t*.5)));
 col+=b*hue+G(d-.28,.28)*hue*.23;
 `,
  rays: `
 vec2 v=vec2(x-m.x*.36,.67-y);
 float theta=atan(v.x,v.y);
 float b=0.;
 for(int i=1;i<6;i++){
   float k=float(i);b+=sq(n(vec2(theta*k*21.+sin(t*.44+k*2.)*1.6,k*7.+t*.17)))/sqrt(k);
 }
 col+=tint*G(theta,.64)*exp(-length(v)*2.28)*(b*1.62+.26)+tint*.04;
 col+=grain(gl_FragCoord.xy)*.02;
 `,
  veil: `
 vec2 q=p*3.65;float wave=0.;
 for(int j=1;j<7;j++){float i=float(j);q+=.62*sin(q.yx*1.38+vec2(i*.47+t*.49,1.64*i-.34*t));wave+=sin(q.x+q.y*i*.32)/i;}
 float s=.5+.5*sin(wave*2.5+q.x*.6+q.y);
 col+=tint*pow(s,3.)*(.09+.9*pow(.5+.5*cos(q.x-q.y*.7),3.))+.045*tint;
 col+=vec3(.23,.06,.28)*pow(s,21.);
 `,
  scanroom: `
 vec2 v=p-m*.22;
 float d=max(abs(v.x)*.71,abs(v.y))+.0001;
 float z=.34/d;
 vec2 grid=abs(v.x)*.71>abs(v.y)?vec2(v.y*z,z):vec2(v.x*z,z);
 grid*=vec2(15.,5.);
 vec2 w=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.001));
 float scan=G(z-mod(t*.85,2.9),.093);
 float pat=1.-smoothstep(.12,1.36,min(w.x,w.y));
 col+=(vec3(.43,.52,.67)*pat*.5+tint*scan*(.3+pat*1.8))*(1.-smoothstep(1.6,2.1,z));
 col+=tint*.1*G(z-1.72,.37);
 `,
  orb: `
 float d=r-.373-.006*sin(a*3.+t*1.63)-.006*sin(a*5.-t*.76);
 vec3 hue=mix(tint,vec3(.98,.51,1.),.5+.5*cos(a-t*.94));
 float s=.61+.35*sin(a*2.+t*1.55);
 col+=hue*(G(d,.012)+.54*G(d+.012,.041)+L(d,.007)*.63)*s;
 col+=hue*pow(sat(.5+.5*cos(a+t*2.2)),13.)*G(d,.052);
 col+=.19*hue*G(d+.071,.095)*s;
 `,
  beams: `
 vec2 q=rot(-.54)*p; float band=floor(q.x*4.5),u=fract(q.x*4.5);
 float k=q.y*7.+t*1.54+band*2.1;
 float f=sin(k+.64*sin(k*1.8+band));
 float b=pow(.5+.5*f,2.4)*(.21+.8*h(vec2(band,4.)));
 col+=tint*(.043+.44*b+.48*pow(b,5.)+.117*exp(-u*7.));
 col+=grain(gl_FragCoord.xy)*.053;
 `,
  galaxy: `
 for(int j=0;j<5;j++){
   float k=float(j),l=fract(t*.096+k*.2);
   vec2 q=rot(.017*t)*(p-m*.1)*(8.+k*.65)*(2.1-l*1.72)+k*1.53;
   vec2 id=floor(q),s=fract(q)-.5;
   float star=h(id+41.*k);
   s+=vec2(h(id+4.7),h(id+1.9))*.72-.36;
   float dist=length(s);
   float f=pow(star,3.)*smoothstep(.0,.28,l)*(1.-smoothstep(.72,1.,l));
   col+=mix(tint,vec3(1.,.8,.56),h(id+4.))*(G(dist,.018)+.076*G(dist,.104)+.31*G(s.x*s.y,.00022)*G(dist,.11))*f*(1.1+.4*sin(t*3.+52.*star));
 }
 col+=vec3(.065,.056,.13)*pow(fb(p*4.+t*.04),2.);
 `,
  blinds: `
 vec2 q=rot(-.38)*p;float u=fract(q.x*9.);
 float b=pow(1.-u,1.35)*G(q.x-m.x*.35,.54)*G(q.y-m.y*.36,.32);
 vec3 hue=mix(vec3(.96,.12,.71),tint,sat(.47+x*.9-y*.6));
 col+=hue*b*1.93+pow(b,3.)*.76+grain(gl_FragCoord.xy)*.09;
 `,
  ferro: `
 vec2 q=rot(.14)*p;
 vec3 dir=normalize(vec3(q.x,-.51+q.y*.83,-1.33-q.y*.29));
 float b=0.,a1=0.,dist=0.;vec3 N=vec3(0),ro=vec3(0,1.36,2.88);
 for(int i=0;i<138;i++){
  vec2 c=ro.xz*4.8;vec2 loc=fract(c)-.5;
  float amp=.012+.235*G(floor(c).y*.208+.53*cos(floor(c).x*.43+t)-.4*sin(t*1.26),.86);
  float d=sqrt(dot(loc,loc)+.0009);float height=amp*exp(-d*6.4);
  float ds=ro.y-height;
  if(ds<.0009){N=normalize(vec3(height*30.72*loc.x/d,1.,height*30.72*loc.y/d));b=height;a1=amp;break;}
  float step1=max(.001,max((ro.y-.25)*.78,min(.030,.27*ds)));
  ro+=dir*step1; dist+=step1;
  if(dist>5.1)break;
 }
 vec3 R=reflect(dir,N);
 float s1=pow(sat(1.-dot(-dir,N)),4.);
 col+=(boxlight(R)*(.12+.63*s1)+.26*vec3(.71,.76,.96)*G(R.z+.9,.145)+.55*G(R.y-.2,.072))*smoothstep(.0,.16,a1)*(1.-smoothstep(2.4,4.6,dist))*(.6+2.7*b);
 `,
  terrain: `
 float cover=-.9;
 for(int i=0;i<81;i++){
  float k=float(i)/80.;
  float z=k*3.-t*.22;
  vec2 q=vec2(x*(1.+.8*k),z);
  float b=.036*sin(q.x*7.+z*6.)+.04*sin(z*6.-q.x*4.);
  for(int j=0;j<7;j++){
   float l=float(j),d=length(q-vec2(.97*sin(l*14.3+t*.12),mod(.13+l*.42+t*.22,3.)-t*.22));
   b+=.39*exp(-d*7.5);
  }
  float H=.31-k*.91+b;
  col*=smoothstep(-.014,.0,y-H);
  col+=tint*(G(H-y,.002)*.74+.135*G(H-y,.021))*(.15+2.*b+k*.42);
 }
 `,
  lightning: `
 float f=y*3.6+fb(p*4.2+t)*.61;
 for(int i=0;i<4;i++){
  float k=float(i);
  float d=x+(fb(vec2(f,1.6*t))-.5)*1.05;
  d+=k*.44*(fb(vec2(f*2.,k+t))-.5)*G(y-.24*sin(t+k),.25);
  float glow=(.22+.72*n(vec2(t*5.8,k)))*(.2+fb(p*5.+t));
  col+=glow*(tint*(.5*G(d,.049)+.19*G(d,.19))+vec3(.77,.89,1.)*G(d,.005))/(1.+k*1.87);
 }
 `,
  opal: `
 vec2 q=p*2.3;
 for(int j=0;j<6;j++){float k=float(j);q+=sin(q.yx*1.8+vec2(t*.55+k,-t*.25+k*1.73))*.248;}
 float f=q.y*4.+cos(q.x*2.5-t*.27);
 vec3 pigment=mix(tint,vec3(.65,.42,1.),.5+.5*sin(f+q.x));
 col=mix(pigment,vec3(.99,.94,1.),.25+.46*sq(cos(q.x*2.1+f*.8)));
 col+=vec3(.31,.02,.19)*pow(sat(sin(2.*f)),6.)-.04;
 `,
  express: `
 float d=.04-y;
 if(d>.001){
   float z=.105/d;
   float bend=.4*sin(z*1.7-t*.5)+.12*cos(z*4.+t*.18);
   float u=(x-m.x*.09)*z+bend, side=sign(u);
   vec3 light=mix(tint,vec3(1.,.15,.6),step(0.,u));
   float fog=1.-smoothstep(1.4,4.7,z);
   for(int j=0;j<14;j++){
    float k=float(j),h1=h(vec2(k,5.)),dx=abs(u)-.018-.21*h1;
    float f=smoothstep(.02,.11,fract(z*.64+t*(.56+h1)+k*.3))*(1.-smoothstep(.32,.94,fract(z*.64+t*(.56+h1)+k*.3)));
    col+=light*fog*(.7*G(dx,.0016*z+.0006)+.117*G(dx,.009))*f;
   }
   col+=light*.13*G(abs(u)-.123,.125)*fog;
 }
 col+=vec3(.12,.14,.23)*G(y-.05,.1)*G(x,.6);
 `,
  grainfield: `
 vec2 q=rot(t*.16)*p;
 float b=sin(q.y*2.1+sin(q.x*2.7+t*.35)+.57*cos(q.y*4.-t*.4));
 col=mix(vec3(.063,.018,.025),tint,smoothstep(-1.15,.92,b));
 col=mix(col,vec3(1.,.9,.67),.72*G(q.x-.64,.39)*G(q.y-.42,.55));
 col+=grain(gl_FragCoord.xy)*.137;
 `,
  ripple: `
 vec2 q=p-m*.28; float d=length(q);
 float s=sin(d*33.-t*3.14)*G(d-.34,.23);
 vec2 g=abs(fract((p+q*(.045*s))*15.+.5)-.5);
 float k=min(g.x,g.y);
 col+=tint*(ring(k,.021)*(.34+.41*s)+L(k,.01)*.18)*G(r,.55);
 col+=tint*G(length(g),.066)*(.34+.24*s);
 `,
  chrome: `
 vec2 q=p*2.2;
 for(int j=0;j<5;j++){float k=float(j);q+=.33*sin(q.yx*1.94+vec2(t*.42-k,-t*.6+2.5*k)+cos(q*1.8+t*.29));}
 float v=sin(q.y*3.+cos(q.x*3.-t*.5)+sin(q.y*2.));
 float b=.05+.88*smoothstep(.11,.68,v)-.87*smoothstep(.74,.95,v)+.51*G(v+.48,.18)+.34*G(v-.14,.022);
 col=tint*b+vec3(.038,.043,.069);
 `,
  burst: `
 float s=0.;
 for(int i=0;i<5;i++){
   float k=float(i),l=(1.+k*1.68);
   vec2 q=vec2(cos(a),sin(a))*l*1.44+t*.18;
   s+=pow(n(q+log(.01+r)*.17),3.)/(1.+k);
 }
 col+=tint*s*2.15*G(r-.45,.37)*smoothstep(.07,.29,r)+grain(gl_FragCoord.xy)*.049;
 `,
  ascii: `
 vec2 q=p*vec2(67.,43.);
 vec2 id=floor(q),s=fract(q)-.5;
 float b=sat(.48+id.y*.021+.34*sin(id.x*.049+t*.65)+.12*sin(id.y*.28+t));
 float k=mod(floor(h(id+floor(t*4.))*14.),4.);
 float g=k<1.?G(length(s)-.26,.073):k<2.?G(abs(s.x)-abs(s.y),.085):k<3.?G(s.x,.091):G(max(abs(s.x),abs(s.y))-.24,.08);
 col=mix(vec3(.006,.015,.076),tint,pow(b,1.37))+(g-.33)*b*.41+vec3(.51,.27,.18)*pow(b,13.);
 `,
  terminal: `
 vec2 q=p*(1.+r*r*.33)*vec2(91,54);
 q.x+=2.45*G(y-.42*sin(t*2.54),.025)*sin(t*29.);
 vec2 id=floor(q);float f=fb(id*.058+vec2(t*.43,sin(t)));
 vec2 g=abs(fract(q)-.5);float b=smoothstep(.31,.71,f+.19*h(id+floor(t*2.1))-.1);
 float pixel=1.-smoothstep(.365,.475,max(g.x,g.y));
 col+=tint*(.17+.83*pixel)*b*(.79+.19*sin(gl_FragCoord.y*2.))*(1.-.56*r);
 `,
  rings: `
 for(int i=0;i<8;i++){
   float k=float(i),u=fract(t*.14+k*.125),D=.14+.51*u;
   float d=length(p-m*.12*u)-D;
   float b=sin(PI*u)*(.52+.48*cos(a*2.+t+k*.45));
   col+=b*tint*(.58*G(d,.003)+.15*G(d,.039));
 }
 `,
  radar: `
 float theta=mod(a+t*1.62,TAU);
 float b=.12*ring(sin(r*45.),.043)+.21*ring(r-.42,.0016);
 b+=.13*ring(min(abs(x),abs(y)),.001);
 b+=step(.39,r)*.45*ring(sin(96.*a),.12);
 col+=step(r,.423)*(vec3(b)+tint*(.45*exp(-theta*1.3)+.42*G(theta,.018)));
 for(int i=0;i<5;i++){
  float k=float(i),u=k*2.71+.3;
  float d=length(p-(.18+.032*k)*vec2(cos(u),sin(u)));
  float t1=mod(t*1.62+u,TAU);
  col+=(tint+vec3(.2))*(G(d,.009)+.37*G(d,.045)+.56*G(d-.01-.056*t1,.002))*exp(-1.3*t1);
 }
 `,
} as const
