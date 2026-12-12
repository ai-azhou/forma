import type { Plugin } from 'vite'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { overlayIds, sceneIds } from '../src/Clip'
import path from 'node:path'
import { stat } from 'node:fs/promises'

/** Loopback only, fixed output folder, generated filenames. This middleware is not bundled with the player. */
export function exportApi(): Plugin {
  let busy = false
  return {
    name: 'forma-export',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__forma/export', async (req, res) => {
        const send = (code: number, data: object) => {
          res.statusCode = code
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }
        const origin = 'http://' + req.headers.host
        if (
          !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) ||
          req.socket.remoteAddress !== '127.0.0.1'
        )
          return send(403, {})
        if (req.method === 'GET') return send(200, { available: true })
        if (
          req.method !== 'POST' ||
          req.headers.origin !== origin ||
          req.headers['content-type'] !== 'application/json'
        )
          return send(403, {})
        if (busy) return send(409, { message: '已有任务正在渲染，稍后再试' })
        busy = true
        try {
          let body = ''
          req.setEncoding('utf8')
          for await (const chunk of req) {
            body += chunk
            if (body.length > 6000) throw Error('配置过长')
          }
          const c = JSON.parse(body)
          if (
            ![...sceneIds, ...overlayIds].includes(c.id) ||
            typeof c.duration !== 'number' ||
            c.duration < 1 ||
            c.duration > 12
          )
            throw Error('无效预设')
          for (const x of Object.values(c))
            if (typeof x === 'string' && x.length > 250) throw Error('文本过长')
          const ext = overlayIds.some((id) => id === c.id) ? '.mov' : '.mp4'
          const file = 'output/Custom/' + c.id + '-' + randomUUID().slice(0, 8) + ext
          const proc = spawn(
            process.execPath,
            ['scripts/render.mjs', '--data', Buffer.from(body).toString('base64url'), '--out', file],
            { stdio: ['ignore', 'inherit', 'inherit'] },
          )
          const code = await new Promise((resolve, reject) => {
            proc.on('exit', resolve)
            proc.on('error', reject)
          })
          if (code !== 0) throw Error('渲染失败，请检查终端日志')
          await stat(file)
          send(200, { file, absolute: path.resolve(file) })
        } catch (err) {
          send(400, { message: err instanceof Error ? err.message : '导出失败' })
        } finally {
          busy = false
        }
      })
    },
  }
}
