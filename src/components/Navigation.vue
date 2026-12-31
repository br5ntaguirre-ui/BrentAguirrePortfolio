<template>
  <header class="top">
    <nav ref="nav" aria-label="Site">
      <RouterLink v-for="tab in tabs" :key="tab.to" :to="tab.to" @pointerenter="fetchPhotos(tab.photos)" @focus="fetchPhotos(tab.photos)">{{ tab.label }}</RouterLink>
      <button type="button" class="lamp" aria-label="dark mode" title="dark mode" :aria-pressed="dark" @click="toggleDark">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <mask id="lamp-cut">
            <path fill="#fff" d="M0 0h24v24H0z" />
            <circle class="bite" cx="16.5" cy="8" r="7" />
          </mask>
          <circle class="disc" cx="12" cy="12" r="8" fill="currentColor" mask="url(#lamp-cut)" />
          <circle class="rays" cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 7.54" />
        </svg>
      </button>
      <i class="mark" :class="{ ready }" :style="mark" aria-hidden="true"></i>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { dark, toggleDark } from '@/composables/theme'

const tabs = [
  { to: '/', label: 'home', photos: ['dream.webp'] },
  { to: '/projects', label: 'projects', photos: ['projects-a', 'projects-b', 'projects-c'] },
  { to: '/media', label: 'media', photos: ['esss'] },
  { to: '/contact', label: 'contact', photos: [] }
]

// Pointing at a tab fetches its header photos, so they are ready by the time it opens.
// A name with its ending is one picture for both light and dark mode.
function fetchPhotos(names: string[]) {
  for (const name of names) new Image().src = `/images/art/${name.includes('.') ? name : `${name}${dark.value ? '-dark' : ''}.jpg`}`
}

const route = useRoute()
const nav = ref<HTMLElement | null>(null)
const mark = ref({ width: '0px', transform: 'translateX(0)' })
const ready = ref(false)

// One underline slides to the open tab, so the bar itself never changes between pages.
function place() {
  const tab = nav.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (tab) mark.value = { width: `${tab.offsetWidth}px`, transform: `translateX(${tab.offsetLeft}px)` }
}

watch(() => route.path, () => nextTick(place))

onMounted(async () => {
  window.addEventListener('resize', place)
  await document.fonts.ready
  place()
  requestAnimationFrame(() => (ready.value = true))
})
onUnmounted(() => window.removeEventListener('resize', place))
</script>
