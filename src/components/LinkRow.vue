<template>
  <p class="links">
    <a v-for="link in links" :key="link.href" :href="link.href" target="_blank" rel="noopener">{{ link.label }}</a>
  </p>
</template>

<script setup lang="ts">
defineProps<{ links: { label: string; href: string }[] }>()
</script>
