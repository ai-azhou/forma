import {
  useFrame,
  cjk,
  mid,
  white,
  paper,
  layer,
  font,
  Fx,
  wash,
  move,
  ease,
  shot,
  img,
  smooth,
} from './Layout'
export function Panorama({ t, url }: { t: number; url: string }) {
  const { tall, zh } = useFrame()
  const s = t - 2.58
  const k = move(s, 1.036, 0.974, 3.58)
  return (
    <>
      {wash('#0b0b0c')}
      {t < 2.58 ? (
        <Fx
          id="vault"
          t={t}
          res={1.6}
          d={6}
          item={{ images: [url], color: '#9592ff' }}
          rig={{
            atlas: tall ? [9, 23] : [15, 13],
            dolly: tall
              ? [
                  [0, 2.54],
                  [0.7, 13.9],
                  [1.58, 23],
                  [2.66, 27.4],
                ]
              : [
                  [0, 2.54],
                  [0.7, 12.6],
                  [1.58, 20.6],
                  [2.66, 24],
                ],
            aimX: shot(-3.67, 0, 2.7),
            aimY: shot(-0.14, 0, 2.69),
            azimuth: shot(27, 0, 2.76),
            elevation: shot(-14, 0, 2.7),
            drive: shot(0.68, 0.017, 2.78),
            split: shot(0.42, 0.005, 2.66),
            bank: shot(-13, 0, 2.72),
            iris: 0,
            samples: 1,
            power: 0.99,
            bloom: 0.02,
            grain: 0.003,
          }}
        />
      ) : (
        <div style={{ ...layer, transform: 'scale(' + k + ')' }}>
          {img(url, tall ? { height: 1552.5, top: 183.75 } : { height: 936, top: 72 })}
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 926.25 : 504),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0,
              transform: 'translate(-50%,-50%) scale(' + move(s, 0.81, 1, 2.76) + ')',
            }}
          >
            <div style={{ ...font(tall ? 141 : 84, 372, -0.078), lineHeight: 1 }}>189</div>
            <div
              style={{
                ...font(tall ? 31 : 23, 360, -0.035),
                translate: '0 ' + 17 * (1 - ease(s, 1.38)) + 'px',
                opacity: ease(s, 0.78),
              }}
            >
              {zh && <span style={{ ...cjk(tall ? 46 : 30, 340), marginRight: tall ? 19 : 12 }}>个组件</span>}
              Components
            </div>
          </div>
        </div>
      )}
    </>
  )
}
export function Signature({ t }: { t: number }) {
  const { tall, zh } = useFrame()
  const s = t - 1.36
  const pos = 0.5 - 0.241 * (0.83 * ease(s, 1.49) + 0.17 * ease(s, 2.74))
  return (
    <>
      <Fx
        id="alloy-mark"
        t={t}
        d={4}
        res={1.38}
        item={{ x: tall ? 0.5 : pos, y: tall ? 0.5 - 0.094 * ease(s, 1.98) : 0.503, color: '#acb1f3' }}
        rig={{
          dolly: tall
            ? [
                [0, 1.37],
                [0.74, 3.41],
                [1.36, 4.28],
                [1.85, 6.46],
                [2.49, 7.05],
                [4.05, 7.24],
              ]
            : [
                [0, 1.37],
                [0.74, 3.41],
                [1.36, 4.28],
                [1.85, 8.1],
                [2.49, 9.66],
                [4.05, 10.02],
              ],
          azimuth: [
            [0, -49],
            [1.34, -6],
            [4.14, 3],
          ],
          bank: shot(15, 0, 1.65),
          split: shot(0.99, 0, 1.47),
          elevation: shot(-21, 0, 2.48),
          sweep: [
            [0, -1.37],
            [1.46, 0.76],
            [4.1, 1.67],
          ],
          paper: 0,
          focus: shot(-0.5, -0.13, 1.87),
          iris: 0.73,
          power: 0.89,
          rim: 1.24,
          bloom: 0.13,
        }}
      />
      {s > 0 && (
        <div
          style={{
            ...mid(tall ? 540 : 1137, tall ? 1185 : 530),
            display: 'flex',
            alignItems: 'center',
            color: white,
          }}
        >
          {Array.from('Forma').map((ch, i) => {
            const q = ease(s - 0.32 - i * 0.039, 2.31 - i * 0.035)
            return (
              <div
                key={i}
                style={{
                  ...font(tall ? 247 : 323, 371, -0.074),
                  opacity: Math.min(1, 1.58 * q),
                  filter: 'blur(' + 22 * (1 - q) + 'px)',
                  transform: 'translate(' + (1 - q) * 199 + 'px,' + (1 - q) * 48 + 'px)',
                }}
              >
                {ch}
              </div>
            )
          })}
        </div>
      )}
      {wash('#020205', smooth(t, 3.56, 4))}
    </>
  )
}
