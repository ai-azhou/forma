import { useLayoutEffect, useRef } from 'react'
import { rgb, type Point } from './motion.js'
import { quad, sculpture, veil, dustVertex, dustFragment } from './shaders.js'
export interface SurfaceProps {
  t: number
  width?: number
  height?: number
  /** Normalized screen coordinates. */
  center?: Point
  zoom?: number
  color?: string
  exposure?: number
  phase?: number
}
export interface FoldProps extends SurfaceProps {
  ribs?: number
  yaw?: number
  pitch?: number
  roll?: number
  /** 0 = satin, 1 = polished */
  metal?: number
  background?: 'ink' | 'paper' | 'transparent'
}
type Props = FoldProps & { fragment: string; vertex?: string; points?: number; shape?: number }
export function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
    gl.attachShader(prog, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)!)
  return prog
}
export function Surface({
  fragment,
  vertex = quad,
  points,
  shape = 0,
  width = 1920,
  height = 1080,
  t,
  center = [0.5, 0.5],
  zoom = 1,
  phase = 0,
  exposure = 1,
  color = '#ff602a',
  yaw = 0.36,
  pitch = 0.44,
  roll = 0.1,
  metal = 1,
  background = 'ink',
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null)
  useLayoutEffect(() => {
    const gl = ref.current!.getContext('webgl2', {
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      depth: false,
    })
    if (!gl) throw Error('Forma requires WebGL 2')
    const prog = program(gl, vertex, fragment)
    state.current = { gl, prog }
    return () => {
      gl.deleteProgram(prog)
      state.current = null
    }
  }, [fragment, vertex])
  useLayoutEffect(() => {
    const { gl, prog } = state.current!
    gl.useProgram(prog)
    gl.viewport(0, 0, width, height)
    const loc = (name: string) => gl.getUniformLocation(prog, name)
    gl.uniform2f(loc('res'), width, height)
    gl.uniform2f(loc('center'), ...center)
    gl.uniform3fv(loc('tint'), rgb(color))
    for (const [name, value] of Object.entries({
      tm: t,
      zoom,
      phase,
      exposure,
      shape,
      yaw,
      pitch,
      roll,
      metal,
      paper: +(background === 'paper'),
      clearBg: +(background === 'transparent'),
    })) {
      gl.uniform1f(loc(name), value)
    }
    if (points) {
      gl.clearColor(0.004, 0.006, 0.014, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
      gl.drawArrays(gl.POINTS, 0, points)
    } else {
      gl.disable(gl.BLEND)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
  })
  return (
    <canvas
      width={width}
      height={height}
      ref={ref}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  )
}
export function Fold({ t, ribs = 1, ...props }: FoldProps) {
  return <Surface t={t} roll={t * 0.24} {...props} shape={ribs} fragment={sculpture} />
}

export function LightField({
  mode = 'silk',
  ...props
}: SurfaceProps & { mode?: 'silk' | 'pulse'; roll?: number }) {
  return <Surface roll={0} {...props} shape={mode === 'pulse' ? 1 : 0} fragment={veil} />
}
export function Particles({
  mode = 'tide',
  scatter = 0,
  count = 235000,
  ...props
}: Omit<SurfaceProps, 'phase'> & {
  mode?: 'tide' | 'knot'
  pitch?: number
  roll?: number
  yaw?: number
  scatter?: number
  count?: number
}) {
  return (
    <Surface
      pitch={0}
      yaw={0}
      roll={0}
      {...props}
      phase={scatter}
      shape={mode === 'knot' ? 1 : 0}
      points={count}
      vertex={dustVertex}
      fragment={dustFragment}
    />
  )
}
