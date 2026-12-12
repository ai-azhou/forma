import { Signature, Panorama } from './Close'
import { Information } from './Information'
import { Touch } from './Touch'
import { Collection } from './Collection'
import { Type, Surfaces } from './Type'
import './Print'
import { registerShot } from '../../src/fx/Extensions'
import type { Frame } from '../../src/fx/types'
import { sans, white, ink } from './Layout'
import { Origin, Camera, Light, Backdrops } from './Optics'
export function Film(f: Frame) {
  const t = +f.t.toFixed(6)
  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: 'relative',
        background: ink,
        color: white,
        fontFamily: sans,
        fontWeight: 375,
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {t < 4 ? (
        <Origin t={t} />
      ) : t < 7 ? (
        <Camera t={t - 4} />
      ) : t < 11 ? (
        <Light t={t - 7} />
      ) : t < 16 ? (
        <Backdrops t={t - 11} />
      ) : t < 22 ? (
        <Type t={t - 16} />
      ) : t < 27 ? (
        <Surfaces t={t - 22} />
      ) : t < 36 ? (
        <Collection t={t - 27} />
      ) : t < 44 ? (
        <Touch t={t - 36} />
      ) : t < 50 ? (
        <Information t={t - 44} />
      ) : t < 56 ? (
        <Panorama t={t - 50} url={f.data.images?.[0] ?? ''} />
      ) : (
        <Signature t={t - 56} />
      )}
    </div>
  )
}
registerShot('x:motion-six', Film)
