<template>
  <canvas ref="el" class="wave" role="img" aria-label="Evergreens on the shore of Garibaldi Lake, drawn in dots that turn into a sound wave when music plays"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { BANDS, playing, songLevels } from '@/composables/music'
import { unit } from '@/composables/unit'

// One sheet of dots. Still, they print the trees; with music, or under the pointer, each column becomes part of a sound wave
// that stands on the shoreline, with a shorter reflection in the water.
const el = ref<HTMLCanvasElement | null>(null)
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const trees = new Image()
let cell = 4
let px = 1 // one stylesheet pixel, which grows with very wide windows
let cols = 0
let rows = 0
let shore = 0 // the row the wave stands on
let high = new Float32Array(0) // rows free above the shore, per column
let deep = 0 // rows free below it
let print = new Float32Array(0) // the trees: how big each dot is, 0 to 1
let rough = new Float32Array(0) // a fixed unevenness, so neighbouring columns differ like a real wave
let level = new Float32Array(0)
let turned = new Float32Array(0) // how far each column has gone from trees to wave
const pointer = { x: 0, y: 0, pull: 0, moved: -1e9 }
let drops: { x: number; at: number }[] = []
let frame = 0
let last = 0
let resized: ResizeObserver | undefined
let seen: IntersectionObserver | undefined

const ease = (t: number) => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t)

function measure() {
  const canvas = el.value
  const page = canvas?.closest<HTMLElement>('.page')
  const words = page?.querySelector<HTMLElement>('main')
  if (!canvas || !words) return
  const box = canvas.getBoundingClientRect()
  if (!box.width || !box.height) return
  const sharp = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(box.width * sharp)
  canvas.height = Math.round(box.height * sharp)
  px = unit()
  // whole screen pixels at every browser zoom, so the dots stay even
  cell = Math.max(3, Math.round((box.width > 1500 * px ? 5 : 4) * px * sharp)) / sharp
  cols = Math.ceil(box.width / cell)
  rows = Math.ceil(box.height / cell)

  // on wide screens the words share the sheet, so the wave stays low under them and only rises beside them
  const parts = [...words.children].map((part) => part.getBoundingClientRect()).filter((r) => r.height)
  const beside = parts.some((r) => r.bottom > box.top + 4)
  const right = Math.max(...[...words.querySelectorAll('.mail, h1')].map((r) => r.getBoundingClientRect().right)) - box.left
  const under = Math.max(...parts.map((r) => r.bottom)) - box.top
  shore = Math.round((beside ? Math.max(Math.min(box.height * 0.74, under + 190 * px), under + 70 * px) : box.height * 0.64) / cell)
  deep = rows - shore - 1
  high = Float32Array.from({ length: cols }, (_, c) => {
    const full = shore - (beside ? (84 * px) / cell : 2)
    const clear = ease((c * cell - right - 20 * px) / (260 * px))
    return beside ? (shore - (under + 22 * px) / cell) * (1 - clear) + full * clear : full
  })
  rough = Float32Array.from({ length: cols }, (_, c) => 0.42 + 0.58 * Math.abs(Math.sin(c * 12.9898) * 43758.5453 % 1))
  level = new Float32Array(cols)
  turned = new Float32Array(cols).fill(playing.value ? 1 : 0)
  const column = words.getBoundingClientRect().right - box.left - parseFloat(getComputedStyle(words).paddingRight)
  plant(box.width, beside ? column : 0)
}

// The picture's upper half stands on the shore and its reflection is pressed into the water that's left.
// Beside the words they keep to the text column (`column` is its right edge), however wide the window is.
function plant(width: number, column: number) {
  const beside = column > 0
  print = new Float32Array(cols * rows)
  if (!trees.naturalWidth || !cols) return
  const tall = Math.round(Math.min((beside ? 0.62 : 0.9) * shore, (beside ? Math.min(width * 0.4, 640 * px) : width * 0.8) / cell / 1.33))
  const wide = Math.round(tall * 1.33)
  const left = Math.round((beside ? Math.min(width * 0.95, width - 20, column + 90 * px) : width - 20) / cell) - wide
  const sheet = document.createElement('canvas')
  sheet.width = cols
  sheet.height = rows
  const pen = sheet.getContext('2d', { willReadFrequently: true })!
  pen.imageSmoothingQuality = 'high'
  const half = trees.naturalHeight / 2
  pen.drawImage(trees, 0, 0, trees.naturalWidth, half, left, shore - tall, wide, tall)
  pen.drawImage(trees, 0, half, trees.naturalWidth, half, left, shore, wide, Math.min(deep, tall * 0.5))
  const { data } = pen.getImageData(0, 0, cols, rows)
  for (let n = 0; n < print.length; n++) {
    const c = n % cols
    const edge = ease(Math.min(c - left, left + wide - c) / (wide * 0.11)) // the sides thin out into the wave
    print[n] = Math.sqrt(data[n * 4 + 3] / 255) * edge
  }
}

