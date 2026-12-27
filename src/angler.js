// All paths use boat-local coordinates; the waterline is y = 0.
const ink = '#122342'
const tau = Math.PI * 2
const paths = new Map()
function path(d) {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}

function paint(c, p, fill, width, stroke) {
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (width) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke(p)
  }
}
function shape(c, d, fill, width = 0, stroke = ink) {
  paint(c, path(d), fill, width, stroke)
}
function line(c, d, width, color = ink) {
  shape(c, d, null, width, color)
}
function oval(c, x, y, rx, ry, fill, width = 0, stroke = ink, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, tau)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (width) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
function gradient(c, x1, y1, x2, y2, ...colors) {
  const grad = c.createLinearGradient(x1, y1, x2, y2)
  colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color))
  return grad
}
function spark(c, x, y, size, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 10, size / 10)
  shape(c, 'M0 -12 Q1 -2 9 0 Q1 2 0 12 Q-1 2 -9 0 Q-1 -2 0 -12Z', '#fff783', 1.6)
  c.restore()
}

function tail(c, t, pull, joy) {
  c.save()
  c.translate(29, -78)
  c.rotate(Math.sin(t * 5) * 0.12 + Math.sin(t * 15) * (0.14 * pull + 0.22 * joy))
  c.scale(0.97 + 0.06 * Math.cos(t * 5), 1 + 0.1 * Math.sin(t * 7))
  shape(
    c,
    'M7 -10 C-6 -15 -17 -40 -37 -34 C-41 -33 -38 -27 -36 -24 Q-43 -23 -38 -16 Q-44 -12 -36 -7 Q-35 -3 -24 -2 C-39 4 -40 9 -35 12 Q-40 19 -33 20 C-35 24 -32 27 -25 25 Q-9 24 6 9Z',
    gradient(c, -14, -31, -8, 22, '#fff06d', '#ffb62b', '#ff7722'),
    3.8,
  )
  shape(
    c,
    'M-37 -24 C-23 -22 -19 -16 -8 -8 C-21 -18 -30 -24 -37 -24 M-38 -16 Q-23 -14 -11 -6 Q-23 -11 -38 -16 M-34 11 Q-22 5 -13 6 Q-19 5 -34 11 M-33 20 Q-17 10 -8 8 Q-18 12 -33 20',
    '#f55724',
    1.4,
    '#d65023',
  )
  line(c, 'M-31 -30 Q-24 -29 -20 -25 M-28 21 L-21 18', 2.6, '#fff5a6')
  c.restore()
}

function hat(c, t, pull, joy) {
  c.save()
  c.translate(64, -127)
  c.rotate(-0.21 + 0.045 * Math.sin(t * 3) + 0.08 * joy * Math.cos(t * 11) - 0.04 * pull)
  // Crown, navy binding and hand-stitched sun visor
  shape(
    c,
    'M-35 1 L-29 -18 C-28 -30 -17 -30 0 -28 C16 -27 27 -27 29 -17 L34 1Z',
    gradient(c, -25, -30, 15, -3, '#ffed66', '#ffd441', '#ffae11'),
    3.7,
  )
  line(c, 'M-24 -18 Q-23 -25 -12 -24 L-4 -23', 3.4, '#fff8a9')
  shape(c, 'M-32 -11 Q-3 -17 31 -9 L34 0 Q0 -7 -35 -1Z', ink)
  line(c, 'M-26 -8 Q-12 -11 -3 -10', 1.8, '#536077')
  shape(
    c,
    'M-47 5 C-43 -6 -16 -7 5 -5 C22 -4 41 0 46 5 C51 11 43 12 36 11 C8 6 -14 5 -32 11 C-41 14 -52 14 -47 5Z',
    gradient(c, 0, -6, 1, 12, '#fff269', '#ffcf28', '#ff8d08'),
    3.6,
  )
  line(c, 'M-42 6 Q-35 0 -14 0 M-10 0 L-6 0', 2.7, '#fff8c6')
  oval(c, 17, -10, 8.7, 8.7, '#fff9dc', 2.8)
  shape(c, 'M14 -10 L10 -13 L11 -7 L14 -9 Q18 -5 23 -10 Q18 -15 14 -10Z', '#f95427')
  oval(c, 19, -10, 1, 1, ink)
  c.restore()
}

