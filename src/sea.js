import {
  offscreen,
  tr,
  TAU,
  ink,
  oval,
  line,
  paint,
  path,
  box,
  glow,
  star,
  clamp,
  rng,
  grad,
  wifi,
} from './ink.js'
const { sin, cos, min, max } = Math
function cloud(c, x, y, s) {
  tr(c, x, y, 0, s)
  path(
    c,
    'M-116 0Q-110 -19 -90 -14Q-88 -35 -66 -33Q-56 -54 -31 -47C-32 -98 55 -85 49 -40Q91 -55 91 -18Q109 -20 116 0Z',
    '#dafdff',
    null,
  )
  path(
    c,
    'M-90 -14Q-88 -35 -66 -33Q-56 -54 -31 -47C-32 -98 55 -85 49 -40Q91 -55 91 -18Q70 -30 54 -17Q29 -53 5 -31Q-21 -47 -37 -23Q-47 -32 -65 -22Q-86 -26 -90 -14Z',
    '#fff',
    null,
  )
  path(c, 'M-64 -7Q-56 -20 -44 -14Q-24 -36 -4 -14Q20 -18 24 -7Z', '#efffff', null)
  c.restore()
}
function tower(c, x, y, s) {
  tr(c, x, y, 0, s)
  path(c, 'M-20 0L0 -98L20 0M-16 -13L11 -40H-11L8 -65H-8L10 -40L-11 -40L16 -13Z', null, '#48afd5', 5)
  box(c, -16, -47, 32, 6, 2, '#fffced', null)
  oval(c, 0, -100, 6, 6, '#ff6865', '#fff', 2)
  wifi(c, 0, -119, 0.78, '#209acb')
  c.restore()
}
function skyline(c, w, y, rand) {
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -20; x < w; ) {
      let bw = 21 + rand() * 44,
        bh = (22 + rand() * 72) * (layer ? 0.78 : 1),
        a = y - bh
      const base = layer ? '#48b4d6' : '#82d9ed'
      box(c, x, a, bw, bh + 5, 4, base, null)
      if (rand() > 0.45) box(c, x + bw * 0.25, a - 10, bw * 0.45, 12, 2, base, null)
      if (rand() > 0.7) line(c, [x + bw * 0.42, a - 23, x + bw * 0.42, a], base, 2)
      box(c, x + bw * 0.55, a, bw * 0.44, bh + 5, 3, '#217eb923', null)
      for (let i = 6; i < bh - 5; i += 10)
        for (let j = 5; j < bw - 6; j += 10) {
          if (rand() > 0.4) box(c, x + j, a + i, 5, 5, 1, '#f1ffc658', null)
        }
      x += bw + rand() * 5
    }
  }
}
function plant(c, x, y, s, col, acc) {
  tr(c, x, y, 0, s)
  function branch(x, y, a, s, level) {
    tr(c, x, y, a, s)
    path(c, 'M0 0 Q-9 -24 0 -50 T1 -88', null, col, 17)
    path(c, 'M-5 -6 Q-13 -21 -4 -48 T-3 -87', null, acc, 3.5)
    if (level) {
      branch(-2, -23, -0.87, 0.74, level - 1)
      branch(1, -54, 0.67, 0.69, level - 1)
    }
    c.restore()
  }
  branch(0, 0, -0.15, 1, 2)
  c.restore()
}
function leaf(c, x, y, s, d, fill) {
  tr(c, x, y, d, s)
  path(c, 'M0 0Q-23 -38 -6 -61Q5 -77 2 -103Q31 -67 11 -35Q3 -23 0 0Z', fill, null)
  path(c, 'M0 0Q1 -30 5 -44Q11 -58 6 -76', null, '#ffffff24', 3)
  c.restore()
}
function ruins(c, w, h, y, rand) {
  let d = h - y
  for (let j = 0; j < 2; j++) {
    for (let x = -40; x < w; ) {
      let bw = 32 + rand() * 60,
        bh = (0.14 + rand() * 0.3) * d * (j ? 0.6 : 1)
      tr(c, x, h, (rand() - 0.5) * 0.26)
      let col = j ? '#113077' : '#12409277'
      box(c, 0, -bh, bw, bh + 50, 8, col, null)
      if (rand() > 0.5) {
        box(c, bw * 0.28, -bh + 5, bw * 0.45, 4, 2, '#80eeff40', null)
        for (let i = 12; i < bh - 10; i += bw / 3.2)
          for (let k = 6; k < bw - 7; k += bw / 3.2)
            box(c, k, i - bh, bw * 0.2, bw * 0.2, 3, '#91e2ff19', null)
      } else {
        box(c, bw * 0.2, -bh - 9, bw * 0.54, 9, 2, col, null)
        for (let i = 10; i < bh - 5; i += 14)
          for (let k = 6; k < bw - 6; k += 14)
            if (rand() > 0.33) box(c, k, i - bh, 5, 8, 1, '#6be1fc23', null)
      }
      c.restore()
      x += bw + rand() * 16
    }
  }
  for (let j = 0; j < 2; j++) {
    let col = j ? '#091e58' : '#183988'
    for (let x = -28; x < w + 80; x += 33 + rand() * 30) {
      const s = (0.6 + rand() * 0.95) * (0.54 + Math.abs(x / w - 0.5))
      if (!j) plant(c, x, h - 18, s * 0.95, '#15468f', '#21549c')
      if (rand() > 0.45)
        for (let i = 0; i < 5; i++) leaf(c, x, h - 6, s * (0.4 + rand()), -0.85 + 0.4 * i, col)
      oval(c, x, h + 10, 66 * s, 48 * s, col, null)
    }
  }
  for (const flip of [-1, 1]) {
    tr(c, flip > 0 ? 0 : w, h, 0, flip, 1)
    let big = clamp(w / 880, 0.72, 1.4)
    for (let i = 0; i < 12; i++)
      leaf(c, 22 + i * 7, 5, big * (0.4 + rand() * 1.2), rand() * 2 - 1, i % 2 ? '#088caa' : '#0a5ea3')
    plant(c, 48 * big, 2, big * 0.92, '#ff6277', '#ffabb0')
    plant(c, 130 * big, 15, big * 0.64, '#9764e2', '#cf95fb')
    for (let i = 0; i < 7; i++)
      oval(c, 33 * big * i, 6, 42 * big, big * (8 + rand() * 27), '#0e2053', null)
    for (let i = 0; i < 8; i++)
      leaf(
        c,
        rand() * 160 * big,
        14,
        big * (0.22 + rand() * 0.48),
        rand() * 2 - 1,
        i % 2 ? '#0b4e96' : '#117ca6',
      )
    c.restore()
  }
}
function backdrop(w, h, y, home, ratio) {
  const c = offscreen(w, h, ratio),
    rand = rng(1114)
  const sx = w * (home && w / h > 1.03 ? 0.85 : 0.81),
    sy = y * (home ? 0.55 : 0.53)
  c.fillStyle = grad(c, 0, 0, 0, y, '#35c6fc', '#8beeff', '#fffeda')
  c.fillRect(0, 0, w, y + 2)
  const sr = min(85, y * 0.22, w * 0.132)
  glow(c, sx, sy, sr * 2.6, '#fff67eaa')
  oval(c, sx, sy, sr + 8, sr + 8, '#fff5ae88', null)
  oval(c, sx, sy, sr, sr, grad(c, 0, sy - sr, 0, sy + sr, '#fff585', '#ffbe37'), '#fffad5', 4)
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14
    tr(c, sx, sy, a)
    box(c, -3, sr + 15, 6, i % 2 ? 12 : 21, 3, '#fffddc', null)
    c.restore()
  }
  cloud(c, -8, y * 0.35, 1.22)
  cloud(c, w, y * 0.29, 0.78)
  for (let i = -40; i < w + 240; i += 174) cloud(c, i, y * (0.66 + rand() * 0.18), 0.65 + rand() * 0.94)
  for (let i = 0; i < w / 130; i++) {
    let x = rand() * w,
      yy = rand() * y * 0.5
    box(c, x, yy, rand() * 80 + 20, 4, 2, '#fff9', null)
    box(c, x - 26, yy + 8, 25, 2, 1, '#fff9', null)
  }
  skyline(c, w, y - 22, rand)
  tower(c, w * 0.114, y - 21, min(0.92, y / 320))
  tower(c, w * 0.941, y - 21, min(0.68, y / 460))
  c.fillStyle = grad(c, 0, y - 32, 0, y + 15, '#80ebf9', '#2ac7e3', '#21bcd5')
  c.fillRect(0, y - 29, w, 48)
  for (let i = 0; i < w / 12; i++) {
    let x = rand() * w,
      yy = y - 27 + rand() * 24
    box(c, x, yy, rand() * 40 + 6, rand() * 2 + 1, 1, '#c7ffffaa', null)
  }
  c.fillStyle = grad(
    c,
    0,
    y,
    0,
    h,
    '#14eddb',
    [0.17, '#04c9ea'],
    [0.52, '#1685d9'],
    [0.79, '#244bb4'],
    '#202071',
  )
  c.fillRect(0, y, w, h - y)
  glow(c, w * 0.46, y + 16, min(w * 0.7, (h - y) * 0.84), '#84fff870', '#60edff00')
  for (let x = -w * 0.2; x < w * 1.4; ) {
    const wide = rand() * 80 + 8,
      tilt = -190 + (x - w / 2) * 0.21
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + wide, y)
    c.lineTo(x + tilt + wide * 1.5, h)
    c.lineTo(x + tilt, h)
    c.closePath()
    paint(c, grad(c, 0, y, 0, h, rand() > 0.5 ? '#ffffff36' : '#ffffff1a', '#ffffff00'), null)
    x += wide + rand() * 88
  }
  for (let i = 0; i < w * 0.19; i++) {
    let x = w * rand(),
      yy = y + rand() * (h - y)
    oval(c, x, yy, rand() * 2 + 0.3, rand() * 2 + 0.3, '#b7fbff48', null)
  }
  ruins(c, w, h, y, rand)
  return c.canvas
}
function fry(c, x, y, s, dir) {
  tr(c, x, y, 0, s * dir, s)
  path(c, 'M-12 0L-21 -9Q-17 0 -21 9L-12 2Q0 14 16 0Q0 -11 -12 0Z', '#06498855', null)
  oval(c, 8, -1, 1, 1, '#85f3ff77', null)
  c.restore()
}
export function bubble(c, x, y, r, alpha = 1) {
  c.save()
  c.globalAlpha *= alpha
  oval(c, x, y, r, r, '#9cffff31', '#b0ffffab', min(2, r * 0.16))
  oval(c, x - 0.28 * r, y - 0.37 * r, r * 0.32, r * 0.18, '#eaffff', null, 0, -0.6)
  if (r > 7) oval(c, x + 0.37 * r, y + 0.52 * r, r * 0.16, r * 0.08, '#eaffffab', null, 0, -0.6)
  c.restore()
}
export class Sea {
  draw(c, w, h, y, t, home, ratio, hot) {
    let k = [w, h, y, home, ratio].join(',')
    if (k !== this.k) {
      this.bg = backdrop(w, h, y, home, min(2, ratio))
      this.k = k
    }
    c.drawImage(this.bg, 0, 0, w, h)
    const rand = rng(180),
      d = h - y
    for (let i = 0; i < w / 235; i++) {
      let x = ((i * 317 + 22 + t * 15) % (w + 60)) - 30,
        yy = y * (0.28 + 0.14 * sin(i * 2.8)) + sin(t * 1.5 + i) * 6
      tr(c, x, yy, -0.1, 0.7 + 0.4 * sin(i + 1), 0.95 + 0.31 * sin(i * 8 + 4 * t))
      path(c, 'M-14 -5Q-4 -6 0 2Q6 -6 15 -4', null, '#1c5680', 3)
      c.restore()
    }
    for (let i = 0; i < w / 290; i++) {
      let dir = i % 2 ? 1 : -1,
        x = ((rand() * w + t * 21) % (w + 270)) - 130
      for (let j = 0; j < 6; j++)
        fry(
          c,
          dir > 0 ? x : w - x + dir * 0 + ((36 * j) % 71),
          y + d * (0.4 + (i % 3) * 0.115) + sin(j * 3 + t) * 6 + j * 6,
          0.48 + rand() * 0.6,
          dir,
        )
    }
    for (let i = 0; i < w / 10; i++) {
      let x = rand() * w + 11 * sin(i * 8 + t),
        f = (rand() + t * (rand() * 0.053 + 0.027)) % 1,
        yy = y + d * (1 - f)
      bubble(c, x, yy, 2 + rand() ** 3 * 10, min(0.76, f * 8, (1 - f) * 9))
    }
    for (let i = 0; i < w / 52; i++)
      star(
        c,
        (i * 221.5 + 54) % w,
        y + 15 + ((i * 259.45) % (d - 50)),
        max(0, sin(i * 18.8 + t * 2.5)) * 6,
        '#b1ffff98',
        0.24,
      )
    if (hot) {
      c.fillStyle = grad(c, 0, y, 0, h, '#fff72826', '#f7409b30', '#ff168869')
      c.fillRect(0, y, w, d)
    }
  }
}
export function surface(c, w, y, t, boat, bs, active) {
  const wave = (x) => y + sin(x * 0.036 + t * 2.6) * 4 + sin(x * 0.071 - t * 2.21) * 2
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    for (let x = -3; x < w + 10; x += 5) c.lineTo(x, wave(x) + j * 3 + sin(x * 0.11 - t * 3 + j) * j)
    paint(c, null, ['#c9fff7', '#fff', '#91fff5b2'][j], j === 0 ? 12 : j === 1 ? 6 : 3)
  }
  for (let i = 0; i < w / 19; i++) {
    let x = ((i * 219.4 + t * (i % 2 ? 11 : 14)) % (w + 80)) - 50,
      yy = wave(x)
    oval(c, x, yy + 6 + sin(i + t) * 3, 6 + 5 * sin(i + 3 * t), 3, '#f4ffff', null)
    if (i % 2) star(c, x, yy - 6, 6 + sin(i + 3 * t) * 4, '#fff')
  }
  for (let i = 0; i < 2; i++) {
    tr(c, boat + (i ? 181 : 3) * bs, y, 0, (i ? 1 : -1) * bs, bs)
    let k = 0.9 + 0.14 * sin(4 * t) + active * 0.22
    c.scale(1, k)
    path(
      c,
      'M-32 1Q-4 -5 3 -20Q9 -27 15 -23Q20 -18 9 -10Q28 -19 30 -9Q31 -3 19 -3Q44 -6 54 4Q10 9 -32 1Z',
      '#b3fffb',
      '#fff',
      3,
    )
    oval(c, 24, -27 + 4 * sin(t * 6), 3, 5, '#fff', null, 0, 0.5)
    oval(c, 40, -17 + 4 * cos(t * 6), 5, 3, '#fff', null, 0, -0.5)
    c.restore()
  }
}
