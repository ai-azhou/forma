import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFile, link, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { atomicOutput } from './guards.mjs'
import { encode } from './produce.mjs'
import { project } from './project.mjs'

const scripts = fileURLToPath(new URL('./', import.meta.url))
const recipe = { duration: 1, layers: [{ id: 'foil' }] }
const srt = '1\n00:00:00,000 --> 00:00:01,000\nSafe\n'
const text = (file) => readFile(file, 'utf8')

async function fixture(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'release-'))
  t.after(() => rm(cwd, { recursive: true, force: true }))
  function cli(args, error, script = join(scripts, 'agent.mjs')) {
    const result = spawnSync(process.execPath, [script, ...args], {
      cwd,
      encoding: 'utf8',
      timeout: 15000,
      killSignal: 'SIGKILL',
      env: { ...process.env, TMPDIR: cwd, TEMP: cwd, TMP: cwd, CHROME: '/missing' },
    })
    assert.ifError(result.error)
    assert.equal(result.status, error ? 1 : 0, result.stderr)
    if (error) assert.match(result.stderr, error)
  }
  return { cwd, cli, file: (name) => join(cwd, name) }
}

test('JSON commands reject the source path, symlinked folders and hard links', async (t) => {
  const { cli, cwd, file } = await fixture(t)
  const brief = JSON.stringify({ shots: [{ seconds: 1, layers: recipe.layers }] })
  await writeFile(file('brief.json'), brief)
  await writeFile(file('recipe.json'), JSON.stringify(recipe))
  await writeFile(file('captions.srt'), srt)
  await symlink(cwd, file('alias'), 'junction')
  await link(file('recipe.json'), file('report.json'))
  await link(file('captions.srt'), file('captions.json'))
  cli(['plan', 'brief.json', '--out', 'alias/brief.json'], /matches an input/)
  cli(['validate', 'recipe.json', '--out', 'report.json'], /matches an input/)
  cli(['captions', 'captions.srt', '--out', 'captions.json'], /matches an input/)
  cli(['trim', 'brief.json', '--out', 'brief.json'], /matches an input/)
  assert.equal(await text(file('brief.json')), brief)
  assert.equal(await text(file('recipe.json')), JSON.stringify(recipe))
  assert.equal(await text(file('captions.srt')), srt)
})

test('valid JSON export replaces just the selected name and cleans up on failure', async (t) => {
  const { cli, cwd, file } = await fixture(t)
  await writeFile(file('recipe.json'), JSON.stringify(recipe))
  await writeFile(file('report.json'), 'before')
  await link(file('report.json'), file('snapshot'))
  cli(['validate', 'recipe.json', '--out', 'report.json'])
  const result = await text(file('report.json'))
  assert.equal(JSON.parse(result).valid, true)
  assert.equal(await text(file('snapshot')), 'before')
  await assert.rejects(
    atomicOutput(file('report.json'), async (temp) => {
      await writeFile(temp, 'partial')
      throw Error('interrupted write')
    }),
    /interrupted write/,
  )
  assert.equal(await text(file('report.json')), result)
  assert.deepEqual((await readdir(cwd)).sort(), ['recipe.json', 'report.json', 'snapshot'])
})

test('recipe, nested media and legacy config are protected before launching Chrome', async (t) => {
  const { cli, file } = await fixture(t)
  await writeFile(file('recipe.json'), JSON.stringify(recipe))
  await link(file('recipe.json'), file('movie.mp4'))
  cli(['render', 'recipe.json', '--out', 'movie.mp4'], /matches an input/)
  cli(
    ['--config', 'recipe.json', '--id', 'alloy', '--out', 'movie.mp4'],
    /matches an input/,
    join(scripts, 'render.mjs'),
  )
  await writeFile(file('image.png'), 'source')
  await link(file('image.png'), file('still.png'))
  const layers = [{ id: 'stack', layers: [{ id: 'footage', images: ['image.png'] }] }]
  await writeFile(file('stack.json'), JSON.stringify({ ...recipe, layers }))
  cli(['still', 'stack.json', '--out', 'still.png'], /matches an input/)
  assert.equal(await text(file('image.png')), 'source')
})