function eye(c, x, y, scale, dx, blink, joy, fever) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  if (blink) {
    oval(c, 0, 0, 26, 19, gradient(c, 0, -16, 0, 16, '#ffb82c', '#ff6d17'), 3.8)
    line(c, 'M-15 5 Q-1 -6 15 5', 4.2)
    line(c, 'M-14 -7 Q-9 -12 -3 -12', 3, '#ffe466')
  } else {
    oval(c, 0, 0, 26.5, 27, gradient(c, -5, -8, 3, 33, '#fffefa', '#fffefa', '#a5dbe8'), 4)
    c.save()
    c.translate(dx, 9 - joy * 2)
    const s = 1 + joy * 0.16
    c.scale(s, s)
    oval(c, 0, 0, 12.4, 13.1, ink)
    if (fever) {
      shape(c, 'M0 -11 L3 -4 L10 -3 L5 2 L7 9 L0 6 L-7 9 L-5 2 L-10 -3 L-3 -4Z', '#ffe536')
    } else {
      oval(c, -3.3, -4.7, 4.4, 4.4, 'white')
      oval(c, 4.4, 3.6, 2.2, 2.2, '#75dfff')
    }
    c.restore()
  }
  c.restore()
}

function muzzle(c, t, joy) {
  c.save()
  c.translate(133, -77)
  c.rotate(0.18)
  c.scale(1 + 0.045 * Math.sin(t * 5), 1 + 0.08 * Math.sin(t * 5) + 0.19 * joy)
  shape(
    c,
    'M-17 -4 C-14 -9 -7 -13 4 -13 C17 -13 21 -6 14 0 C23 12 8 16 -6 12 Q-17 9 -17 -4Z',
    gradient(c, 0, -13, 0, 12, '#ffa780', '#ff7073', '#ed3f50'),
    3.3,
  )
  shape(c, 'M-15 -2 C-10 1 7 -6 14 0 Q10 1 8 2 Q-8 6 -15 -2Z', ink)
  if (joy > 0.1) {
    c.save()
    c.scale(1, joy)
    shape(c, 'M-13 -3 Q-2 -9 12 -2 C12 10 -9 12 -13 -3Z', ink)
    shape(c, 'M-7 4 Q1 0 6 5 Q0 9 -7 4Z', '#f86b82')
    c.restore()
  }
  line(c, 'M-4 -9 Q0 -10 5 -9', 2.4, '#ffe4ba')
  oval(c, 9, -7.5, 1.6, 1.5, '#ffe4ba')
  c.restore()
}

