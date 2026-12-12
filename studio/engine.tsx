import '../film/v7/Film'
import '../film/v6/Film'
import '../film/v4/Shots'
import { ready3D } from '../src/fx/studio/Studio.js'
import '../film/v3/Shots'
import { awaitTextures } from '../src/fx/Process.js'
import { flushSync } from 'react-dom'
import type { Root } from 'react-dom/client'
import { Sequence, type Recipe } from '../src/fx/Sequence'
export async function mount(root: Root) {
  const width = innerWidth,
    height = innerHeight
  await Promise.all(
    [
      '500 56px "Geist Variable"',
      '400 26px "Geist Mono Variable"',
      'italic 400 124px "Instrument Serif"',
    ].map((font) => document.fonts.load(font)),
  )
  ;(window as any).draw = async (t: number, recipe: Recipe) => {
    flushSync(() => root.render(<Sequence {...{ recipe, t, width, height }} />))
    await document.fonts.ready
    await Promise.all([awaitTextures(), ready3D()])
    await Promise.all([...document.images].map((img) => img.decode()))
  }
}
