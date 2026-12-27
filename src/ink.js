export const ink = '#102344',
  cream = '#fffbe4',
  coral = '#ff424a',
  gold = '#ffde38'
export const PI = Math.PI,
  TAU = 2 * PI
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const mix = (a, b, t) => a + (b - a) * t
export function rng(s) {
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 4294967296
  }
}
export function tr(c, x, y, a = 0, s = 1, sy = s) {
  c.save()
  c.translate(x, y)
  if (a) c.rotate(a)
  c.scale(s, sy)
}
export function paint(c, fill, stroke = ink, w = 3) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke && w) {
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke()
  }
}
const cache = new Map()
export function path(c, d, fill, stroke = ink, w = 3) {
  let p = cache.get(d)
  if (!p) {
    p = new Path2D(d)
    if (cache.size < 1500) cache.set(d, p)
  }
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke && w) {
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke(p)
  }
}
export function oval(c, x, y, w, h, fill, stroke = ink, lw = 3, a = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, a, 0, TAU)
  paint(c, fill, stroke, lw)
}
export function box(c, x, y, w, h, r, fill, stroke = ink, lw = 3) {
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, w, h, r)
  else {
    r = Math.min(w / 2, h / 2, r)
    c.moveTo(x + r, y)
    c.arcTo(x + w, y, x + w, y + h, r)
    c.arcTo(x + w, y + h, x, y + h, r)
    c.arcTo(x, y + h, x, y, r)
    c.arcTo(x, y, x + w, y, r)
    c.closePath()
  }
  paint(c, fill, stroke, lw)
}
export function line(c, xy, stroke = ink, w = 3) {
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  paint(c, null, stroke, w)
}
export function grad(c, x, y, x2, y2, ...colors) {
  const g = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((v, i) =>
    Array.isArray(v) ? g.addColorStop(...v) : g.addColorStop(i / (colors.length - 1), v),
  )
  return g
}
export function glow(c, x, y, r, color, fade = '#fff0') {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, fade)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function heart(c, x, y, s = 1, fill = coral, stroke = ink, rot = 0) {
  tr(c, x, y, rot, s)
  path(c, 'M0 15C-31 -5 -9 -23 0 -10C9 -23 31 -5 0 15Z', fill, stroke, 2.7)
  c.restore()
}
export function star(c, x, y, s, fill = '#fff', a = 0, stroke = null) {
  tr(c, x, y, a, s / 10)
  path(c, 'M0 -13Q2 -1 10 0Q2 1 0 13Q-2 1 -10 0Q-2 -1 0 -13Z', fill, stroke, 1.6)
  c.restore()
}
export function burst(c, x, y, r, n, fill, stroke = ink, w = 3, q = 0.8) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    let a = (i * PI) / n,
      b = i % 2 ? r * q : r
    c.lineTo(x + b * Math.cos(a), y + b * Math.sin(a))
  }
  c.closePath()
  paint(c, fill, stroke, w)
}
export function font(c, size) {
  c.font = '900 ' + size + 'px Bait, "PingFang SC", "Microsoft YaHei", system-ui,sans-serif'
}
export function txt(
  c,
  v,
  x,
  y,
  size,
  color = '#fff',
  stroke = ink,
  lw = 0,
  align = 'center',
  max = 9999,
) {
  font(c, size)
  c.textBaseline = 'middle'
  c.textAlign = align
  y -= size * 0.035
  if (lw > 0 && stroke) {
    c.lineWidth = lw
    c.strokeStyle = stroke
    c.strokeText(v, x, y, max)
  }
  if (color) {
    c.fillStyle = color
    c.fillText(v, x, y, max)
  }
}
export function wifi(c, x, y, s, color = ink, slash = false) {
  tr(c, x, y, 0, s)
  path(c, 'M-17 -5Q0 -20 17 -5M-11 2Q0 -8 11 2M-5 9Q0 4 5 9', null, color, 4.5)
  oval(c, 0, 14, 2.5, 2.5, color, null)
  if (slash) line(c, [-15, -15, 15, 15], color, 4.5)
  c.restore()
}
export const offscreen = (w, h, ratio = 1) => {
  const el = document.createElement('canvas')
  el.width = Math.ceil(w * ratio)
  el.height = Math.ceil(h * ratio)
  const c = el.getContext('2d')
  c.scale(ratio, ratio)
  c.lineCap = c.lineJoin = 'round'
  return c
}
