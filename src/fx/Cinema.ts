import { base } from './fields.js'

const common =
  base +
  `
float ridges(vec2 a){float h=0.,k=.55;
 for(int i=0;i<6;++i){h+=k*abs(2.*n(a)-1.);a=mat2(1.84,1.,-1.,1.84)*a+.57;k*=.53;}
 return h;}
vec3 skygrain(vec2 p,float t){
 vec2 grid=p*258.;vec2 cell=floor(grid);
 float br=pow(h(cell),71.);
 return vec3(.9,.89,1.)*br*G(length(fract(grid)-.5),.11+.056*sin(t+cell.x));}
float box3(vec3 p,vec3 size){vec3 q=abs(p)-size;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.));}
vec3 filmic(vec3 c){
 c=tonemap(max(vec3(0),c)*exposure);
 return mix(c,c*c*(3.-2.*c),.21);}
`
const start = `
void main(){
 float t=tm+phase;
 vec2 p=rot(roll)*(screen()-origin())/zoom;
 float x=p.x,y=p.y,r=length(p),a=atan(y,x);
 vec3 c=vec3(0.);float alpha=1.;
`
const end = `
 float vig=1.-.24*dot(screen(),screen());
 frag=vec4(finish(filmic(c*max(.38,vig))),alpha);
}`
const glowEnd = `
 vec3 l=filmic(c);
 float maskA=clamp(max(l.x,max(l.y,l.z)),.0,1.);
 frag=vec4(l/max(maskA,.00001),maskA);
}`
const landscape = `
vec3 dusk(vec2 uv,float t,vec2 star){
 float x=uv.x,y=uv.y;
 vec2 d=uv-star;
 float r=length(d);
 float light=G(d.x,.54)*G(d.y,.33);
 vec3 col=mix(vec3(.0004,.001,.004),vec3(.009,.018,.044),sat(1.-y*2.));
 float air=fb(vec2(x*.82+t*.014,y*3.1));
 float wisp=fb(vec2(x*1.7+.4*air-t*.018,y*18.+air*3.));
 col+=tint*(.025+.46*light+.4*G(y,.067))*(.085+air*.37+smoothstep(.28,.82,wisp));
 col+=skygrain(uv,t)*.26*smoothstep(.12,.51,y);
 float dist=length(uv-vec2(-.34,.38))-.164;
 col=mix(col,col*.31+.005,1.-smoothstep(-.001,.001,dist));
 col+=tint*L(dist,.0011)*smoothstep(-.33,-.154,x)*.24;
 float sun=1.-smoothstep(.158,.159,r);
 col+=tint*(G(r,.23)*1.34+G(r-.158,.02)*.3+G(r,.43)*.043);
 col+=sun*(tint*3.+vec3(.83,.37,.14))*(.44+smoothstep(-.1,.02,d.y)+.49*wisp);
 col+=vec3(1.,.5,.3)*G(d.y,.002)*G(d.x,.77)*.061;
 for(int j=0;j<5;j++){
   float i=float(j),kx=(x+t*(.006+i*.002))*(1.65+i*.53)+i*37.;
   float z=.028+(.095-.019*i)+.19*(1.-G(x-.13,.44));
   float ridge=z*(.22+ridges(vec2(kx,i*7.)))-.024*i;
   float edge=y-ridge;
   vec3 fog=tint*(.025+.78*G(d.x,.4))*exp(-i*.83)*(.57+wisp);
   vec3 stone=vec3(.002,.004,.009)+fog*(.12+G(y,.054)*.63)+tint*G(edge,.004)*.018*light;
   col=mix(col,stone,1.-smoothstep(-.001,.0005,edge));
   col+=fog*G(edge,.018)*.113;
 }
 return col;
}
`
const doorway = `
float monument(vec3 p,float w){
 p.xz=rot(w)*p.xz;
 p.y-=1.42;
 p.x-=p.y*.235;
 float id=clamp(floor(p.x/.603+.5),-1.,1.);
 p.x-=id*.603;
 p.z-=id*.36;
 p.y-=id*.20;
 float k=box3(p,vec3(.231,1.17,.32))-.012;
 return k;
}
vec3 doorway(vec3 eye,vec3 rd,float t,float angle,out float hitDepth){
 vec3 sun=normalize(vec3(.24,.22,-1.));
 float fl=length(rd-sun);
 float mist=fb(rd.xy*vec2(2.4,5.3)+vec2(t*.033,.64));
 vec3 air=tint*(.075+2.8*G(fl,.32)+4.6*G(fl,.11))*(.26+mist*mist)+vec3(.006,.016,.032);
 float z=.1;vec3 p;
 for(int j=0;j<72;j++){
   p=eye+rd*z;
   float v=monument(p,angle);
   if(v<.00054||z>16.)break;
   z+=v*.75;
 }
 hitDepth=z; if(z>16.||monument(p,angle)>.00054){hitDepth=1000.;return air;}
 vec2 e=vec2(.00044,0.);
 vec3 N=normalize(vec3(monument(p+e.xyy,angle)-monument(p-e.xyy,angle),monument(p+e.yxy,angle)-monument(p-e.yxy,angle),monument(p+e.yyx,angle)-monument(p-e.yyx,angle)));
 vec3 R=reflect(rd,N);
 float fresnel=pow(1.-abs(dot(rd,N)),3.);
 float v=fb(p.xy*vec2(57.,1.6)+p.z*vec2(48.,.3));
 float s=pow(max(0.,dot(R,sun)),53.);
 float key=sat(dot(N,sun));
 vec3 col=vec3(.002,.003,.005)*(.26+v)+air*.003;
 col+=tint*(.02+v*.02)*key+fresnel*air*.119;
 col+=tint*s*4.+vec3(1.,.89,.62)*G(R.x-.78,.024)*.73;
 col+=vec3(.18,.44,.79)*G(R.x+.9,.27)*G(p.y-.65,1.33)*(.074+.076*v);
 float band=abs(p.y-.66-.49*mod(t*.54,5.));
 col+=tint*G(band,.002)*.57;
 col+=vec3(.45,.5,.6)*G(p.z-.08,.003)*.026;
 return col;
}
`
export const cinema = {
  caldera:
    common +
    landscape +
    start +
    `
 vec2 sun=vec2(.088+.029*yaw,.142+.049*sin(.42*t)+pitch*.048);
 p.y+=.136;
 if(p.y>=0.)c=dusk(p,t,sun);
 else{
  float z=.12/max(-p.y,.0001);
  vec2 q=vec2(p.x*z,z)*vec2(6.,8.);
  float chop=fb(q+vec2(3.,t*.49))-.51;
  vec2 v=vec2(p.x+.088*chop,-p.y+.114*chop);
  c=dusk(v,t,sun)*(.08+.55*exp(p.y*11.));
  c+=tint*G(p.x-sun.x+chop*.1,.025-p.y*.47)*pow(sat(.57+chop*1.74),5.)*2.3;
  c+=vec3(.002,.004,.008);
 }
 c+=tint*.19*G(p.y,.014)*G(p.x,.33);
 ` +
    end,
  monument:
    common +
    doorway +
    start +
    `
 vec3 eye=vec3(.34+yaw*.84,.87+pitch*.52,4.45+.27*cos(.74*t));
 vec3 rd=normalize(vec3(p.x,p.y,-1.28));rd.yz=rot(.116)*rd.yz;
 float ang=.41+.27*sin(t*.88)+yaw*.41;
 float hitDepth; c=doorway(eye,rd,t,ang,hitDepth);
 if(rd.y<-.003&&-eye.y/rd.y<hitDepth){
   vec3 floorP=eye-rd*eye.y/rd.y;
   float g=fb(vec2(floorP.x*7.,floorP.z*31.+t*.36));
   vec3 reflectDir=reflect(rd,vec3(0.,1.,0.));
   reflectDir.xy+=(g-.5)*vec2(.14,.053);
   c=doorway(vec3(eye.x,-eye.y,eye.z),reflectDir,t,ang,hitDepth)*(.11+.24*pow(1.+rd.y,7.))*(.3+g*1.4);
   c*=.33+.67*smoothstep(.16,1.25,length(floorP.xz));
 }
 c+=tint*.094*G(rd.y,.074)*(.48+fb(p*4.+t*.06));
 c+=skygrain(p+.01*t,t)*G(y,.36)*.087;
 ` +
    end,
  'iris-drive':
    common +
    start +
    `
 vec2 uv=p*1.71;
 float d=length(uv),k=atan(uv.y,uv.x);
 float open=.162+.34*(.5+.5*cos(1.74*t+1.2));
 float focus=.03*cos(t*1.3);
 float u=k+t*.11;
 float span=2.*PI/11.;
 float blade=mod(k+open*2.+.95*d,span)-span*.5;
 float iris=d*cos(mod(k+open*2.+.95*open,span)-span*.5)-open;
 float f=blade/span+.5;
 c=vec3(.004,.006,.01);
 vec3 metalColor=vec3(.14,.167,.205);
 vec3 hot=tint*.65*G(sin(u+.32),.184)+vec3(1.,.82,.64)*G(sin(u-1.1),.48);
 if(iris>.0){
  c=metalColor*(.028+.41*pow(f,1.64))*(.31+.46*cos(u*4.)+.28*f)+hot*f*.063;
  c*=.57+.43*smoothstep(.004,.18,f);
  c+=G(f-.98,.01)*hot*.36;
 }else{
  c+=tint*(.13*G(d,open*.72)+.54*G(iris,.012));
  c+=spec(d*47.+t)*.026*G(iris,.083);
  c+=.35*G(length(uv-vec2(.067,-.02)),.043)*vec3(.31,.68,1.);
 }
 if(d>.68){
  c=metalColor*.053*(.65+.26*cos(d*753.))*(.6+.54*cos(u*4.));
  c+=hot*(.71*G(d-.684,.003)+1.27*G(d-.714,.0018)+.32*G(d-.9,.007));
  float unit=abs(fract(k*31.83+.27*t)-.5);
  float major=step(9.,mod(floor(k*31.83+.27*t),10.));
  c+=vec3(.75,.79,.84)*(.063+.23*major)*step(unit,.067)*step(.78,d)*step(d,.81+major*.051);
  c+=tint*G(d-.946,.005)*.43;
  if(d>.976)c+=metalColor*(.12+.1*cos(k*161.+t))*G(sin(u),.59);
 }
 c+=hot*G(d-.63,.041)*.23+tint*G(d-.568-focus,.012)*G(sin(u),.16);
 c+=vec3(.89,.88,1.)*G(length(uv-vec2(.85,.91))-.87,.029)*G(d,.54)*.55;
 c+=spec(18.*d+.72*t)*G(length(uv+vec2(.81,.73))-.61,.081)*G(d,.72)*.095;
 ` +
    end,
  photon:
    common +
    start +
    `
 float h1=.27*cos(.77*t+2.*x),h2=.14*sin(4.6*x-t);
 vec3 col=vec3(.001,.003,.008);
 float power=.65+.34*cos(t*1.26);
 for(int i=0;i<64;i++){
  float u=float(i)/64.-.5;
  float v=x+u*.2;
  float l=v*5.-t*1.86+u*3.1;
  float wave=h1+h2+(.174+.18*cos(x*5.1+t*.96))*u+.021*sin(14.*v+u*7.+t*2.);
  float d=abs(y-wave);
  float s=G(sin(.68*l+u*3.),.114);
  float thin=.00031+.0009*sq(cos(l*1.12));
  float k=(.19+2.7*s)*(.21+.79*h(vec2(float(i),71.)));
  vec3 rgb1=mix(vec3(.14,.34,.86),tint,smoothstep(-.41,.29,u+.12*sin(v+t)));
  col+=rgb1*k*(.61*G(d,thin+.00051)+.04*G(d,.008)+.004*G(d,.037));
 }
 c=col*(.45+power)+tint*G(y-h1-h2,.17)*.009;
 ` +
    end,
  wafer:
    common +
    start +
    `
 vec3 eye=vec3(2.48+1.16*sin(.5*t),2.41+pitch*2.,2.64+yaw*1.53);
 vec3 front=normalize(-eye),right=normalize(cross(front,vec3(0,1,0))),up=cross(right,front);
 vec3 rd=normalize(1.38*front+p.x*right+p.y*up);
 float below=max(.002,-rd.y);
 float k=eye.y/below;
 vec3 pt=eye+rd*k;
 float top=0.;
 float wall=1.;
 vec3 h1=(vec3(-.7,-.03,-.7)-eye)/rd,h2=(vec3(.7,.231,.7)-eye)/rd;
 vec3 sMin=min(h1,h2),sMax=max(h1,h2);
 float inChip=max(sMin.x,max(sMin.y,sMin.z));
 if(inChip<min(sMax.x,min(sMax.y,sMax.z))){
   k=inChip;pt=eye+rd*k;
   top=.231;
   wall=abs(pt.y-.231)<.00001?1.:.2;
 }else{
   float enter=(eye.y-.198)/below;
   for(int m=0;m<11;m++){
     vec2 id=floor((eye.xz+rd.xz*(enter+.0001))/.186+.5);
     float hh=.012+.175*pow(h(id+9.),3.);
     vec2 pos=id*.186;
     vec2 a=(pos-.084-eye.xz)/rd.xz,b=(pos+.084-eye.xz)/rd.xz;
     vec2 start=min(a,b),last=max(a,b);
     float e=max(max(start.x,start.y),(eye.y-hh)/below);
     if(e<min(last.x,last.y)&&e<k){
       top=hh;pt=eye+rd*e;
       wall=abs(pt.y-hh)<.00001?1.:.38;
       break;
     }
     enter=min(last.x,last.y)+.011;
     if(enter>k)break;
   }
 }
 vec2 uv=pt.xz,f=abs(uv);
 float chip=max(f.x,f.y);
 vec2 cell=abs(fract(uv/.186+.5)-.5);
 float bevel=G(max(cell.x,cell.y)-.435,.019);
 c=vec3(.009,.015,.026)*(.38+top*4.)+vec3(.2,.3,.4)*bevel*.23;
 vec2 u=f.y>f.x?f.yx:f.xy;
 float l=u.y+.45*max(u.x-1.06,0.);
 float ray=G(fract(l*24.)-.5,.077)*step(l,1.42);
 float hit=G(fract(u.x*.39+t*.34+h(floor(vec2(l*24.,7.))))-.5,.076);
 c+=tint*ray*(.082+1.54*hit)*step(.663,chip);
 if(top>.22){
  vec2 v=fract(uv*9.);
  float lines=G(min(v.x,v.y),.017);
  vec2 tex=fract(uv*116.);
  float bins=h(floor(uv*9.));
  c=tint*(.021+bins*.099+lines*.19+step(.5,tex.x)*.042);
  c+=tint*G(chip-.661,.014)*1.94+vec3(.64)*G(chip-.689,.005);
  c+=tint*pow(sat(cos((uv.x+uv.y)*3.2-t*2.7)),24.)*.34;
 }
 c+=tint*(.067*G(chip-.65,.18)+.04*G(length(uv),1.7));
 c*=wall*(1.-smoothstep(1.85,4.2,chip));
 ` +
    end,
  meridian:
    common +
    start +
    `
 vec2 v=p-vec2(.0,-1.46);
 float D=1.671, z2=D*D-dot(v,v);
 float d=length(v)-D;
 vec3 V=normalize(vec3(v.x,v.y,sqrt(max(z2,.0))));
 V.yz=rot(.23)*V.yz;
 vec3 Ls=normalize(vec3(.07+.43*sin(.39*t),.13,-.97));
 float nd=dot(V,Ls),b=sat(.5+.5*V.x);
 float star=.22+.23*sin(t*.42);
 float sun=G(x-star,.26);
 if(z2>0.){
    vec2 tex=vec2(atan(V.x,V.z),asin(V.y))*3.3+vec2(.083*t,0.);
    float s=ridges(tex*1.8);
    float land=fb(tex*4.1+s);
    float clouds=ridges(tex*6.3+land*.46);
    float rock=smoothstep(.19,.81,s+land*.47);
    float fold=sat(.38+(dFdx(clouds)-dFdy(clouds))*7.);
    c=vec3(.028,.062,.081)*(.34+rock)*sin(b+1.)*.13;
    c+=mix(vec3(.012,.041,.14),tint,sat(sun*1.1))*exp(d*4.4)*(s+.78*fold)*(clouds+.5*rock)*.58;
    c+=tint*pow(smoothstep(.31,.79,land+s*.18),8.)*.093;
    c+=vec3(.004,.006,.013)*sat(nd+.51);
 }else{
    c=skygrain(p+.003*t,t)*.36;
    c+=vec3(.011,.02,.042)*G(d,.22);
 }
 vec3 col=mix(vec3(.055,.18,.54),tint,sun);
 c+=col*(.099*G(d,.055)+.77*G(d,.008)+.57*G(d,.002));
 c+=tint*sun*(.16*G(d,.125)+.43*G(d,.035));
 float hst=sqrt(D*D-star*star)-1.46;
 vec2 sp=vec2(x-star,y-hst);
 c+=vec3(1.,.71,.36)*G(length(sp),.027)*9.+tint*.65*G(length(sp),.091)+tint*G(sp.y,.0018)*G(sp.x,.55);
 ` +
    end,
  streak:
    common +
    start +
    `
 vec2 src=vec2(.66*sin(t*.97-1.31)+yaw*.48,.12*cos(t*.85)+pitch*.43);
 vec2 q=p-src;
 c=tint*(G(length(q),.011)*5.+.94*G(length(q),.046)+.16*G(length(q),.141));
 c+=mix(tint,vec3(1.),.42)*G(q.y,.0011)*G(q.x,.58)*1.51;
 c+=tint*(.075*G(q.y,.007)*G(q.x,.67)+.025*G(q.y,.026)*G(q.x,.52));
 for(int i=0;i<8;i++){
   float v=float(i),radius=.02+.13*h(vec2(v,2.));
   vec2 m=p+src*(.14+v*.244);
   float g=length(m*vec2(1.43,1.));
   c+=spec(v*3.+4.)*(.006*G(g,radius)+.011*G(g-radius,.0036));
 }
 ` +
    glowEnd,
  'luma-dust':
    common +
    start +
    `
 for(int i=0;i<8;i++){
  float u=float(i)/8.,s=mix(19.,3.,u);
  vec2 a=p*s+vec2(-t*.28+sin(t*.87+u*42.)*.11,t*(.09+.36*u))+float(i)*45.;
  vec2 id=floor(a);
  float rng=h(id);
  vec2 delta=fract(a)-.15-.7*vec2(h(id+9.),h(id+83.));
  float d=length(delta)*s;
  float z=abs(u-.38)+.041;
  float rad=.048+z*.63;
  float mist=(1.-smoothstep(rad*.62,rad,d))+.35*G(d-rad*.78,.02);
  c+=tint*(.54+.46*sin(rng*527.+t))*pow(rng,3.)*mist*(.045+.13/(.01+z*3.));
 }
 c*=.44+G(x-y*.45,.57);
 ` +
    glowEnd,
  gobo:
    common +
    start +
    `
 vec2 uv=rot(.47+.15*cos(t*.35))*p;
 uv.x=(uv.x+.13*uv.y)/(.87+uv.y*.42);
 float z=.57+.4*cos(t*.67);
 float d=abs(fract(uv.x*4.+t*.24)-.5);
 float k=1.-smoothstep(.04,.21+.21*z,d);
 float b=G(uv.y-.25,.52)*G(uv.x,.51);
 c=tint*b*(.017+.35*k)*(.8+.3*fb(p*5.+t*.12));
 ` +
    glowEnd,
}
