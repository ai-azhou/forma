import { base } from '../../src/fx/fields.js'
export const optical =
  base +
  `
float segment(vec2 p,vec2 A,vec2 B){
 vec2 v=p-A,d=B-A;
 return length(v-d*clamp(dot(v,d)/dot(d,d),0.,1.));
}
float cross2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
vec3 spectrum(float x){
 vec3 g=vec3(G(x-.86,.173),G(x-.51,.152),G(x-.20,.185));
 return g+.27*vec3(G(x-.14,.14),G(x-.68,.139),G(x-.41,.1));}
vec3 flame(float d,vec3 c){
 return c*(G(d,.0017)*2.2+G(d,.007)*.39+G(d,.025)*.061+G(d,.11)*.006);}
void main(){
 vec2 uv=rot(roll)*(screen()-origin())/zoom;
 float t=tm+phase;
 vec2 p=uv;
 vec2 A=vec2(.0,.376),B=vec2(-.421,-.352),C=vec2(.421,-.352);
 vec2 nl=normalize(vec2(.728,-.421)),nr=vec2(nl.x,-nl.y);
 float dL=dot(nl,p-A),dR=dot(-nr,p-A),D=min(min(dL,dR),p.y+.352);
 float grainy=fb(uv*vec2(6.,3.)+t*.041);
 vec3 c=vec3(.0005,.0014,.0036)*(grainy+.38);
 vec3 env=vec3(.14,.34,.77);
 float light=.45+.4*cos(.77*t);
 vec2 H=mix(A,B,.47+.085*sin(t*.89));
 vec2 I=normalize(vec2(1.,.322+.11*cos(t*.94)));
 float incoming=dot(p-H,I);
 float bright=smoothstep(-1.6,-1.12,incoming)*smoothstep(-1.8,0.,2.14*t-incoming-1.6);
 float inc=segment(p,H-I*4.,H);
 c+=flame(inc,vec3(.86,.9,1.))*bright;
 c+=env*G(D,.061)*.016+env*G(p.y+.356,.018)*G(p.x,.34)*.071;
 if(D>=0.){
   vec2 q=p;
   float dl=abs(dL-.034),dr=abs(dR-.036),base=abs(p.y+.319);
   float fr=abs(sin(6.*dR+2.*dL-t*.36));
   float close=min(dl,min(dr,base));
   float facet=fb(vec2(2.4*dL+1.03,6.*dR-.65*t));
   vec3 ice=mix(vec3(.23,.62,.87),vec3(.98,.49,.24),smoothstep(.34,.79,facet));
   c+=ice*(.015+G(D,.103)*.052+G(close,.0016)*.32+G(close,.008)*.044);
   c+=spec(9.*dL+t)*.034*(1.-fr);
   c+=G(fr-.93,.063)*env*G(p.y+.29,.24)*.223;
   c+=ice*G(dL,.033)*(.17+light*.16)+G(dR,.029)*ice*.26;
   c+=G(p.y+.348,.012)*ice*(.45+cos(p.x*12.+t)*.38);
   c+=G(abs(p.y+.327+.089*abs(p.x)-.11*dL),.003)*ice*.43;
   c+=env*G(dR-.128,.086)*G(dL,.29)*.073;
   c+=vec3(.78,.88,1.)*G(dR-.015,.005)*G(p.y-.236,.107);
   c+=G(D,.0014)*vec3(.33,.39,.61);
 }
 float on=smoothstep(.28,.66,t);
 c+=vec3(1.,.77,.42)*.4*G(length(p-H),.042)*on;
 c+=vec3(.43,.56,.93)*.21*G(p.y-H.y,.0011)*G(p.x-H.x,.52)*on;
 for(int i=0;i<24;i++){
   float k=(float(i)+.5)/24.;
   float N=1.48+.104*(1.-k)*(1.-k);
   vec2 inside=refract(I,-nl,1./N);
   vec2 exitP=H+inside*(dot(A-H,nr)/dot(inside,nr));
   vec2 ray=refract(inside,-nr,N);
   vec3 hue=spectrum(k);
   float qi=segment(p,H,exitP);
   c+=flame(qi,hue)*on*.083;
   vec2 outP=p-exitP;
   float delta=dot(ray,outP),shift=cross2(ray,outP);
   float dist=max(delta,0.),b=.0019+.004*dist;
   float trans=smoothstep(.04,.67,t-.26*delta)*smoothstep(-.006,.003,delta);
   float spread=(G(shift,b)+.071*G(shift,b*4.)+.01*G(shift,.047));
   c+=hue*spread*trans*.56;
   c+=hue*G(length(outP),.035)*.014*trans;
 }
 float rim=G(p.x,.38)*G(p.y+.367,.004)+G(p.x,.24)*G(p.y+.43,.056);
 c+=env*.024*rim;
 c+=vec3(.006,.007,.011)*fb(uv*7.+vec2(.0,t*.11))*G(p.y+.2,.39);
 c*=exposure*(.69+.31*grainy);
 frag=vec4(finish(tonemap(c)),1.);
}`
