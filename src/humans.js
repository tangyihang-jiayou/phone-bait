// Local origin is the face, facing right. Arms and legs have independent joints.
import { tr, ink, coral, cream, grad, path, line, oval, heart, offscreen } from './ink.js'
const { sin, cos } = Math
export const types = [
  ['打工人', '#70cffa', '#2d3860', '#ffd098', '#ff8667', '开会呢，静音看。'],
  ['熬夜党', '#ff7aa8', '#933576', '#ffcea1', '#ff8979', '再刷一条就睡。'],
  ['健身哥', '#ff6a3c', '#5d2d54', '#e78c53', '#bf5053', '组间休息两小时。'],
  ['群主', '#80e6a5', '#fcf6e7', '#ffcf9f', '#f18571', '收到请回复收到。'],
  ['外卖员', '#ffcc19', '#25335a', '#f7b574', '#e77855', '已到楼下，您在哪？'],
  ['主播', '#b592ff', '#6851bb', '#ffe0b9', '#ff9580', '家人们谁懂啊！'],
  ['老板', '#302e54', '#633c34', '#ffb879', '#ed7051', '这条转到工作群。'],
  ['程序员', '#55dae2', '#26375c', '#ffc492', '#ed7459', '我就查个报错。'],
]
export const boss = 6
const shoe = (c, k, skin) => {
  const dark = k === 2 ? '#9c3243' : '#2e3964'
  path(c, 'M2 -7Q-8 -12 -28 -7L-36 -10Q-45 -10 -43 -1Q-39 9 -21 8L1 9Z', k === 2 ? skin : dark)
  path(
    c,
    'M-31 -9L-33 -18Q-39 -30 -48 -22Q-53 -18 -47 2Q-43 8 -34 6L-31 4Z',
    k === 2 ? coral : '#fff8dc',
  )
  path(c, 'M-44 -21Q-46 -17 -40 3', null, ink, 2)
}
function hand(c, k, front) {
  const [, shirt, , skin, shade] = types[k]
  path(c, 'M-2 -8Q8 -12 35 -8L44 -12L49 3Q20 13 -1 9Z', grad(c, 0, -10, 0, 9, skin, skin, shade))
  path(c, 'M-3 -10Q9 -15 19 -11L22 9Q5 15 -2 10', shirt)
  path(c, 'M17 -10L19 10', null, '#fff9', 2)
  tr(c, 40, -3, 0.08)
  if (front) {
    path(
      c,
      'M-6 -6Q-6 -12 4 -21Q12 -25 12 -19L8 -12L28 -14Q39 -13 35 -6Q34 -3 19 -2Q28 0 25 6Q22 11 17 10Q19 18 10 18Q6 23 -2 15Q-6 12 -6 7',
      skin,
    )
    path(c, 'M18 -2L11 -2M17 10L9 9M10 18L6 15', null, ink, 2.4)
    path(c, 'M-3 10Q1 15 6 13Q11 19 16 13Q15 17 10 17Q5 23 -3 14Z', shade, null)
  } else {
    path(
      c,
      'M-4 -6L1 -22Q7 -28 11 -20L12 -12L24 -22Q34 -25 31 -15L19 -5L32 -9Q41 -8 36 1L21 6Q28 13 20 16Q5 20 -5 10',
      skin,
    )
    path(c, 'M21 6L14 6', null, ink, 2)
  }
  c.restore()
}
function torso(c, k) {
  const [, shirt] = types[k]
  path(c, 'M-63 -11Q-71 -1 -67 18L-51 24L-39 -8Z', '#334370')
  path(
    c,
    'M-63 -12Q-73 1 -60 24Q-33 41 -2 28L0 -12Q-36 -32 -63 -12Z',
    grad(c, 0, -16, 0, 33, '#fff', shirt, shirt, '#10234477'),
  )
  if (k === 0 || k === 6) {
    path(c, 'M-35 14L-31 38L-19 29L-9 34L-6 18Z', cream)
    path(c, 'M-21 28Q-38 43 -56 32L-66 36L-61 46Q-32 55 -18 32L-13 29L-16 24Z', coral, null)
    path(c, 'M-21 28Q-38 43 -56 32L-66 36L-61 46Q-32 55 -18 32L-13 29L-16 24Z', null, ink, 2)
  } else if (k === 4 || k === 2) {
    path(c, 'M-59 -13Q-68 2 -56 24L-49 26Q-61 5 -52 -16Z', cream, ink, 2)
  }
}
function face(c, k, biting) {
  const [, shirt, hair, skin, shade] = types[k]
  const fill = grad(c, 0, -44, 0, 47, '#fff0cd', skin, skin, shade)
  if (k === 1 || k === 5) {
    path(c, 'M-25 -37Q-59 -64 -81 -46Q-94 -33 -80 -18Q-83 -29 -63 -26Q-40 -21 -32 -31Z', hair)
    oval(c, -39, -33, 10, 15, shirt)
  }
  path(
    c,
    'M-40 5C-55 -41 -12 -59 19 -42Q42 -33 40 -7Q57 -2 44 11C53 41 20 54 -8 46Q-37 39 -40 5Z',
    fill,
    ink,
    4.2,
  )
  path(c, 'M-29 27Q-11 43 15 39Q30 37 43 26Q32 54 -4 44Q-28 37 -29 27Z', shade, null)
  if (k === 0 || k === 6) {
    path(
      c,
      'M-37 12C-54 8 -55 -17 -47 -26Q-58 -27 -60 -39Q-47 -34 -30 -47C-7 -67 16 -48 27 -58Q32 -52 29 -46Q39 -46 44 -56C51 -18 2 -20 -9 -26Q-24 -24 -22 9Z',
      hair,
      ink,
      4,
    )
    path(
      c,
      'M-48 -32Q-32 -34 -22 -42Q-11 -51 14 -46Q-4 -41 -8 -36L-9 -41Q-29 -29 -48 -32Z',
      '#ffffff54',
      null,
    )
    path(c, 'M-42 -11L-33 -16M-38 -4L-31 -8', null, '#ffffff4d', 3)
  } else if (k === 3) {
    path(c, 'M-39 12Q-56 7 -51 -10C-68 -21 -53 -37 -41 -33Q-30 -48 -19 -32L-27 11Z', hair)
    path(c, 'M-11 -45Q-22 -57 -6 -58Q16 -58 20 -49Q8 -52 9 -44', hair)
    path(c, 'M-8 -43Q2 -42 6 -45M-11 -39L-4 -38', null, shade, 2.4)
  } else if (k === 1 || k === 5) {
    path(
      c,
      'M-36 30Q-55 32 -62 17Q-49 17 -49 4C-62 -19 -45 -44 -26 -46Q-18 -61 1 -53C21 -55 37 -46 39 -26Q24 -25 12 -35Q15 -29 22 -26Q-8 -18 -17 -33Q-11 -13 -36 3Z',
      hair,
      ink,
      4,
    )
    path(c, 'M-39 -26Q-21 -53 4 -44Q-17 -43 -23 -31L-25 -38Z', '#ffffff5c', null)
    if (k === 1)
      path(
        c,
        'M-26 -43C-44 -72 -63 -52 -46 -36C-53 -25 -29 -25 -26 -43C-9 -63 -4 -36 -26 -43Z',
        '#ff4267',
      )
  } else {
    path(
      c,
      'M-37 12Q-55 10 -49 -25Q-45 -42 -31 -46L-37 -56L-17 -51L-15 -60L5 -53L18 -57L17 -49Q36 -48 38 -33L5 -34L-13 -26L-24 -32L-26 8Z',
      hair,
      ink,
      4,
    )
  }
  if (k === 2) {
    path(c, 'M-47 -27Q-8 -48 37 -36L39 -26Q8 -36 -44 -15Z', cream)
    path(c, 'M-45 -21Q-16 -36 35 -31', null, coral, 4)
  }
  if (k === 4) {
    path(
      c,
      'M-53 -4C-68 -66 26 -85 37 -40L54 -36Q63 -28 47 -26Q-13 -30 -40 -2Z',
      grad(c, 0, -56, 0, -6, '#fff27c', '#ffbd0e', '#ff7117'),
      ink,
      4,
    )
    path(c, 'M-44 -23Q-40 -46 -8 -49M-18 -35Q0 -42 35 -39', null, cream, 5)
    path(c, 'M-29 -22Q-5 -38 40 -34', null, ink, 3)
    path(c, 'M-26 -17Q-25 21 -9 44', null, ink, 5)
  }
  if (k === 6) {
    path(
      c,
      'M-28 -50L-42 -78L-19 -68L-11 -88L4 -69L22 -83L13 -52Z',
      grad(c, 0, -80, 0, -47, '#fff694', '#ffdc0f', '#ff8b14'),
      ink,
      4,
    )
    oval(c, -10, -63, 5, 6, coral, ink, 2)
    for (const [x, y] of [
      [-42, -78],
      [-11, -88],
      [22, -83],
    ])
      oval(c, x, y, 4, 4, '#ffed49', ink, 2.4)
  }
  oval(c, -34, 10, 13, 14, skin, ink, 3.6)
  path(c, 'M-40 11Q-39 2 -32 6Q-28 9 -34 12', null, shade, 3)
  if (k === 5 || k === 7) {
    path(c, 'M-43 -2C-48 -72 21 -71 29 -45', null, ink, 10)
    path(c, 'M-43 -2C-48 -72 21 -71 29 -45', null, shirt, 5)
    oval(c, -39, 9, 15, 20, ink)
    oval(c, -44, 7, 13, 17, shirt)
    path(c, 'M-46 12L-40 4L-46 2L-41 -4', null, cream, 3)
  }
  if (k === 1 || k === 3 || k === 5) oval(c, -36, 23, 4, 5, '#ffdf31', ink, 2)
  // Mouth, single tooth and tongue.
  path(c, 'M3 18C11 15 23 16 31 13C47 7 49 41 22 41Q6 40 3 18Z', '#4c203d')
  path(c, 'M11 34Q14 24 26 29Q31 22 39 27Q35 41 19 39Z', '#ff5964', null)
  path(c, 'M8 18L10 24Q19 26 26 21L25 16Z', cream, ink, 1.4)
  if (k === 3 || k === 6)
    path(c, 'M23 10Q12 6 2 13L-9 14Q-1 31 24 18Q38 23 46 12Q32 15 23 10Z', hair, ink, 2.4)
  oval(c, -11, 14, 10, 5, shade, null)
  for (let x = -15; x <= -7; x += 4) line(c, [x, 12, x - 2, 16], '#bd425a', 1.7)
  for (const [x, y, r] of [
    [34, -12, 16],
    [6, -10, 21],
  ]) {
    oval(c, x, y, r, r + 2, '#ffffff', ink, 3.7)
    pathEye(c, x, y, r, k, biting)
  }
  if (k === 0 || k === 7) {
    line(c, [-33, 1, -15, -6], ink, 5)
    oval(c, 6, -10, 21, 23, null, ink, 4.5)
  }
  oval(c, 32, 8, 8, 6, skin, ink, 2.6)
  if (k === 1 || k === 5) path(c, 'M-17 -16L-23 -20M-12 -25L-17 -31M-5 -30L-8 -36', null, ink, 4)
  if (k === 2 || k === 7) path(c, 'M-11 -34L17 -26M31 -29L43 -37', null, ink, 6)
  if (k === 0 || k === 7 || k === 2) {
    path(c, 'M-26 -18Q-39 -3 -29 0Q-20 1 -26 -18Z', '#70e6ff', ink, 2)
  }
}
function pathEye(c, x, y, r, k, biting) {
  tr(c, x, y, 0, r / 21)
  path(c, 'M-19 0Q-13 20 7 18Q-12 27 -19 0Z', '#bfeafa', null)
  if (biting) heart(c, 5, 1, 0.88, '#ff3158', null, -0.2)
  else {
    oval(c, 9, 1, 9, 12, ink, null)
    oval(c, 12, -5, 3.5, 3.5, cream, null)
    oval(c, 7, 8, 2.5, 2.5, '#65e2fc', null)
  }
  c.restore()
}
const sheets = new Map()
function layer(c, k, part, draw, hi) {
  const key = (k * 10 + part) * 2 + Number(hi)
  let s = sheets.get(key)
  if (!s) {
    const [x, y, w, h] = [
      [0, 0, 0, 0],
      [56, 31, 64, 52],
      [10, 34, 92, 60],
      [80, 35, 100, 92],
      [94, 97, 155, 156],
      [94, 97, 155, 156],
      [10, 34, 92, 60],
    ][part]
    const t = offscreen(w, h, hi ? 3 : 1.65)
    t.translate(x, y)
    draw(t)
    s = [t.canvas, -x, -y, w, h]
    sheets.set(key, s)
  }
  c.drawImage(...s)
}
export function human(c, k, x, y, s, dir, angle, t, excited = false, hi = false) {
  const beat = t * (excited ? 15 : 8),
    flap = sin(beat)
  tr(c, x, y, angle, s * dir, s)
  for (let j = 0; j < 2; j++) {
    tr(c, -57, 4 + j * 9, 0.06 + (j ? 1 : -1) * (0.45 + flap * 0.34), 1, j ? -1 : 1)
    layer(c, k, 1, (o) => shoe(o, k, types[k][3]), hi)
    c.restore()
  }
  tr(c, -45, -2, -2.36 + 0.27 * cos(beat), 1, 0.92)
  layer(c, k, 2, (o) => hand(o, k, false), hi)
  c.restore()
  layer(c, k, 3, (o) => torso(o, k), hi)
  tr(c, 0, 0, 0.04 * flap, 1 + 0.018 * flap, 1 - 0.025 * flap)
  layer(c, k, excited ? 5 : 4, (o) => face(o, k, excited), hi)
  c.restore()
  tr(c, -22, 36, 0.31 + 0.15 * cos(beat), 1.08)
  layer(c, k, 6, (o) => hand(o, k, true), hi)
  c.restore()
  c.restore()
}
