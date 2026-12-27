// A single mix for gameplay, headphones and offline captures.
const floor = 0.0001

export class AudioEngine {
  constructor(context) {
    this.ctx = context
    this.mode = 'off'
    this.muted = false
    this.last = Object.create(null)
  }

  // Create the graph synchronously inside the first pointer/key event.
  unlock() {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!this.ctx && !Audio) return
      const ctx = (this.ctx ||= new Audio({ latencyHint: 'interactive' }))
      if (ctx.state !== 'running' && !ctx.startRendering) ctx.resume().catch(() => {})
      if (this.master) return

      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.knee.value = 5
      limiter.ratio.value = 6
      limiter.attack.value = 0.003
      limiter.release.value = 0.11
      limiter.connect(ctx.destination)
      this.master = ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 1.1
      this.master.connect(limiter)

      this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.8), ctx.sampleRate)
      const channel = this.noise.getChannelData(0)
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1

      // Prime iOS output while the gesture is active.
      const prime = ctx.createBufferSource()
      prime.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
      prime.connect(this.master)
      prime.start()
    } catch {
      // Web Audio is optional in restricted webviews.
    }
  }

  setMuted(value) {
    this.muted = Boolean(value)
    this.master?.gain.setTargetAtTime(this.muted ? 0 : 1.1, this.ctx.currentTime, 0.01)
  }

  music(mode) {
    this.mode = mode
  }

  // Short pressure envelopes and continuously sliding resonances, so repeated
  // catches sound like different sized bubbles rather than repeated samples.
  play(name, n = 1) {
    if (!this.master || this.muted) return
    const ctx = this.ctx
    const now = ctx.currentTime
    if (now - this.last[name] < (name === 'hook' ? 0.022 : 0.05)) return
    this.last[name] = now
    const count = Math.min(12, Math.max(1, n))
    const hot = this.mode === 'fever'
    const pitch = (1 + (count - 1) * 0.092) * (hot ? 1.18 : 1)
    // Alternate successive catches across the stereo field. Keep centre
    // transients for the line, the lure and the countdown on mono phones.
    let output = this.master
    if (name === 'hook' && ctx.createStereoPanner) {
      output = ctx.createStereoPanner()
      output.pan.value = (count % 2 ? -1 : 1) * Math.min(0.54, count * 0.09)
      output.connect(this.master)
    }

    const envelope = (node, from, dur, amp, attack) => {
      const ampNode = ctx.createGain()
      ampNode.gain.setValueAtTime(0, from)
      ampNode.gain.linearRampToValueAtTime(amp, from + attack)
      ampNode.gain.exponentialRampToValueAtTime(floor, from + dur)
      node.connect(ampNode).connect(output)
    }
    const sweep = (delay, from, to, duration, amp, type = 'sine', attack = 0.004) => {
      const t = now + delay
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.setValueAtTime(from, t)
      osc.frequency.exponentialRampToValueAtTime(to, t + duration * 0.72)
      envelope(osc, t, duration, amp, attack)
      osc.start(t)
      osc.stop(t + duration)
    }
    const hiss = (delay, from, to, dur, amp, q = 1.2) => {
      const t = now + delay
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = q
      filter.frequency.setValueAtTime(from, t)
      filter.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8)
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      source.connect(filter)
      envelope(filter, t, dur, amp, Math.min(0.03, dur * 0.1))
      source.start(t)
      source.stop(t + dur)
    }
    const pop = (delay, hz, amp, duration = 0.125) => {
      sweep(delay, hz, hz * 2.75, duration, amp, 'sine', 0.009)
      sweep(delay, hz * 0.53, hz * 0.31, 0.065, amp * 0.64, 'triangle')
    }

    switch (name) {
      case 'click':
        pop(0, 725, 0.15, 0.074)
        break
      case 'start':
        hiss(0, 660, 3600, 0.26, 0.22)
        pop(0, 230, 0.22, 0.16)
        pop(0.092, 420, 0.19, 0.19)
        sweep(0.155, 720, 1480, 0.32, 0.11, 'triangle', 0.035)
        break
      case 'cast':
        hiss(0, 3970, 520, 0.31, 0.32)
        sweep(0, 870, 144, 0.27, 0.105, 'triangle', 0.018)
        // A thumb taps the spool, then line ticks whizz past the guide.
        sweep(0, 180, 54, 0.091, 0.14)
        for (let i = 1; i < 5; i++) hiss(i * 0.033, 4600, 900, 0.035, 0.095)
        break
      case 'hook':
        pop(0, 314 * pitch + Math.random() * 21, 0.28, 0.158)
        sweep(0.013, 1090 * pitch, 1180 * pitch, 0.21, 0.078)
        hiss(0, 3450, 1200, 0.054, 0.16)
        if (hot) {
          hiss(0.07, 450, 3200, 0.16, 0.22)
          pop(0.06, 520 * pitch, 0.07, 0.089)
        }
        break
      case 'reel':
        hiss(0, 550, 4000, 0.42, 0.23)
        for (let i = 0; i < 9; i++) {
          sweep(i * 0.027, 520 + i * 86, 270 + i * 35, 0.048, 0.09, 'triangle')
        }
        break
      case 'cash':
        sweep(0, 254, 75, 0.23, 0.24, 'triangle')
        for (let i = 0; i < Math.min(6, count); i++) {
          const hz = 890 * pitch + Math.random() * 180
          sweep(i * 0.045, hz, hz * 1.03, 0.24, 0.1)
          sweep(i * 0.045, hz * 2.24, hz * 2.09, 0.113, 0.042)
        }
        pop(0.048, 290 * pitch, 0.23)
        // The boat rocks back down into the water with a bigger haul.
        if (count >= 4) {
          sweep(0.12, 154, 62, 0.36, 0.31)
          hiss(0.17, 510, 2410, 0.41, 0.25)
        }
        break
      case 'miss':
        sweep(0, 425, 159, 0.24, 0.17, 'triangle')
        sweep(0.121, 263, 77, 0.31, 0.11, 'triangle')
        break
      case 'warning':
        // A vibrating phone buzz and a short double chirp.
        for (const t of [0, 0.155]) {
          sweep(t, 137, 166, 0.143, 0.095, 'sawtooth', 0.016)
          sweep(t + 0.035, 1060, 692, 0.126, 0.11, 'triangle')
        }
        break
      case 'bomb':
        hiss(0, 2800, 88, 0.68, 0.59, 0.6)
        sweep(0, 240, 41, 0.53, 0.35)
        sweep(0.04, 390, 61, 0.43, 0.095, 'sawtooth')
        // A failing connection breaks into ragged bursts.
        for (let i = 0; i < 5; i++) {
          const hz = 270 + Math.random() * 620
          sweep(0.18 + 0.052 * i, hz, hz * 0.9, 0.041, 0.042, 'square')
        }
        break
      case 'rare':
        // A boss-sized catch bends the line, with a nasal rubber squeak.
        sweep(0, 116, 390, 0.23, 0.23, 'triangle', 0.012)
        sweep(0.124, 495, 322, 0.346, 0.154, 'triangle', 0.02)
        sweep(0.138, 977, 310, 0.365, 0.067)
        break
      case 'fever':
        hiss(0, 512, 4500, 0.43, 0.22)
        sweep(0, 340, 1188, 0.47, 0.14, 'triangle', 0.067)
        for (let i = 0; i < 9; i++) {
          pop(i * 0.036, 250 + Math.random() * 700, 0.105)
        }
        sweep(0.18, 290, 75, 0.6, 0.22)
        break
      case 'splash':
        hiss(0, 680, 3410, 0.32, 0.37, 0.6)
        hiss(0.079, 2830, 330, 0.5, 0.135, 0.8)
        sweep(0, 174, 64, 0.16, 0.138)
        for (let i = 0; i < 7; i++) {
          pop(i * 0.035, 164 + Math.random() * 553, 0.08)
        }
        break
      case 'tick':
        sweep(0, 1060, 790, 0.12, 0.13)
        sweep(0.047, 1650, 1200, 0.096, 0.07)
        break
      case 'end':
        sweep(0, 1210, 109, 0.52, 0.19, 'triangle', 0.035)
        hiss(0.12, 3100, 330, 0.37, 0.28)
        pop(0.41, 187, 0.26, 0.25)
        pop(0.62, 561, 0.15, 0.17)
        hiss(0.59, 3880, 320, 0.15, 0.2)
        sweep(0.71, 538, 99, 0.12, 0.14, 'triangle')
        break
    }
  }
}