function fish(c, t, pull, joy, fever, blink, lookX) {
  const bob = Math.sin(t * 3)
  c.save()
  c.translate(82 - 5 * pull, -55 + bob * 1.7 - joy * 2)
  c.rotate(-0.08 * pull + 0.018 * bob - 0.048 * joy)
  c.scale(1 - 0.012 * bob, 1 + 0.012 * bob)
  c.translate(-82, 55)
  tail(c, t, pull, joy)
  // Dorsal crest
  shape(
    c,
    'M27 -94 C13 -101 4 -118 10 -127 Q12 -129 22 -124 Q18 -142 32 -135 Q38 -144 56 -124 L54 -103Z',
    gradient(c, 22, -124, 27, -103, '#ffdd51', '#ff721d'),
    3.5,
  )
  line(c, 'M14 -121 L26 -111 M24 -126 L30 -118', 2, '#cb411f')
  const body =
    'M22 -89 C28 -118 63 -139 101 -133 C139 -128 158 -88 135 -60 C123 -39 96 -26 63 -34 C39 -41 15 -58 22 -89Z'
  shape(c, body, gradient(c, 55, -125, 83, -39, '#ffb129', '#ff7b16', '#fe4922', '#e92134'), 3.9)
  c.save()
  c.clip(path(body))
  shape(c, 'M23 -90 C39 -119 59 -125 104 -122 L91 -138 C51 -137 18 -120 23 -90Z', '#ffda53')
  shape(c, 'M35 -107 Q40 -102 75 -111 L93 -130 L34 -119Z', '#eb551b')
  shape(
    c,
    'M27 -62 Q68 -45 104 -70 Q132 -90 151 -73 L138 -17 L44 -32Z',
    gradient(c, 105, -71, 101, -42, '#fffcda', '#ffc775'),
  )
  line(c, 'M49 -111 Q37 -105 31 -90', 4.8, '#ffd85c')
  oval(c, 30, -84, 2.4, 2.8, '#ffd85c')
  line(c, 'M43 -91 Q53 -84 43 -78 M53 -99 Q63 -93 54 -87 M33 -77 Q40 -71 34 -66', 2.9, '#e9481f')
  line(c, 'M42 -90 Q48 -84 42 -80 M52 -98 Q58 -93 53 -89 M32 -76 Q37 -71 33 -68', 2.4, '#ffc649')
  shape(c, 'M62 -83 C51 -66 69 -60 78 -64 Q56 -55 56 -72 Q56 -80 62 -83Z', '#9a2522')
  oval(c, 83, -74, 13, 7.8, '#ff3533')
  line(c, 'M75 -73 L78 -77 M82 -72 L85 -76 M89 -72 L91 -75', 2.5, '#ffae7a')
  c.restore()
  hat(c, t, pull, joy)
  if (pull > 0.5 && !fever) {
    c.save()
    c.translate(40, -90 + Math.sin(t * 9) * 3)
    c.scale(Math.min(1, (pull - 0.5) * 3), Math.min(1, (pull - 0.5) * 3))
    shape(c, 'M4 -11 C2 -6 -5 -2 -5 2 A5 5 0 1 0 5 2Z', '#8ffbff', 2.4)
    oval(c, -1, 2, 1.7, 2.4, 'white')
    c.restore()
  }
  const glance = 5 + lookX * 4.5
  eye(c, 132, -111, 0.81, glance - 2, blink, joy, fever)
  eye(c, 95, -102, 1, glance + 1, blink, joy, fever)
  muzzle(c, t, joy)
  c.restore()
}

function boat(c) {
  const hull = 'M2 -42 Q90 -31 177 -47 Q178 -14 144 0 Q87 6 29 0 Q3 -8 2 -42Z'
  shape(c, hull, gradient(c, 72, -45, 74, 4, '#fbfff2', '#ecfffc', '#7fe7ef', '#3ac1d5'), 4)
  c.save()
  c.clip(path(hull))
  shape(c, 'M-1 -31 Q85 -16 180 -38 L180 -28 Q85 -5 -1 -22Z', '#ff6b25')
  shape(c, 'M-2 -19 Q97 1 180 -25 L181 22 L-2 22Z', '#20cbcc')
  shape(c, 'M-3 -41 Q7 -46 14 -25 Q25 -2 78 6 L-4 5Z', '#153c7044')
  line(c, 'M133 -8 Q151 -12 158 -20', 2.6, '#e3fffa')
  c.restore()
  line(c, hull, 4)
  shape(
    c,
    'M3 -48 Q91 -36 176 -52 C183 -54 184 -43 178 -42 Q100 -25 1 -38 C-5 -39 -4 -48 3 -48Z',
    gradient(c, 69, -45, 69, -33, 'white', '#b4eee6', '#54c5d4'),
    3.3,
  )
  oval(c, 82, -19, 3, 3, ink)
  oval(c, 100, -19, 3, 3, ink)
  oval(c, 118, -21, 3, 3, ink)
  // Life ring
  c.save()
  c.translate(42, -23)
  oval(c, 2, 3, 19, 19, '#0b2b5740')
  oval(c, 0, 0, 14.5, 14.5, null, 13, ink)
  oval(c, 0, 0, 14.5, 14.5, null, 7.5, '#fff7e0')
  for (let i = 0; i < 4; i++) {
    c.beginPath()
    c.arc(0, 0, 14.5, -0.35, 0.35)
    c.strokeStyle = '#ff4a32'
    c.lineWidth = 7.7
    c.lineCap = 'butt'
    c.stroke()
    c.rotate(Math.PI / 2)
  }
  c.restore()
}

