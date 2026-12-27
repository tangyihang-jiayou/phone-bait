import {
  ink,
  cream,
  coral,
  gold,
  tr,
  PI,
  TAU,
  oval,
  line,
  paint,
  path,
  box,
  glow,
  star,
  txt,
  grad,
  clamp,
  heart,
  mix,
  offscreen,
} from './ink.js'
import qrcode from '../node_modules/qrcode-generator/dist/qrcode.mjs'
import { drawAngler } from './angler.js'
import { Sea, surface, bubble } from './sea.js'
import { human, types, boss } from './humans.js'
import { phone, puffer, soundIcon, cup, title } from './props.js'
import { HEAT, BLITZ, rank, summary } from './game.js'
const { sin, cos, min, max, round, abs } = Math
function cord(c, tip, x, y, bend = 0) {
  c.beginPath()
  c.moveTo(tip.x, tip.y)
  c.quadraticCurveTo(tip.x + bend, (tip.y + y) * 0.48, x, y)
  paint(c, null, ink, 3.6)
}
function boat(c, x, y, s, t, p) {
  tr(c, x, y, sin(t * 2.6) * 0.018, s)
  let end = drawAngler(c, t, p)
  let angle = sin(t * 2.6) * 0.018
  c.restore()
  return {
    x: x + s * (cos(angle) * end.x - sin(angle) * end.y),
    y: y + s * (sin(angle) * end.x + cos(angle) * end.y),
  }
}
function pill(c, x, y, w, h = 48) {
  box(c, x - w / 2, y - h / 2 + 4, w, h, h / 2, ink, ink, 3.5)
  box(c, x - w / 2, y - h / 2, w, h, h / 2, cream, ink, 3.5)
}
function hint(c, x, y, v, size = 20, dark = true) {
  let w = min(v.length * (size + 0.1) + 40, 422)
  box(c, x - w / 2, y - 21, w, 42, 21, dark ? '#091e4be3' : cream, dark ? '#9df7fe60' : ink, 2)
  txt(c, v, x, y, size, dark ? '#fff' : ink, null, 0, 'center', w - 28)
}
function comic(c, v, x, y, s, color = cream, align = 'center', w = 9999) {
  txt(c, v, x, y + 3, s, color, ink, 8, align, w)
  txt(c, v, x, y, s, color, ink, 6, align, w)
}
function wordBalloon(c, v, x, y, dir = 1, sz = 18) {
  let w = sz * v.length + 28
  tr(c, x, y)
  box(c, -w / 2, -19, w, 38, 15, '#fffdf1', ink, 3)
  tr(c, 0, 0, 0, dir, 1)
  path(c, 'M3 16L13 28L17 16', '#fffdf1', null)
  path(c, 'M3 19L13 28L17 19', null, ink, 3)
  c.restore()
  txt(c, v, 0, 0, sz, ink)
  c.restore()
}
export class View {
  constructor(c) {
    this.c = c
    this.sea = new Sea()
    this.buttons = []
  }
  resize(w, h, ratio, insets) {
    Object.assign(this, { w, h, ratio, ...insets })
    this.wide = w / h > 1.03
    this.water = round(max(this.top + 208, clamp(0.257 * h, 198, 248)))
    this.horizon = round(this.wide ? h * 0.415 : max(h * 0.41, 340 + this.top * 0.63))
  }
  add(id, x, y, w, h) {
    this.buttons.push({ id, x, y, w, h })
  }
  hit(x, y) {
    for (const q of this.buttons) if (abs(x - q.x) <= q.w / 2 && abs(y - q.y) <= q.h / 2) return q.id
  }
  circle(id, x, y, r = 24) {
    let c = this.c,
      over = this.hover === id
    this.add(id, x, y, r * 2 + 9, r * 2 + 9)
    tr(c, x, y + (this.press === id ? 3 : 0), 0, over ? 1.055 : 1)
    pill(c, 0, 0, r * 2, r * 2)
    if (id === 'sound') soundIcon(c, 0, 0, this.mute)
    if (id === 'how') txt(c, '?', 0, -1, 31, ink)
    if (id === 'pause') {
      box(c, -9, -10, 6, 20, 2, ink, null)
      box(c, 3, -10, 6, 20, 2, ink, null)
    }
    if (id === 'home') path(c, 'M-13 0L0 -12L13 0H10V11H3V3H-3V11H-10V0Z', ink, ink, 1.5)
    if (id === 'close') path(c, 'M-8 -8L8 8M8 -8L-8 8', null, ink, 4)
    c.restore()
  }
  button(id, v, x, y, w, h, t, kind = 'yellow') {
    this.add(id, x, y, w + 8, h + 14)
    const c = this.c,
      alt = kind === 'cream',
      pressed = this.press === id
    tr(c, x, y + (pressed ? 5 : 0), 0, this.hover === id ? 1.035 : 1)
    const r = h * 0.48
    box(c, -w / 2, -h / 2 + (pressed ? 2 : 9), w, h, r, ink, ink, 5)
    box(c, -w / 2, -h / 2 + (pressed ? 2 : 6), w, h, r, alt ? '#73d8ed' : '#fa7716', ink, 4)
    box(
      c,
      -w / 2,
      -h / 2,
      w,
      h,
      r,
      alt ? cream : grad(c, 0, -h / 2, 0, h / 2, '#fff659', '#ffdf23', '#ffbb18'),
      ink,
      4,
    )
    if (!alt) {
      pathHighlight(c, w, h)
      star(c, w * 0.413, -h * 0.4, 8 + 2 * sin(4 * t), '#fff')
      oval(c, w * 0.432, -h * 0.25, 2, 2, '#fff', null)
    }
    let arrow = id === 'play' || id === 'again' || id === 'go'
    if (arrow) {
      tr(c, -w * 0.297, 0, 0, h / 75)
      if (id === 'again') path(c, 'M-9 -8A14 14 0 1 1 -11 8M-11 -17L-11 -5L1 -5', null, ink, 5)
      else path(c, 'M-9 -13L12 0L-9 13Z', ink, ink, 5)
      c.restore()
    }
    txt(c, v, arrow ? h * 0.23 : 0, -1, h * 0.486, ink, ink, 1, 'center', w * (arrow ? 0.63 : 0.84))
    c.restore()
  }
  render(state) {
    const { c, w, h, ratio } = this
    const { mode, g, overlay, t, fx } = state
    const home = mode === 'home'
    this.buttons = []
    this.press = state.press
    this.hover = state.hover
    this.mute = state.mute
    c.save()
    c.lineJoin = c.lineCap = 'round'
    if (fx.shake > 0.2 && !state.lite && !overlay) {
      const k = fx.shake
      c.translate(w / 2 + sin(t * 204) * k, h / 2 + cos(t * 189) * k)
      c.scale(1 + (2 * k) / min(w, h), 1 + (2 * k) / min(w, h))
      c.translate(-w / 2, -h / 2)
    }
    this.sea.draw(c, w, h, home ? this.horizon : this.water, t, home, ratio, !home && g.hot > 0)
    if (home) this.cover(state)
    else this.play(state)
    c.restore()
    if (mode === 'reveal') this.reveal(state)
    if (mode === 'end') this.end(state)
    if (overlay) this.modal(state)
  }
  cover({ best, t, target }) {
    const { c, w, h, horizon: y, wide, top, left, right, bottom } = this
    const btnY = h - max(h * 0.137, 105 + bottom * 0.65)
    const depth = btnY - y
    const s = wide ? min(1.54, w / 838) : min(1.03, (y - top * 0.9 - 185) / 160, w / 367)
    const bx = wide ? w * 0.573 : w * 0.5 - s * 158,
      by = y - 5 + 3 * sin(2.6 * t)
    const px = wide ? w * 0.56 : w * 0.51,
      py = y + depth * (wide ? 0.415 : 0.41) + sin(2.82 * t) * 7
    const tip = boat(c, bx, by, s, t, { lookX: -0.24 + sin(t * 2) * 0.1, blink: t % 4.5 < 0.13 })
    surface(c, w, y, t, bx, s, 0)
    cord(c, tip, px, py, (wide ? 0.19 : -0.22) * (tip.x - px) + sin(t * 2) * 8)
    const big = min(w / 455, depth / 310, wide ? 1.26 : 1.12)
    const swim = (k, x, y, scale, dir, angle, phase) => {
      for (let j = 0; j < 4; j++)
        bubble(
          c,
          x - dir * (82 + j * 21) * scale,
          y + ((j % 2) * 43 - 18) * scale,
          scale * (4 + (((j + 2) * 7) % 6)),
        )
      human(
        c,
        k,
        x + sin(phase + t * 2.3) * 6,
        y + cos(phase + t * 2.4) * 8,
        scale,
        dir,
        dir * angle + 0.045 * sin(t * 2 + phase),
        t + phase,
        false,
        true,
      )
    }
    if (wide) {
      const gap = min(w * 0.19, 235)
      swim(3, w * 0.083, y + depth * 0.51, 0.84 * big, 1, 0.09, 1.2)
      swim(5, w * 0.935, y + depth * 0.57, 0.82 * big, -1, 0.14, 2.4)
      swim(4, w * 0.21, btnY + 7, 0.8 * big, 1, -0.59, 0)
      swim(2, w * 0.805, btnY + 22, 0.91 * big, -1, -0.53, 2.5)
      swim(0, px - gap, y + depth * 0.38, big * 1.2, 1, -0.04, 2)
      swim(1, px + gap * 0.82, y + depth * 0.45, big * 1.09, -1, -0.2, 0.5)
      swim(6, px - gap * 0.45, y + depth * 0.738, big * 0.72, 1, -0.85, 4.2)
    } else {
      swim(0, px - big * 137, y + depth * 0.287, big * 1.04, 1, 0.035, 1)
      swim(1, px + big * 127, y + depth * 0.459, big * 1.03, -1, -0.29, 2)
      swim(2, px - big * 99, y + depth * 0.747, big * 0.85, 1, -0.75, 0.4)
      swim(5, px + big * 74, y + depth * 0.778, big * 0.73, -1, -1.06, 3.7)
    }
    phone(c, px + sin(t * 2) * 3, py, big * 1.19, 0.135 * sin(t * 2) + 0.15, t, false, true)
    for (const dir of [-1, 1]) {
      tr(c, px + dir * big * 76, py - 52 * big, dir * 0.5, big * dir, big)
      path(c, 'M0 0L7 -12M9 8L23 3', null, ink, 6)
      path(c, 'M0 0L7 -12M9 8L23 3', null, '#ffeb44', 3.3)
      c.restore()
    }
    const titleS = wide ? min(1.48, w / 974) : min((w - 40) / 493, (y - top * 0.4) / 413, 1.16)
    title(
      c,
      wide ? w * 0.305 : w * 0.484,
      wide ? y * 0.524 : top * 0.9 + 71 + 66 * titleS,
      titleS,
      t,
      wide || y > 388 + top * 0.8,
    )
    const ty = top + 43 - min(11, top * 0.27)
    pill(c, 85 + left, ty, 133, 43)
    cup(c, 46 + left, ty, 0.9)
    txt(c, best || '人类图鉴', 97 + left, ty, best ? 20 : 17, ink, null, 0, 'center', 77)
    if (best) pathAlbumArrow(c, 139 + left, ty)
    this.add('album', 85 + left, ty, 141, 52)
    this.circle('how', w - 108 - right, ty, 23)
    this.circle('sound', w - 47 - right, ty, 23)
    const btnW = wide ? 324 : min(293, w * 0.69)
    const by2 = btnY + sin(3.5 * t) * 3
    this.button('play', '开始垂钓', w / 2, by2, btnW, 75, t)
    for (let dir of [-1, 1]) {
      tr(c, w / 2 + dir * (btnW * 0.5 + 11), by2, 0, dir, 1)
      path(c, 'M9 -12L21 -24M12 0H33M9 12L21 24', null, ink, 7)
      path(c, 'M9 -12L21 -24M12 0H33M9 12L21 24', null, '#fff444', 3.6)
      c.restore()
    }
    comic(
      c,
      target ? '好友挑战  ·  超过 ' + target + ' 分' : '按住下钩  ·  左右拖动  ·  松手收线',
      w / 2,
      btnY + 76,
      19,
      target ? gold : cream,
    )
  }
  play(state) {
    const { w, h, water: y, c } = this,
      { g, t, fx } = state,
      { line: l, chain } = g
    const hot = g.hot > 0,
      n = chain.length,
      down = g.phase === 'down',
      pull = g.phase === 'up'
    const s = min(0.86, (y - this.top - 102) / 170),
      bx = clamp(w / 2 - 186 * s + (l.x - w / 2) * 0.32, 35, w - 224 * s)
    const tip = boat(c, bx, y - 4 + sin(t * 2.6) * 3 - 8 * fx.cash, s, t, {
      lookX: clamp((l.x - bx - 120) / 135, -1, 1),
      pull: pull ? 1 : down ? 0.35 : 0,
      catch: fx.cash,
      fever: hot,
      blink: t % 3.8 < 0.12,
    })
    surface(c, w, y, t, bx, s, fx.cash)
    cord(c, tip, l.x, l.y, (l.x - tip.x) * 0.22)
    for (const p of g.people) {
      const { x, y, k, phase } = p
      if (x < -100 || x > w + 100) continue
      const interest = down && Math.hypot(l.x - x, l.y - y) < g.attraction + 25
      const dir = interest ? (l.x > x ? 1 : -1) : p.dir
      const sz = g.size * p.scale * (k === boss ? 1.1 : 1)
      if (k === boss) {
        glow(c, x, y, 75, '#ffe04dc9', '#ffe04d00')
        for (let i = 0; i < 3; i++)
          star(c, x + 48 * cos(i * 2 + t * 2), y + 39 * sin(i * 2 + t * 2), 7, gold, t)
      }
      human(
        c,
        k,
        x,
        y,
        sz,
        dir,
        interest ? Math.atan2((l.y - y) * dir, abs(l.x - x) + 24) : sin(phase) * 0.08,
        t + phase,
        interest,
      )
    }
    if (down) {
      const r = g.radius
      c.save()
      c.setLineDash([6, 7])
      c.lineDashOffset = t * -34
      oval(c, l.x, l.y, r, r, hot ? '#ffee554e' : '#fffbc32b', hot ? '#ffff82' : '#fffec7af', 2.5)
      c.restore()
    }
    for (let i = n - 1; i >= 0; i--) {
      const p = chain[i],
        dir = i % 2 ? -1 : 1
      const near = clamp((g.clock - p.start) * 9, 0, 1)
      let fila = i >> 1
      let tx = l.x + (down ? p.swing || 0 : 0) - dir * (51 + fila * 4 + sin(t * 9 + i) * 8),
        ty = l.y - 9 - fila * 39 + cos(t * 11 + i) * 6
      let s = 0.48 - 0.013 * fila + 0.06 * sin(near * PI)
      human(
        c,
        p.k,
        mix(p.x, tx, near),
        mix(p.y, ty, near),
        s,
        dir,
        (0.32 + fila * 0.12) * dir + 0.14 * sin(i + t * 7),
        t + i,
        true,
      )
    }
    phone(
      c,
      l.x,
      l.y,
      hot ? 0.89 : 0.63 + 0.08 * fx.hit,
      0.13 * sin(t * 6) + clamp((g.tx - l.x) / 300, -0.3, 0.3),
      t,
      hot,
    )
    for (const b of g.mines) puffer(c, b.x, b.y, hot ? 0.68 : 0.79, t, b.safe > 0 || hot)
    this.particles(state)
    if (n && down) {
      const side = l.x > w * 0.5 ? -1 : 1
      const x = clamp(l.x + 61 * side, 70, w - 70),
        yy = l.y > h - 140 ? l.y - 65 - n * 12 : l.y + 60
      comic(c, n + ' 连钓', x, yy, 29, gold)
      if (fx.talk && fx.talk.age < 0.69 && n <= 4) {
        wordBalloon(c, fx.talk.text, clamp(l.x - 105 * side, 88, w - 88), l.y - 78 - n * 13, side, 16)
      }
    }
    if (fx.note) {
      const a = fx.note,
        age = a.age
      c.save()
      c.globalAlpha = clamp((a.time - age) * 5, 0, 1)
      const py = y + 48 + 12 * max(0, 1 - age * 6)
      let sc = 1 + 0.14 * sin(min(1, age * 4) * PI)
      tr(c, w / 2, py, -0.06, sc)
      comic(c, a.title, 0, 0, a.big ? 41 : 32, a.color, 'center', w * 0.82)
      if (a.sub) comic(c, a.sub, 0, 42, 19, cream)
      c.restore()
      c.restore()
    }
    this.hud(state)
  }
  particles({ g, fx, t }) {
    const { c } = this
    for (const f of fx.list) {
      c.save()
      const k = f.life / f.max
      c.globalAlpha *= min(1, k * 3)
      if (f.type === 'star') star(c, f.x, f.y, f.s * k, f.color, t * 5, ink)
      if (f.type === 'bubble') bubble(c, f.x, f.y, f.s * k)
      if (f.type === 'heart') heart(c, f.x, f.y, f.s * k, coral, ink, 0.4 * sin(t * 8 + f.x))
      if (f.type === 'escape') human(c, f.k, f.x, f.y, 0.47 * k, f.vx > 0 ? 1 : -1, t * 9, t)
      if (f.type === 'coin') {
        tr(c, f.x, f.y, 0.1, 1)
        oval(c, 0, 0, 12 * abs(cos(f.life * 10)) + 1, 14, gold, ink, 2.5)
        star(c, 0, 0, 6, cream)
        c.restore()
      }
      c.restore()
    }
  }
  hud({ g, t, fx, stillPressed }) {
    const { c, w, top, h, left, right, bottom } = this,
      ty = top + 43 - min(11, top * 0.27),
      hot = g.hot > 0
    const sw = 149
    pill(c, left + sw * 0.5 + 19, ty, sw, 49)
    tr(c, left + 44, ty, 0, 1 + fx.cash * 0.2)
    oval(c, 0, 0, 17, 17, '#ffb622', ink, 2.8)
    oval(c, 0, 0, 12, 12, gold, '#e57a16', 2)
    star(c, 0, 0, 9, cream)
    c.restore()
    txt(c, g.total, left + 109, ty, 29, ink, null, 0, 'center', 88)
    let warn = g.remaining <= 5,
      mid = w / 2
    const tm = clamp(mid, 231 + left, w - 183 - right)
    pill(c, tm, ty, 96, 48)
    oval(c, tm - 26, ty, 12, 12, null, warn ? coral : ink, 3)
    line(c, [tm - 26, ty - 7, tm - 26, ty, tm - 20, ty + 4], warn ? coral : ink, 3)
    txt(c, Math.ceil(g.remaining), tm + 14, ty, warn ? 32 : 28, warn ? coral : ink)
    this.circle('sound', w - 108 - right, ty, 23)
    this.circle('pause', w - 47 - right, ty, 23)
    const x = left + 22,
      yy = ty + 50,
      bw = 140
    box(c, x, yy - 10, bw, 20, 10, ink, ink, 2)
    let k = hot ? g.hot / BLITZ : g.heat / HEAT
    box(
      c,
      x + 2,
      yy - 7,
      max(1, (bw - 4) * k),
      14,
      7,
      grad(c, x, 0, x + bw, 0, '#ff452a', '#ffec42'),
      null,
    )
    heart(c, x + 7, yy, 0.78, coral, ink, -0.15)
    txt(c, hot ? '热搜 ×2' : '热度  ' + g.heat + ' / 10', x + 78, yy, 14, cream, ink, 3)
    if (!g.started) {
      hint(c, w / 2, h - 126 - bottom, '按住屏幕下钩，左右拖动', 21)
      hint(c, w / 2, h - 72 - bottom, '松手收线，躲开红色河豚', 18, false)
      const x = w / 2 + 71 * sin(t * 2.8),
        y = h - 217 - bottom
      tr(c, x, y, -0.29, 1)
      oval(c, -1, -12, 21 + 6 * sin(t * 5), 21 + 6 * sin(t * 5), null, '#fff', 3)
      path(
        c,
        'M-7 19V-10C-7 -19 5 -20 5 -10V4C5 0 15 0 15 6Q22 1 25 9Q34 7 33 18L30 39Q10 47 -3 40L-20 20Q-26 8 -17 9Z',
        cream,
        ink,
        4,
      )
      c.restore()
    } else if (g.phase === 'down' && g.age > 1.8) {
      let a = clamp((2.65 - g.age) / 0.85, 0, 1)
      c.beginPath()
      c.arc(g.line.x, g.line.y, 39, -PI / 2, TAU * a - PI / 2)
      paint(c, null, gold, 5)
    } else if (g.phase === 'idle' && !g.roundOver && (stillPressed || g.throws < 3)) {
      hint(
        c,
        w / 2,
        h - (hot ? 100 : 52) - bottom,
        stillPressed ? '松开，再按住下钩！' : '按住再钓一竿！',
        18,
      )
    }
    if (hot) comic(c, '全网热搜  ×2', w / 2, h - 46 - bottom, 26, gold)
  }
  scrim(h = 0) {
    const { c, w } = this
    c.fillStyle = '#071336a8'
    c.fillRect(0, 0, w, h || this.h)
    this.buttons = []
  }
  modal({ t, overlay, seen, best, touch }) {
    const { c, w, h } = this,
      how = overlay === 'how'
    this.scrim()
    const x = w / 2,
      y = h / 2
    if (overlay === 'album') {
      box(c, x - 204, y - 275, 408, 560, 34, ink, ink, 5)
      box(c, x - 204, y - 281, 408, 560, 34, cream, ink, 5)
      this.circle('close', x + 183, y - 262)
      txt(c, '人类图鉴', x, y - 234, 32, ink)
      txt(
        c,
        '已收录  ' + seen.filter(Boolean).length + ' / 8     ·     最高分  ' + best,
        x,
        y - 196,
        18,
        '#42648c',
      )
      for (let k = 0; k < 8; k++) {
        const a = x + (k % 2 ? 95 : -95),
          b = y - 120 + (k >> 1) * 104,
          count = seen[k]
        box(c, a - 89, b - 47, 178, 94, 17, count ? '#b2effa' : '#d9e7e5', '#466184', 2)
        c.save()
        if (!count) c.globalAlpha = 0.33
        human(c, k, a - 36, b - 8, 0.455, 1, -0.18, t + k, false, true)
        c.restore()
        txt(c, count ? types[k][0] : '???', a + 39, b - 14, 18, ink)
        if (count) txt(c, '× ' + count, a + 39, b + 11, 16, '#335479')
        else txt(c, '未上钩', a + 39, b + 11, 15, '#456182')
        if (count) txt(c, types[k][5], a, b + 32, 13, ink, null, 0, 'center', 166)
      }
      return
    }
    const hh = how ? 512 : 342
    box(c, x - 201, y - hh / 2 + 9, 402, hh, 35, ink, ink, 5)
    box(c, x - 201, y - hh / 2, 402, hh, 35, cream, ink, 5)
    this.circle('close', x + 181, y - hh / 2 + 12)
    if (how) {
      txt(c, '鱼类垂钓指南', x, y - 203, 32, ink)
      for (const [i, a, b] of [
        [0, '按住下钩，左右拖动', '靠近人类，他们就会主动咬钩。'],
        [1, '松手收线，连钓赚更多', '一串越长越值钱，老板额外加 50 分。'],
        [2, '当心断网河豚', '下沉时撞上它，这一钩就白忙了。'],
        [3, '钓满 10 人，冲上热搜', '5 秒内吸力增强、无敌、得分翻倍。'],
      ]) {
        const yy = y - 133 + 76 * i
        if (i === 0) phone(c, x - 141, yy, 0.52, 0.15, t)
        if (i === 1) human(c, boss, x - 140, yy, 0.39, 1, -0.2, t)
        if (i === 2) puffer(c, x - 141, yy, 0.63, t)
        if (i === 3) heart(c, x - 141, yy, 1.55, coral, ink, -0.18)
        txt(c, a, x - 90, yy - 10, 21, ink, null, 0, 'left', 269)
        txt(c, b, x - 90, yy + 16, 15, '#365477', null, 0, 'left', 268)
      }
      this.button('close', '我懂了', x, y + 192, 231, 56, t)
    } else {
      comic(c, '中场摸鱼', x, y - 110, 38, gold)
      txt(
        c,
        touch ? '按住下钩   左右拖动   松手收线' : '空格下钩   ← → 移动   P 暂停',
        x,
        y - 50,
        18,
        ink,
      )
      this.button('go', '继续钓人', x, y + 18, 253, 60, t)
      this.button('return', '返回首页', x, y + 105, 210, 46, t, 'cream')
    }
  }
  reveal({ g, t, fx, lite }) {
    const { c, w, h } = this,
      age = fx.reveal,
      show = age > 0.78,
      x = w / 2,
      y = h / 2
    this.buttons = []
    if (show) this.add('skip', x, y, w, h)
    c.save()
    c.globalAlpha = lite ? 1 : clamp(age * 6, 0, 1)
    const bg = grad(
      c,
      0,
      0,
      0,
      h,
      ...(show ? ['#ff8e20', '#ff4b47', '#c31a68'] : ['#107bb7', '#14285c', '#131242']),
    )
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    tr(c, x, y, age * 0.3)
    for (let i = 0; i < 24; i++) {
      c.rotate(PI / 12)
      let r = Math.hypot(w, h)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-r * 0.084, -r)
      c.lineTo(r * 0.084, -r)
      c.closePath()
      paint(c, '#fffb8c38', null)
    }
    c.restore()
    let s = lite
      ? 1
      : show
        ? 1 + 0.28 * Math.exp(-8 * (age - 0.78)) * sin((age - 0.78) * 16)
        : 1 - Math.pow(1 - clamp(age / 0.34, 0, 1), 3)
    tr(c, x, y, 0, min(w / 460, h / 830) * s)
    glow(c, 0, 0, 362, show ? '#ffed6c' : '#00ffef9c')
    for (let i = 0; i < 8; i++) {
      const d = i % 2 ? -1 : 1,
        dy = (i >> 1) * 160 - 242
      human(
        c,
        i,
        -d * (196 + sin(i + t * 5) * 14),
        dy,
        0.84,
        d,
        d * Math.atan2(-dy, 245),
        t + i,
        show,
        true,
      )
    }
    tr(c, 0, 0, -0.06 + sin(age * 5) * 0.022, 1)
    box(c, -135, -238, 270, 489, 42, '#47427d', ink, 9)
    box(c, -126, -231, 252, 463, 36, grad(c, 0, -235, 0, 203, '#402758', '#111531', '#111436'), ink, 8)
    box(c, -51, -220, 102, 21, 10, '#050a20', null)
    oval(c, 33, -210, 5, 5, '#25518a', null)
    txt(c, '屏幕使用时间', 0, -156, 22, '#ffd66a')
    txt(c, '00:30', 0, -105, 55, cream)
    for (let d of [-1, 1]) {
      tr(c, 46 * d, 4, 0, 1, show ? 1 : 0.84)
      oval(c, 0, 0, 46, 54, '#fff', ink, 5)
      oval(c, -12 * d, show ? 0 : 18, show ? 18 : 25, show ? 22 : 31, ink, null)
      oval(c, -12 * d + 5, show ? -8 : 5, 8, 8, '#fff', null)
      path(c, 'M-26 -59Q6 -78 29 -61', null, '#fff', 6)
      c.restore()
    }
    if (show) {
      oval(c, 0, 103, 24, 32, '#ef7270', '#fff', 4)
      oval(c, 0, 96, 21, 22, '#502342', null)
      path(c, 'M75 65Q41 110 75 113Q99 107 75 65Z', '#2de3ff', '#fff', 4)
    } else path(c, 'M-31 90Q0 117 31 90', null, '#fff', 6)
    box(c, -44, 209, 88, 5, 3, '#fff', null)
    c.restore()
    for (let i = 0; i < 11; i++)
      star(
        c,
        203 * cos((i * TAU) / 11 + t),
        263 * sin((i * TAU) / 11 + t),
        6 + sin(i + t * 7) * 5,
        gold,
        t,
        ink,
      )
    comic(c, '第 ' + (g.caught + 1) + ' 个上钩的…', 0, -303, 42, cream, 'center', 420)
    if (show) {
      tr(c, 0, 251, -0.084)
      comic(c, '是你！', 0, 0, 94, gold)
      c.restore()
      hint(c, 0, 342, '感谢你贡献的 30 秒。', 22)
    }
    c.restore()
    c.restore()
  }
  end({ g, t, best, fresh, saved, target }) {
    const { c, w, h } = this
    this.scrim()
    const x = w / 2,
      y = h / 2
    tr(c, x, y)
    report(c, g, t, best, fresh, target)
    c.restore()
    this.circle('home', x - 171, y - 292)
    this.circle('sound', x + 171, y - 292)
    this.button('again', '再钓一局', x, y + 202, 281, 66, t)
    this.button('save', saved ? '已生成战报' : '保存战报', x, y + 286, 206, 47, t, 'cream')
  }
}
function pathAlbumArrow(c, x, y) {
  line(c, [x - 3, y - 4, x + 1, y, x - 3, y + 4], ink, 2.5)
}
function pathHighlight(c, w, h) {
  const r = h / 2 - 8
  c.beginPath()
  c.arc(-w / 2 + h / 2, 0, r, PI * 1.14, PI * 1.48)
  c.lineTo(w * 0.27, -r)
  paint(c, null, '#fff993', 5)
}
function report(c, g, t, best, fresh, target = 0) {
  const [title] = rank(g)
  box(c, -201, -227, 402, 361, 32, ink, ink, 5)
  box(c, -201, -235, 402, 361, 32, cream, ink, 5)
  box(c, -189, -223, 378, 251, 25, grad(c, 0, -222, 0, -14, '#fff3aa', '#fffadf'), null)
  tr(c, -71, -221, -0.06, 0.65)
  drawAngler(c, t, { catch: 1 })
  c.restore()
  tr(c, 0, -205, -0.045)
  box(c, -147, -33, 294, 66, 17, coral, ink, 4.5)
  comic(c, title, 0, -1, 34, '#fff')
  c.restore()
  for (let d of [-1, 1]) star(c, d * 165, -197, 15, gold, 0.3, ink)
  txt(
    c,
    target
      ? g.total > target
        ? '挑战成功！超过好友 ' + (g.total - target) + ' 分'
        : '好友挑战  ·  目标超过 ' + target + ' 分'
      : '本局得分',
    0,
    -140,
    18,
    ink,
  )
  comic(c, g.total, 0, -92, 62, '#ffda30')
  cup(c, -91, -43, 0.59)
  txt(c, (fresh ? '新纪录！  ' : '最高分  ') + best, 13, -43, 18, ink)
  for (let [i, a, b] of [
    [-1, '上钩人数', g.caught + ' 人'],
    [0, '单钩最多', g.max + ' 人'],
    [1, '被断网', g.losses + ' 次'],
  ]) {
    txt(c, a, i * 122, -4, 15, '#415b6d')
    txt(c, b, i * 122, 23, 23, ink)
  }
  line(c, [-165, 47, 165, 47], '#d8cb9e', 2)
  txt(c, summary(g), 0, 69, 16, ink, null, 0, 'center', 357)
  txt(c, '第 ' + (g.caught + 1) + ' 个上钩的，是你。', 0, 99, 21, '#e53142', null, 0, 'center', 355)
}
export function makePoster(g, best, fresh) {
  const c = offscreen(540, 960, 2),
    s = new Sea()
  s.draw(c, 540, 960, 280, 1, true, 2, false)
  title(c, 263, 113, 0.97, 0, false)
  tr(c, 270, 549, 0, 1.16)
  report(c, g, 1.6, best, fresh)
  c.restore()
  human(c, 0, 111, 811, 0.97, 1, -0.29, 0.2, true, true)
  human(c, 1, 430, 810, 0.98, -1, 0.29, 0.4, true, true)
  // A score in the URL is a friendly local challenge, never a server record.
  const qr = qrcode(0, 'M')
  qr.addData('https://tangyihang-jiayou.github.io/phone-bait/?beat=' + g.total)
  qr.make()
  const n = qr.getModuleCount(),
    cell = 3,
    side = (n + 9) * cell
  box(c, 270 - side / 2, 784 - side / 2, side, side, 16, '#fff', ink, 4)
  const edge = 270 - (n * cell) / 2
  c.fillStyle = ink
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++)
      if (qr.isDark(row, col))
        c.fillRect(edge + col * cell, 784 - (n * cell) / 2 + row * cell, cell, cell)
  hint(c, 270, 905, '扫码挑战我  ·  你能钓几个？', 22)
  return c.canvas
}
