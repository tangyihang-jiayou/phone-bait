import test from 'node:test'
import assert from 'node:assert/strict'
import { Fishery, points, ROUND, BLITZ, HEAT, CAP } from '../src/game.js'
import { boss } from '../src/humans.js'

function round(seed = 355) {
  const events = []
  const g = new Fishery(460, 880, 220, (id, n, data) => events.push({ id, n, data }), seed)
  return { g, events }
}
function advance(g, seconds) {
  for (let i = 0; i < Math.round(120 * seconds); i++) g.update(1 / 120)
}
test('timer starts on the first cast and holding forever cannot farm catches', () => {
  const { g, events } = round()
  advance(g, 2)
  assert.equal(g.remaining, ROUND)
  g.down(240)
  advance(g, 4)
  assert.equal(g.throws, 1)
  assert.equal(g.phase, 'idle')
  assert.ok(g.total > 0)
  assert.equal(events.filter((e) => e.id === 'cash').length, 1)
})
test('combo, boss bonus and heat stack', () => {
  const combo = [{ k: 1 }, { k: 3 }, { k: boss }]
  assert.equal(points(combo), 110)
  assert.equal(points(combo, true), 220)
  const { g } = round()
  g.heat = HEAT - 3
  g.chain = combo
  g.bank()
  assert.equal(g.hot, BLITZ)
  assert.equal(g.total, 110)
  assert.equal(g.max, 3)
  assert.equal(g.hist[boss], 1)
  g.chain = combo
  g.bank()
  assert.equal(g.total, 330)
})
test('a puffer only steals unbanked catches on the way down', () => {
  for (const situation of ['down', 'up', 'hot']) {
    const { g } = round()
    g.total = 75
    g.down(230)
    g.line.y = g.lane(2)
    g.chain = [{ k: 3 }]
    g.mines.push({ x: 230, y: g.line.y, row: 2, v: 0, dir: 1, safe: 0 })
    if (situation === 'up') g.up()
    if (situation === 'hot') g.hot = 3
    g.update(0.01)
    assert.equal(g.losses, situation === 'down' ? 1 : 0)
    assert.equal(g.total, 75)
    assert.equal(g.chain.length === 0, situation === 'down')
    if (situation === 'hot') assert.ok(g.mines[0].safe > 0)
  }
})
test('final cast banks exactly once after the buzzer', () => {
  const { g, events } = round()
  g.down(230)
  g.line.y = 720
  g.chain = [{ k: 0 }, { k: boss }]
  g.remaining = 0.001
  advance(g, 2)
  assert.equal(g.phase, 'done')
  assert.equal(g.total, 80)
  assert.equal(g.remaining, 0)
  assert.equal(events.at(-1).id, 'end')
  assert.equal(events.filter((e) => e.id === 'end').length, 1)
  g.down(45)
  advance(g, 1)
  assert.equal(g.total, 80)
})
test('resize mid-cast keeps hook depth and live targets', () => {
  const { g } = round()
  g.down(300)
  advance(g, 0.78)
  const fraction = (g.line.y - g.water) / (g.h - g.water)
  g.resize(1320, 820, 210)
  assert.ok(Math.abs((g.line.y - g.water) / (g.h - g.water) - fraction) < 1e-6)
  assert.equal(g.people.length, g.cols * g.rows)
  g.resize(460, 920, 245)
  assert.equal(g.people.length, 15)
  advance(g, 4)
  assert.equal(g.phase, 'idle')
})
test('seeded rounds keep counts, cut losses, caps and final scores consistent', () => {
  let fever = 0,
    bombs = 0
  for (let seed = 1; seed <= 16; seed++) {
    const { g, events } = round(seed)
    if (seed % 2) g.resize(1380, 820, 210)
    for (let i = 0; i < 33 * 60; i++) {
      if (g.phase === 'idle') g.down(g.w * 0.5)
      g.tx = g.w * (0.5 + 0.42 * Math.sin(g.clock * 4))
      if (g.age > 1.72) g.up()
      g.update(1 / 60)
      assert.ok(g.chain.length <= CAP)
    }
    assert.equal(g.phase, 'done')
    assert.equal(
      g.caught,
      g.hist.reduce((a, b) => a + b),
    )
    assert.equal(
      g.total,
      events.filter((e) => e.id === 'cash').reduce((a, e) => a + e.data.score, 0),
    )
    fever += events.filter((e) => e.id === 'fever').length
    bombs += g.losses
  }
  assert.ok(fever > 0 && bombs > 0)
})
test('fever multiplier is locked at release even when return takes longer', () => {
  const { g } = round()
  g.down(230)
  g.chain = [{ k: 0 }, { k: 1 }]
  g.line.y = 715
  g.hot = 0.01
  g.up()
  advance(g, 1)
  assert.equal(g.total, 60)
})
