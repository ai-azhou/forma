import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { createServer } from 'vite'
export async function browserSession(observe) {
  const assets = new Map()
  const addFile = (key, file) => {
    assets.set(key, file)
    return '/__media/' + key
  }

  const server = await createServer({
    server: { port: 5181, host: '127.0.0.1', hmr: false, watch: null },
    logLevel: 'error',
  })
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const mac = process.platform === 'darwin'
  let browser
  try {
    browser = await chromium.launch({
      headless: true,
      ...(process.env.CHROME
        ? { executablePath: process.env.CHROME }
        : existsSync('/Applications/Google Chrome.app')
          ? { channel: 'chrome' }
          : {}),
      args: [
        '--enable-gpu',
        '--force-color-profile=srgb',
        '--ignore-gpu-blocklist',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        ...(mac ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader']),
      ],
    })
  } catch (error) {
    await server.close()
    throw error
  }
  return {
    addFile,
    async open(width, height, opts = {}, alpha = false) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
      if (assets.size)
        await page.route('**/__media/**', (route) => {
          const name = new URL(route.request().url()).pathname.slice('/__media/'.length)
          const src = assets.get(name)
          return src ? route.fulfill({ path: src }) : route.abort()
        })
      const cdp = await page.context().newCDPSession(page)
      if (alpha)
        await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
      const errors = []
      page.on('pageerror', (err) => {
        errors.push(err)
        console.error(err)
      })
      page.on('console', (msg) => {
        if (msg.type() === 'error' && !msg.text().includes('404')) console.error(msg.text())
      })
      await page.goto(url + '?' + new URLSearchParams({ ...opts, render: '1' }), { waitUntil: 'load' })
      await page.waitForFunction(() => !!window.draw, null, { timeout: 48000 })
      return {
        async grab(t, id, lossless = false) {
          if (errors.length) throw errors[0]
          if (observe) {
            const ids = await page.evaluate(
              async ([t, id]) => {
                await window.draw(t, id)
                return [...document.querySelectorAll('[data-film-fx]')].map((el) => el.dataset.filmFx)
              },
              [t, id],
            )
            observe(t, ids)
          } else await page.evaluate(([t, id]) => window.draw(t, id), [t, id])
          const { data } = await cdp.send('Page.captureScreenshot', {
            clip: { x: 0, y: 0, width, height, scale: 1 },
            fromSurface: true,
            captureBeyondViewport: true,
            ...(alpha || lossless
              ? { format: 'png', optimizeForSpeed: true }
              : { format: 'jpeg', quality: 98 }),
          })
          return Buffer.from(data, 'base64')
        },
        close: () => page.close(),
      }
    },
    async close() {
      // Chromium closes all of its own contexts. A separate context.close per tab
      // can stall long batches on macOS after the final frame has been committed.
      const end = server.close()
      server.httpServer?.closeAllConnections()
      await Promise.all([closeRenderer(browser), end])
    },
  }
}

export async function closeRenderer(browser) {
  let timer
  try {
    await Promise.race([
      browser.close(),
      new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          if (browser.isConnected()) reject(Error('Renderer did not disconnect in 15 seconds'))
          else resolve()
        }, 15000)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}
