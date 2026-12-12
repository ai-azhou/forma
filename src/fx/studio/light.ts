// World-space strip lights and flags. The probe rotates independently of the camera.
export const vertex = `
varying vec3 N,P,O;
varying vec2 tc;
varying vec3 attr;
void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  attr=vec3(1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 im=mat3(instanceMatrix);
    n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
  #endif
  #ifdef USE_INSTANCING_COLOR
    attr=instanceColor;
  #endif
  P=(modelMatrix*p).xyz;
  N=normalize(vec3(vec4(normalMatrix*n,0.)*viewMatrix));
  O=position;
  tc=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const shared = `
uniform vec3 hue;
#ifdef SOFT_STUDIO
 uniform vec3 stops;
 #define KEY stops.x
 #define FILL stops.y
 #define RIM stops.z
#else
 #define KEY 1.
 #define FILL 1.
 #define RIM 1.
#endif
uniform float time,sweep,whiteRoom,drive,split,strength;
varying vec3 N,P,O,attr;
varying vec2 tc;
const float PI=3.14159265;
float hash(vec2 p){
 vec3 z=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 z+=dot(z,z.yzx+33.33);
 return fract((z.x+z.y)*z.z);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float g(float x,float w){float v=x/w;return exp(-v*v);}
float stripe(float x,float w,float k){return 1.-smoothstep(w,w+k,abs(x));}
vec3 spec(float t){return .5+.5*cos(t+vec3(.2,2.23,4.29));}
vec3 light(vec3 d,vec3 p,float r){
 #ifdef SOFT_STUDIO
   // Stationary diffusion overhead, a low white bounce, black flags on the
   // camera side and one independent moving book light for the highlight.
   vec3 u=normalize(d+.136*p);
   float s=r*r;
   vec3 ivory=vec3(1.,.96,.917),steel=vec3(.795,.884,1.);
   vec3 c=FILL*(vec3(.018,.019,.024)+vec3(.079,.087,.093)*smoothstep(-.68,.88,u.y));
   c+=FILL*whiteRoom*.22*(.58+.38*u.y);
   float key=1.-dot(u,vec3(-.551,.694,.464));
   c+=KEY*ivory*1.95*exp(-key/(.15+.32*s));
   c+=KEY*ivory*.67*g(u.y-.88,.17+.52*s)*smoothstep(-.46,.02,-u.x);
   float bounce=1.-dot(u,vec3(.38,-.849,.365));
   c+=FILL*steel*(.52+whiteRoom*.31)*exp(-bounce/(.24+.19*s));
   c+=RIM*steel*1.49*g(u.y-.165,.19+.41*s)*smoothstep(.58,.95,-u.z);
   c+=RIM*ivory*1.22*g(u.x-.88,.10+.36*s)*smoothstep(-.47,.15,u.z)*g(u.y-.34,.54);
   float flag=g(u.x+.23,.155+.12*s)*g(u.y+.07,.55);
   c*=1.-.73*flag*smoothstep(.38,.93,u.z);
   vec3 a=u;
   a.xz=rot(.61*sweep-.48)*a.xz;
   float book=g(a.x+.14*a.y,.148+.41*s)*g(a.y-.16,.66)*smoothstep(.26,.91,a.z);
   c+=KEY*mix(steel,hue,.21)*book*1.42;
   // Raking edge of the large front diffusion panel. Its long axis runs
   // obliquely across the subject, revealing flat milled surfaces on a push.
   float front=g(u.y+.42*u.x-.025,.109+.58*s)*smoothstep(.33,.81,u.z);
   c+=KEY*mix(ivory,steel,.61)*front*1.89;
   float edge=g(u.z+.26*u.x-.04,.062+.38*s)*smoothstep(.36,.85,abs(u.x));
   c+=RIM*steel*1.31*edge;
   // Narrow return from the rear diffuser. The lobe widens with roughness.
   // Preserve the original studio when all three gains are unity.
   float kick=max(0.,RIM-FILL);
   float edgeAngle=1.-dot(u,normalize(vec3(-.72,.38,-.61)));
   c+=kick*mix(steel,hue,.24)*.76*exp(-edgeAngle/(.038+.26*s));
   c+=RIM*mix(steel,hue,.67)*g(u.z+.32,.38)*g(u.x+.905,.19)*.68;
   return c/(1.+.79*s);
 #else
 d=normalize(d);
 d.xz=rot(sweep)*d.xz;
 d.xy=rot(-.36)*d.xy;
 d=normalize(d+.085*p);
 float x=d.x,y=d.y,z=d.z;
 vec3 cold=vec3(.72,.82,1.),warm=vec3(1.,.89,.77);
 vec3 col=vec3(.004,.005,.008)+vec3(.018,.019,.024)*smoothstep(.0,.29,y);
 col+=cold*(.62+whiteRoom*.28)*g(y-.67,.29)*smoothstep(-.3,.44,x);
 col+=cold*3.6*stripe(y-.61,.031,.013+r*.26)*smoothstep(-.28,.4,x);
 col+=vec3(1.7,1.75,1.81)*g(y-.21,.17+r*.37)*(1.-smoothstep(-1.,-.58,x));
 col+=vec3(4.)*stripe(x+.91,.017,.021+r*.38)*g(z+.18,.48);
 col+=warm*2.65*stripe(z-.39,.015,.013+r*.12)*smoothstep(.25,.9,x);
 col+=vec3(1.3)*smoothstep(.63,.995,z)*g(x+.21,.31);
 col+=vec3(4.8)*stripe(y+.82,.039,.026+r*.27)*smoothstep(-.31,.25,-z);
 col+=g(x-.18,.31)*g(z+.89,.34)*hue*3.9;
 col+=g(y+.27,.15)*g(x+.52,.42)*hue*1.42;
 col+=vec3(.054,.06,.095)*whiteRoom*(.59+.4*x);
 return col;
 #endif
}
vec3 tone(vec3 x){
 x=max(x*strength,vec3(0.));
 #ifdef SOFT_STUDIO
   return x;
 #else
 vec3 a=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return clamp(pow(a,vec3(.469)),0.,1.);
 #endif
}`
export const surface =
  shared +
  `
uniform vec3 body;
uniform float roughness,kind,emission;
uniform sampler2D letter;
void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(cameraPosition-P);
 float rim=pow(1.-abs(dot(n,v)),4.);
 vec3 R=reflect(-v,n);
 vec3 h=light(R,P,roughness);
 #ifdef SOFT_STUDIO
   float grazing=1.-abs(dot(n,v));
   h*=.8+.20*grazing*grazing;
 #endif
 float printInk=0.;
 float m=hash(floor(gl_FragCoord.xy))-.5;
 #ifdef SOFT_STUDIO
   float spot=.12*FILL+.82*KEY*smoothstep(-.38,.99,dot(n,normalize(vec3(-.55,.69,.46))));
   m*=.41;
 #else
 float spot=.17+.79*max(0.,dot(n,normalize(vec3(-.46,.93,.17))));
 #endif
 vec3 dye=body;
 float ridges=1.;
 if(kind==1.||kind==2.){
    float a=atan(O.y,O.x),r=length(O.xy);
    float k=O.z*3700.;
    if(kind==1. && abs(n.z)>.5)k=3200.*r;
    ridges=.96+.034*sin(k)+.023*sin(.61*k);
    #ifdef SOFT_STUDIO
      ridges=mix(ridges,.96,smoothstep(.43,2.6,fwidth(k)));
    #endif
    if(kind==2.){
      float aa=a*190.;
      float teeth=smoothstep(.06,.93,.5+.5*cos(aa));
      #ifdef SOFT_STUDIO
        teeth=mix(teeth,.5,smoothstep(1.1,3.,fwidth(aa)));
      #endif
      ridges*=.32+.68*teeth;
      #ifdef SOFT_STUDIO
        h+=KEY*vec3(.17)*pow(max(0.,sin(aa)),8.)*g(R.y-.45,.61)*(1.-smoothstep(.7,2.9,fwidth(aa)));
      #else
        h+=vec3(.44)*pow(max(0.,sin(aa)),8.)*g(R.y-.45,.61);
      #endif
    }
 }else if(kind==3.){ // coloured dichroic polish
    float phase=dot(n,v)*3.+O.x*.46+O.y*.88+time*.16;
    dye=mix(hue,vec3(.52,.54,.62),.12)+spec(phase*3.6)*.18;
    h+=RIM*spec(phase*3.2)*.34*pow(1.-abs(dot(n,v)),2.);
 }else if(kind==4.||kind==5.){
    printInk=texture2D(letter,tc).r;
 }else if(kind==6.){
    vec3 a=refract(-v,n,.668);
    vec3 T=normalize(a+.35*n);
    T.xy=rot(1.1*O.z)*T.xy;
    vec3 trans=vec3(light(T+vec3(.021,.003,0.),-P,.05).r,light(T,-P,.05).g,light(T-vec3(.021,.003,0.),-P,.05).b);
    vec3 back=light(reflect(a,normalize(n+vec3(.28,-.51,.23))),P,.03);
    vec3 ir=spec(3.75*dot(n,v)+4.*T.y+O.x+time*.25);
    vec3 caustic=trans*(.25+.59*ir)+back*(.19+.34*hue)+(.006+.07*ir)*(.3+whiteRoom);
    caustic+=pow(1.-abs(dot(v,n)),1.6)*hue*.33;
    #ifdef SOFT_STUDIO
      float fresnel=.044+.956*pow(1.-abs(dot(n,v)),5.);
      vec3 core=trans*(.23+.29*ir)+back*(.108+.15*hue)+FILL*.012*hue;
      float path=sqrt(max(0.,1.-dot(a,n)*dot(a,n)));
      core*=exp(-max(0.,RIM-FILL)*path*(vec3(1.)-hue)*.17);
      core*=.47+.55*smoothstep(.18,.85,dot(n,v));
      vec3 clr=mix(core,h,clamp(.13+fresnel,0.,1.))+RIM*.12*rim;
    #else
      vec3 clr=mix(caustic,h*1.2,.12+rim*.8)+vec3(.22)*rim;
    #endif
    gl_FragColor=vec4(tone(clr),1.);return;
 }else if(kind==7.){
    float a=atan(O.y,O.x);
    float f=hash(vec2(floor(length(O.xy)*2090.),0.));
    #ifdef SOFT_STUDIO
      h*=.835+.085*f;
    #else
      h*=.64+.44*f;
    #endif
    h+=KEY*vec3(.09)*pow(.5+.5*cos(6.*a+sweep*2.),3.);
 }
 if(kind==8.){
  vec3 enamel=vec3(.007,.007,.010)+vec3(.078)*h+(.12*attr.y*hue)*(.03+abs(n.y))*(1.-attr.z);
  vec3 bright=mix(enamel*(1.-.86*attr.z),hue*1.44+.23*h,attr.x);
  gl_FragColor=vec4(tone(bright),1.);return;
 }
 vec3 k=light(n,P,.36);
 vec3 shade=dye*(.12+spot*.48+.17*k)+h*(dye*(1.-roughness*.68)+vec3(.041+.4*rim));
 #ifdef SOFT_STUDIO
   shade=dye*(FILL*.107+.35*spot+.102*k)+h*(dye*(.98-.55*roughness)+vec3(.035+.217*rim));
   shade+=RIM*vec3(.024)*rim+dye*emission;
 #else
 shade+=vec3(.043)*rim+dye*emission;
 #endif
 shade*=ridges;
 shade*=1.+(roughness*.24+.017)*m;
 if(kind==4.)shade*=.29;
 if(kind==10.)shade=dye*(FILL*.026+spot*spot*1.13+.14*k)+.09*h+RIM*rim*.22;
 if(kind==3.)shade*=.39+.61*abs(dot(n,normalize(vec3(.72,.15,.21))));
 if(kind==5.) shade=mix(shade,vec3(.009),printInk);
 if(kind==4.) shade=mix(shade,vec3(.49,.51,.55)*(FILL*.74+.23*spot),printInk);
 gl_FragColor=vec4(tone(shade),1.);
}`
export const glass =
  shared +
  `
