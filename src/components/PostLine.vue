<template>
  <!-- Instagram posts pinned up in a line that scrolls sideways. Each loads only when it is next in line, because Instagram's frames are heavy. -->
  <div class="postline">
    <div class="lead">
      <p>more on Instagram</p>
      <button type="button" class="nudge" aria-label="posts before these" :disabled="atStart" @click="move(-1)"><svg viewBox="0 0 24 24" v-bind="icon"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button type="button" class="nudge" aria-label="more posts" :disabled="atEnd" @click="move(1)"><svg viewBox="0 0 24 24" v-bind="icon"><path d="M9 5l7 7-7 7" /></svg></button>
    </div>
    <ul ref="line" tabindex="0" role="group" :aria-label="`${posts.length} Instagram posts`" @scroll.passive="look">
      <li v-for="(post, n) in posts" :key="post.href">
        <ReelEmbed lazy :wait="n >= wanted" :href="post.href" :label="`${n + 1} of ${posts.length}, ${post.when}`">
          <span>{{ post.when }}</span> <a :href="post.href" target="_blank" rel="noopener">open<span class="sr"> post {{ n + 1 }} on Instagram</span></a>
        </ReelEmbed>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import ReelEmbed from '@/components/ReelEmbed.vue'

export interface Post { href: string; when: string }

defineProps<{ posts: Post[] }>()

const icon = { width: 20, height: 20, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true } as const
const line = ref<HTMLUListElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
const wanted = ref(1)

function look() {
  const el = line.value
  if (!el) return
  const card = el.scrollWidth / el.children.length
  wanted.value = Math.max(wanted.value, Math.ceil((el.scrollLeft + el.clientWidth) / card) + 1)
  atStart.value = el.scrollLeft < 8
  atEnd.value = el.scrollLeft + el.clientWidth > el.scrollWidth - 8
}

function move(way: number) {
  const el = line.value
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  el?.scrollBy({ left: way * el.clientWidth * 0.8, behavior: still ? 'auto' : 'smooth' })
}

onMounted(() => {
  look()
  window.addEventListener('resize', look)
})
onUnmounted(() => window.removeEventListener('resize', look))
</script>
