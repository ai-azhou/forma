import { lightSans, typeset } from './TypeStyle.js'
import { DisplayType, hasDisplayType } from './DisplayType.js'
import { useLayoutEffect, useRef, useId, type CSSProperties } from 'react'
import { glyphs } from '../Type.js'
import { ramp, range, hash, sat, smooth, out } from '../motion.js'
import { sans, mono, layer, row } from '../Layout.js'
import type { Frame } from './types.js'
export function fit(text: string, cap: number, width: number) {
  return Math.min(
    cap,
    width /
      Math.max(
        1,
        glyphs(text).reduce((n, c) => n + (/^[a-zA-Z0-9 ]$/.test(c) ? 0.655 : 1), 0),
      ),
  )
}
function Raster(f: Frame) {
  const { w, text, ink, t, id, pointer, color, data } = f
  const ref = useRef<HTMLCanvasElement>(null)
  const size = data.size ?? fit(text, 279, 0.86 * w),
    W = Math.round(w),
    H = 720
  useLayoutEffect(() => {
    const dst = ref.current!.getContext('2d')!
    const stamp = document.createElement('canvas')
    stamp.width = W
    stamp.height = H
    const ctx = stamp.getContext('2d', { willReadFrequently: true })!
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font =
      (lightSans(data) ? (typeset(data).fontWeight ?? 375) : (data.weight ?? 760)) + ' ' + size + 'px ' + sans
    ctx.letterSpacing = '-' + size * 0.051 + 'px'
    ctx.fillStyle = 'white'
    ctx.fillText(text, W / 2, H / 2 + size * 0.039)
    const pixels = ctx.getImageData(0, 0, W, H).data
    dst.clearRect(0, 0, W, H)
    const particles = id === 'graphed',
      stride = particles ? 5 : 10
    const mx = (pointer[0] + 0.5) * W,
      my = H * (0.5 - pointer[1])
    for (let y = 0; y < H; y += stride)
      for (let x = 0; x < W; x += stride) {
        if (pixels[(y * W + x) * 4 + 3] < 100) continue
        const i = y * W + x,
          u = hash(i)
        let a = x,
          b = y
        if (particles) {
          const stage = 1 - out(t, u * 0.49, 1.28 + u * 0.71),
            d = Math.hypot(x - mx, y - my),
            power = Math.exp(-(d * d) / 18100)
          a += stage * (hash(i + 1) - 0.5) * 1300 + Math.sin(i + t * 3) * 2 + power * (x - mx) * 0.78
          b += stage * (hash(i + 6) - 0.5) * 700 + Math.cos(i + t * 4) * 2 + power * (y - my) * 0.87
          dst.fillStyle = power > 0.24 ? color : ink
          dst.globalAlpha = (0.5 + 0.5 * u) * (1 - stage * 0.78)
          dst.beginPath()
          dst.arc(a, b, 1.1 + u * 1.33, 0, Math.PI * 2)
          dst.fill()
        } else {
          const warp = Math.sin(x * 0.013 + t * 3.4) * 16
          a += Math.cos(y * 0.035 + t * 2.7) * 11
          dst.font = 'bold 11px ' + mono
          for (const [offset, c] of [
            [-3, color],
            [3, '#fe4195'],
            [0, ink],
          ] as const) {
            dst.fillStyle = c
            dst.fillText('01=#@*:'[Math.floor(hash(i + Math.floor(t * 5)) * 7)], a + offset, b + warp)
          }
        }
      }
  }, [f])
  return <canvas style={{ display: 'block' }} width={W} height={H} ref={ref} />
}
export function Titles(f: Frame) {
  const { id, w, t, text, detail, color, ink, pointer, data } = f
  const chars = glyphs(text),
    count = chars.length
  const px = data.size ?? fit(text, 241, 0.81 * w)
  const uid = 'ty' + useId().replace(/[^A-Za-z0-9]/g, '')
  const light = lightSans(data)
  if (light && hasDisplayType(id)) return <DisplayType frame={f} px={px} uid={uid} />
  const main: CSSProperties = {
    fontFamily: sans,
    fontSize: px,
    lineHeight: 1.22,
    letterSpacing: '-.056em',
    fontWeight: data.weight ?? 695,
    ...(light ? typeset(data) : {}),
    color: ink,
    position: 'relative',
  }
  const active = (pointer[0] + 0.5) * count
  if (id === 'graphed' || id === 'glyphline') return <Raster {...f} />
  if (id === 'arc-type' || id === 'seal') {
    const circle = id === 'seal',
      r = 314
    const d = circle
      ? `M${540 - r} 540a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 -${2 * r} 0`
      : `M -840 490 Q -300 80,240 490 T1320 490 T2400 490 T3480 490`
    return (
      <svg
        width={circle ? 1080 : w}
        height={1080}
        style={{ display: 'block', transform: circle ? 'rotate(' + t * 26 + 'deg)' : undefined }}
        viewBox={circle ? '0 0 1080 1080' : '0 0 1920 1080'}
      >
        <defs>
          <path id={uid} d={d} />
        </defs>
        <text
          fill={ink}
          fontFamily={sans}
          fontWeight={625}
          fontSize={circle ? 64 : 119}
          letterSpacing={circle ? 4 : -4}
        >
          <textPath
            href={'#' + uid}
            textLength={circle ? 1970 : 4600}
            lengthAdjust="spacingAndGlyphs"
            startOffset={circle ? 0 : -((t * 200) % 1150)}
          >
            {(text + ' ✳ ').repeat(circle ? 2 : 4)}
          </textPath>
        </text>
        {circle && (
          <g transform={`translate(540 540) rotate(${-72 * t})`}>
            {range(12).map((i) => (
              <rect
                key={i}
                x={-15}
                y={-215}
                width={30}
                height={155 + 18 * Math.sin(i + t * 3)}
                rx={10}
                transform={`rotate(${30 * i})`}
                fill={color}
              />
            ))}
          </g>
        )}
      </svg>
    )
  }
  if (id === 'outline') {
    const d = 2100 * ramp(t, 0, 1.57)
    return (
      <svg width={w} height={px * 1.65} style={{ display: 'block', overflow: 'visible' }}>
        <text
          fontSize={px}
          fontWeight={730}
          letterSpacing={-0.055 * px}
          x="50%"
          y="72%"
          textAnchor="middle"
          fill={ink}
          fillOpacity={smooth(t, 0.92, 1.64)}
          stroke={color}
          strokeWidth={2.75}
          strokeDasharray={2100}
          strokeDashoffset={2100 - d}
        >
          {text}
        </text>
      </svg>
    )
  }
  if (id === 'focus-words') {
    const words = text.split(' '),
      at = Math.floor(t / 0.96) % words.length
    return (
      <div style={{ ...main, ...row, gap: '.23em' }}>
        {words.map((word, i) => {
          const prev = (at - 1 + words.length) % words.length
          const j = out(t % 0.96, 0, 0.41),
            alpha = at === i ? j : i === prev ? 1 - j : 0
          return (
            <span key={i} style={{ position: 'relative' }}>
              <span
                style={{
                  display: 'block',
                  filter: 'blur(' + (1 - alpha) * px * 0.059 + 'px)',
                  opacity: 0.42 + 0.58 * alpha,
                }}
              >
                {word}
              </span>
              <span
                style={{
                  ...layer,
                  inset: '-.05em -.11em',
                  opacity: alpha,
                  transform: `scale(${1 + (1 - alpha) * 0.14})`,
                }}
              >
                {range(4).map((i) => (
                  <i
                    key={i}
                    style={{
                      position: 'absolute',
                      left: i % 2 ? 'auto' : 0,
                      right: i % 2 ? 0 : 'auto',
                      top: i < 2 ? 0 : 'auto',
                      bottom: i < 2 ? 'auto' : 0,
                      width: '.16em',
                      height: '.16em',
                      borderLeft: '.043em solid ' + color,
                      borderTop: '.043em solid ' + color,
                      transform: `scale(${i % 2 ? -1 : 1},${i < 2 ? 1 : -1})`,
                    }}
                  />
                ))}
              </span>
            </span>
          )
        })}
      </div>
    )
  }
  if (id === 'glitch')
    return (
      <div style={main}>
        {text}
        {range(13).map((i) => {
          const p = Math.floor(t * 18),
            u = hash(p + i),
            shift = 10 + 36 * sat(Math.sin(7 * t))
          return (
            <div
              key={i}
              style={{
                ...layer,
                clipPath: `inset(${(i / 13) * 100}% 0 ${((12 - i) / 13) * 100}% 0)`,
                color: i % 3 ? ink : color,
                textShadow: '-6px 0 #ff0066, 6px 0 #06cfff',
                transform: 'translateX(' + (u < 0.38 ? (hash(p * i) - 0.5) * shift : 0) + 'px)',
                opacity: u < 0.53 ? 1 : 0,
              }}
            >
              {text}
            </div>
          )
        })}
      </div>
    )
  if (id === 'mirror-type' || id === 'iridium') {
    const metallic = id === 'iridium'
    return (
      <div
        style={{
          ...main,
          backgroundImage: metallic
            ? 'linear-gradient(127deg,#090d14 6%,#ffae43 10%,#eff9ff 11%,#465268 21%,#191526 30%,#ffffff 33%,#fff 38%,#4373f9 39%,#ffa353 40%,#1b2132 42%,#eff9ff 59%,#808c9e 70%,#1c2531 77%,#fff 87%,#111827)'
            : `linear-gradient(116deg,${color},${ink} 25%,${color} 32%,#ae6dff 48%,#ff78ae 62%,${color} 85%)`,
          backgroundSize: '265% 240%',
          backgroundPosition: 50 + 49 * Math.sin(t * 1.73) + '% 50%',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextStroke: metallic ? '1px #d3e2ff7a' : 'none',
          filter: metallic ? 'drop-shadow(0 2px 0 #7891bd)' : 'none',
        }}
      >
        {text}
      </div>
    )
  }
  if (id === 'ink-reveal') {
    return (
      <div style={main}>
        {chars.map((ch, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: i < Math.floor(t * 8) ? ink : ink + '38',
              transform: `translateY(${(1 - out(t, i * 0.11, i * 0.11 + 0.4)) * 14}px)`,
            }}
          >
            {ch}
          </span>
        ))}
        <i
          style={{
            display: 'inline-block',
            width: 9,
            height: '.93em',
            position: 'absolute',
            top: '.18em',
            left: 100 * sat((t * 8) / count) + '%',
            background: color,
            opacity: Math.sin(t * 13) > 0.0 ? 1 : 0.13,
          }}
        />
      </div>
    )
  }
  if (id === 'flipboard')
    return (
      <div style={{ ...row, gap: 9, perspective: 920 }}>
        {chars.map((ch, i) => {
          const t1 = Math.max(0, t - i * 0.051),
            p = 15 * out(t1, 0, 1.12),
            n = Math.floor(p),
            flip = p - n
          const card = (v: number) =>
            v >= 15 ? ch : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(hash(i * 29 + v) * 26)]
          return (
            <div
              key={i}
              style={{
                ...main,
                ...row,
                fontFamily: mono,
                fontSize: px * 0.7,
                letterSpacing: 0,
                width: '.97em',
                height: '1.36em',
                textAlign: 'center',
                color: ink,
                background: 'linear-gradient(#252c3a,#11141c)',
                borderRadius: '.09em',
                boxShadow: '0 15px 20px #0008,inset 0 1.5px 1px #ffffff3d',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {card(n + 1)}
              <div
                style={{
                  ...layer,
                  lineHeight: '1.36em',
                  background: '#202735',
                  transform: `perspective(430px) rotateX(${flip * -106}deg)`,
                  filter: `brightness(${1 - flip * 0.6})`,
                }}
              >
                {card(n)}
              </div>
              <div style={{ ...layer, top: '50%', height: 3, background: '#02030a' }} />
            </div>
          )
        })}
      </div>
    )
  if (id === 'depth' || id === 'aftertype') {
    const depth = id === 'depth'
    return (
      <div
        style={{
          ...main,
          transform: `perspective(940px) rotateY(${depth ? pointer[0] * 34 : 0}deg) rotateX(${depth ? 12 : 0}deg)`,
        }}
      >
        {range(depth ? 36 : 7)
          .reverse()
          .map((i) => (
            <div
              key={i}
              style={{
                ...layer,
                color: depth ? color : 'transparent',
                WebkitTextStroke: depth ? 'none' : '2px ' + color,
                opacity: 1 - i / (depth ? 48 : 7),
                transform: `translate(${(depth ? 0.75 : 8) * i * Math.cos(t * 1.86)}px,${i * (depth ? -1.55 : 32) * Math.sin(0.61 + t * 1.3)}px)`,
              }}
            >
              {text}
            </div>
          ))}
        <span style={{ position: 'relative' }}>{text}</span>
      </div>
    )
  }
  if (id === 'ticker-word') {
    const items = data.items ?? [text, detail, 'Flow'],
      i = Math.floor(t / 1.21) % items.length,
      j = out(t % 1.21, 0, 0.6)
    return (
      <div
        style={{
          ...main,
          overflow: 'hidden',
          fontSize: Math.min(...items.map((v) => fit(v, 224, w * 0.77))),
          padding: '.08em .21em',
          borderRadius: '.18em',
          background: color,
          transform: `rotate(${-3 + 4 * (1 - j)}deg)`,
        }}
      >
        <div style={{ transform: `translateY(${(1 - j) * 130}%)` }}>{items[i]}</div>
        <div
          style={{ position: 'absolute', top: '.08em', left: '.21em', transform: `translateY(${-j * 135}%)` }}
        >
          {items[(i - 1 + items.length) % items.length]}
        </div>
      </div>
    )
  }
  return (
    <div style={{ ...main, ...row, perspective: 980 }}>
      {chars.map((ch, i) => {
        const u = t - 0.068 * i,
          s = out(u, 0, 0.78),
          fall = smooth(u, 1.28 + hash(i) * 0.52, 2.42 + hash(i) * 0.62)
        const power = Math.exp(-0.41 * (i - active) ** 2),
          over = Math.floor(active) === i
        const style: CSSProperties = { display: 'inline-block', position: 'relative' }
        if (id === 'pressure')
          Object.assign(style, {
            fontWeight: 120 + 770 * power,
            transform: `scaleX(${0.51 + 0.63 * power}) scaleY(${0.88 + 0.26 * power})`,
            color: power > 0.84 ? color : ink,
          })
        if (id === 'drop-type')
          Object.assign(style, {
            transform: `translate(${(hash(i + 23) - 0.5) * 290 * fall}px,${-94 * (1 - s) + fall * (250 + 95 * hash(i)) - Math.abs(Math.sin(8 * fall)) * 68}px) rotate(${(hash(i) - 0.5) * fall * 171}deg)`,
            opacity: s,
          })
        if (id === 'hinge')
          Object.assign(style, {
            opacity: s,
            transform: `perspective(600px) rotateY(${(i % 2 ? 1 : -1) * 95 * (1 - s)}deg) translateY(${(1 - s) * 120}px)`,
            transformOrigin: i % 2 ? 'left' : 'right',
            filter: `brightness(${0.33 + 0.67 * s})`,
          })
        return (
          <span key={i} style={style}>
            {id === 'tech-type' && over && (
              <div style={{ ...layer, border: '2px dashed ' + color, background: color + '19' }}>
                {range(4).map((j) => (
                  <i
                    key={j}
                    style={{
                      position: 'absolute',
                      top: j < 2 ? 0 : '100%',
                      left: j % 2 ? '100%' : 0,
                      width: 11,
                      height: 11,
                      background: color,
                      transform: 'translate(-50%,-50%)',
                    }}
                  />
                ))}
                <span
                  style={{
                    position: 'absolute',
                    top: -39,
                    left: 0,
                    font: '21px ' + mono,
                    color,
                    letterSpacing: 0,
                  }}
                >
                  {'U+' + ch.codePointAt(0)!.toString(16).toUpperCase()}
                </span>
              </div>
            )}
            <span
              style={
                id === 'tech-type' && over
                  ? { color: 'transparent', WebkitTextStroke: '2px ' + color }
                  : undefined
              }
            >
              {ch}
            </span>
          </span>
        )
      })}
    </div>
  )
}
