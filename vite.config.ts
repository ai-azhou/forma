import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [exportApi()],
  base: './',
  esbuild: { jsx: 'automatic' },
  server: { watch: { ignored: ['**/.work/**', '**/output/**', '**/lib/**'] } },
})
import { exportApi } from './scripts/export-api'