function tackle(c, t, pull, joy) {
  // Cubic rod tip bends progressively under the weight of the catch.
  const x = 238 - pull * 3
  const y = -112 + Math.sin(3 * t) * 2 + pull * (24 + 3 * Math.cos(15 * t)) + 2 * joy * Math.sin(21 * t)
  const ax = 141 - pull * 5,
    ay = -48 - pull * 4
  const rod = new Path2D()
  rod.moveTo(ax, ay)
  rod.bezierCurveTo(180 - pull * 5, -81 - pull * 13, 204, -118 - pull * 4, x, y)
  paint(c, rod, null, 5.5, ink)
  paint(c, rod, null, 1.4, '#50759b')
  oval(c, x, y, 4, 4, '#ffd92d', 2.6)
  c.save()
  c.translate(ax, ay)
  c.rotate(-0.69 - 0.2 * pull)
  line(c, 'M-23 0 L23 0', 12, ink)
  line(c, 'M-23 0 L23 0', 6.2, '#b46b2b')
  line(c, 'M21 0 L23 0 M-22 0 L-21 0', 6.2, '#ffd638')
  c.translate(10, 11)
  c.rotate(0.8 * Math.sin(t * 13) * pull)
  oval(c, 0, 0, 9.8, 9.8, '#ffa322', 3.1)
  oval(c, 0, 0, 5, 5, ink)
  line(c, 'M0 0 L5 6', 3, ink)
  oval(c, 6, 6, 2.5, 2.5, '#e5fbff', 1.8)
  c.restore()
  // The three lobes of the fin wrap the handle.
  c.save()
  c.translate(ax, ay)
  shape(
    c,
    'M-58 -12 C-53 -24 -37 -21 -17 -12 Q-1 -10 4 -10 C11 -10 12 -2 8 0 Q12 6 5 9 Q4 17 -9 14 C-25 11 -58 5 -58 -12Z',
    gradient(c, -15, -17, -19, 13, '#fff276', '#ffb915', '#ff7820'),
    3.4,
  )
  line(c, 'M8 0 Q-1 -3 -11 -3 M4 9 Q-1 5 -13 4', 2.2, ink)
  line(c, 'M-51 -12 Q-45 -17 -34 -13', 3, '#fff8b6')
  c.restore()
  return { x, y }
}

export function drawAngler(ctx, time, pose = {}) {
  const { pull = 0, fever = false, blink = false, lookX = 0, catch: joy = 0 } = pose
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (fever) {
    const flash = 0.76 + 0.16 * Math.sin(time * 16)
    ctx.save()
    ctx.globalAlpha *= flash
    shape(
      ctx,
      'M7 -49 L-26 -134 L22 -114 L15 -146 L72 -110 L115 -161 L116 -125 L180 -149 L156 -86 L192 -87 L154 -50Z',
      '#ffbb18',
      3,
      '#fff68e',
    )
    ctx.restore()
  }
  fish(ctx, time, pull, joy, fever, blink, lookX)
  boat(ctx)
  const tip = tackle(ctx, time, pull, joy)
  if (fever || joy > 0.6) {
    const w = Math.sin(time * 10)
    spark(ctx, 5, -119, 8 + 2 * w, 0.21)
    spark(ctx, 168, -104, 7 - 2 * w, -0.12)
    spark(ctx, 123, -143, 6 + w, 0.25)
  }
  ctx.restore()
  return tip
}
