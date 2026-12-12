import { base, setup, end } from './fields.js'

const shape = (distance: string, material: string) =>
  base +
  `
mat3 mat;
float dist(vec3 w){vec3 v=mat*w;${distance}}
vec3 norm(vec3 p){
 vec2 e=vec2(.00054,0.);
 return normalize(vec3(dist(p+e.xyy)-dist(p-e.xyy),dist(p+e.yxy)-dist(p-e.yxy),dist(p+e.yyx)-dist(p-e.yyx)));
}
` +
  setup +
  `
 float d=.52+yaw*1.8+.26*t,f=.12+pitch+.17*cos(.9*t);
 mat=mat3(cos(d),0.,sin(d),0.,1.,0.,-sin(d),0.,cos(d))*mat3(1.,0.,0.,0.,cos(f),sin(f),0.,-sin(f),cos(f));
 vec3 eye=vec3(0.,0.,4.35),D=normalize(vec3(p*2.91,-4.35));
 float z=2.7;
 col=vec3(.949,.95,.952)-.013*r;
 alpha=1.-clearBg;
 for(int j=0;j<128;j++){
   vec3 w=eye+D*z;
   float s=dist(w);
   if(s<.00036){
    alpha=1.;
    vec3 N=norm(w),R=reflect(D,N),o=mat*w;
    float facing=sat(dot(N,-D)),rim=pow(1.-facing,3.);
    vec3 light=normalize(vec3(-.55,.75,.46));
    float ndl=sat(dot(light,N)*.52+.48);
    ${material}
    break;
   }
   z+=s*.46;
   if(z>6.)break;
 }
` +
  end
