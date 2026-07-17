<template>
  <div class="carousel print-frame">
    <div ref="track" class="car-track" @scroll.passive="onTrackScroll">
      <figure v-for="(slide, n) in slidesOrPlaceholder" :key="n" class="car-slide">
        <img v-if="slide" :src="slide.src" :alt="slide.cap" />
        <div v-else class="ph-img"><span class="label">photos coming soon</span></div>
        <figcaption>{{ slide ? slide.cap : 'fig. — documentation in progress' }}</figcaption>
      </figure>
    </div>
    <template v-if="multi">
      <button type="button" class="car-btn prev" aria-label="previous image" @click="go(index - 1)">←</button>
      <button type="button" class="car-btn next" aria-label="next image" @click="go(index + 1)">→</button>
      <span class="car-count">{{ index + 1 }} / {{ slidesOrPlaceholder.length }}</span>
      <div class="car-dots">
        <button
          v-for="(_, n) in slidesOrPlaceholder"
          :key="n"
          type="button"
          :class="{ on: n === index }"
          :aria-label="`image ${n + 1}`"
          @click="go(n)"
        ></button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface Slide {
  src: string
  cap: string
}

const props = defineProps<{ slides: Slide[] }>()

const track = ref<HTMLElement | null>(null)
const index = ref(0)

const slidesOrPlaceholder = computed<(Slide | null)[]>(() =>
  props.slides.length ? props.slides : [null]
)
const multi = computed(() => slidesOrPlaceholder.value.length > 1)

const reduced =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

watch(
  () => props.slides,
  () => {
    index.value = 0
    if (track.value) track.value.scrollLeft = 0
  }
)

function currentIndex() {
  const el = track.value
  if (!el) return 0
  const w = el.clientWidth || 1
  return Math.min(
    slidesOrPlaceholder.value.length - 1,
    Math.max(0, Math.round(el.scrollLeft / w))
  )
}

function onTrackScroll() {
  requestAnimationFrame(() => {
    index.value = currentIndex()
  })
}

function go(i: number) {
  const el = track.value
  if (!el) return
  el.scrollTo({ left: i * el.clientWidth, behavior: reduced ? 'auto' : 'smooth' })
}
</script>
