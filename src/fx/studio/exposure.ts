import * as T from 'three'

const vertexShader = `
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Keep coverage premultiplied from MSAA resolve through the defocus and shutter passes.
// Subframe-specific aperture angles turn the same budget into a denser defocus kernel.
const expose = `
uniform sampler2D plate,depthMap;
uniform float nearPlane,farPlane,focus,iris,weight,slice;
uniform vec2 res;
varying vec2 uv0;
float coc(vec2 p){
 float z=texture2D(depthMap,p).x;
 if(z>.99999)return 0.;
 float distance=nearPlane*farPlane/(farPlane+(nearPlane-farPlane)*z);
 return clamp((1.-focus/distance)*iris*23.,-21.,21.)*res.y/1080.;
}
vec4 readPlate(vec2 p){
 vec4 c=texture2D(plate,p);
 #ifndef SOFT_STUDIO
   if(c.a>.0001)c.rgb=pow(max(c.rgb/c.a,vec3(0.)),vec3(2.2))*c.a;
 #endif
 return c;
}
void main(){
 vec4 color=readPlate(uv0);
 float r=coc(uv0), radius=abs(r);
 if(radius>.42){
   const float golden=2.39996323;
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   float phase=noise*6.283+slice*1.623;
   vec2 v=vec2(cos(phase),sin(phase));
   float count=1.;
   for(int i=0;i<APERTURE_TAPS;i++){
     float dist=sqrt((float(i)+.5)/float(APERTURE_TAPS));
     vec2 uv=uv0+v*(radius*dist)/res;
     float adjacent=coc(uv);
     float sameSide=smoothstep(-.24,.55,sign(r)*adjacent);
     float k=mix(.095,1.,sameSide)*smoothstep(dist*radius-1.75,dist*radius+1.,abs(adjacent));
     color+=k*readPlate(uv);
     count+=k;
     v=mat2(cos(golden),sin(golden),-sin(golden),cos(golden))*v;
   }
   color/=count;
 }
 gl_FragColor=color*weight;
}`

// A softly gated quarter-size highlight pyramid avoids the pin-prick scatter of
// sampling a few widely spaced full-resolution pixels for bloom.
const highlights = `
varying vec2 uv0;
uniform sampler2D raw;
uniform vec2 res;
vec3 bright(vec2 dir){
 vec4 c=texture2D(raw,uv0+dir/res);
 float y=dot(c.rgb,vec3(.2126,.7152,.0722));
 return c.rgb*smoothstep(.5,1.5,y);
}
void main(){
 gl_FragColor=vec4(.25*(bright(vec2(-1.,-1.))+bright(vec2(1.,-1.))+bright(vec2(-1.,1.))+bright(vec2(1.,1.))),1.);
}`

const finish = `
varying vec2 uv0;
uniform sampler2D raw,halo;
uniform float bloom,grain,frame;
uniform vec2 res;
vec3 glow(float lod){
 vec2 o=(1.7*exp2(lod))/res;
 return .25*(textureLod(halo,uv0+o,lod).rgb+textureLod(halo,uv0-o,lod).rgb
 +textureLod(halo,uv0+vec2(o.x,-o.y),lod).rgb+textureLod(halo,uv0+vec2(-o.x,o.y),lod).rgb);
}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
vec3 displayRGB(vec3 c){
 #ifdef SOFT_STUDIO
   // Continuous toe and shoulder with a linear midrange. Preserve the hue of
   // saturated speculars until the shoulder, then let them roll towards white.
   vec3 lift=max(c-.60,vec3(0.));
   vec3 film=min(c,vec3(.60))+.40*lift/(lift+.40);
   float luma=dot(c,vec3(.2126,.7152,.0722));
   film=mix(film,vec3(1.),.24*smoothstep(1.,5.,luma));
   return mix(12.92*film,1.055*pow(film,vec3(1./2.4))-.055,step(vec3(.0031308),film));
 #else
   return pow(c,vec3(1./2.2));
 #endif
}
void main(){
 vec4 c=texture2D(raw,uv0);
 float a=clamp(c.a,0.,1.);
 if(a<.0001){gl_FragColor=vec4(0.);return;}
 vec3 col=c.rgb/a;
 if(bloom>.0){
   float level=max(0.,log2(res.y/1080.)+.33);
   vec3 scatter=.52*glow(level)+.33*glow(level+1.62)+.15*glow(level+3.);
   col+=bloom*.145*scatter;
 }
 vec2 p=uv0-.5;
 col*=1.-.11*dot(p,p);
 col=displayRGB(max(col,vec3(0.)));
 vec2 seed=gl_FragCoord.xy+mod(frame,4096.)*vec2(11.,17.);
 float grit=(hash(seed)+hash(seed+vec2(37.,.3))-1.)*grain;
 gl_FragColor=vec4(col+grit*mix(.36,.81,smoothstep(.0,.25,col.g)),a);
}`

export const screenVertex = vertexShader
function quad(mat: T.ShaderMaterial) {
  const p = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  p.frustumCulled = false
  return p
}
export function fullPass(
  fragmentShader: string,
  uniforms: Record<string, T.IUniform>,
  defines: Record<string, number> = {},
) {
  return quad(
    new T.ShaderMaterial({
      fragmentShader,
      vertexShader,
      uniforms,
      defines,
      depthWrite: false,
      depthTest: false,
    }),
  )
}

export class Exposure {
  private readonly raw: T.WebGLRenderTarget
  private readonly highlights: T.WebGLRenderTarget
  private readonly aperture: ReturnType<typeof fullPass>
  private readonly glow: ReturnType<typeof fullPass>
  private readonly display: ReturnType<typeof fullPass>
  constructor(w: number, h: number, uniforms: Record<string, T.IUniform>, soft: boolean, count: number) {
    this.raw = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false })
    this.highlights = new T.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), {
      type: T.HalfFloatType,
      depthBuffer: false,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    })
    const defines: Record<string, number> = soft ? { SOFT_STUDIO: 1 } : {}
    this.aperture = fullPass(
      expose,
      { ...uniforms, weight: { value: 1 / count }, slice: { value: 0 } },
      {
        ...defines,
        APERTURE_TAPS: count === 1 ? 32 : count === 4 ? 12 : 8,
      },
    )
    // One physical shutter, one accumulation texture. No previous-frame history.
    Object.assign(this.aperture.material, {
      transparent: true,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
    })
    const handoff = { raw: { value: this.raw.texture }, res: uniforms.res }
    this.glow = fullPass(highlights, handoff)
    this.display = fullPass(
      finish,
      {
        ...handoff,
        halo: { value: this.highlights.texture },
        bloom: uniforms.bloom,
        grain: uniforms.grain,
        frame: { value: 0 },
      },
      defines,
    )
  }
  add(ren: T.WebGLRenderer, camera: T.Camera, slice: number) {
    ren.setRenderTarget(this.raw)
    this.aperture.material.uniforms.slice.value = slice
    const saved = ren.autoClear
    ren.autoClear = slice === 0
    try {
      ren.render(this.aperture, camera)
    } finally {
      ren.autoClear = saved
    }
  }
  develop(ren: T.WebGLRenderer, camera: T.Camera, frame: number) {
    this.display.material.uniforms.frame.value = frame
    if (this.display.material.uniforms.bloom.value > 0) {
      ren.setRenderTarget(this.highlights)
      ren.render(this.glow, camera)
    }
    ren.setRenderTarget(null)
    ren.render(this.display, camera)
  }
  dispose() {
    for (const pass of [this.aperture, this.glow, this.display]) {
      pass.geometry.dispose()
      pass.material.dispose()
    }
    this.raw.dispose()
    this.highlights.dispose()
  }
}