void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  vec3 d=reflect(-v,n);
  vec2 p=O.xy,off=(v.xy*.34);
  float r=length(p);
  float a=atan(p.y,p.x);
  vec3 c=vec3(.001,.002,.006);
  float pupil=.094+drive*.21;
  vec2 q=p-off*.37;
  float theta=atan(q.y,q.x);
  float leaf=fract(theta*11./6.283+length(q)*.61+.22*drive);
  float r2=length(q)*cos((leaf-.5)*6.283/11.);
  vec3 iris=vec3(.015,.016,.025)*(.39+.7*leaf)*(.76+.46*cos(theta*3.0+time));
  iris*=.26+.74*smoothstep(.0,.04,leaf);
  c+=FILL*iris*smoothstep(pupil-.002,pupil+.002,r2);
  c+=RIM*vec3(.042,.037,.074)*g(length(q)-.404,.023);
  c+=RIM*vec3(.027,.03,.045)*g(length(q)-.392,.003);
  c+=RIM*g(r-.506,.022)*(.066*hue+.022)*(.54+.44*cos(a*2.+sweep));
  for(int i=0;i<7;i++){
    float u=float(i);
    vec2 b=rot(sweep*.8)*vec2(.19+.05*u,.33-.09*u);
    vec2 st=p-b*.51+off*(1.24-.44*u);
    st=rot(-.76+.55*u)*st;
    float s=.013+.054*abs(sin(1.52*u+.24*time));
    vec3 sheen=spec(u*1.41+1.7)+hue*.69;
    c+=KEY*sheen*(.06+.24*abs(cos(u*.83)))*(g(st.x,s)*g(st.y,s*.43)+.08*g(length(st),s*2.1));
  }
  vec3 coat=light(d,P,.21);
  c+=coat*(.019+.045*r)*(.38+.92*hue);
  c+=FILL*.073*spec(12.*r+time+.8)*g(r-.43,.154)*(.53+.47*cos(a-sweep*2.));
  c+=RIM*vec3(.08,.085,.105)*g(r-.495,.002);
  c+=KEY*vec3(.12,.14,.19)*g(p.y-.3,.036)*g(p.x+.16,.2);
  gl_FragColor=vec4(tone(c),1.);
}`
export const back =
  shared +
  `
