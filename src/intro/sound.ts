import type { SceneName } from './scenes'

// The sound of the openings, made on the spot with the Web Audio API: no recordings, so nothing to license or download.
type Ctx = BaseAudioContext

/** A few seconds of noise, used for wind, hiss and the tail of the reverb. */
function noise(ctx: Ctx, seconds: number, shape = (_k: number) => 1) {
  const buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    for (let n = 0; n < data.length; n++) data[n] = (Math.random() * 2 - 1) * shape(n / data.length)
  }
  return buffer
}

/** Moves a knob through [seconds, value] pairs. */
function along(knob: AudioParam, start: number, points: [number, number][], curved = false) {
  points.forEach(([at, value], n) => {
    if (!n) knob.setValueAtTime(value, start + at)
    else if (curved) knob.exponentialRampToValueAtTime(value, start + at)
    else knob.linearRampToValueAtTime(value, start + at)
  })
}

/** Schedules a whole opening into `out`, from `start` on. */
export function score(ctx: Ctx, speakers: AudioNode, name: SceneName, start: number) {
  // laptops and phones can't play the lowest notes, so the weight sits in the middle instead
  const out = ctx.createBiquadFilter()
  out.type = 'lowshelf'
  out.frequency.value = 130
  out.gain.value = -13
  out.connect(speakers)
  const hiss = noise(ctx, 3)
  const hall = ctx.createConvolver()
  hall.buffer = noise(ctx, 3.2, (k) => (1 - k) ** 3.2)
  const wet = ctx.createGain()
  wet.gain.value = 0.9
  hall.connect(wet).connect(out)

  // where a sound goes: some dry, some into the hall, and how far to the left or right
  const to = (dry: number, room: number, pan = 0) => {
    const spot = ctx.createStereoPanner()
    spot.pan.value = pan
    for (const [amount, next] of [[dry, out], [room, hall]] as const) {
      const gain = ctx.createGain()
      gain.gain.value = amount
      spot.connect(gain).connect(next)
    }
    return spot
  }
  const wind = (kind: BiquadFilterType, q: number, pitch: [number, number][], level: [number, number][], spot: StereoPannerNode, pan?: [number, number][]) => {
    const source = ctx.createBufferSource()
    source.buffer = hiss
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = kind
    filter.Q.value = q
    const gain = ctx.createGain()
    along(filter.frequency, start, pitch, true)
    along(gain.gain, start, level)
    if (pan) along(spot.pan, start, pan)
    source.connect(filter).connect(gain).connect(spot)
    source.start(start + level[0][0], Math.random() * 2)
    source.stop(start + level[level.length - 1][0] + 0.05)
  }
  const tone = (wave: OscillatorType, pitch: [number, number][], level: [number, number][], spot: AudioNode, detune = 0) => {
    const source = ctx.createOscillator()
    source.type = wave
    source.detune.value = detune
    const gain = ctx.createGain()
    along(source.frequency, start, pitch, true)
    along(gain.gain, start, level)
    source.connect(gain).connect(spot)
    source.start(start + level[0][0])
    source.stop(start + level[level.length - 1][0] + 0.05)
  }
  // a warm chord: two slightly detuned saws a note, behind a filter that opens up
  const pad = (notes: number[], level: [number, number][], open: [number, number][]) => {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.6
    along(filter.frequency, start, open, true)
    filter.connect(to(0.5, 0.9))
    for (const note of notes) for (const detune of [-7, 6]) tone('sawtooth', [[level[0][0], note]], level.map(([at, value]) => [at, value / notes.length]), filter, detune)
  }
  // a small glass bell
  const bell = (at: number, note: number, loud: number, pan: number) => {
    const spot = to(0.5, 1, pan)
    for (const [ratio, part, length] of [[1, 1, 1.5], [2.76, 0.34, 0.7], [5.4, 0.12, 0.3]]) tone('sine', [[at, note * ratio]], [[at, 0], [at + 0.006, loud * part], [at + length * 0.3, loud * part * 0.3], [at + length, 0]], spot)
  }
  // something heavy sliding home: a low knock with a little click on top
  const dock = (at: number, loud: number, pan: number) => {
    tone('sine', [[at, 118], [at + 0.22, 44]], [[at, 0], [at + 0.008, loud], [at + 0.3, 0]], to(1, 0.25, pan * 0.4))
    wind('bandpass', 1.2, [[at, 2600], [at + 0.06, 1400]], [[at, 0], [at + 0.003, loud * 0.5], [at + 0.06, 0]], to(0.8, 0.5, pan))
  }

  if (name === 'tunnel') {
    // the weight of the train, and the air it pushes, slowing down at the end
    tone('sine', [[0, 44], [2.7, 52], [4.3, 34]], [[0, 0], [0.5, 0.34], [2.9, 0.34], [4.5, 0]], to(1, 0))
    wind('lowpass', 0.7, [[0, 130], [1.2, 420], [2.8, 460], [4.4, 120]], [[0, 0], [0.5, 0.5], [2.9, 0.5], [4.5, 0]], to(0.8, 0.2))
    wind('bandpass', 0.8, [[0, 500], [1.4, 1700], [2.9, 1900], [4.5, 400]], [[0, 0], [0.7, 0.2], [2.9, 0.24], [4.6, 0]], to(0.8, 0.5))
    // lamps going by, left and right in turn, further apart as it slows
    for (let n = 0, at = 0.3; at < 3.8; n++) {
      const side = n % 2 ? 0.85 : -0.85
      wind('bandpass', 2.4, [[at, 2400], [at + 0.17, 620]], [[at, 0], [at + 0.05, 0.34], [at + 0.19, 0]], to(0.9, 0.3), [[at, side * 0.2], [at + 0.18, side]])
      at += at < 2.7 ? 0.191 : 0.191 + (at - 2.7) * 0.28
    }
    // joints in the rails
    for (const beat of [0.5, 1.1, 1.7, 2.3, 2.95]) for (const second of [0, 0.11]) tone('triangle', [[beat + second, 150], [beat + second + 0.06, 70]], [[beat + second, 0], [beat + second + 0.004, 0.16], [beat + second + 0.08, 0]], to(0.9, 0.35))
    // the page's pieces arriving: strip, photo, the two panels
    dock(1.15, 0.28, -0.8)
    dock(2.0, 0.36, -0.4)
    dock(2.4, 0.4, -0.5)
    dock(2.7, 0.4, 0.6)
    bell(3.05, 987.8, 0.05, 0.3)
    bell(3.2, 1480, 0.04, 0.5)
    // out into the light
    wind('highpass', 0.5, [[2.5, 5200], [3.7, 2200], [5.6, 4200]], [[2.5, 0], [3.68, 0.13], [3.9, 0.07], [5.6, 0]], to(0.5, 0.9))
    pad([146.8, 220, 277.2, 329.6, 493.9], [[2.3, 0], [3.7, 0.3], [4.6, 0.2], [6.6, 0]], [[2.3, 220], [3.7, 2100], [6.6, 300]])
    tone('sine', [[3.68, 73.4]], [[3.66, 0], [3.72, 0.3], [5.6, 0]], to(1, 0.2))
  } else {
    // thin air, and the camera swinging round through it
    pad([174.6, 261.6, 329.6, 392], [[0, 0], [1.2, 0.2], [3.3, 0.24], [3.6, 0.1], [4, 0]], [[0, 260], [2.2, 900], [3.45, 2300], [4, 400]])
    wind('bandpass', 1.1, [[0, 320], [1.7, 1250], [3.4, 380]], [[0, 0], [1.5, 0.2], [2.6, 0.13], [3.5, 0]], to(0.8, 0.7), [[0, -0.8], [3.4, 0.7]])
    wind('highpass', 0.5, [[0, 6000]], [[0, 0], [1, 0.016], [3.6, 0.016], [4.6, 0]], to(0.8, 0.5))
    tone('sine', [[0, 55], [3.4, 43.7]], [[0, 0], [1, 0.2], [3.2, 0.24], [3.45, 0]], to(1, 0))
    // dials ticking round
    for (let n = 0; n < 17; n++) wind('bandpass', 9, [[0.5 + n * 0.17, 3400 + (n % 3) * 500]], [[0.5 + n * 0.17, 0], [0.502 + n * 0.17, 0.12], [0.53 + n * 0.17, 0]], to(0.6, 0.5, Math.sin(n * 1.3) * 0.7))
    // a glass note for each layer that lines up
    ;[[2.65, 698.5, -0.7], [2.76, 880, -0.3], [3, 1046.5, 0.2], [3.1, 1318.5, -0.2], [3.24, 1568, 0.5], [3.4, 2093, 0.6]].forEach(([at, note, pan]) => bell(at, note, 0.085, pan))
    // and the last one locks
    wind('highpass', 0.5, [[2.6, 7000], [3.44, 2400]], [[2.6, 0], [3.42, 0.15], [3.5, 0]], to(0.6, 0.8))
    dock(3.45, 0.5, 0)
    tone('sine', [[3.45, 87.3]], [[3.45, 0], [3.48, 0.34], [5.4, 0]], to(1, 0.2))
    pad([174.6, 220, 261.6, 329.6, 523.3], [[3.4, 0], [3.5, 0.3], [4.6, 0.2], [6.8, 0]], [[3.4, 2600], [6.8, 320]])
  }
}

let ctx: AudioContext | undefined
let master: GainNode | undefined

/** Plays the sound of an opening. False if the browser won't allow sound before the visitor has clicked something. */
export async function startSound(name: SceneName) {
  stopSound(0.05)
  ctx ??= new AudioContext()
  // where sound isn't allowed, resume() doesn't fail: it never answers
  if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((done) => setTimeout(done, 120))])
  if (ctx.state !== 'running') return false
  master = ctx.createGain()
  master.gain.value = LOUD
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -10
  limit.ratio.value = 8
  master.connect(limit).connect(ctx.destination)
  score(ctx, master, name, ctx.currentTime + 0.03)
  return true
}
export const LOUD = 1.7

/** Fades whatever is left, for when the opening is skipped, muted or the music starts. */
export function stopSound(seconds = 0.35) {
  if (!ctx || !master) return
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3)
  master = undefined
}
