<template>
  <!-- Water drops over a header photo. Each one shows the photo behind it upside down, like a lens. The mouse nudges the ones it
       comes near, they wobble back, and pressing one makes it jiggle. Put it right after the photo, with the same class. -->
  <div ref="el" class="drops">
    <i v-for="n in list.length" :key="n"><b></b></i>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { artFile } from '@/composables/theme'

// Where each drop sits, as a share of the photo's width and height, and its radius on a 1440 screen. Phones crop the photo
// differently, so they get their own list.
type Spot = [number, number, number]
const props = defineProps<{ name: string; drops: Spot[]; phone: Spot[] }>()
const narrow = window.matchMedia('(max-width:700px)')
const list = ref(narrow.matches ? props.phone : props.drops)
const swap = () => {
  list.value = narrow.matches ? props.phone : props.drops
  nextTick(lay)
}

interface Drop { lens: HTMLElement; skin: HTMLElement; x: number; y: number; r: number; dx: number; dy: number; vx: number; vy: number; jelly: number; vj: number }

const el = ref<HTMLElement | null>(null)
const bend = 1.7 // how much more of the photo a drop shows than it covers
let live: Drop[] = []
let photo = { w: 0, h: 0, x: 0, y: 0 } // the photo's size and corner once it is cropped to fit
let mouse: { x: number; y: number } | null = null
let frame = 0

function place(drop: Drop) {
  const { lens, skin, x, y, r, dx, dy, vx, vy, jelly } = drop
  const turn = Math.atan2(vy, vx)
  const stretch = Math.min(0.1, Math.hypot(vx, vy) * 0.09)
  lens.style.transform = `translate(${(x + dx - r).toFixed(2)}px,${(y + dy - r).toFixed(2)}px) rotate(${turn.toFixed(3)}rad) scale(${(1 + stretch + jelly).toFixed(3)},${(1 - stretch - jelly).toFixed(3)}) rotate(${(-turn).toFixed(3)}rad)`
  skin.style.backgroundPosition = `${(photo.x - x - dx + r * bend).toFixed(1)}px ${(photo.y - y - dy + r * bend).toFixed(1)}px`
}

function lay() {
  const box = el.value
  const image = box?.previousElementSibling as HTMLImageElement | null
  if (!box || !image?.naturalWidth) return
  const [w, h] = [box.clientWidth, box.clientHeight]
  const fit = Math.max(w / image.naturalWidth, h / image.naturalHeight)
  const [px, py] = getComputedStyle(image).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
  photo = { w: image.naturalWidth * fit, h: image.naturalHeight * fit, x: 0, y: 0 }
  photo.x = (w - photo.w) * px
  photo.y = (h - photo.h) * py
  live = [...box.children].map((node, n) => {
    const lens = node as HTMLElement
    const skin = lens.firstElementChild as HTMLElement
    const [x, y, size] = list.value[n]
    const r = size * Math.min(1.1, Math.max(0.55, w / 1440))
    lens.style.cssText = `width:${2 * r}px;height:${2 * r}px;--r:${r}px`
    skin.style.cssText = `inset:${r - r * bend}px;background-image:url(${artFile(props.name)});background-size:${photo.w}px ${photo.h}px;transform:rotate(180deg) scale(${1 / bend})`
    const drop = { lens, skin, x: x * w, y: Math.min(y * h, h - r * 1.25), r, dx: 0, dy: 0, vx: 0, vy: 0, jelly: 0, vj: 0 }
    place(drop)
    return drop
  })
  box.classList.add('set')
}

// Soft springs, in steps of a sixtieth of a second, so they are just as slow on a fast screen.
let last = 0
let owed = 0
function step(time: number) {
  owed = Math.min(0.1, owed + (last ? (time - last) / 1000 : 1 / 60))
  last = time
  let moving = true
  for (; owed >= 1 / 60 && moving; owed -= 1 / 60) moving = swim()
  frame = moving ? requestAnimationFrame(step) : 0
  if (!moving) last = owed = 0
}
function swim() {
  let moving = false
  for (const drop of live) {
    let [fx, fy] = [0, 0]
    if (mouse) {
      const ax = drop.x + drop.dx - mouse.x
      const ay = drop.y + drop.dy - mouse.y
      const far = Math.hypot(ax, ay) || 1
      const push = Math.max(0, 1 - far / (drop.r + 44)) * 0.14
      fx = (ax / far) * push
      fy = (ay / far) * push
    }
    drop.vx = (drop.vx + fx - drop.dx * 0.003) * 0.93
    drop.vy = (drop.vy + fy - drop.dy * 0.003) * 0.93
    drop.dx += drop.vx
    drop.dy += drop.vy
    drop.vj = (drop.vj - drop.jelly * 0.016) * 0.96
    drop.jelly += drop.vj
    if (Math.abs(drop.vx) + Math.abs(drop.vy) + Math.abs(drop.vj) * 30 < 0.008 && Math.hypot(drop.dx, drop.dy) * 0.003 < Math.hypot(fx, fy) + 0.004 && Math.abs(drop.jelly) < 0.002) continue
    moving = true
    place(drop)
  }
  return moving
}
const wake = () => {
  if (!frame) frame = requestAnimationFrame(step)
}

function at(event: PointerEvent) {
  const box = el.value!.getBoundingClientRect()
  return { x: event.clientX - box.x, y: event.clientY - box.y }
}
function move(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  mouse = at(event)
  wake()
}
function poke(event: PointerEvent) {
  const { x, y } = at(event)
  for (const drop of live) if (Math.hypot(drop.x + drop.dx - x, drop.y + drop.dy - y) < drop.r + 8) drop.vj += 0.02
  wake()
}
function leave() {
  mouse = null
  wake()
}

let hero: HTMLElement | null = null
let size: ResizeObserver | undefined
watch(() => artFile(props.name), () => requestAnimationFrame(lay))
onMounted(() => {
  if (!el.value) return
  hero = el.value.closest<HTMLElement>('.hero')
  hero?.addEventListener('pointermove', move)
  hero?.addEventListener('pointerdown', poke)
  hero?.addEventListener('pointerleave', leave)
  el.value.previousElementSibling?.addEventListener('load', lay)
  size = new ResizeObserver(lay)
  size.observe(el.value)
  narrow.addEventListener('change', swap)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  size?.disconnect()
  narrow.removeEventListener('change', swap)
  hero?.removeEventListener('pointermove', move)
  hero?.removeEventListener('pointerdown', poke)
  hero?.removeEventListener('pointerleave', leave)
})
</script>
