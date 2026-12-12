import { readFileSync } from 'node:fs'
import { mixdown } from '../../scripts/sound.mjs'
const r = JSON.parse(readFileSync('examples/v4/Launch.json'))
mixdown(r.tracks, r.duration, process.argv[2] ?? '.work/v4/mix.wav')
