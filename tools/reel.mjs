// npm run dev, then node tools/reel.mjs [--seconds 38] [--out ../clip.mp4] [--url URL] [--preview]
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rename, rm, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'http://127.0.0.1:5173/?reel=1' },
    seconds: { type: 'string', default: '38' },
    out: { type: 'string', default: '../人类上钩了-实机.mp4' },
    preview: { type: 'boolean', default: false },
  },
})
const fps = 30,
  rate = 48000,
  frames = Math.round(Number(values.seconds) * fps)
const dst = resolve(values.out)
const url = new URL(values.url)
url.searchParams.set('reel', '1')
if (!(frames > 0 && frames <= fps * 300) || !/\.mp4$/i.test(dst))
  throw Error('Expected --seconds 0.04 to 300 and --out filename.mp4')
const width = values.preview ? 540 : 1080
const height = (width * 16) / 9

// Use the actual game loop and sound graph, advancing them one frame at a time.
// No screen recording permissions, live audio device or real-time playback needed.
function install({ fps, rate, frames }) {
  let frame = 0,
    id = 0
  const clock = () => (frame * 1000) / fps
  const callbacks = new Map()
  performance.now = clock
  window.requestAnimationFrame = (fn) => {
    callbacks.set(++id, fn)
    return id
  }
  window.cancelAnimationFrame = (key) => callbacks.delete(key)
  const tracks = []
  const samplesPerFrame = rate / fps
  window.AudioContext = window.webkitAudioContext = class extends OfflineAudioContext {
    constructor() {
      super(2, (frames - frame) * samplesPerFrame, rate)
      tracks.push({ ctx: this, start: frame })
    }
  }
  async function advance(track) {
    const { ctx, start } = track
    if (start >= frame) return
    // OfflineAudioContext suspension is quantized to a 128-sample render quantum.
    const sample = Math.floor(((frame - start) * samplesPerFrame) / 128) * 128
    const reached = ctx.suspend((sample + 0.5) / rate)
    if (track.done) await ctx.resume()
    else track.done = ctx.startRendering()
    await reached
  }
  window.__capture = {
    async tick(n) {
      frame = n
      await Promise.all(tracks.map(advance))
      for (const key of [...callbacks.keys()]) {
        const fn = callbacks.get(key)
        callbacks.delete(key)
        if (fn) fn(clock())
      }
      const game = document.querySelector('canvas#game')
      if (!n) console.log('Canvas ' + game.width + '×' + game.height)
      return game.toDataURL('image/png').split(',')[1]
    },
    async finish() {
      const stereo = new Float32Array(frames * samplesPerFrame * 2)
      for (const { ctx, start, done } of tracks) {
        if (done) await ctx.resume()
        const rendered = await (done || ctx.startRendering())
        const offset = start * samplesPerFrame * 2
        for (let ch = 0; ch < 2; ++ch) {
          const data = rendered.getChannelData(ch)
          for (let i = 0; i < data.length; ++i) stereo[offset + 2 * i + ch] += data[i]
        }
      }
      let peak = 0
      for (const s of stereo) peak = Math.max(peak, Math.abs(s))
      if (!(peak > 0.00001)) throw Error('No audible Web Audio output from reelStart()')
      const pcm = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(new Blob([stereo]))
      })
      return { pcm, peak }
    },
  }
}

function ffmpeg(args) {
  const process = spawn('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', ...args], {
    stdio: ['pipe', 'ignore', 'inherit'],
  })
  const done = once(process, 'close').then(([code]) => {
    if (code !== 0) throw Error('ffmpeg exited with ' + code)
  })
  // An encoder failure can precede the last frame. Propagate via done or drain.
  done.catch(() => {})
  process.stdin.on('error', () => {})
  return { process, done }
}

await mkdir(dirname(dst), { recursive: true })
const tmp = await mkdtemp(join(dirname(dst), '.recording-'))
const video = join(tmp, 'video.mp4'),
  audio = join(tmp, 'audio.f32'),
  mux = join(tmp, 'mux.mp4')
let browser, encoder
try {
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
  })
  const page = await browser.newPage({
    viewport: { width: 432, height: 768 },
    deviceScaleFactor: width / 432,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
  })
  let failure
  page.on('pageerror', (e) => {
    console.error(e)
    failure = e
  })
  page.on('console', (m) => {
    if (/^(error|warning)$/.test(m.type()) || m.text().startsWith('Canvas ')) console.log(m.text())
  })
  await page.addInitScript(install, { fps, frames, rate })
  await page.goto(url.href)
  await page.waitForFunction(() => window.reelReady, null, { polling: 50, timeout: 15000 })
  await page.evaluate(async () => {
    await document.fonts.ready
    await window.reelStart()
  })
  encoder = ffmpeg([
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-c:v',
    'png',
    '-i',
    'pipe:0',
    '-vf',
    'scale=' +
      width +
      ':' +
      height +
      ':flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1',
    '-c:v',
    'libx264',
    '-threads',
    '4',
    '-preset',
    'fast',
    '-crf',
    values.preview ? '21' : '15',
    '-color_primaries',
    'bt709',
    '-colorspace',
    'bt709',
    '-color_trc',
    'bt709',
    '-an',
    video,
  ])
  const input = encoder.process.stdin
  for (let i = 0; i < frames; i++) {
    if (failure) throw failure
    const png = await page.evaluate((n) => window.__capture.tick(n), i)
    if (input.destroyed) throw Error('ffmpeg input lost')
    if (!input.write(Buffer.from(png, 'base64')))
      await Promise.race([once(input, 'drain'), encoder.done])
    if ((i + 1) % 60 === 0 || i === frames - 1) console.log(i + 1 + '/' + frames)
  }
  input.end()
  const { pcm, peak } = await page.evaluate(() => window.__capture.finish())
  if (failure) throw failure
  console.log('Audio peak ' + peak.toFixed(3))
  await writeFile(audio, Buffer.from(pcm, 'base64'))
  await encoder.done
  await ffmpeg([
    '-i',
    video,
    '-f',
    'f32le',
    '-ar',
    String(rate),
    '-ac',
    '2',
    '-i',
    audio,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-af',
    'volume=' + Math.min(1, 0.96 / peak),
    '-movflags',
    '+faststart',
    mux,
  ]).done
  await rename(mux, dst)
  console.log(dst)
} finally {
  if (encoder?.process.exitCode === null) encoder.process.kill()
  await browser?.close()
  await rm(tmp, { recursive: true, force: true })
}
