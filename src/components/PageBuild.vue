<template>
  <!-- Opening the site, the calm way: the page draws itself as a wireframe, then each real piece appears in its box.
       It stands in for PageIntro.vue where that one can't or shouldn't play. -->
  <svg v-if="boxes.length" class="build" aria-hidden="true" fill="none">
    <g v-for="(box, n) in boxes" :key="n" :style="{ '--n': n, '--at': `${box.at}ms` }">
      <rect :x="box.x" :y="box.y" :width="box.w" :height="box.h" :rx="box.r" pathLength="1" />
      <path v-if="box.photo" :d="`M${box.x} ${box.y}l${box.w} ${box.h}M${box.x + box.w} ${box.y}l${-box.w} ${box.h}`" pathLength="1" />
    </g>
  </svg>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

interface Box { x: number; y: number; w: number; h: number; r: number; at: number; photo: boolean }

// index.html or PageIntro.vue adds .building to <html>.
// The pieces themselves are animated in main.css ("opening the site"); `at` is when each one lands.
const root = document.documentElement
const boxes = ref<Box[]>([])
const pieces: [selector: string, at: number, photo?: boolean][] = [
  ['.strip', 550],
  ['.top nav', 700],
  ['.art img', 850, true],
  ['h1', 1150],
  ['.door', 1350, true],
  ['.s, .mail, .apps', 1450]
]
const inputs = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
let timer = 0

function measure() {
  boxes.value = pieces.flatMap(([selector, at, photo = false]) =>
    [...document.querySelectorAll(selector)]
      .map((piece, n) => {
        const r = piece.getBoundingClientRect()
        const x = Math.max(r.left, piece.closest('.art')?.getBoundingClientRect().left ?? 0) + 0.5
        const y = Math.max(r.top, 0) + 0.5
        const w = Math.min(r.right, root.clientWidth) - x - 0.5
        const h = Math.min(r.bottom, window.innerHeight) - y - 0.5
        return { x, y, w, h, r: selector === '.top nav' ? 22 : 0, at: at + n * 110, photo }
      })
      .filter((box) => box.w > 8 && box.h > 8)
  )
}

// also runs early on any input, so nobody has to wait for it
function finish() {
  clearTimeout(timer)
  boxes.value = []
  root.classList.remove('building', 'go')
  // sections were told to wait their turn; if the build was cut short, show them now
  for (const waiting of document.getAnimations()) if (waiting instanceof CSSTransition) waiting.finish()
  inputs.forEach((input) => window.removeEventListener(input, finish))
}

async function start() {
  if (!root.classList.contains('building')) return
  inputs.forEach((input) => window.addEventListener(input, finish, { passive: true }))
  // boxes are measured from the real text, so its font has to be in first
  await Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 600))])
  if (!root.classList.contains('building')) return
  measure()
  root.classList.add('go')
  timer = window.setTimeout(finish, 2600)
}
onMounted(() => {
  start()
  window.addEventListener('build', start)
})
onUnmounted(() => {
  finish()
  window.removeEventListener('build', start)
})
</script>
