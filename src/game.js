import { clamp, mix, rng } from './ink.js'
import { boss, types } from './humans.js'
export const ROUND = 30,
  HEAT = 10,
  BLITZ = 5,
  CAP = 12
export const clampX = (x, w) => clamp(x, 32, w - 32)
export const dialog = [
  ['老板也在刷？', '收到，马上改', '在听，在听', '我在回客户'],
  ['再看一条！', '天怎么亮了', '才凌晨四点', '明天一定早睡'],
  ['练练大拇指', '再歇十秒', '练完这条就走'],
  ['转发到家族群', '这次是真的！', '早上好朋友', '点赞有福气'],
  ['马上就到了', '等个红灯', '您的外卖到了'],
  ['家人们！', '感谢大哥！', '这谁顶得住', '最后三单！'],
  ['都在摸鱼？', '谁在带薪刷？', '我发个通知', '已读为什么不回'],
  ['能跑就行', '再修一个', '我查查资料', '本地没问题啊'],
]
export function rank(g) {
  return g.caught === 0
    ? ['人类最后的希望', '你忍住了，鱼没饭吃了。']
    : g.total >= 8200
      ? ['算法本尊', '全海的人，都在等你更新。']
      : g.total >= 5800
        ? ['赛博海王', '一条推送，炸出一片已读。']
        : g.total >= 3600
          ? ['热搜承包商', '你把早高峰钓成了空车。']
          : g.total >= 1800
            ? ['人类收割机', '本海域的工位已全部离线。']
            : g.total >= 550
              ? ['摸鱼管理员', '你在钓人，他们在摸鱼。']
              : ['流量小透明', '这届人类有点难带。']
}
export function summary(g) {
  if (!g.caught) return '你是唯一盯着屏幕的。'
  let k = g.hist.indexOf(Math.max(...g.hist))
  if (g.bosses >= 2) return '老板说在开会，被你钓到 ' + g.bosses + ' 次。'
  return '最常上钩的' + types[k][0] + '说「' + types[k][5].slice(0, -1) + '」'
}
export function points(chain, hot = false) {
  const n = chain.length
  return (10 * n + 5 * n * (n - 1) + chain.filter((p) => p.k === boss).length * 50) * (hot ? 2 : 1)
}
export class Fishery {
  constructor(w, h, water, notify = () => {}, seed = Date.now()) {
    this.notify = notify
    this.rand = rng(seed)
    this.w = w
    this.h = h
    this.water = water
    this.clock = 0
    this.remaining = ROUND
    this.phase = 'idle'
    this.line = { x: w * 0.5, y: water + 25 }
    this.tx = w * 0.5
    this.caught = 0
    this.total = 0
    this.max = 0
    this.throws = 0
    this.bosses = 0
    this.losses = 0
    this.hist = types.map(() => 0)
    this.heat = 0
    this.hot = 0
    this.people = []
    this.mines = []
    this.chain = []
    this.held = false
    this.started = false
    this.rows = 5
    this.stock(true)
  }
  get depth() {
    return this.h - this.water - 82
  }
  get size() {
    return Math.min(0.69, this.w / 742, this.depth / 695)
  }
  get hazardCount() {
    const t = this.clock,
      w = this.w
    return (
      (t > 2.6 ? 1 : 0) +
      (t > 8 ? 1 : 0) +
      (t > 16 ? 1 : 0) +
      (t > 23 || (w > 950 && t > 4) ? 1 : 0) +
      (w > 1180 && t > 13 ? 1 : 0)
    )
  }
  get attraction() {
    return this.hot > 0 ? 98 : 50
  }
  get radius() {
    return (this.hot > 0 ? 66 : 18) + this.size * 39
  }
  get roundOver() {
    return this.remaining <= 0
  }
  resize(w, h, water) {
    const fy = (y) => water + ((y - this.water) / (this.h - this.water)) * (h - water)
    for (const p of [...this.people, ...this.mines, this.line]) {
      p.x *= w / this.w
      p.y = fy(p.y)
    }
    this.tx = clampX((this.tx * w) / this.w, w)
    for (const p of this.people)
      p.speed *= (1 + Math.min(0.6, w / 2000)) / (1 + Math.min(0.6, this.w / 2000))
    for (const b of this.mines) b.v *= (w > 820 ? 1.6 : 1) / (this.w > 820 ? 1.6 : 1)
    this.w = w
    this.h = h
    this.water = water
    if (this.mines.length > this.hazardCount) this.mines.length = this.hazardCount
    this.stock(false)
  }
  stock(initial) {
    this.cols = Math.max(3, Math.round(this.w / 172))
    for (let row = 0; row < this.rows; row++) {
      const lane = this.people.filter((p) => p.row === row)
      if (!initial && lane.length !== this.cols) {
        const count = lane.length
        if (count > this.cols) {
          // Shrink crowded lanes first. Keep the rare golden character visible.
          const keep = lane
            .sort((a, b) => Number(b.k === boss) - Number(a.k === boss))
            .slice(0, this.cols)
          this.people = this.people.filter((p) => p.row !== row || keep.includes(p))
        }
        for (let i = count; i < this.cols; i++) this.spawn(row, i, true)
        this.people
          .filter((p) => p.row === row)
          .sort((a, b) => a.x - b.x)
          .forEach((p, j) => {
            p.x = ((j + (row % 2 ? 0.26 : 0.66)) * this.w) / this.cols
          })
      } else if (initial) for (let i = 0; i < this.cols; i++) this.spawn(row, i, true)
    }
  }
  lane(r) {
    return this.water + 89 + (r * (this.depth - 86)) / (this.rows - 1)
  }
  spawn(row, i, initial = false) {
    let rand = this.rand,
      dir = row % 2 ? 1 : -1
    let x = initial
      ? (this.w / this.cols) * (i + (row % 2 ? 0.18 : 0.58) + rand() * 0.23)
      : dir > 0
        ? -46
        : this.w + 46
    if (!initial) {
      const last = this.people.filter((p) => p.row === row)
      if (last.length >= this.cols) return
      for (const q of last) x = dir > 0 ? Math.min(x, q.x - 118) : Math.max(x, q.x + 118)
    }
    let k = Math.floor(rand() * 7)
    if (initial) k = (i * 3 + row * 2 + Math.floor(rand() * 2)) % 7
    if (k === 6) k = 7
    if (
      (initial && row === 4 && i === 1) ||
      (!initial && row >= 2 && rand() < 0.17 && !this.people.some((p) => p.k === boss))
    )
      k = boss
    let speed = (53 + row * 10 + rand() * 25) * (1 + Math.min(0.6, this.w / 2000))
    this.people.push({
      x,
      y: this.lane(row),
      row,
      k,
      speed,
      dir,
      phase: rand() * 6,
      scale: 0.92 + rand() * 0.12,
    })
  }
  down(x) {
    if (this.roundOver) return
    this.tx = clampX(x, this.w)
    this.held = true
    if (this.phase === 'idle') this.cast()
  }
  cast() {
    this.started = true
    this.throws++
    this.age = 0
    this.dunk = false
    this.phase = 'down'
    this.notify('cast')
  }
  up() {
    this.held = false
    if (this.phase === 'down') this.reel()
  }
  reel() {
    this.phase = 'up'
    this.doubleAtRelease = this.hot > 0
    this.notify('reel', this.chain.length)
  }
  take(p) {
    const i = this.people.indexOf(p)
    if (i === -1) return
    this.people.splice(i, 1)
    this.spawn(p.row)
    p.start = this.clock
    p.swing = 0
    this.chain.push(p)
    this.notify('hook', this.chain.length, p)
    if (p.k === boss) this.notify('rare', 1, p)
  }
  bank() {
    const n = this.chain.length,
      score = points(this.chain, this.doubleAtRelease ?? this.hot > 0)
    this.doubleAtRelease = undefined
    this.phase = 'idle'
    if (n) {
      this.caught += n
      this.total += score
      this.max = Math.max(n, this.max)
      for (const p of this.chain) {
        this.hist[p.k]++
        if (p.k === boss) this.bosses++
      }
      this.notify('cash', n, { score, haul: [...this.chain] })
      if (!this.hot) this.heat += n
      if (this.heat >= HEAT && !this.roundOver) {
        this.heat = 0
        this.hot = BLITZ
        this.notify('fever')
      }
    } else this.notify('miss')
    this.chain = []
    if (this.held && !this.roundOver) this.cast()
  }
  update(dt) {
    if (this.phase === 'done') return
    const { w, line: l, people, mines, rand } = this
    if (this.started && !this.roundOver) {
      this.clock += dt
      let old = Math.ceil(this.remaining)
      this.remaining = Math.max(0, this.remaining - dt)
      if (old !== Math.ceil(this.remaining) && old <= 6 && old > 1) this.notify('tick', old - 1)
      if (this.roundOver) this.up()
      if (this.hot > 0) {
        this.hot = Math.max(0, this.hot - dt)
        if (!this.hot) this.notify('cool')
      }
    }
    const t = this.clock
    // All swimmers remain in motion while waiting for the first gesture.
    for (const p of people) {
      p.phase += dt * 2.3
      let near = this.phase === 'down' && Math.hypot(l.x - p.x, l.y - p.y) < this.attraction + 14
      p.x += p.dir * p.speed * dt * (near ? 0.36 : 1)
      const y = this.lane(p.row) + Math.sin(p.phase) * 13
      p.y = mix(p.y, y, 1 - Math.exp(-dt * 5))
      if (near) {
        p.x = mix(p.x, l.x, 1 - Math.exp(-dt * 5))
        p.y = mix(p.y, l.y, 1 - Math.exp(-dt * 5))
      }
      if ((p.x < -125 && p.dir < 0) || (p.x > w + 125 && p.dir > 0)) {
        let edge = p.dir > 0 ? -46 : w + 46
        for (const q of people)
          if (q.row === p.row && p !== q)
            edge = p.dir > 0 ? Math.min(edge, q.x - 118) : Math.max(edge, q.x + 118)
        p.x = edge
      }
    }
    for (let i = 0; i < people.length; i++) {
      const p = people[i]
      for (let j = i + 1; j < people.length; j++) {
        const q = people[j]
        if (q.row !== p.row) continue
        const dist = (q.x - p.x) * p.dir
        if (Math.abs(dist) > 96) continue
        const behind = dist > 0 ? p : q
        behind.x -= p.dir * (96 - Math.abs(dist)) * Math.min(1, dt * 5)
      }
    }
    const target = this.hazardCount
    if (mines.length < target) {
      const i = mines.length,
        dir = i % 2 ? -1 : 1
      const row = [2.45, 1.35, 3.62, 0.62, 2.97][i]
      mines.push({
        x: dir > 0 ? -34 : w + 34,
        y: this.lane(row),
        row,
        dir,
        v: (75 + rand() * 42) * (w > 820 ? 1.6 : 1),
        safe: 0,
      })
      if (!i) this.notify('warning')
    }
    for (const b of mines) {
      b.x += dt * b.v * b.dir
      b.y = this.lane(b.row) + Math.sin(t * 2.4 + b.row) * 14
      b.safe = Math.max(0, b.safe - dt)
      if ((b.x > w + 52 && b.dir === 1) || (b.x < -52 && b.dir === -1)) b.dir *= -1
    }
    if (this.phase === 'down') {
      this.age += dt
      const oldX = l.x
      l.x += clamp((this.tx - l.x) * (1 - Math.exp(-dt * 17)), -dt * w * 2, dt * w * 2)
      for (let i = 0; i < this.chain.length; i++) {
        const p = this.chain[i]
        p.swing = clamp(((p.swing || 0) + oldX - l.x) * Math.exp(-dt * (21 - i * 1.2)), -33, 33)
      }
      l.y = Math.min(this.h - 61, l.y + dt * this.depth * (this.hot ? 0.72 : 0.54))
      if (!this.dunk && l.y > this.water + 48) {
        this.dunk = true
        this.notify('splash')
      }
      for (const b of mines) {
        if (b.safe || Math.hypot(l.x - b.x, l.y - b.y) > 43) continue
        b.safe = 1.4
        if (this.hot) {
          this.notify('pop', 1, b)
          continue
        }
        this.phase = 'oops'
        this.held = false
        this.losses++
        this.wait = 0.32
        this.notify('bomb', this.chain.length, [...this.chain])
        this.chain = []
        break
      }
      if (this.phase === 'down') {
        for (let i = people.length - 1; i >= 0; i--) {
          const p = people[i]
          if (Math.hypot(l.x - p.x, l.y - p.y) < this.radius) this.take(p)
          if (this.chain.length >= CAP) break
        }
        if (this.age >= 2.65 || this.chain.length >= CAP) this.up()
      }
    } else if (this.phase === 'up' || this.phase === 'oops') {
      if (this.phase === 'oops' && (this.wait -= dt) > 0) return
      const limit = this.water + 25
      l.y = Math.max(limit, l.y - dt * this.depth * (this.hot ? 2.4 : 1.78))
      l.x = mix(l.x, this.w / 2, 1 - Math.exp(-dt * 5))
      if (l.y === limit) {
        if (this.phase === 'up') this.bank()
        else {
          this.phase = 'idle'
          if (this.held && !this.roundOver) this.cast()
        }
      }
    } else {
      l.y = this.water + 25
      l.x = mix(l.x, w / 2, 1 - Math.exp(-dt * 7))
    }
    if (this.phase === 'idle' && this.roundOver) {
      this.phase = 'done'
      this.notify('end')
    }
  }
}
