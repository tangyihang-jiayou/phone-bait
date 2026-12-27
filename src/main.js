import { Fishery, dialog, clampX } from './game.js'
import { View, makePoster } from './view.js'
import { AudioEngine } from './audio.js'
import { clamp, ink, cream, gold, coral, TAU, rng } from './ink.js'

const game = document.querySelector('#game'),
  c = game.getContext('2d', { alpha: false })
const view = new View(c),
  audio = new AudioEngine()
const url = new URLSearchParams(location.search),
  reel = url.has('reel')
function get(key, fallback) {
  if (reel) return fallback
  try {
    return JSON.parse(localStorage.getItem('pb1:' + key)) ?? fallback
  } catch {
    return fallback
  }
}
function set(key, v) {
  if (!reel)
    try {
      localStorage.setItem('pb1:' + key, JSON.stringify(v))
    } catch {}
}
const random = reel ? rng(999) : Math.random
const effects = () => ({ list: [], note: null, hit: 0, shake: 0, cash: 0, talk: null, grace: 0 })
const state = {
  touch: navigator.maxTouchPoints > 0,
  target: clamp(Math.floor(Number(url.get('beat'))) || 0, 0, 99999),
  t: 0.6,
  mode: 'home',
  g: null,
  overlay: '',
  press: '',
  mute: get('mute', false),
  best: get('best', 0),
  seen: get('seen', Array(8).fill(0)),
  fx: effects(),
  lite: matchMedia('(prefers-reduced-motion: reduce)').matches,
}
let scale = 1,
  drag = null,
  btn = null,
  keys = new Set(),
  demo = false,
  clock = 0
