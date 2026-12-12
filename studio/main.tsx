import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import '../fonts.css'
import { Clip, Stage, overlayIds, sceneIds, type ClipConfig } from '../src'
import { Launch, stills } from '../film/Launch'
import { Study } from '../film/Studies'

const root = createRoot(document.getElementById('root')!)
const params = new URLSearchParams(location.search)
const plate = params.get('study')
if (params.has('engine')) {
  import('./engine').then((mod) => mod.mount(root))
} else if (params.has('render')) {
  const w = innerWidth,
    h = innerHeight
  const config: ClipConfig | undefined = JSON.parse(params.get('config') || 'null')
  if (config && ![...overlayIds, ...sceneIds].includes(config.id)) throw Error('Unknown id: ' + config.id)
  async function draw(t: number, id = plate) {
    flushSync(() =>
      root.render(
        id ? (
          <Stage width={w} height={h}>
            <Study id={id} width={w} height={h} />
          </Stage>
        ) : config ? (
          <Clip config={config} width={w} height={h} t={t} transparent={params.has('alpha')} />
        ) : (
          <Launch t={t} width={w} height={h} />
        ),
      ),
    )
    await document.fonts.ready
  }
  Promise.all(
    stills.map((src) => {
      const img = new Image()
      img.src = src
      return img.decode()
    }),
  ).then(async () => {
    await draw(0)
    ;(window as any).draw = draw
  })
} else {
  import('./App').then(({ App }) => root.render(<App />))
}
