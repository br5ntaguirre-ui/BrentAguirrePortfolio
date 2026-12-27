<template>
  <figure class="clip">
    <video ref="el" :poster="poster" :aria-label="alt" muted loop playsinline preload="none" @play="playing = true" @pause="playing = false">
      <source :src="src" type="video/mp4" />
    </video>
    <figcaption>
      {{ cap }}
      <button type="button" @click="toggle">{{ playing ? 'pause' : 'play' }}<span class="sr"> video: {{ cap }}</span></button>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{ src: string; poster: string; alt: string; cap: string }>()

// Silent clips play only while they are on screen, and never on their own for visitors who ask for less motion.
const el = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
let stopped = false
let seen: IntersectionObserver | undefined

const play = () => el.value?.play().catch(() => {})

function toggle() {
  stopped = playing.value
  if (stopped) el.value?.pause()
  else play()
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) el.value?.pause()
    else if (!stopped) play()
  }, { threshold: 0.3 })
  if (el.value) seen.observe(el.value)
})
onUnmounted(() => seen?.disconnect())
</script>