audio.setMuted(state.mute)
function size() {
  const w = innerWidth || 360,
    h = innerHeight || 640
  const dpr = reel
    ? devicePixelRatio
    : Math.min(2.5, devicePixelRatio || 1, Math.sqrt(4900000 / (w * h)))
  scale = Math.min(h / 820, w / 460)
  const style = getComputedStyle(document.documentElement)
  const inset = (k) => (parseFloat(style.getPropertyValue('--' + k)) || 0) / scale
  game.width = Math.round(w * dpr)
  game.height = Math.round(h * dpr)
  c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
  view.resize(w / scale, h / scale, dpr * scale, {
    top: inset('top'),
    bottom: inset('bottom'),
    left: inset('left'),
    right: inset('right'),
  })
  if (state.g) state.g.resize(view.w, view.h, view.water)
  view.render(state)
}
function setMode(id) {
  state.overlay = ''
  state.mode = id
  state.fx = effects()
  state.saved = false
  keys.clear()
  drag = null
  if (id === 'play') {
    state.g = new Fishery(view.w, view.h, view.water, notify, reel ? 7821 : Date.now())
    audio.music('play')
    audio.play('start')
  } else {
    state.g = null
    audio.music('off')
  }
  view.render(state)
}
function note(title, sub, color = gold, time = 0.91, big = false) {
  state.fx.note = { title, sub, color, time, age: 0, big }
}
function emit(x, y, n, type, colors = [gold, cream, coral], spread = 235, vy = -143) {
  if (state.lite) n = Math.ceil(n * 0.32)
  for (let i = 0; i < n; i++) {
    let a = random() * TAU,
      v = (0.35 + 0.65 * random()) * spread,
      life = 0.4 + random() * 0.47
    state.fx.list.push({
      x,
      y,
      max: life,
      life,
      type,
      s: (type === 'heart' ? 0.86 : 13) * (0.52 + random() * 0.62),
      color: colors[i % colors.length],
      vx: v * Math.cos(a),
      vy: vy + v * Math.sin(a),
    })
  }
}
function notify(name, n = 1, data) {
  const { fx, g } = state,
    { x, y } = g.line
  const sound = (id) => audio.play(id, n)
  switch (name) {
    case 'cast':
    case 'reel':
    case 'tick':
      sound(name)
      break
    case 'splash':
      sound(name)
      emit(x, view.water, 12, 'bubble')
      break
    case 'hook': {
      sound(name)
      fx.hit = 1
      fx.shake = 2.5
      emit(x, y, 5, 'heart')
      emit(x, y, 6, 'star')
      const phrases = dialog[data.k]
      if (n === 1 || n === 3 || data.k === 6)
        fx.talk = { text: phrases[Math.floor(random() * phrases.length)], age: 0 }
      break
    }
    case 'rare':
      sound(name)
      note('老板也上钩了！', '收线额外 +50', gold, 0.82)
      break
    case 'warning':
      sound(name)
      note('断网河豚出没', '松手收线，躲开它！', '#ff8074', 1.25)
      break
    case 'bomb':
      sound(name)
      fx.shake = 10
      note('断网了！', n ? '跑了 ' + n + ' 人，痛失流量' : '手机已切换飞行模式', '#ff717c', 0.98, true)
      emit(x, y, 18, 'star', [coral, cream], 307)
      data.forEach((p, i) =>
        fx.list.push({
          type: 'escape',
          k: p.k,
          x,
          y,
          vx: (i % 2 ? -1 : 1) * (165 + random() * 222),
          vy: -200 - random() * 210,
          life: 0.85,
          max: 0.85,
        }),
      )
      break
    case 'pop':
      sound('splash')
      emit(data.x, data.y, 11, 'star')
      break
    case 'miss':
      sound(name)
      note('无人已读', '靠近人类再松手', cream, 0.68)
      break
    case 'cash': {
      sound(name)
      sound('splash')
      fx.cash = 1
      fx.shake = Math.min(7, 2 + n)
      emit(x, y, Math.min(20, 4 * n), 'coin', [gold], 265, -245)
      emit(x, y, 16, 'bubble', [cream], 225, -152)
      let q =
        n === 1
          ? '成功拿捏'
          : n < 4
            ? '一钩 ' + n + ' 人！'
            : n < 6
              ? '全组摸鱼！'
              : n < 8
                ? '全员已读！'
                : '人类批发商！'
      note('+' + data.score + '  ' + q, n > 3 ? '一口气钓了 ' + n + ' 个！' : '', gold, 0.88, n >= 4)
      break
    }
    case 'fever':
      sound(name)
      audio.music('fever')
      fx.shake = 9
      note('全网热搜！', '无敌吸人  ·  得分翻倍', gold, 1.18, true)
      emit(view.w * 0.5, view.water + 100, 46, 'heart', [coral], 471, -60)
      break
    case 'cool':
      audio.music('play')
      break
    case 'end':
      drag = null
      keys.clear()
      audio.music('off')
      sound('end')
      state.fresh = g.total > state.best
      state.best = Math.max(state.best, g.total)
      set('best', state.best)
      state.seen = state.seen.map((a, i) => a + g.hist[i])
      set('seen', state.seen)
      fx.grace = 0.62
      break
  }
}
function ageFx(dt) {
  const fx = state.fx
  for (const p of fx.list) {
    p.life -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += dt * (p.type === 'heart' ? -50 : 578)
  }
  fx.list = fx.list.filter((p) => p.life > 0)
  fx.shake *= Math.exp(-dt * 14)
  fx.cash = Math.max(0, fx.cash - 1.8 * dt)
  fx.hit = Math.max(0, fx.hit - 4 * dt)
  if (fx.note && (fx.note.age += dt) > fx.note.time) fx.note = null
  if (fx.talk) fx.talk.age += dt
  if (fx.grace > 0 && (fx.grace -= dt) <= 0) {
    state.mode = 'reveal'
    fx.reveal = 0
    fx.shake = 0
    audio.play('warning')
  }
}
function pause() {
  if (state.mode !== 'play' || state.overlay || state.g.roundOver) return
  state.overlay = 'pause'
  drag = null
  keys.clear()
  state.g.up()
  audio.music('pause')
  view.render(state)
}
function close() {
  if (state.overlay === 'pause') audio.music(state.g.hot ? 'fever' : 'play')
  state.overlay = ''
}
function action(id) {
  audio.play('click')
  switch (id) {
    case 'skip':
      state.mode = 'end'
      break
    case 'play':
    case 'again':
      setMode('play')
      break
    case 'pause':
      pause()
      break
    case 'return':
    case 'home':
      setMode('home')
      break
    case 'how':
    case 'album':
      state.overlay = id
      break
    case 'go':
    case 'close':
      close()
      break
    case 'sound':
      state.mute = !state.mute
      audio.setMuted(state.mute)
      set('mute', state.mute)
      if (!state.mute) audio.play('click')
      break
    case 'save': {
      const png = makePoster(state.g, state.best, state.fresh).toDataURL('image/png')
      const a = document.createElement('a')
      a.href = png
      a.download = '人类上钩了-' + state.g.total + '分.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      state.saved = true
      break
    }
  }
  view.render(state)
}
const pos = (e) => [e.clientX / scale, e.clientY / scale]
const canPlay = () => !state.overlay && state.mode === 'play' && !state.g.roundOver
function release(e, cancel = false) {
  if (e.pointerId === drag) {
    state.g?.up()
    drag = null
  }
  if (e.pointerId === btn) {
    const id = view.hit(...pos(e)),
      activate = !cancel && id && id === state.press
    state.press = ''
    btn = null
    if (activate) action(id)
  }
}
game.onpointerdown = (e) => {
  if (e.button !== 0 || demo || drag !== null || btn !== null) return
  e.preventDefault()
  game.setPointerCapture(e.pointerId)
  audio.unlock()
  state.touch = e.pointerType === 'touch'
  const [x, y] = pos(e),
    id = view.hit(x, y)
  if (id) {
    btn = e.pointerId
    state.press = id
  } else if (canPlay()) {
    drag = e.pointerId
    state.g.down(x)
  }
}
game.onpointermove = (e) => {
  const [x, y] = pos(e)
  if (e.pointerId === drag && canPlay()) state.g.tx = clampX(x, view.w)
  if (e.pointerType !== 'touch') {
    state.hover = view.hit(x, y)
    game.style.cursor = state.hover ? 'pointer' : canPlay() ? 'crosshair' : 'auto'
  }
}
game.onpointerup = (e) => release(e)
game.onpointercancel = game.onlostpointercapture = (e) => release(e, true)
game.oncontextmenu = (e) => e.preventDefault()
window.addEventListener('keydown', (e) => {
  const k = e.code
  if (
    !['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyP', 'KeyM', 'Escape', 'Enter', 'Space'].includes(
      k,
    ) ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    demo
  )
    return
  e.preventDefault()
  if (e.repeat) return
  audio.unlock()
  if (k === 'KeyM') {
    action('sound')
    return
  }
  if (state.overlay) {
    if (['KeyP', 'Escape', 'Enter', 'Space'].includes(k)) action('close')
    return
  }
  if (state.mode !== 'play') {
    if (k === 'Space' || k === 'Enter') action(state.mode === 'reveal' ? 'skip' : 'play')
    return
  }
  if (k === 'KeyP' || k === 'Escape') {
    pause()
    return
  }
  keys.add(k)
  if (k === 'Space' && canPlay()) state.g.down(state.g.tx)
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (e.code === 'Space' && drag === null && canPlay()) state.g.up()
})
function background() {
  if (reel) return
  state.press = ''
  btn = drag = null
  if (state.g?.started) pause()
  else if (state.mode === 'play') audio.music(document.hidden ? 'pause' : 'play')
}
document.addEventListener('visibilitychange', background)
window.addEventListener('blur', () => {
  if (state.g?.started) background()
})
window.addEventListener('resize', size)
// The capture path uses the same hold, drag and release transitions as live play.
let rest = 0,
  held = 0
