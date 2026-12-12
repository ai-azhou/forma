import * as T from 'three'
import { Bench, box, mesh, group } from './bench.js'
import type { Frame } from '../types.js'

/** Feed a local still or the current decoded video frame to a machined, optically coated display. */
export function display(b: Bench, f: Frame) {
  const [w, h] = f.data.box ?? [16, 9]
  const scale = 2.64 / Math.max(w, h),
    x = w * scale,
    y = h * scale
  const tall = x < y
  const r = tall ? 0.173 : 0.073
  const body = group(b.root),
    panel = group(body)
  const frame = b.mat('#83858a', 0.33, 1),
    rail = b.mat('#d2d7dc', 0.097),
    rubber = b.mat('#131416', 0.41)
  mesh(body, box(x + 0.138, y + 0.138, 0.166, r, 7), frame, 0, 0, -0.057)
  mesh(body, box(x + 0.123, y + 0.123, 0.036, r * 0.946, 6), rail, 0, 0, 0.013)
  mesh(body, box(x + 0.109, y + 0.109, 0.034, r * 0.91, 6), rubber, 0, 0, 0.021)
  for (let i = 0; i < 4; i++) {
    const sign = i % 2 ? 1 : -1
    mesh(
      body,
      box(0.013, 0.012, 0.096, 0.004, 2),
      rubber,
      sign * (x / 2 + 0.068),
      (i < 2 ? 0.41 : -0.41) * y,
      -0.059,
    )
  }
  if (tall) {
    mesh(body, box(0.023, 0.28, 0.059, 0.011, 3), rail, x * 0.5 + 0.074, 0.26, -0.071)
    mesh(body, box(0.023, 0.18, 0.059, 0.011, 3), rail, -x * 0.5 - 0.074, 0.26, -0.071)
  }
  const texture = new T.Texture()
  if (b.soft) texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  b.tex.add(texture)
  const mat = new T.ShaderMaterial({
    defines: b.soft ? { SOFT_STUDIO: 1 } : {},
    uniforms: {
      content: { value: texture },
      aspect: { value: new T.Vector2(x, y) },
      radius: { value: r * 0.7 },
      imageSize: { value: new T.Vector2(1, 1) },
      ...b.env,
    },
    vertexShader: `varying vec3 vN,vP;varying vec2 t;
   void main(){t=uv;vN=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);
    vP=pos.xyz;gl_Position=projectionMatrix*pos;}`,
    fragmentShader: `varying vec3 vN,vP;varying vec2 t;
   uniform sampler2D content;uniform vec2 aspect,imageSize;uniform float sweep,strength,radius;
   void main(){
    vec2 p=(t-.5)*aspect;
    vec2 q=abs(p)-aspect*.5+radius;
    float d=length(max(q,vec2(0.)))+min(0.,max(q.x,q.y))-radius;
    if(d>0.)discard;
    vec2 coords=p/(imageSize*max(aspect.x/imageSize.x,aspect.y/imageSize.y))+.5;
    vec4 color=texture2D(content,coords);
    vec3 r=reflect(normalize(vP),normalize(vN));
    float f=r.x+.7*r.y+.79*sin(sweep);
    float sp=.081*exp(-32.*f*f)+.026*exp(-4.*f*f);
    #ifdef SOFT_STUDIO
      sp=.027*exp(-5.*f*f)+.006*exp(-1.8*f*f);
    #endif
    gl_FragColor=vec4(color.rgb*color.a*strength+vec3(.86,.9,1.)*sp+.17*smoothstep(-.006,0.,d),1.);
   }`,
  })
  mesh(panel, new T.PlaneGeometry(x, y), mat, 0, 0, 0.04)
  let last = ''
  b.config = {
    dolly: [
      [0, 2.4],
      [2.1, 4.4],
      [4, 3.92],
    ],
    azimuth: [
      [0, -59],
      [2, 11],
      [4, 8],
    ],
    elevation: [
      [0, 21],
      [4, -7],
    ],
    bank: [
      [0, -13],
      [4, 0],
    ],
    iris: 0.64,
  }
  b.ticks.push((_t, _q, _d, split, frame) => {
    panel.position.z = split * 0.21
    const src = frame.data.images![0]
    if (src === last) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src
    last = src
    b.ready = img.decode().then(() => {
      if (last !== src) return
      mat.uniforms.imageSize.value.set(img.naturalWidth, img.naturalHeight)
      texture.image = img
      texture.needsUpdate = true
    })
  })
}
