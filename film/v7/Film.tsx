import { Panorama, Signature } from './Close'
import { registerShot } from '../../src/fx/Extensions'
import type { Frame } from '../../src/fx/types'
import { sans, white, ink, Edition } from './Layout'
import { Origin, Camera, Light, Backdrops } from './Optics'
import { Type, Surfaces } from './Type'
import { Collection } from './Collection'
import { Touch } from './Touch'
import { Information } from './Information'
export function Film(f: Frame) {
  const t = +f.t.toFixed(6),
    tall = f.h > f.w,
    zh = f.data.detail !== 'en'
  return (
    <Edition.Provider value={{ tall, zh }}>
      <div
        style={{
          width: f.w,
          height: f.h,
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
    </Edition.Provider>
  )
}
registerShot('x:motion-seven', Film)
