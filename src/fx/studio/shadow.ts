import * as T from 'three'
import { fullPass } from './exposure.js'
import type { Frame } from '../types.js'

// A ground-plane contact pass. Project the actual mesh from underneath so the
// closest surfaces get the darkest umbra. The broad penumbra trails the key.
const shadowVertex = `
uniform float floorY;
varying float gap;
void main(){
  vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
  #endif
  p=modelMatrix*p;
  gap=max(0.,p.y-floorY);
  vec2 uv=p.xz+vec2(.23,-.16)*gap;
  gl_Position=vec4(uv/4.,clamp(gap/4.-.98,-.98,.98),1.);
}`
const shadowFragment = `
varying float gap;
void main(){gl_FragColor=vec4(exp(-5.7*gap),exp(-1.3*gap),0.,1.);}`
const diffuse = `
uniform sampler2D shade;
uniform vec2 axis;
varying vec2 uv0;
void main(){
 vec2 total=vec2(0.);
 float sum=0.;
 for(int i=-9;i<=9;i++){
   float p=float(i);
   float w=exp(-p*p/23.);
   total+=w*vec2(texture2D(shade,uv0+p*axis).r,texture2D(shade,uv0+3.1*p*axis).g);
   sum+=w;
 }
 gl_FragColor=vec4(total/sum,.0,1.);
}`

export class Contact {
  private readonly mask = new T.WebGLRenderTarget(256, 256)
  private readonly temp = new T.WebGLRenderTarget(256, 256, { depthBuffer: false })
  private readonly shadow: T.ShaderMaterial
  private readonly horizontal = fullPass(diffuse, {
    shade: { value: this.mask.texture },
    axis: { value: new T.Vector2(1 / 256, 0) },
  })
  private readonly vertical = fullPass(diffuse, {
    shade: { value: this.temp.texture },
    axis: { value: new T.Vector2(0, 1 / 256) },
  })
  readonly floor: number
  get texture() {
    return this.mask.texture
  }
  constructor(f: Frame) {
    const [w, h] = f.data.box ?? [16, 9]
    this.floor =
      f.id === 'footage'
        ? -((h / Math.max(w, h)) * 1.32 + 0.145)
        : f.id === 'studio-key'
          ? -1.67
          : f.id === 'arc-glass'
            ? -1.29
            : f.id === 'lamella'
              ? -1.32
              : f.id === 'micro-slats'
                ? -1.27
                : -1.08
    this.shadow = new T.ShaderMaterial({
      uniforms: { floorY: { value: this.floor } },
      vertexShader: shadowVertex,
      fragmentShader: shadowFragment,
      side: T.DoubleSide,
    })
  }
  update(ren: T.WebGLRenderer, scene: T.Scene, bg: T.Object3D, camera: T.Camera, flat: T.Camera) {
    const old = scene.overrideMaterial
    bg.visible = false
    scene.overrideMaterial = this.shadow
    try {
      ren.setRenderTarget(this.mask)
      ren.render(scene, camera)
    } finally {
      scene.overrideMaterial = old
      bg.visible = true
    }
    ren.setRenderTarget(this.temp)
    ren.render(this.horizontal, flat)
    ren.setRenderTarget(this.mask)
    ren.render(this.vertical, flat)
  }
  dispose() {
    for (const p of [this.horizontal, this.vertical]) {
      p.material.dispose()
      p.geometry.dispose()
    }
    this.shadow.dispose()
    this.mask.dispose()
    this.temp.dispose()
  }
}

export const seamless = `
uniform float whiteRoom,floorY;
uniform vec3 hue;
uniform mat4 inverseFilm,eye;
uniform sampler2D shade;
varying vec2 tc;
void main(){
 vec2 p=2.*tc-1.;
 vec3 col=vec3(.00062,.00083,.00113);
 vec3 cool=mix(vec3(.30,.48,.82),hue,.37);
 float spread=exp(-dot((p+vec2(.4,-.25))*vec2(.91,1.11),(p+vec2(.4,-.25))*vec2(.91,1.11)));
 col+=vec3(.0017,.0018,.0021)*spread+cool*.0032*spread;
 col+=vec3(.0016,.0018,.0027)*exp(-6.*(p.y+.64)*(p.y+.64));
 vec3 paper=vec3(.985,.992,1.)*(1.16+.35*spread+.11*p.y-.04*p.x);
 col=mix(col,paper,whiteRoom);
 #ifdef CONTACT
   vec4 ray=inverseFilm*vec4(p,1.,1.);
   vec3 direction=normalize(mat3(eye)*ray.xyz);
   float depth=(eye[3].y-floorY)/max(.001,-direction.y);
   vec3 hit=eye[3].xyz+depth*direction;
   vec2 mask=texture2D(shade,.5+hit.xz/8.).rg;
   float fade=smoothstep(.02,.3,-direction.y)*smoothstep(.01,.14,depth);
   float shadeFactor=clamp(dot(mask,vec2(.49,.84)),0.,.91);
   col*=1.-shadeFactor*fade;
 #endif
 gl_FragColor=vec4(col,1.);
}`