function demoInput(dt) {
  clock += dt
  if (clock < 1.45) return
  if (state.mode === 'home') setMode('play')
  const g = state.g
  if (!canPlay() || clock < 2.02) return
  if (g.phase === 'idle') {
    rest += dt
    if (rest > 0.13) {
      let i = g.throws % 5
      g.down(view.w * [0.53, 0.28, 0.77, 0.41, 0.55][i])
      held = 0
      rest = 0
    }
  } else if (g.phase === 'down') {
    held += dt
    let { x, y } = g.line
    let next = g.people
      .filter((p) => p.y >= y + 10 && p.x >= 5 && p.x < view.w - 5)
      .sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]
    if (next && Math.abs(next.x - x) < 191) g.tx = clampX(next.x + next.dir * 12, g.w)
    if (g.throws === 3 && g.mines[0]) g.tx = clampX(g.mines[0].x, g.w)
    let hazard = !g.hot && g.mines.some((b) => !b.safe && Math.hypot(x - b.x, y + 29 - b.y) < 59)
    if (held > (g.hot ? 1.47 : 1.86) || (hazard && g.throws !== 3 && g.chain.length >= 2)) g.up()
  }
}
function step(dt) {
  state.t += dt
  if (demo) demoInput(dt)
  if (state.mode === 'reveal') {
    const fx = state.fx
    fx.reveal += dt
    if (fx.reveal >= 0.78 && !fx.sting) {
      fx.sting = true
      audio.play('rare')
      audio.play('splash')
    }
    if (fx.reveal > 2.62) {
      state.mode = 'end'
      audio.play('cash', 5)
    }
    return
  }
  if (state.mode !== 'play') return
  const g = state.g
  const d =
    Number(keys.has('ArrowRight') || keys.has('KeyD')) -
    Number(keys.has('ArrowLeft') || keys.has('KeyA'))
  if (d) g.tx = clampX(g.tx + dt * d * Math.max(445, g.w * 0.65), g.w)
  g.update(dt)
  ageFx(dt)
}
let last
function frame(now) {
  let dt = Math.min(0.11, Math.max(0, (now - (last ?? now)) * 0.001))
  last = now
  if (state.overlay === 'pause') {
    view.render(state)
    requestAnimationFrame(frame)
    return
  }
  state.stillPressed = drag !== null || keys.has('Space')
  while (dt > 0.00001) {
    let delta = Math.min(dt, 1 / 90)
    step(delta)
    dt -= delta
  }
  view.render(state)
  requestAnimationFrame(frame)
}
async function boot() {
  await document.fonts.load('900 20px Bait').catch(() => {})
  size()
  document.querySelector('#boot').remove()
  if (reel) {
    window.reelReady = true
    window.reelStart = async () => {
      await audio.unlock()
      demo = true
    }
  }
  requestAnimationFrame(frame)
}
boot()
