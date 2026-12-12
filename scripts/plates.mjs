import { cpSync } from 'node:fs'
cpSync('src/plates', 'lib/plates', { recursive: true })
