import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'

// stat follows symbolic links. BigInts retain the full file ID on APFS and NTFS.
async function identity(file, output = false) {
  try {
    const info = await stat(file, { bigint: true })
    if (output && !info.isFile()) throw Error('Expected a regular output file ' + file)
    return info.dev + ':' + info.ino
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

// Check the whole job before writing even its first derived recipe or subtitle.
export async function assertOutputs(outputs, sources = []) {
  const paths = new Set()
  const ids = new Set()
  for (const out of outputs) {
    const name = path.resolve(out)
    const id = await identity(out, true)
    if (paths.has(name) || (id && ids.has(id))) throw Error('Conflicting outputs: ' + out)
    paths.add(name)
    if (id) ids.add(id)
  }
  for (const file of new Set(sources.filter(Boolean))) {
    if (paths.has(path.resolve(file)) || (ids.size && ids.has(await identity(file))))
      throw Error('Output matches an input: ' + file)
  }
}

// Stage on the destination filesystem, including for --out on an external disk.
export async function atomicOutput(out, write) {
  const dir = path.dirname(path.resolve(out))
  await mkdir(dir, { recursive: true })
  const temp = path.join(dir, '.forma-' + randomUUID() + path.extname(out))
  try {
    const result = await write(temp)
    await rename(temp, out)
    return result
  } catch (error) {
    await rm(temp, { force: true })
    throw error
  }
}

export function writeAtomic(out, data) {
  return atomicOutput(out, (temp) => writeFile(temp, data, { flag: 'wx' }))
}

// Both renderers stream frames with backpressure. Commit only after every frame,
// a clean FFmpeg exit (including no signal) and any requested media checks.
export function encodeAtomic(out, args, frames, verify) {
  return atomicOutput(out, async (temp) => {
    const child = spawn('ffmpeg', [...args, '-n', temp], { stdio: ['pipe', 'inherit', 'inherit'] })
    const done = once(child, 'close')
      .then(([code, signal]) => (code === 0 ? null : Error('FFmpeg failed: ' + (signal ?? code))))
      .catch((error) => error)
    try {
      // If FFmpeg is unavailable, report the spawn error instead of a pipe error.
      await once(child, 'spawn')
      await pipeline(frames, child.stdin)
      const error = await done
      if (error) throw error
      return await verify?.(temp)
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill()
      await done
    }
  })
}
