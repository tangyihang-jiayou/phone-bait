import {
  ink,
  cream,
  gold,
  coral,
  tr,
  TAU,
  heart,
  oval,
  line,
  path,
  box,
  glow,
  star,
  burst,
  txt,
  grad,
} from './ink.js'
const { sin, cos } = Math
export function phone(c, x, y, s, a, t, hot = false, home = false) {
  tr(c, x, y, a, s)
  const pulse = sin(t * 5)
  glow(c, 0, 0, 114 + pulse * 4, hot ? '#ffff11' : '#fff891ee', '#ffff9800')
  for (let i = 0; i < 10; i++) {
    tr(c, 0, 0, (i * TAU) / 10 + 0.13 * t, 1, 0.89 + 0.09 * sin(t * 6 + i))
    path(c, 'M-6 -42L0 -89L6 -42Z', hot ? '#fff85c' : '#fcffab90', null)
    c.restore()
  }
  if (home || hot) {
    for (let i = 0; i < 7; i++) {
      let a = t * 0.3 + (i * TAU) / 7
      star(c, cos(a) * 81, sin(a) * 73, 5 + 4 * sin(i + t * 4), '#fffde3', a)
    }
  }
  oval(c, 0, -46, 7, 9, cream, ink, 4)
  box(c, -29, -46, 58, 95, 11, hot ? '#ffad1b' : '#413766', ink, 5)
  box(
    c,
    -25,
    -43,
    50,
    84,
    8,
    grad(c, 0, -40, 0, 39, hot ? '#fff75c' : '#ff8e5a', '#ff3b5c', '#e61c66'),
    ink,
    3.5,
  )
  path(c, 'M-23 -26L-9 -42L4 -42L-23 -11ZM-23 -4L9 -41L15 -41L-23 4Z', '#ffffff3d', null)
  box(c, -11, -42, 22, 6, 3, ink, null)
  heart(c, 0, -1, 1.11 + pulse * 0.07, '#fff', null)
  box(c, -11, 31, 22, 3, 2, '#fff', null)
  if (home) {
    tr(c, 29, -43, 0.14, 1 + 0.045 * sin(t * 6))
    box(c, -22, -14, 44, 28, 14, coral, ink, 3.4)
    txt(c, '99+', 0, 0, 17, '#fff')
    c.restore()
  }
  c.restore()
}
export function puffer(c, x, y, s, t, weak = false) {
  tr(c, x, y, 0.09 * sin(t * 3 + x * 0.02), s * (1 + 0.046 * sin(t * 5)))
  if (weak) c.globalAlpha *= 0.35
  else glow(c, 0, 0, 63, '#fa34558c', '#ff300000')
  for (let i = 0; i < 10; i++) {
    tr(c, 0, 0, (i * TAU) / 10)
    path(c, 'M-7 -26L0 -41L7 -26Z', '#fff5d7', ink, 3)
    c.restore()
  }
  path(
    c,
    'M-25 -2Q-45 -23 -47 -5L-43 0Q-47 9 -41 11Q-31 13 -25 5ZM25 -2Q45 -23 47 -5L43 0Q47 9 41 11Q31 13 25 5Z',
    '#fa4a46',
  )
  oval(c, 0, 0, 33, 32, grad(c, 0, -32, 0, 32, '#ff9e66', '#ff363e', '#d91754'), ink, 4)
  oval(c, -13, -4, 11, 12, cream)
  oval(c, 13, -4, 11, 12, cream)
  for (let d of [-1, 1]) {
    oval(c, d * 10, -3, 4.6, 7, ink, null)
    line(c, [d * 3, -9, d * 24, -19], ink, 6)
  }
  path(c, 'M-19 13Q0 5 19 13L13 23Q0 30 -13 23Z', ink, ink, 2)
  path(c, 'M-15 14L-11 20L-5 12L0 19L6 12L12 20L15 14Q0 9 -15 14Z', cream, null)
  oval(c, 0, 5, 6, 4, '#ffbc80', ink, 2)
  c.restore()
}
export function soundIcon(c, x, y, mute) {
  tr(c, x, y)
  path(c, 'M-13 -4L-8 -4L0 -11L0 11L-8 4L-13 4Z', ink, ink, 2)
  if (mute) {
    line(c, [5, -5, 14, 5])
    line(c, [5, 5, 14, -5])
  } else path(c, 'M5 -5Q10 0 5 5M10 -9Q18 0 10 9', null, ink, 2.7)
  c.restore()
}
export function cup(c, x, y, s = 1) {
  tr(c, x, y, 0, s)
  path(c, 'M-10 -11Q-24 -12 -17 -2Q-13 3 -6 2H6Q13 3 17 -2Q24 -12 10 -11Z', gold)
  path(
    c,
    'M-11 -13H11Q11 2 3 6V10L10 11L10 15H-10V11L-3 10V6Q-11 2 -11 -13Z',
    grad(c, 0, -13, 0, 15, '#fff87e', '#ffb624', '#ff901b'),
  )
  star(c, 0, -5, 5, cream)
  c.restore()
}
export function title(c, x, y, s, t, tag = true) {
  tr(c, x, y, -0.059, s)
  const layout = [
    [-184, 0, -0.11, 83],
    [-102, -3, 0.06, 81],
    [-21, 0, -0.05, 82],
    [64, 2, 0.025, 85],
    [148, 2, -0.04, 79],
    [206, 4, 0.17, 83],
  ]
  let words = '人类上钩了!'
  for (let i = 0; i < 6; i++) {
    const [x, y, a, z] = layout[i]
    tr(c, x, y + 3 * sin(t * 3 + i * 0.8), a, z / 84)
    if (i === 5) burst(c, 1, -5, 47, 9, '#ff543d', '#fff', 9, 0.74)
    c.restore()
  }
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      const [x, y, a, z] = layout[i]
      tr(c, x, y + 2.2 * sin(t * 3 + i * 0.8), a, z / 84)
      c.transform(1, 0, -0.09, 1, 0, 0)
      if (j === 0) txt(c, words[i], 0, 6, 84, null, '#fff', 23)
      if (j === 1) txt(c, words[i], 0, 9, 84, null, ink, 16)
      if (j === 2) txt(c, words[i], 0, 1, 84, null, ink, 14)
      if (j === 3) {
        const upper = i < 2 || i === 5
        txt(c, words[i], 0, 4, 84, upper ? '#6fe3ff' : '#ff7b23', ink, 5)
        txt(
          c,
          words[i],
          0,
          -1,
          84,
          grad(
            c,
            0,
            -33,
            0,
            38,
            ...(upper ? ['#fff', '#fff', '#def9ff'] : ['#fff891', '#ffe532', '#ffb919']),
          ),
          null,
        )
      }
      c.restore()
    }
  for (const [x, y] of [
    [-228, -39],
    [-111, 48],
    [132, -40],
    [231, 28],
  ])
    star(c, x, y, 10 + 2 * sin(x + t * 5), gold, 0.12, ink)
  tr(c, -172, -59, -0.15, 0.95)
  path(c, 'M-21 0L-28 -18M-8 -4L-6 -27M6 -4L14 -20', null, ink, 7)
  path(c, 'M-21 0L-28 -18M-8 -4L-6 -27M6 -4L14 -20', null, '#ffef43', 3)
  c.restore()
  if (tag) {
    tr(c, -4, 78, 0.026)
    box(c, -156, -19, 312, 40, 20, ink, ink, 2)
    heart(c, -132, 0, 0.62, coral, null, -0.16)
    txt(c, '一部手机，能钓几个人？', 0, 0, 22, cream)
    heart(c, 131, 0, 0.62, coral, null, 0.16)
    c.restore()
  }
  c.restore()
}