export const objects = {
  lens: shape(
    `
   float f=sin(17.*v.y+sin(v.z*5.+tm)+1.65*v.x+tm);
   return length(v)-.9-.018*f-.005*sin(v.y*35.-tm*1.25+v.x*6.);
 `,
    `
   vec3 rr=refract(D,N,.71);
   vec3 bounce=reflect(rr,normalize(w+rr*1.47));
   float c=dot(R,vec3(.24,.87,.36))+.17*o.y;
   float g=pow(1.-facing,1.53)*smoothstep(.26,.9,r*2.8);
   vec3 phase=spec(c*12.+facing*23.+o.x*3.);
   vec3 film=mix(vec3(.017,.023,.039),phase,.56)*(.46+.52*cos(14.*facing+c*8.));
   float v1=.83+.14*cos(5.*c+1.1*sin(o.y*19.));
   vec3 wall=mix(vec3(.98),tint,.54+.21*c)*v1;
   col=mix(wall+.096,film,smoothstep(.03,.56,g));
   col+=.087*boxlight(bounce)+.18*spec(facing*26.-6.*o.z)*g;
   col+=(.09+.28*g)*boxlight(R)+.47*rim+.24*G(c-.64,.044);
 `,
  ),
  foldball: shape(
    `
   float f=v.y*11.+tm*.7+1.8*sin(v.z*1.64+tm*.4)+v.x*6.1;
   return length(v)-.94-.066*cos(f)-.018*cos(2.*f+.8);
 `,
    `
   float oc=sat(dist(w+N*.2)/.2);
   vec3 blue=tint*tint*(.19+1.16*ndl*ndl);
   blue+=vec3(.025,.027,.103)*ndl+.26*pow(sat(dot(R,light)),9.)+.19*pow(sat(dot(N,normalize(vec3(-1.,-.08,-.3)))),7.);
   blue+=vec3(.1,.15,1.)*G(R.y+.24,.32)*.23+rim*.29;
   col=pow(max(blue*(.35+.65*oc),0.),vec3(.59));
 `,
  ),
  crystal: shape(
    `
  vec3 v1=abs(abs(v)-.321)-.289;
  return length(max(v1,0.))+min(0.,max(v1.x,max(v1.y,v1.z)))-.023;
 `,
    `
  vec3 dv=mat*refract(D,N,.68),v1=o+dv*.48;
  float f=dot(abs(mat*N),vec3(.18,.39,.05));
  float line=min(min(abs(v1.x),abs(v1.y)),abs(v1.z));
  float l=abs(sin((v1.y*2.3-v1.z*.6+v1.x*1.3)+t*.7));
  vec3 coat=boxlight(R);
  vec3 reflection=boxlight(reflect(dv,normalize(sign(v1)+.72*o)));
  float bright=.11+.34*G(l,.32)+.32*G(line,.009);
  col=tint*f*bright+coat*.29+.55*reflection*bright+spec(v1.x*4.+l*19.)*G(line,.021)*.47;
  col+=.72*rim+.64*(1.-pow(max(max(abs((mat*N).x),abs((mat*N).y)),abs((mat*N).z)),14.));
 `,
  ),
  plasma:
    base +
    setup +
    `
   vec2 q=p/.351;float d=length(q);
   float k=a+1.9*d-.35*t;
   vec2 v=vec2(cos(k),sin(k))*d;
   float f=fb(v*4.+vec2(t*.68,.3*t));
   float w=fb(v*8.-f*4.+vec2(-t*.8,t*.4));
   float streak=.014/(.013+abs(w-.5));
   float sphere=sqrt(max(0.,1.-d*d));
   vec3 fire=tint*(.33+streak*1.4)*G(d-.25,.5)+vec3(1.,.99,1.)*(G(d,.31)+streak*G(d,.5));
   vec3 skin=tint*(.18+.64*pow(1.-sphere,4.))+G(a-2.03,.56)*G(sphere,.21);
   col+=step(d,1.)*(skin+fire)*(.8+f*.48)+tint*(G(d-1.,.012)*.39+.09*G(d-1.,.27));
   if(clearBg>.5)alpha=sat(1.5-20.*(d-.96));
 ` +
    end,
  eclipse:
    base +
    setup +
    `
   vec2 q=rot(.21+.08*sin(t*.51))*p;
   float d=length(q);
   float u=q.y-.154*exp(-sq(q.x/.156));
   float v=q.y+.133*exp(-sq(q.x/.15));
   float rad=length(vec2(q.x,(q.y>0.?u:v)*7.6));
   float disk=smoothstep(.12,.17,rad)*(1.-smoothstep(.52,.74,rad));
   float turbulence=fb(vec2(rad*73.,atan(q.y,q.x)*.65-t*.2));
   float dust=.18+.95*pow(turbulence*1.85,3.)+.27*sin(176.*rad+t*.43);
   float e=.129;
   float wave=1.-smoothstep(.064,.25,abs(q.y));
   col+=tint*(.18*G(d-e,.07)+G(d-e,.004)*1.15);
   col+=mix(tint,vec3(.75,.85,1.),sat(.62+q.x*2.))*disk*max(dust,.015)*G(rad-.21,.34)*(.84+.64*q.x)*mix(.24,.87,smoothstep(-.06,.04,q.y));
   col+=tint*(.64*L(min(abs(u),abs(v)),.008)*disk+.08*G(q.y,.1)*G(q.x,.6));
   col*=smoothstep(e-.004,e+.001,d);
   float front=length(vec2(q.x,(q.y+.052)*9.1));
   col+=tint*(.7+.64*cos(201.*front-.5*t))*G(q.y+.055,.028)*G(front-.32,.24);
 ` +
    end,
  planet:
    base +
    setup +
    `
   float d=y+.293+sq(x)*.103+.02*sin(t*.7);
   float k=x-.25*sin(t*.3);
   float h=fb(vec2(k*1.45,d*.65)*8.+vec2(0.,-.48*t));
   vec3 hue=mix(tint,vec3(.92,.84,1.),G(k,.39));
   float sky=max(d,0.);
   float haze=G(k,.24+sky*.66)*exp(-sky*4.);
   col+=hue*(haze*(.59+3.1*h*h)+G(d,.008)*.72+G(d,.102)*.39)+.9*G(k,.21)*exp(-sky*9.);
   col=mix(.24*tint*(.63+.59*G(k,.44))+.47*hue*exp(min(0.,d*23.)),col,smoothstep(-.003,.001,d));
 ` +
    end,
  arcs:
    base +
    setup +
    `
  for(int i=0;i<59;i++){
    float k=float(i)/58.-.5;
    float dy=y-.173*sin(x*2.75+t)*sin(t*.61)-k*(.012+2.18*x*x);
    float l=G(dy,.0013+.002*abs(x));
    col+=tint*(.45*l+.011*G(dy,.061))*(.7+.3*sin(t+k*4.))*G(x,.62);
  }
 ` +
    end,
} as const