function draw(now: number) {
  const canvas = el.value
  const pen = canvas?.getContext('2d')
  if (!canvas || !pen || !cols) return
  const step = Math.min(3, (now - last) / 16.7)
  last = now
  const song = songLevels()
  const t = calm ? 0 : now / 1000
  // the pull lets go once the pointer has been still for a while
  pointer.pull += ((now - pointer.moved < 1400 ? 1 : 0) - pointer.pull) * Math.min(1, 0.08 * step)
  drops = drops.filter((drop) => now - drop.at < 2600)
  const reach = (74 * px) / cell
  const sharp = canvas.width / (canvas.clientWidth || 1)

  pen.setTransform(sharp, 0, 0, sharp, 0, 0)
  pen.clearRect(0, 0, canvas.clientWidth + 1, canvas.clientHeight + 1)
  pen.fillStyle = getComputedStyle(canvas).color
  pen.beginPath()
  for (let c = 0; c < cols; c++) {
    const at = (c / cols) * (BANDS - 1)
    const n = Math.floor(at)
    const heard = song[n] + (song[Math.min(BANDS - 1, n + 1)] - song[n]) * (at - n)
    const idle = 0.045 + 0.03 * Math.sin(c * 0.11 + t * 1.3) + 0.02 * Math.sin(c * 0.31 - t * 2.1)

    const away = (c * cell - pointer.x) / cell / reach
    const near = Math.exp(-away * away) * pointer.pull
    const above = (shore * cell - pointer.y) / cell
    const pull = near * Math.min(1, above > 0 ? above / high[c] : -above / deep) // the wave stretches up, or down, to the pointer
    let ring = 0
    for (const drop of drops) {
      const age = (now - drop.at) / 1000
      const edge = (Math.abs(c * cell - drop.x) - 520 * age) / 70
      ring += 0.75 * Math.exp(-age * 1.5) * Math.exp(-edge * edge)
    }

    const goal = Math.min(1, Math.max(idle, heard) * rough[c] + Math.max(pull * (0.75 + 0.25 * rough[c]), ring * rough[c]))
    level[c] += (goal - level[c]) * Math.min(1, (goal > level[c] ? 0.42 : calm ? 0.06 : 0.13) * step)
    const wave = Math.min(1, Math.max(playing.value ? 1 : 0, near * 1.4, ring * 2))
    turned[c] += (wave - turned[c]) * Math.min(1, (wave > turned[c] ? 0.1 : 0.035) * step)

    const up = Math.max(1, level[c] * high[c])
    const down = Math.max(1, level[c] * Math.min(deep, high[c] * 1.4))
    const x = (c + 0.5) * cell
    for (let r = 0; r < rows; r++) {
      const far = r < shore ? (shore - r) / up : (r - shore + 1) / down
      // full dots at the shore, thinning towards the tip; the reflection is printed lighter
      const wet = far > 1 ? 0 : (1 - 0.72 * far) * (r < shore ? 1 : 0.72)
      const size = Math.max(print[r * cols + c] * (1 - turned[c]), wet)
      if (size < 0.12) continue
      const y = (r + 0.5) * cell
      const radius = size * cell * 0.47
      pen.moveTo(x + radius, y)
      pen.arc(x, y, radius, 0, 6.2832)
    }
  }
  pen.fill()
}

function loop(now: number) {
  draw(now)
  frame = requestAnimationFrame(loop)
}

function move(event: PointerEvent) {
  const box = el.value!.getBoundingClientRect()
  pointer.x = event.clientX - box.left
  pointer.y = event.clientY - box.top
  if (pointer.y > 0 && pointer.y < box.height) pointer.moved = performance.now()
}

// a click or tap drops a stone in the lake
function drop(event: PointerEvent) {
  if ((event.target as Element).closest('a, button, input')) return
  move(event)
  if (pointer.y > 0 && pointer.y < el.value!.clientHeight) drops.push({ x: pointer.x, at: performance.now() })
}

onMounted(() => {
  trees.onload = measure
  trees.src = '/images/art/trees.png'
  resized = new ResizeObserver(measure)
  resized.observe(el.value!)
  seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) frame = requestAnimationFrame(loop)
  })
  seen.observe(el.value!)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', drop, { passive: true })
  document.fonts.ready.then(measure)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  resized?.disconnect()
  seen?.disconnect()
  window.removeEventListener('pointermove', move)
  window.removeEventListener('pointerdown', drop)
})
</script>
