<template>
  <!-- A pair of jumper wires that feeds in from the left strip to the right edge as the page scrolls past. -->
  <div ref="el" class="run" aria-hidden="true">
    <svg v-if="width" :width="width" height="1" fill="none">
      <g v-for="(wire, n) in wires" :key="n" :class="wire.color" :style="{ '--p': progress(n) }">
        <path :d="wire.d" pathLength="1" class="insulation" />
        <path :d="wire.d" pathLength="1" class="tip" />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ shape: number }>()

// Curves as [x as a share of the width, y in pixels] triples: two handles and an end point.
// They swing wide at the left, below the section titles, and stay flat where they pass the text.
type Point = [number, number]
const shapes: { from: Point; curves: Point[] }[][] = [
  [
    { from: [-0.02, -98], curves: [[0.1, -108], [0.24, -76], [0.17, -46], [0.1, -18], [0.02, -60], [0.12, -70], [0.24, -82], [0.25, 6], [0.42, 6], [0.62, 6], [0.78, -22], [1.02, -6]] },
    { from: [-0.02, -60], curves: [[0.1, -60], [0.16, -8], [0.3, -14], [0.5, -22], [0.7, 24], [1.02, 14]] }
  ],
  [
    { from: [-0.02, -40], curves: [[0.12, -40], [0.2, -130], [0.27, -92], [0.34, -52], [0.2, -30], [0.24, -70], [0.3, -120], [0.36, 10], [0.5, 8], [0.7, 6], [0.85, -20], [1.02, -14]] },
    { from: [-0.02, -110], curves: [[0.08, -110], [0.14, 4], [0.34, -4], [0.6, -14], [0.8, 22], [1.02, 10]] }
  ],
  [
    { from: [-0.02, -150], curves: [[0.14, -170], [0.16, -20], [0.34, 2], [0.56, 24], [0.76, -26], [1.02, 4]] },
    { from: [-0.02, -20], curves: [[0.06, -20], [0.2, -30], [0.18, -86], [0.16, -130], [0.05, -100], [0.12, -60], [0.18, -26], [0.3, -20], [0.42, -16], [0.66, -8], [0.8, 16], [1.02, -14]] }
  ]
]

const el = ref<HTMLElement | null>(null)
const width = ref(0)
const grown = ref(1) // how much larger than usual everything is on a big window
const p = ref(0)

const wires = computed(() => {
  // phones have no empty column beside the text, so the swings flatten out
  const lift = (width.value < 700 ? 0.22 : 1) * grown.value
  const at = ([x, y]: Point) => `${(x * width.value).toFixed(1)} ${(y * lift).toFixed(1)}`
  return shapes[props.shape % shapes.length].map(({ from, curves }, n) => ({
    d: `M${at(from)}C${curves.map(at).join(' ')}`,
    color: (n + props.shape) % 2 ? 'orange' : 'blue'
  }))
})

// the second wire of a pair trails the first
const progress = (n: number) => Math.min(1, Math.max(0, p.value * 1.25 - n * 0.25)).toFixed(3)

let ticking = false
function measure() {
  ticking = false
  if (!el.value) return
  const vh = window.innerHeight
  const y = el.value.getBoundingClientRect().top
  const left = document.documentElement.scrollHeight - vh - window.scrollY
  // finish by mid-screen, or by the end of the page for wires too low to get there
  const start = vh * 0.95
  const end = Math.min(start - 1, Math.max(vh * 0.4, y - left + 40))
  p.value = Math.min(1, Math.max(0, (start - y) / (start - end)))
}
function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(measure)
}

let size: ResizeObserver | undefined
onMounted(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still) p.value = 1
  size = new ResizeObserver(() => {
    width.value = el.value?.clientWidth ?? 0
    grown.value = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
    if (!still) onScroll()
  })
  if (el.value) size.observe(el.value)
  if (!still) window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => {
  size?.disconnect()
  window.removeEventListener('scroll', onScroll)
})
</script>
