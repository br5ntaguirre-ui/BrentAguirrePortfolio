<template>
  <!-- A real website running in a small browser window. The page scrolls straight past it until a visitor clicks to go inside.
       The sandbox keeps that website from sending visitors away from this page. -->
  <figure ref="el" class="window">
    <div class="bar">
      <a :href="href" target="_blank" rel="noopener">{{ label }} <i aria-hidden="true">↗</i></a>
      <button type="button" :aria-pressed="inside" @click="inside ? leave() : enter()">{{ inside ? 'done browsing' : 'browse it here' }}</button>
    </div>
    <div ref="view" class="view" @pointerleave="leave">
      <img :src="photo" alt="" width="1280" height="936" loading="lazy" />
      <iframe
        v-if="near && scale" ref="frame" :src="href" :title="`${label}, live`" :class="{ ready }" :inert="!inside" allow="autoplay; fullscreen"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        :style="{ width: `${size.w}px`, height: `${size.h}px`, transform: `scale(${scale})` }" @load="ready = true"
      ></iframe>
      <button v-if="!inside" type="button" class="cover" tabindex="-1" aria-hidden="true" @click="enter"><span>click to browse</span></button>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

defineProps<{ href: string; label: string; photo: string }>()

const el = ref<HTMLElement | null>(null)
const view = ref<HTMLElement | null>(null)
const frame = ref<HTMLIFrameElement | null>(null)
const near = ref(false)
const ready = ref(false)
const inside = ref(false)
const box = ref({ w: 0, h: 0 })

// The site is laid out for a desktop screen and shrunk to fit; small windows get its phone layout instead.
const scale = computed(() => box.value.w / (box.value.w < 560 ? 390 : 1280))
const size = computed(() => ({ w: Math.ceil(box.value.w / scale.value), h: Math.ceil(box.value.h / scale.value) }))

async function enter() {
  near.value = true
  inside.value = true
  await nextTick()
  frame.value?.focus({ preventScroll: true })
}
function leave() {
  inside.value = false
}

let fit: ResizeObserver | undefined
let approach: IntersectionObserver | undefined
let away: IntersectionObserver | undefined
onMounted(() => {
  fit = new ResizeObserver(() => {
    if (view.value) box.value = { w: view.value.clientWidth, h: view.value.clientHeight }
  })
  approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    near.value = true
    approach?.disconnect()
  }, { rootMargin: '600px 0px' })
  away = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) leave()
  })
  if (view.value) fit.observe(view.value)
  if (el.value) [approach, away].forEach((watch) => watch!.observe(el.value!))
})
onUnmounted(() => [fit, approach, away].forEach((watch) => watch?.disconnect()))
</script>
