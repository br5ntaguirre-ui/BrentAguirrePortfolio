<template>
  <!-- Links to profiles on other sites: the app's logo and name, which take on the app's own colours when pointed at. -->
  <ul class="apps">
    <li v-for="link in links" :key="link.href">
      <a :class="link.app" :href="link.href" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path :d="logos[link.app]" /></svg>
        {{ link.label }}
      </a>
    </li>
  </ul>
</template>

<script setup lang="ts">
import logos from '@/data/logos.json'

export interface AppLink { app: keyof typeof logos; label: string; href: string }

defineProps<{ links: AppLink[] }>()
</script>