test('project preflights all sidecars before writing the first recipe', async (t) => {
  const { file } = await fixture(t)
  const out = file('out')
  const variants = ['one', 'two'].map((name) => ({ name, width: 1280, height: 720, style: 'nocturne' }))
  const spec = { variants, srt: file('source.srt') }
  await mkdir(out)
  await writeFile(spec.srt, srt)
  await link(spec.srt, join(out, 'two.srt'))
  await assert.rejects(project(spec, { out, 'plan-only': true }), /matches an input/)
  assert.deepEqual(await readdir(out), ['two.srt'])
  assert.equal(await text(spec.srt), srt)
})

test('a missing Chrome exits by itself and releases the scratch directory', async (t) => {
  const { cwd, cli, file } = await fixture(t)
  await writeFile(file('frame.png'), 'previous')
  cli(['still', '--id', 'foil', '--out', 'frame.png'], /missing/i)
  assert.equal(await text(file('frame.png')), 'previous')
  assert.deepEqual(
    (await readdir(cwd)).filter((name) => name.startsWith('forma-')),
    [],
  )
})

test('legacy renderer keeps the previous movie if FFmpeg rejects its frames', async (t) => {
  const { cwd, cli, file } = await fixture(t)
  // Run the real CLI and encoder with a local damaged frame, without launching a browser.
  for (const name of ['render.mjs', 'guards.mjs']) await copyFile(join(scripts, name), file(name))
  await writeFile(
    file('browser.mjs'),
    `
    export function browserSession() {
      return { open: () => ({ grab: () => Buffer.from('bad frame'), close() {} }), close() {} }
    }
  `,
  )
  await writeFile(file('movie.mp4'), 'previous')
  cli(
    ['--id', 'alloy', '--jobs', '1', '--fps', '1', '--seconds', '1', '--out', 'movie.mp4'],
    /FFmpeg failed/,
    file('render.mjs'),
  )
  assert.equal(await text(file('movie.mp4')), 'previous')
  assert.deepEqual(
    (await readdir(cwd)).filter((name) => name.startsWith('.forma-')),
    [],
  )
})

test('frame and movie writes are atomic, including failed post-encode verification', async (t) => {
  const { cwd, file } = await fixture(t)
  const bytes = execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-f',
    'lavfi',
    '-i',
    'color=s=16x16:d=1:r=1',
    '-frames:v',
    '1',
    '-f',
    'image2pipe',
    '-vcodec',
    'png',
    'pipe:1',
  ])
  const opts = { tabs: [{ grab: () => bytes }], recipe: { ...recipe, fps: 1 }, lossless: true, log: false }
  const out = file('movie.mp4')
  await writeFile(file('frame.png'), 'old frame')
  await link(file('frame.png'), file('backup'))
  await encode({ ...opts, out: file('frame.png'), at: 0 })
  assert.deepEqual(await readFile(file('frame.png')), bytes)
  assert.equal(await text(file('backup')), 'old frame')
  await writeFile(out, 'previous')
  await assert.rejects(
    encode({
      ...opts,
      out,
      verify: async (temp) => {
        assert.equal((await readFile(temp)).toString('ascii', 4, 8), 'ftyp')
        assert.equal(await text(out), 'previous')
        throw Error('verification failed')
      },
    }),
    /verification failed/,
  )
  assert.equal(await text(out), 'previous')
  await encode({ ...opts, out })
  assert.equal((await readFile(out)).toString('ascii', 4, 8), 'ftyp')
  assert.deepEqual(
    (await readdir(cwd)).filter((name) => name.startsWith('.forma-')),
    [],
  )
})
