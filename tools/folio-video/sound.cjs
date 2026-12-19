'use strict'

// Original 11-bar cue. Synthesize every note, brush, page sweep and button sound.
module.exports = function score(duration, rate, taps) {
  const stereo = new Float32Array(2 * Math.round(duration * rate))
  const tau = 2 * Math.PI
  let seed = 84239
  const noise = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2147483648 - 1)
  function mix(start, length, pan, wave) {
    const first = Math.round(start * rate), frames = Math.round(length * rate)
    for (let i = 0; i < frames && first + i < duration * rate; i++) {
      const s = wave(i / rate) * Math.min(1, (frames - i) / 500)
      const pos = 2 * (first + i)
      stereo[pos] += s * Math.sqrt(1 - pan)
      stereo[pos + 1] += s * Math.sqrt(1 + pan)
    }
  }
  function tine(start, note, level, life, pan) {
    const omega = tau * 440 * 2 ** ((note - 69) / 12)
    mix(start, life * 5, pan, t => {
      const a = omega * t
      const body = Math.sin(a + 0.42 * Math.sin(2.01 * a) * Math.exp(-8 * t))
      const ring = 0.28 * Math.sin(2.004 * a) + 0.18 * Math.sin(3.99 * a)
      return (body + ring * Math.exp(-6 * t)) * level * Math.exp(-t / life) * (1 - Math.exp(-290 * t))
    })
  }
  function sweep(start, duration, level, rough) {
    let prev = 0, bass = 0
    mix(start, duration, 0.14, t => {
      prev += (noise() - prev) * (rough ? 0.32 : 0.085)
      bass += (prev - bass) * (rough ? 0.14 : 0.03)
      const grit = 1 + 0.18 * Math.sin(143 * t) + 0.1 * Math.sin(920 * t)
      return (prev - bass) * grit * level * Math.sin(Math.PI * t / duration) ** 1.5
    })
  }
  function click(start, pan) {
    for (const [offset, pitch, level] of [[0, 1330, 0.22], [0.045, 880, 0.14]]) {
      mix(start + offset, 0.074, pan, t => {
        const tick = Math.sin(tau * (pitch * t - 2200 * t * t))
        return level * (tick + 0.4 * noise()) * Math.exp(-156 * t)
      })
    }
  }
  const chords = [
    [38, 54, 57, 61, 64], [35, 54, 57, 62, 64], [31, 50, 54, 59, 64],
    [33, 52, 55, 59, 62], [35, 50, 54, 57, 61], [30, 52, 57, 61, 64],
    [31, 50, 54, 57, 59], [33, 52, 55, 59, 62], [38, 54, 57, 61, 64],
    [31, 50, 54, 57, 59], [38, 54, 57, 61, 64]
  ]
  chords.forEach(([bass, ...chord], bar) => {
    const down = 2 * bar
    tine(down + 0.01, bass, 0.127, 0.73, 0)
    chord.forEach((note, i) => tine(down + i * 0.039, note, 0.054, 0.65, (i - 1.5) / 3))
    if (bar === 10) return
    tine(down + 1.27, bass + 12, 0.081, 0.24, 0)
    for (const beat of [0.26, 0.78, 1.25, 1.77]) sweep(down + beat, 0.09, 0.038, true)
  })
  for (const [beat, note] of [
    [0.24, 69], [0.77, 76], [1.53, 74], [2.25, 69], [3.26, 66], [3.77, 69],
    [4.25, 71], [5, 69], [5.26, 66], [5.76, 62], [6.24, 64], [7.24, 69],
    [7.76, 71], [8.26, 74], [9.05, 78], [9.54, 76], [10.27, 69], [11.06, 73],
    [11.56, 76], [12.05, 71], [12.54, 69], [15.5, 73], [15.75, 76],
    [16.24, 78], [16.75, 76], [17.56, 74], [18.24, 71], [18.77, 69],
    [19.5, 66], [19.77, 69], [20.12, 74]
  ]) {
    tine(beat, note, 0.11, 0.37, 0.14)
    tine(beat + 0.23, note, 0.019, 0.26, -0.5)
  }
  for (const t of [0.54, 4.54, 17.3]) sweep(t, 0.54, 0.075, true)
  for (const t of [2.48, 5.94, 8.41, 10.41, 15.95]) sweep(t, 0.79, 0.10, false)
  for (const t of [9, 11, 13.57, 14.54]) click(t, 0.13)
  for (const t of taps) click(t, 0.35)
  for (const t of [13.63, 14.60]) {
    tine(t, 83, 0.105, 0.21, 0.35)
    tine(t + 0.13, 88, 0.061, 0.16, 0.35)
  }
  for (let i = 0; i < stereo.length; i++) {
    stereo[i] = Math.tanh(stereo[i] * 1.27) * Math.min(1, (stereo.length - 1 - i) / (1.4 * rate))
  }
  return Buffer.from(stereo.buffer)
}
