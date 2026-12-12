import * as T from 'three'
import type { Frame } from '../types.js'
import { Bench } from './bench.js'
import { hash } from '../../motion.js'

export function filament(b: Bench) {
  const n = 189000
  const points = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    points.set([hash(i + 112), hash(i + 200000), hash(i * 1.16 + 2701)], i * 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(points, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { ...b.env, scale: { value: 1 } },
    vertexShader: `
   uniform float time,drive,split,scale;
   uniform vec3 hue;
   varying vec4 light;
   void main(){
    float t=time;
    float a=position.x*6.283185;
    float v=position.y;
    float w=position.z;
    float s=sin(3.*a+v*5.+t*1.42);
    float band=floor(v*96.)/96.;
    float r=.85+.136*sin(a*3.+band*6.+t*1.44)+.17*cos(a*2.-band*4.-t*.86);
    r+=(w-.5)*.021+.15*pow(w,14.)+.22*pow(1.-w,21.);
    vec3 p=vec3(r*cos(a),r*sin(a),.27*s+.71*(v-.5));
    float left=6.6*(position.x-.5);
    float h=sin(3.73*v+1.45*left+t)+sin(6.*v-3.*left-t*.49)*.44;
    vec3 stream=vec3(left,.56*h*(.32+.66*pow(cos(1.11*left+t*.26),2.))+(w-.5)*.049,.49*cos(4.8*band+t+.5*left));
    p=mix(p,stream,drive);
    float toss=pow(.01+w,5.)*split;
    p+=toss*vec3(2.7*cos(v*233.),2.1*sin(a*127.),3.18*sin(v*337.));
    vec4 camera=modelViewMatrix*vec4(p,1.);
    float glint=.07+.41*pow(w,6.)+.22*pow(.5+.5*sin(band*56.+t*2.+2.*a),6.);
    float spark=pow(smoothstep(.938,1.,w),7.);
    float size=(1.83+2.44*glint+2.7*spark)*scale*4./max(.35,-camera.z);
    gl_PointSize=clamp(size,1.,22.);
    vec3 c=mix(vec3(.5,.59,.99),hue,.5+.5*sin(a-v*3.+t*.38));
    light=vec4(c+vec3(.11,.14,.26)+vec3(spark),clamp(.32+glint+.32*spark,.0,1.)*min(1.,size));
    gl_Position=projectionMatrix*camera;
   }`,
    fragmentShader: `varying vec4 light;uniform float strength;
   void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(light.rgb*strength,light.a*exp(-15.*dot(p,p)));}`,
  })
  const cloud = new T.Points(geo, mat)
  cloud.frustumCulled = false
  b.root.add(cloud)
  b.config = {
    dolly: [
      [0, 4.1],
      [1.92, 4.62],
      [4, 3.38],
    ],
    azimuth: [
      [0, -36],
      [2.28, 0],
      [4, 14],
    ],
    elevation: -6,
    drive: [
      [0, 1],
      [0.84, 1],
      [2.42, 0],
      [4, 0],
    ],
    split: [
      [0, 0.7],
      [1, 0],
      [2.68, 0],
      [4, 1],
    ],
    iris: 0,
    power: 1.23,
  }
  b.ticks.push((_t, _q, _d, _s, f) => {
    mat.uniforms.scale.value = Math.min(f.width, f.height) / 1040
  })
}

