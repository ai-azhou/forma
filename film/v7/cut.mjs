import { pathToFileURL } from 'node:url'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const original = JSON.parse(readFileSync('examples/v6/Launch.json'))
export const modes = ['Wide', 'Tall', 'Tall-EN']
export function recipe(mode) {
  if (!modes.includes(mode)) throw Error('Choose Wide, Tall or Tall-EN')
  const tall = mode.startsWith('Tall')
  const layers = original.layers.map((l) => ({
    ...l,
    id: 'x:motion-seven',
    detail: mode.endsWith('EN') ? 'en' : 'zh',
    ...(l.images ? { images: [tall ? 'film/v7/Vertical-Wall.mp4' : 'film/v7/Wide-Wall.mp4'] } : {}),
  }))
  return { ...original, width: tall ? 2160 : 3840, height: tall ? 3840 : 2160, layers }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('examples/v7', { recursive: true })
  for (const m of modes)
    writeFileSync('examples/v7/Launch-' + m + '.json', JSON.stringify(recipe(m), null, 2) + '\n')
}
