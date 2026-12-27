// Run after npm run build. Drive the release file without a server or imported app state.
import { chromium } from 'playwright-core'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const url = process.argv[2] || pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({ channel: 'chrome', headless: true })
mkdirSync('shots', { recursive: true })
const failures = []
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text())
  })
  await page.addInitScript(() => {
    window.queue = []
    window.requestAnimationFrame = (f) => queue.push(f)
    let time = 0
    const fill = CanvasRenderingContext2D.prototype.fillText
    window.labels = []
    CanvasRenderingContext2D.prototype.fillText = function (v, ...p) {
      if (this.canvas.id === 'game') labels.push(String(v))
      return fill.call(this, v, ...p)
    }
    window.frame = (n) => {
      for (let i = 0; i < n; i++) {
        labels.length = 0
        queue.splice(0).forEach((f) => f((time += 100)))
      }
      return labels
    }
  })
  const step = async (n = 1) => page.evaluate((n) => frame(n), n)
  const expect = async (s) => {
    let list = await step()
    assert.ok(list.includes(s), s + ' not displayed. Found ' + list.join(' '))
  }
  const capture = async (name) => page.screenshot({ path: 'shots/' + name + '.png', scale: 'css' })
  const load = async () => {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 })
    await page.waitForFunction(() => !document.querySelector('#boot'), null, {
      polling: 50,
      timeout: 10000,
    })
    await expect('开始垂钓')
  }
  const touch = async (x, y) => {
    await page.touchscreen.tap(x, y)
    await step()
  }
  await load()
  await step(6)
  await capture('phone')
  await touch(71, 36)
  await expect('人类图鉴')
  await capture('album')
  await page.keyboard.press('Escape')
  await touch(300, 37)
  await expect('鱼类垂钓指南')
  await capture('help')
  await touch(195, 584)
  await expect('开始垂钓')
  await touch(349, 38)
  assert.equal(await page.evaluate(() => localStorage.getItem('pb1:mute')), 'true')
  await touch(349, 38)
  await touch(195, 727)
  await step(3)
  await capture('start')
  const cdp = await page.context().newCDPSession(page)
  const send = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  await send('touchStart', 196, 511)
  await step(6)
  await send('touchMove', 105, 528)
  await step(6)
  await capture('drag')
  await send('touchEnd')
  await step(8)
  await touch(348, 36)
  await expect('中场摸鱼')
  const frozen = await step(15)
  await capture('pause')
  assert.deepEqual(await step(10), frozen)
  await touch(195, 437)
  const cast = async (i) => {
    const x = 110 + ((i * 83) % 200)
    await send('touchStart', x, 550)
    await step(7)
    await send('touchMove', 390 - x, 545)
    await step(8)
    await send('touchEnd')
    await step(5)
  }
  for (let i = 0; i < 12; i++) {
    await cast(i)
    if (i === 3) await capture('action')
  }
  await step(60)
  await expect('是你！')
  await capture('twist')
  await step(39)
  await expect('再钓一局')
  await capture('result')
  const best = Number(await page.evaluate(() => localStorage.getItem('pb1:best')))
  assert.ok(best > 0, 'Failed to bank catches')
  const downloading = page.waitForEvent('download', { timeout: 5000 })
  await touch(195, 665)
  await (await downloading).saveAs('shots/share.png')
  const png = PNG.sync.read(readFileSync('shots/share.png'))
  const scan = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
  assert.equal(scan.data, 'https://tangyihang-jiayou.github.io/phone-bait/?beat=' + best)
  await touch(195, 592)
  await expect('30')
  await page.keyboard.down('Space')
  await step(5)
  await page.keyboard.down('ArrowRight')
  await step(5)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.up('Space')
  await step(8)
  await page.keyboard.press('p')
  await expect('中场摸鱼')
  await touch(195, 512)
  await expect('开始垂钓')
  await load()
  await expect(String(best))
  await touch(77, 37)
  await capture('collection')
  await page.keyboard.press('Escape')
  for (const [width, height] of [
    [360, 640],
    [430, 932],
    [768, 1024],
    [844, 390],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => dispatchEvent(new Event('resize')))
    await step(3)
    await capture('cover-' + width)
    if (width === 1440) {
      await page.mouse.click(720, 777)
      await page.mouse.move(625, 466)
      await page.mouse.down()
      await step(13)
      await capture('desktop')
      await page.mouse.up()
      await page.keyboard.press('p')
      await expect('中场摸鱼')
    }
  }
  assert.deepEqual(failures, [])
  console.log(
    'Passed. Web fonts, touch, drag, pause, keyboard, round, poster, restart, storage, resize and mouse. Best',
    best,
  )
} finally {
  await browser.close()
}
