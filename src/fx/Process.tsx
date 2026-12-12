import { useLayoutEffect, useRef } from 'react'
import { quad } from '../shaders.js'
import { program } from '../WebGL.js'
import { base } from './fields.js'
import { plates } from './plates.js'
import type { Frame } from './types.js'
import { rgb } from '../motion.js'

const common =
  base +
  `
uniform sampler2D A,B;
uniform vec2 sourceA,sourceB;
uniform float progress;
uniform vec2 extent;
vec3 img(sampler2D tex,vec2 p,vec2 wh){
 vec2 uv=p*(res.y/wh)/max(res.x/wh.x,res.y/wh.y)+.5;
 return texture(tex,uv).rgb;
}
vec3 front(vec2 p){return img(A,p,sourceA);}
vec3 back(vec2 p){return img(B,p,sourceB);}
float lum(vec3 v){return dot(v,vec3(.25,.665,.085));}
float l(vec2 p){return lum(front(p));}
void main(){
 vec2 p=screen(),q=gl_FragCoord.xy/res;
 float x=p.x,y=p.y,t=tm+phase,r=length(p);
 float k=progress,b=sin(PI*k);
 vec2 m=vec2(yaw*res.x/res.y,pitch);
 vec3 c=front(p);
`
const snippets = {
  redact: `
  vec2 clipBox=abs(p-m)-extent;
  float inside=max(clipBox.x,clipBox.y);
  float cell=max(.009,zoom/1080.);
  vec2 pos=(floor(p/cell)+.5)*cell;
  vec3 total=vec3(0.);
  for(int i=0;i<3;i++)for(int j=0;j<3;j++){
   total+=front(pos+vec2(float(i)-1.,float(j)-1.)*cell*.3);
  }
  c=mix(total/9.,c,step(0.,inside));
  c=mix(c,tint,(1.-step(.0016,abs(inside)))*.77);
  `,
  fluted: `
 float u=fract(x*37.)-.5;
 float a=asin(u*1.94);
 vec2 d=vec2(.033*a+G(x-m.x,.16)*.042*sin(28.*y+2.*t),.004*cos(12.*x+t));
 c=vec3(front(p+d*1.14).r,front(p+d).g,front(p+d*.91).b);
 c+=G(u-.426,.051)*tint*.27-.128*G(u+.38,.135)+.042*sin(t+x*13.+a);
 `,
  dots: `
 float s=66.+6.*sin(t*1.8);
 vec2 grid=rot(.21)*p*s;
 vec2 center=(floor(grid)+.5)/s;
 float v=pow(l(rot(-.21)*center),.68);
 float d=length(fract(grid)-.5);
 c=mix(vec3(.045,.028,.023),mix(tint,vec3(1.,.94,.83),v),smoothstep(d-.052,d+.052,sqrt(v)*.637));
 `,
  crt: `
 vec2 z=p*(1.+.17*r*r);
 c=vec3(front(z+vec2(.005,0)).r,front(z).g,front(z-vec2(.004,0)).b);
 c*=.82+.23*cos(z.y*1670.);
 c*=.87+.17*cos(z.x*1776.+vec3(0.,2.,4.));
 c+=.09*G(fract(y-t*.18)-.5,.088)*tint+.057*grain(gl_FragCoord.xy+floor(t*25.));
 c*=1.-smoothstep(.57,1.07,r);
 `,
  riso: `
 vec2 off=.009*vec2(sin(t*1.61),cos(t*1.29));
 vec3 a=front(p+off),b1=front(p-off);
 float r1=1.-smoothstep(.16,.94,a.b+.18*grain(p*1080.));
 float r2=1.-smoothstep(.08,.98,b1.r+.13*grain(p*753.));
 c=vec3(.978,.905,.785)*mix(vec3(1.),tint,r1)*mix(vec3(1.),vec3(.014,.32,.69),r2);
 c+=.067*grain(gl_FragCoord.xy)+.036*cos((x+y)*1019.);
 `,
  slit: `
 float k1=.45*sin(t*1.47);
 float s=G(y-k1,.32);
 vec2 uv=vec2(x+.11*s*sin(y*19.+2.*t+sin(30.*y+t))+.035*s*cos(y*58.),mix(y,k1+.024*sin(y*7.+t),s*.84));
 c=front(uv)+.02*s*cos(y*1675.);
 `,
  thermal: `
 float v=sat(.13+.87*l(p)+.04*sin(t*3.2+y*11.));
 c=mix(vec3(.012,.023,.143),vec3(.07,.12,.82),smoothstep(0.,.22,v));
 c=mix(c,vec3(.88,.03,.37),smoothstep(.18,.43,v));
 c=mix(c,tint,smoothstep(.38,.72,v));c=mix(c,vec3(1.,.99,.54),smoothstep(.65,.88,v));
 c+=.4*smoothstep(.83,1.,v);
 `,
  etch: `
 float v=l(p);float displace=.28*n(p*96.)+.98*v;
 float aa=cos(431.*(x+.46*y)+displace*6.+t*.92);
 float bb=cos(520.*(x-.63*y)+displace*7.-t);
 float d=smoothstep(.64,.81,aa-1.75*v+.91)*.77+smoothstep(.72,.84,bb-3.48*v+.34)*.5;
 c=mix(vec3(.954,.915,.829),tint,sat(d+.13*(1.-v)))+.076*grain(p*1083.);
 `,
  glass: `
 vec2 v=p-m; float d=length(v),lens=.227;
 float z=sqrt(sat(1.-sq(d/lens)));
 vec2 a=m+v*(.98-.46*z);
 vec3 core=vec3(front(a+.007*v).r,front(a).g,front(a-.011*v).b);
 c*=1.-.32*G(length(v+vec2(.0,.016))-lens,.028);
 c=mix(c,core+tint*.16*pow(1.-z,2.)+.36*G(d-lens*.95,.007)*sat(v.y*5.),1.-smoothstep(lens-.001,lens+.001,d));
 c+=.45*G(d-lens,.0025);
 `,
  blueprint: `
 float d=.0038;vec2 e=vec2(d,0.);
 float b1=length(vec2(l(p-e.xy)-l(p+e.xy),l(p-e.yx)-l(p+e.yx)));
 vec2 v=abs(fract(p*19.)-.5);
 float grid=G(min(v.x,v.y),.019);
 float scan=G(x-m.x,.018);
 c=tint*(.52+.3*l(p))+.1*grid+1.27*smoothstep(.055,.35,b1)+scan*.54;
 `,
  vhs: `
 float d=floor(t*22.),line=floor(y*550.);
 float band=G(fract(q.y+t*.24)-.5,.056);
 float jitter=h(vec2(line,d))-.5, offset=.11*band*jitter+.004*jitter;
 vec2 v=vec2(x+offset,y+.003*h(vec2(d)));
 c=vec3(front(v+vec2(.012,0)).r,front(v).g,front(v-vec2(.005,0)).b);
 c+=.14*jitter+.051*cos(y*1793.)+band*(.5+.53*grain(gl_FragCoord.xy));
 `,
  pixels: `
 vec2 i=floor(p*24.);float v=h(i);
 float u=smoothstep(.0,.16,k*1.21-v);
 c=mix(c,back(p),u);c+=tint*.43*sin(PI*u);
 `,
  curtain: `
 float n1=15.,i=floor(q.x*n1),u=fract(q.x*n1),v=smoothstep(0.,1.,k*1.42-i*.027);
 c=mix(front(p-vec2(v*.05,0)),back(p+vec2((1.-v)*.05,0)),1.-smoothstep(v-.002,v+.002,u));
 c+=b*.22*(1.-u);
 `,
  liquify: `
 float f=fb(p*3.2+vec2(.3,t*.43)),z=smoothstep(.0,1.,1.7*k-f*.68);
 vec2 delta=vec2(sin(f*10.+t),cos(f*8.-t))*.21*b;
 c=mix(front(p+z*delta),back(p-(1.-z)*delta),z);
 `,
  'zoom-rgb': `
 vec2 u=p*(1.-.46*b);
 c=vec3(0.);
 for(int i=0;i<16;i++){
   vec2 d=u*(1.+.31*b*float(i)/16.);
   vec3 a=vec3(front(d*(1.+b*.086)).r,front(d).g,front(d*(1.-b*.086)).b);
   c+=mix(a,back(d),k)/16.;
 }
 `,
  burn: `
 float d=1.77*k-q.x-.51*fb(p*2.6+vec2(0.,t))-.13;
 c=mix(c,back(p),smoothstep(-.05,.053,d))+b*(tint*G(d,.31)*1.5+vec3(.89,.71,.52)*G(d,.11));
 `,
  shutter: `
 float v=fract((atan(y,x)+k*2.36+r)*1.594);
 c=mix(c,back(p),1.-smoothstep(k-.003,k+.003,v));
 c*=1.-.77*b*G(v-k,.101);
 `,
  dither: `
 vec2 grid=p*32.;
 float d=length(fract(grid)-.5);
 float v=1.-smoothstep(.0,.035,d-.83*(1.75*k-.64*length(floor(grid)/32.)));
 c=mix(c,back(p),v);
 `,
  frost: `
 float edge=(k*1.94-.43)-q.x;
 vec3 sum=vec3(0.);
 for(int i=0;i<28;i++){
   float a=float(i)*2.39996;
   vec2 d=.094*sqrt(float(i)/28.)*vec2(cos(a),sin(a))*b;
   sum+=mix(front(p+d),back(p+d),smoothstep(-.16,.16,edge));
 }
 c=mix(mix(c,back(p),step(0.,edge)),sum/28.+.15*tint,b*G(edge,.28));
 `,
} as const
const cache = new Map<string, Promise<HTMLImageElement>>()
const tasks = new Set<Promise<void>>()
function source(url: string) {
  if (!cache.has(url)) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = url
    cache.set(
      url,
      img.decode().then(() => img),
    )
    if (cache.size > 9) cache.delete(cache.keys().next().value!)
  }
  return cache.get(url)!
}
export async function awaitTextures() {
  await Promise.all(tasks)
}
export function Process(f: Frame) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef<{
    gl: WebGL2RenderingContext
    prog: WebGLProgram
    tex: WebGLTexture[]
    urls: string[]
  } | null>(null)
  useLayoutEffect(() => {
    const gl = ref.current!.getContext('webgl2', { preserveDrawingBuffer: true, alpha: false })!
    const code =
      common +
      snippets[f.id as keyof typeof snippets] +
      '\nif(progress==0.&&shape>.5)c=front(p);if(progress==1.&&shape>.5)c=back(p);frag=vec4(c,1.);}'
    const prog = program(gl, quad, code)
    const tex = [gl.createTexture()!, gl.createTexture()!]
    state.current = { gl, prog, tex, urls: [] }
    return () => {
      tex.forEach((k) => gl.deleteTexture(k))
      gl.deleteProgram(prog)
    }
  }, [f.id])
  useLayoutEffect(() => {
    let valid = true
    const { gl, prog, tex, urls } = state.current!
    const list = f.data.images?.length ? f.data.images : [plates[0], plates[1]]
    const task = Promise.all([source(list[0]), source(list[1] ?? list[0])]).then((imgs) => {
      if (!valid) return
      gl.useProgram(prog)
      gl.viewport(0, 0, f.width, f.height)
      const slot = (s: string) => gl.getUniformLocation(prog, s)
      gl.uniform2f(slot('res'), f.width, f.height)
      gl.uniform3fv(slot('tint'), rgb(f.color))
      gl.uniform2f(slot('extent'), (f.data.box?.[0] ?? 547) / f.h / 2, (f.data.box?.[1] ?? 254) / f.h / 2)
      gl.uniform1f(slot('zoom'), f.data.size ?? 41)
      const wipe = [
        'pixels',
        'curtain',
        'liquify',
        'zoom-rgb',
        'burn',
        'shutter',
        'dither',
        'frost',
      ].includes(f.id)
      for (const [n, v] of Object.entries({
        yaw: f.pointer[0],
        pitch: f.pointer[1],
        tm: f.t,
        phase: f.data.seed ?? 0,
        shape: +wipe,
        progress: smoothstep(f.progress),
      }))
        gl.uniform1f(slot(n), v)
      imgs.forEach((img, i) => {
        const s = i ? 'B' : 'A'
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, tex[i])
        if (urls[i] !== img.src) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
          urls[i] = img.src
        }
        gl.uniform1i(slot(s), i)
        gl.uniform2f(slot('source' + s), img.width, img.height)
      })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    })
    tasks.add(task)
    task.then(
      () => tasks.delete(task),
      () => {},
    )
    return () => {
      valid = false
      tasks.delete(task)
    }
  })
  return (
    <canvas
      ref={ref}
      width={f.width}
      height={f.height}
      style={{ display: 'block', width: f.w, height: f.h }}
    />
  )
}
function smoothstep(k: number) {
  const v = Math.min(1, Math.max(0, (k - 0.09) / 0.82))
  return v * v * (3 - 2 * v)
}
