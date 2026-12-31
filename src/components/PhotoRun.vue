<template>
  <!-- Photos and silent clips in mixed sizes: "full" takes a row, "large" and "small" share one. -->
  <div class="photos">
    <template v-for="item in items" :key="item.src">
      <VideoClip v-if="'poster' in item" :class="item.size" :src="item.src" :poster="item.poster" :alt="item.alt" :cap="item.cap" />
      <figure v-else :class="item.size">
        <img :src="item.src" :alt="item.alt" :width="item.width" :height="item.height" loading="lazy" />
        <figcaption>{{ item.cap }}</figcaption>
      </figure>
    </template>
  </div>
</template>

<script setup lang="ts">
import VideoClip from '@/components/VideoClip.vue'

export interface Photo { src: string; alt: string; cap: string; width: number; height: number }
interface Clip { src: string; poster: string; alt: string; cap: string }
export type Item = (Photo | Clip) & { size: string }

defineProps<{ items: Item[] }>()
</script>
