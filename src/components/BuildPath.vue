<template>
  <!-- A build log laid out along a path. The wires run as far as the build has got; the dotted part is still to come. -->
  <div ref="el" class="path">
    <svg v-if="lines" class="lines" aria-hidden="true" fill="none">
      <path class="ahead" :d="lines.ahead" />
    </svg>
    <div class="intro">
      <h3>build log</h3>
      <p>Drawings mark what’s still ahead. Each one gets swapped for a photo once that part is built.</p>
    </div>
    <ol>
      <li v-for="stop in log" :key="stop.title" :class="stop.state">
        <div class="sleeve"><img v-if="stop.image" :src="stop.image" :alt="stop.alt ?? ''" loading="lazy" /><LineDrawing v-else :name="stop.title" :alt="stop.alt ?? ''" /></div>
        <div class="note">
          <p class="m">{{ stop.when ?? labels[stop.state] }}</p>
          <h4>{{ stop.title }}</h4>
          <p>{{ stop.text }}</p>
        </div>
      </li>
    </ol>
    <svg v-if="lines" class="lines over" :style="{ '--p': p }" aria-hidden="true" fill="none">
      <g v-for="color in ['blue', 'orange'] as const" :key="color" :class="color">
        <path class="insulation" :d="lines[color]" pathLength="1" />
        <path class="tip" :d="lines[color]" pathLength="1" />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import LineDrawing from '@/components/LineDrawing.vue'

export interface Stop {
  title: string
  text: string
  state: 'done' | 'now' | 'next'
  when?: string
  image?: string
  alt?: string
}

const props = defineProps<{ log: Stop[] }>()
const labels = { done: 'done', now: 'now', next: 'next' }

const el = ref<HTMLElement | null>(null)
const lines = ref<{ blue: string; orange: string; ahead: string } | null>(null)
const p = ref(0)
let madeEnd = 0

// Thread a smooth line through the middle of every photo. `sway` and `lean` pull the second wire
// slightly off the first, so the two cross like a twisted pair.
function draw() {
  const box = el.value?.getBoundingClientRect()
  if (!el.value || !box) return
  const stops = [...el.value.querySelectorAll('.sleeve')].map((sleeve) => {
    const r = sleeve.getBoundingClientRect()
    return { x: r.x + r.width / 2 - box.x, y: r.y + r.height / 2 - box.y }
  })
  // the wires start at the side strip, however wide the margin is
  const edge = box.x - (el.value.closest('main')?.getBoundingClientRect().x ?? box.x)
  const through = (from: number, to: number, sway = 0, lean = 0.5) => {
    let d = ''
    for (let i = from; i < to; i++) {
      const a = stops[i]
      const b = stops[i + 1]
      const drop = b.y - a.y
      d += `C${a.x + sway} ${a.y + drop * lean} ${b.x - sway} ${b.y - drop * (1 - lean)} ${b.x} ${b.y}`
    }
    return d
  }
  const here = Math.max(0, props.log.map((stop) => stop.state !== 'next').lastIndexOf(true))
  const [first] = stops
  const start = (y: number, bend: number) =>
    `M${-edge} ${first.y - y}C${first.x * 0.5} ${first.y - y - bend} ${first.x * 0.6} ${first.y + bend} ${first.x} ${first.y + bend / 4}`
  lines.value = {
    blue: start(first.y * 0.42, 0) + through(0, here),
    orange: start(30, 90) + through(0, here, 26, 0.36),
    ahead: `M${stops[here].x} ${stops[here].y}` + through(here, stops.length - 1)
  }
  madeEnd = stops[here].y
}

let ticking = false
function measure() {
  ticking = false
  if (!el.value) return
  const vh = window.innerHeight
  const top = el.value.getBoundingClientRect().top
  // the wires reach the current stop as that stop reaches the middle of the screen
  p.value = Math.min(1, Math.max(0, (vh * 0.9 - top) / (vh * 0.35 + madeEnd)))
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
    draw()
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
