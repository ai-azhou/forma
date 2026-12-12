import type { ReactNode } from 'react'
import { Stage, Place, Cue, LowerThird, Callout, WordCaptions, positionAt } from '../src'
import '../fonts.css'

/** Supply a background already synchronized to frame, or omit it for a transparent pass. */
export function Talk({ frame, fps = 60, footage }: { frame: number; fps?: number; footage?: ReactNode }) {
  const time = frame / fps
  return (
    <Stage width={1920} height={1080}>
      {footage}
      <Cue time={time} start={0.1} duration={2.5}>
        {(t) => (
          <Place at={[0.08, 0.76]} anchor={[0, 0.5]}>
            <LowerThird t={t} title="Forma" subtitle="视频创作者" color="#fe5a26" />
          </Place>
        )}
      </Cue>
      <Cue time={time} start={2.6} duration={3.6}>
        {(t) => (
          <Place
            at={positionAt(t, [
              [0, 0.27, 0.5],
              [1.3, 0.36, 0.54],
              [3, 0.43, 0.59],
            ])}
          >
            <Callout t={t} title="留意边缘" subtitle="RIM LIGHT" dx={222} dy={-144} />
          </Place>
        )}
      </Cue>
      <Cue time={time} start={2.7} duration={3.5}>
        {(t) => (
          <Place at={[0.5, 0.83]}>
            <WordCaptions
              t={t}
              words={[
                { start: 0, text: '高光' },
                { start: 0.48, text: '沿着' },
                { start: 0.93, text: '边缘' },
                { start: 1.54, text: '慢慢' },
                { start: 2.12, text: '亮起来' },
              ]}
            />
          </Place>
        )}
      </Cue>
    </Stage>
  )
}
