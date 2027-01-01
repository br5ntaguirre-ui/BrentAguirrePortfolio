<template>
  <section ref="el" class="s">
    <h2 v-if="title"><img v-if="logo" class="badge" :src="logo" alt="" />{{ title }}<small v-if="note"> {{ note }}</small></h2>
    <span v-else></span>
    <div class="c"><slot /></div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{ title?: string; note?: string; logo?: string }>()

// Each section fades up once, the first time it scrolls into view.
const el = ref<HTMLElement | null>(null)
let seen: IntersectionObserver | undefined

onMounted(() => {
  seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    el.value?.classList.add('in')
    seen?.disconnect()
  }, { rootMargin: '0px 0px -8% 0px' })
  if (el.value) seen.observe(el.value)
})
onUnmounted(() => seen?.disconnect())
</script>
