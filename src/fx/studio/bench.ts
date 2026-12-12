import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { vertex, surface, glass, back, resolve } from './light.js'
import { smooth } from '../../motion.js'
import { positionAt } from '../../Timeline.js'
import { Exposure } from './exposure.js'
import { Contact, seamless } from './shadow.js'
import { clock, mv, shutterOffsets, type Channel } from './clock.js'
export { mv } from './clock.js'
import type { Frame, Rig3D } from '../types.js'

export const rad = Math.PI / 180
export const box = (x: number, y: number, z: number, r: number, s = 4) =>
  new RoundedBoxGeometry(x, y, z, s, r)
export function group(parent: T.Object3D) {
  const g = new T.Group()
  parent.add(g)
  return g
}
export function mesh(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, mat)
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
// Lathe profile in (radius, axial position), with the optical axis along +Z.
export function lathe(profile: number[][], count = 192) {
  return new T.LatheGeometry(
    profile.map((p) => new T.Vector2(p[0], p[1])),
    count,
  ).rotateX(Math.PI / 2)
}
export function band(inner: number, outer: number, z: number, h: number, b = 0.005) {
  b = Math.min(b, (outer - inner) * 0.42, h * 0.41)
  return lathe([
    [inner, z + b],
    [inner + b, z],
    [outer - b, z],
    [outer - b * 0.24, z + b * 0.24],
    [outer, z + b],
    [outer, z + h - b],
    [outer - 0.25 * b, z + h - b * 0.25],
    [outer - b, z + h],
    [inner + b, z + h],
    [inner + b * 0.25, z + h - 0.25 * b],
    [inner, z + h - b],
    [inner, z + b],
  ])
}
export const uniforms = () => ({
  time: { value: 0 },
  sweep: { value: 0 },
  hue: { value: new T.Color() },
  stops: { value: new T.Vector3(1, 1, 1) },
  strength: { value: 1 },
  drive: { value: 0 },
  split: { value: 0 },
  whiteRoom: { value: 0 },
})
export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'white'
  draw(ctx)
  const texture = new T.CanvasTexture(c)
  texture.anisotropy = 8
  return texture
}
export class Bench {
  readonly scene = new T.Scene()
  readonly root = group(this.scene)
  readonly observer = new T.PerspectiveCamera(34, 1, 0.035, 90)
  useObserver = false
  readonly camera = new T.PerspectiveCamera(36, 1, 0.035, 90)
  readonly env = uniforms()
  readonly soft: boolean
  readonly exposure?: Exposure
  readonly contact?: Contact
  readonly background?: T.Mesh
  readonly tex = new Set<T.Texture>()
  readonly passes = new T.Scene()
  readonly flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  readonly target: T.WebGLRenderTarget
  readonly final: T.ShaderMaterial
  readonly renderer: T.WebGLRenderer
  readonly ticks: ((t: number, q: number, drive: number, split: number, f: Frame) => void)[] = []
  config: Rig3D = {}
  ready: Promise<void> = Promise.resolve()
  constructor(
    canvas: HTMLCanvasElement,
    f: Frame,
    readonly alpha: boolean,
  ) {
    const { width: w, height: h } = f
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(w, h, false)
    this.renderer.setClearColor(0, 0)
    this.soft = f.data.rig?.studio === 'soft'
    const n = shutterOffsets(f.data.rig).length
    const high = this.soft || n > 1
    if (
      high &&
      !this.renderer.extensions.has('EXT_color_buffer_float') &&
      !this.renderer.extensions.has('EXT_color_buffer_half_float')
    )
      throw new Error('Soft studio and shutter sampling require a WebGL 2 half-float render target')
    this.target = new T.WebGLRenderTarget(w, h, {
      type: high ? T.HalfFloatType : T.UnsignedByteType,
      samples: 4,
      depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
    })
    if (!alpha) {
      const eye = f.data.view === 'set' ? this.observer : this.camera
      if (this.soft && !['filament', 'drape', 'vault'].includes(f.id) && f.data.view !== 'set')
        this.contact = new Contact(f)
      const mat = new T.ShaderMaterial({
        depthWrite: false,
        depthTest: false,
        defines: this.contact ? { CONTACT: 1 } : {},
        uniforms: {
          ...this.env,
          inverseFilm: { value: eye.projectionMatrixInverse },
          eye: { value: eye.matrixWorld },
          floorY: { value: this.contact?.floor ?? 0 },
          shade: { value: this.contact?.texture ?? null },
        },
        vertexShader: 'varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,1.,1.);}',
        fragmentShader: this.soft ? seamless : back,
      })
      const bg = mesh(this.scene, new T.PlaneGeometry(2, 2), mat)
      this.background = bg
      bg.renderOrder = -100
      bg.frustumCulled = false
    }
    this.final = new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        plate: { value: this.target.texture },
        depthMap: { value: this.target.depthTexture },
        res: { value: new T.Vector2(w, h) },
        nearPlane: { value: this.camera.near },
        farPlane: { value: this.camera.far },
        focus: { value: 1 },
        iris: { value: 1 },
        bloom: { value: 0 },
        grain: { value: 0.024 },
        time: this.env.time,
        transparentBg: { value: +alpha },
      },
      vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: resolve,
    })
    if (high) this.exposure = new Exposure(w, h, this.final.uniforms, this.soft, n)
    const q = mesh(this.passes, new T.PlaneGeometry(2, 2), this.final)
    q.frustumCulled = false
  }
  mat(c: string, roughness = 0.12, kind = 0, emission = 0, letter?: T.Texture) {
    if (letter) this.tex.add(letter)
    return new T.ShaderMaterial({
      defines: this.soft ? { SOFT_STUDIO: 1 } : {},
      vertexShader: vertex,
      fragmentShader: kind === 9 ? glass : surface,
      uniforms: {
        ...this.env,
        body: { value: new T.Color(c) },
        kind: { value: kind },
        roughness: { value: roughness },
        emission: { value: emission },
        letter: { value: letter ?? null },
      },
    })
  }
  private pose(f: Frame, delta: number) {
    const { width, height, data: d } = f
    const { time, t, q } = clock(f, delta)
    const ease = d.rig?.ease ?? d.ease
    const get = (k: Channel, def = 0) => mv(d.rig?.[k], time, mv(this.config[k], t, def, ease), ease)
    const dolly = get('dolly', 4.3),
      az = get('azimuth', -14 + Math.sin(t * 0.88) * 24) * rad,
      el = get('elevation', 14 - 7 * Math.sin(t * 0.75)) * rad
    const look = new T.Vector3(get('aimX'), get('aimY'), get('aimZ'))
    const camera = this.camera
    camera.fov = get('fov', 34)
    camera.aspect = width / height
    camera.zoom = mv(d.zoom, time, d.scale ?? 1, ease) * Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(dolly, Math.PI * 0.5 - el, az).add(look)
    camera.lookAt(look)
    camera.rotateZ(get('bank') * rad)
    const [x, y] =
      d.path && (delta !== 0 || d.rig?.take)
        ? positionAt(time, d.path, [0.5, 0.5], ease)
        : [d.x ?? 0.5, d.y ?? 0.5]
    camera.setViewOffset(width, height, (0.5 - x) * width, (0.5 - y) * height, width, height)
    const env = this.env
    env.time.value = t
    env.drive.value = get('drive', smooth(q, 0.1, 0.8))
    env.split.value = get('split', 0)
    env.hue.value.set(f.color)
    env.stops.value.set(get('key', 1), get('fill', 1), get('rim', 1))
    env.strength.value = get('power', 1) * (d.intensity ?? 1)
    env.sweep.value = get('sweep', this.soft ? 0.5 : t * 0.74 + 0.5)
    env.whiteRoom.value = get('paper', 0)
    this.root.rotation.set(rad * get('pitch'), 0, get('spin') * rad + mv(d.turn, time, d.rotation ?? 0, ease))
    const u = this.final.uniforms
    u.focus.value = Math.max(0.01, dolly + get('focus'))
    u.iris.value = get('iris', 0.4)
    u.bloom.value = get('bloom', this.soft ? 0.26 : 0.47)
    u.grain.value = get('grain', this.soft ? 0.012 : 0.018)
    for (const update of this.ticks) update(t, q, env.drive.value, env.split.value, f)
  }

  draw(f: Frame, prepareOnly = false) {
    if (prepareOnly) {
      this.pose(f, 0)
      return
    }
    const ren = this.renderer
    const eye = this.useObserver ? this.observer : this.camera
    const times = shutterOffsets(f.data.rig)
    if (this.contact && this.background) {
      this.pose(f, 0)
      this.contact.update(ren, this.scene, this.background, eye, this.flat)
    }
    for (const [index, offset] of times.entries()) {
      if (!this.contact || offset !== 0) this.pose(f, offset)
      ren.setRenderTarget(this.target)
      ren.render(this.scene, eye)
      this.exposure?.add(ren, this.flat, index)
    }
    if (this.exposure) {
      this.exposure.develop(ren, this.flat, clock(f).frame)
    } else {
      ren.setRenderTarget(null)
      ren.render(this.passes, this.flat)
    }
  }
  dispose() {
    this.exposure?.dispose()
    this.contact?.dispose()
    for (const tree of [this.scene, this.passes])
      tree.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) {
          o.geometry.dispose()
          if (o instanceof T.InstancedMesh) o.dispose()
          for (const mat of Array.isArray(o.material) ? o.material : [o.material]) mat.dispose()
        }
      })
    this.tex.forEach((s) => s.dispose())
    this.target.dispose()
    // A React remount may reuse this canvas for another renderer. Three's
    // initialization of array textures assumes the default unpack flags.
    const gl = this.renderer.getContext()
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    this.renderer.dispose()
  }
}
