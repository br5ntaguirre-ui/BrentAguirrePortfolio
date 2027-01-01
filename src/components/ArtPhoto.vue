<template>
  <img :src="artFile(name)" alt="" />
</template>

<script setup lang="ts">
import { artFile } from '@/composables/theme'

// A header photo. Each one has a night version for dark mode, named <name>-dark.
// (Keep the template to one element, so class and alt land on the image.)
defineProps<{ name: string }>()
</script>