void main(){
 vec2 p=tc*2.-1.;
 float radial=exp(-2.*dot(p,p));
 vec3 ink=vec3(.001,.0013,.0025)+(.003+.009*hue)*radial;
 ink+=hue*.022*g(length(p-vec2(.5*sin(time*.82),-.23))-.92,.45);
 vec3 bright=mix(vec3(.78,.8,.87),vec3(.985,.98,.974),.63+.37*p.y);
 bright-=vec3(.31,.306,.298)*g(p.y+.665,.094)*g(p.x,.446);
 gl_FragColor=vec4(mix(pow(ink,vec3(.63)),bright,whiteRoom),1.);
}`
// Depth-aware circle of confusion. Film response is applied once, after resolving MSAA.
export const resolve = `
uniform sampler2D plate,depthMap;
uniform float nearPlane,farPlane,focus,iris,bloom,grain,transparentBg,time;
uniform vec2 res;
varying vec2 uv0;
float noise(vec2 s){return fract(52.982*fract(.06711056*s.x+.00583715*s.y));}
float coc(vec2 coord){
 float z=texture2D(depthMap,coord).x;
 float d=nearPlane*farPlane/(farPlane+(nearPlane-farPlane)*z);
 if(z>.99999)return iris*3.;
 return clamp((1.-focus/d)*iris*31.,-24.,24.);
}
void main(){
 vec2 p=uv0,px=1./res;
 float blur=abs(coc(p));
 vec4 c=texture2D(plate,p);
 vec4 color=c;
 float seed=noise(gl_FragCoord.xy);
 if(blur>.48){
   float w=1.;
   vec2 v=vec2(cos(seed*6.283),sin(seed*6.283));
   for(int i=0;i<24;i++){
     float dist=sqrt((float(i)+.5)/24.);
     vec2 pt=p+px*(blur*res.y/1080.)*v*dist;
     float k=.17+.83*smoothstep(dist*blur-2.,dist*blur+1.,abs(coc(pt)));
     color+=k*texture2D(plate,pt);w+=k;
     v=mat2(-.73737,.67549,-.67549,-.73737)*v;
   }
   color/=w;
 }
 if(bloom>.0){
  vec3 glow=vec3(0.);
  vec2 b=vec2(.71,-.71);
  for(int j=0;j<12;j++){
    float d=float(j+1);
    vec3 q=texture2D(plate,p+b*(1.+.36*d*d)*px*res.y/1080.).rgb;
    glow+=max(q-.58,vec3(0.));
    b=mat2(-.73737,.67549,-.67549,-.73737)*b;
  }
  color.rgb+=glow*bloom*.087*(1.-color.rgb);
 }
 color.rgb*=1.-.036*dot(p-.5,p-.5);
 color.rgb+=grain*(noise(gl_FragCoord.xy+floor(time*49.))-.5);
 if(transparentBg>.5&&color.a>.0001)color.rgb/=color.a;
 gl_FragColor=vec4(color.rgb,color.a);
}`
