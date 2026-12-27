<template>
  <header class="top">
    <nav ref="nav" aria-label="Site">
      <RouterLink v-for="tab in tabs" :key="tab.to" :to="tab.to">{{ tab.label }}</RouterLink>
      <i class="mark" :class="{ ready }" :style="mark" aria-hidden="true"></i>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const tabs = [
  { to: '/', label: 'home' },
  { to: '/projects', label: 'projects' },
  { to: '/esss', label: 'esss' },
  { to: '/kbt', label: '@1030kbt' },
  { to: '/contact', label: 'contact' }
]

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