export function vault(b: Bench, frame: Frame) {
  const [columns, rows] = frame.data.rig?.atlas ?? [18, 10]
  if (![columns, rows].every((n) => Number.isSafeInteger(n) && n >= 1 && n <= 32))
    throw Error('vault requires integer atlas dimensions from 1 to 32')
  const count = columns * rows
  // UVs are cell-local. Gutters prevent neighbouring clips from bleeding through.
  const atlas = new T.Texture()
  b.tex.add(atlas)
  if (b.soft) atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  atlas.generateMipmaps = true
  const program = new T.ShaderMaterial({
    defines: b.soft ? { SOFT_STUDIO: 1 } : {},
    uniforms: { ...b.env, atlas: { value: atlas }, grid: { value: new T.Vector2(columns, rows) } },
    vertexShader: `
   uniform vec2 grid;
   varying vec2 texCoord;
   varying vec2 local;
   varying vec3 p3;
   void main(){
    int columns=int(grid.x);
    vec2 cell=vec2(float(gl_InstanceID%columns),grid.y-1.-float(gl_InstanceID/columns));
    local=uv;
    texCoord=(cell+mix(vec2(.008),vec2(.992),uv))/grid;
    vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
    p3=pos.xyz;
    gl_Position=projectionMatrix*pos;
   }`,
    fragmentShader: `
   varying vec2 texCoord,local;varying vec3 p3;uniform sampler2D atlas;uniform float time,strength;uniform vec3 hue;
   void main(){
    vec2 p=(local-.5)*vec2(1.778,1.);
    vec2 q=abs(p)-vec2(.844,.455);
    float dist=length(max(q,0.))+min(max(q.x,q.y),0.)-.045;
    if(dist>0.)discard;
    vec3 c=texture2D(atlas,texCoord).rgb;
    vec3 N=normalize(cross(dFdx(p3),dFdy(p3)));
    vec3 R=reflect(normalize(p3),N);
    float h=exp(-pow(abs(3.*(R.x+.46*R.y+.56*cos(time*1.04))),2.));
    #ifdef SOFT_STUDIO
       c+=h*(.016*vec3(.8,.87,1.)+.002*hue);
    #else
       c+=h*(.082*vec3(.8,.87,1.)+.027*hue);
    #endif
    c+=vec3(.18,.2,.24)*smoothstep(-.006,0.,dist);
    gl_FragColor=vec4(strength*c,1.);
   }`,
  })
  const tiles = new T.InstancedMesh(new T.PlaneGeometry(1.778, 1), program, count)
  tiles.frustumCulled = false
  b.root.add(tiles)
  const temp = new T.Object3D()
  let last = ''
  b.config = {
    dolly: [
      [0, 2.6],
      [3.4, 18.4],
      [4, 18.68],
    ],
    azimuth: [
      [0, 39],
      [4, 0],
    ],
    elevation: [
      [0, -21],
      [4, 1],
    ],
    bank: [
      [0, 18],
      [4, 0],
    ],
    iris: 0.6,
    drive: [
      [0, 1],
      [4, 0.38],
    ],
  }
  b.ticks.push((t, _q, d, s, f) => {
    const url = f.data.images?.[0] ?? new URL('../../plates/library.jpg', import.meta.url).href
    if (last !== url) {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.src = url
      last = url
      b.ready = image.decode().then(() => {
        if (last === url) {
          atlas.image = image
          atlas.needsUpdate = true
        }
      })
    }
    for (let i = 0; i < count; i++) {
      const x = (i % columns) - (columns - 1) / 2,
        y = (rows - 1) / 2 - Math.floor(i / columns),
        u = 0.113 * d * x
      const z = 1.8 * x * (1 - Math.cos(u)) * 0.54
      temp.position.set(
        x * 1.85 - z,
        y * 1.071 + Math.cos(t * 1.18 + 1.14 * x) * d * 0.236,
        x * x * 0.106 * d + s * (hash(i + 73) - 0.51) * 3.24,
      )
      temp.rotation.set(0.088 * Math.sin(t + x) * s, -u, 0)
      temp.updateMatrix()
      tiles.setMatrixAt(i, temp.matrix)
    }
    tiles.instanceMatrix.needsUpdate = true
  })
}

export function drape(b: Bench, f: Frame) {
  const shader = new T.ShaderMaterial({
    defines: b.soft ? { SOFT_STUDIO: 1 } : {},
    uniforms: { ...b.env, ratio: { value: f.width / f.height } },
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `
    varying vec2 tc;uniform float ratio,time,sweep,strength,drive,split,whiteRoom;uniform vec3 hue;
    mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    float G(float x,float s){return exp(-x*x/(s*s));}
    void main(){
     float t=time*.66;
     vec2 p=(tc-.5)*vec2(ratio,1.);
     p=rotate(.2+.38*sin(t*.41)+sweep*.065)*p;
     p.x+=.28*sin(p.y*3.33+t*.58);
     p.y+=.18*sin(2.3*p.x-.91*t)+.12*cos(3.4*p.x+t*.68);
     vec3 c=vec3(.021,.018,.038);
     vec3 a=pow(hue,vec3(.54));
     for(int i=0;i<13;i++){
       float k=float(i)/12.,depth=1.-k;
       float h=.14*sin(3.*p.x+t*1.32+k*3.34)+.18*sin(1.7*p.x-t*.37-k*1.8);
       float r=sin(p.x*7.-2.*t+k*5.2);
       h+=.047*r+.039*cos(p.x*9.-1.7*t-k*2.);
       float d=p.y+.52-1.16*k+h*(.56+.72*drive);
       float shade=.43+.56*cos(2.36*p.x+t*.83+k*6.15);
       float v=.6+.46*shade;
       vec3 body=mix(vec3(.017,.014,.033),a*1.04,pow(v,2.)*.92);
       vec3 light=mix(a,vec3(.98,.925,1.),.34+.56*shade);
       float soft=.004+.022*(.5+.5*sin(3.1*p.x+k*6.7+t))+.09*depth;
       float front=smoothstep(-soft,soft,d);
       vec3 fold=body*.64+(.11+.88*v)*G(d,.061+.048*k)*light*.63;
       fold+=G(d-.014,.032)*(.16+.31*split)*vec3(.91,.82,1.)*v;
       fold+=G(d-.08,.103)*G(p.x+.31-.73*cos(t+.64*k),.33)*vec3(.47,.23,.12)*v;
       c=mix(c,fold,front);
     }
     c+=.03*a;
     c=mix(c,mix(c*.52+.48,vec3(1.),.6),whiteRoom);
     #ifdef SOFT_STUDIO
       c=pow(max(c,vec3(.0)),vec3(2.2));
     #endif
     gl_FragColor=vec4(c*strength,1.);
    }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), shader)
  plane.frustumCulled = false
  plane.renderOrder = -1
  b.root.add(plane)
  b.config = { iris: 0, grain: 0.073, bloom: 0.13 }
}
