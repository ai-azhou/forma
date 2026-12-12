import type { ReactNode } from 'react'
import { layer } from './Layout.js'
import { smooth } from './motion.js'

/** Perspective filmstrip, controlled by a continuous item index (0, 0.1 ...). */
export function Filmstrip({
  items,
  index,
  spacing = 794,
  width = 750,
  height = 920,
  turn = 32,
  depth = 220,
}: {
  items: readonly ReactNode[]
  index: number
  spacing?: number
  width?: number
  height?: number
  turn?: number
  depth?: number
}) {
  return (
    <div style={{ ...layer, perspective: 1780, transformStyle: 'preserve-3d' }}>
      {items.map((child, i) => {
        const d = i - index,
          k = Math.min(1, Math.abs(d))
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              overflow: 'hidden',
              borderRadius: 32,
              width,
              height,
              marginLeft: -width / 2,
              marginTop: -height / 2,
              background: '#131417',
              boxShadow: '0 40px 110px #06071038, 0 5px 18px #06071025',
              transform: `translate3d(${d * spacing}px,0,${-depth * Math.abs(d)}px) rotateY(${-Math.sign(d) * turn * smooth(k)}deg)`,
            }}
          >
            {child}
            <div
              style={{
                ...layer,
                borderRadius: 'inherit',
                boxShadow: 'inset 0 0 0 1.7px #ffffff3d',
                background: `linear-gradient(${90 + Math.sign(d) * 80}deg, #ffffff00,${'rgba(255,255,255,' + 0.16 * k + ')'},#00000012)`,
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
